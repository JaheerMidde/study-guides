(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('webassembly-when-it-wins', {
    schema: 3,
    id: 'webassembly-when-it-wins',
    track: 'platform',
    order: 5,
    level: 'Hard',
    title: 'WebAssembly: what it is, when it wins, and how to ship it',
    concepts: ['platform', 'performance', 'bundling', 'security'],
    verified: '2026-12-29',
    goal: 'After this guide you can say what WebAssembly is, when it is really quicker than JavaScript, and what you have to watch when using it.',
    ask: ['What exactly is too slow, and was it measured?', 'Is there finished code in C, C++ or Rust?', 'How much data goes in and out?', 'Does it run beside the page or in the middle of it?'],
    plain: 'Filtering a large photo takes 70 ms in your page, and it jerks. Somebody says: "Do it in WebAssembly, that is much quicker!" Two weeks later it works. The calculation now takes 46 ms, but copying the photo in and out costs another 23. Together: 69 ms. Two weeks for one millisecond. Another team puts a whole database, written in C, into the browser in one afternoon, and it runs perfectly. When is it worth it?',
    start: {
      know: 'You know that JavaScript runs in the browser, and that long calculations freeze the page.',
      need: 'Think of WebAssembly as a **second machine** beside JavaScript. It calculates well but has a memory of its own and understands only numbers. So everything has to be carried across. The question is always: is the calculation large compared with the carrying?'
    },
    words: [
      ['WebAssembly', 'A compact format for programs that the browser can run. In short: Wasm.'], ['Module', 'A finished `.wasm` file.'], ['Compiler', 'Translates C, C++ or Rust into Wasm.'], ['Border', 'The place where JavaScript and Wasm meet. Only numbers cross it.'], ['Linear memory', 'One long row of bytes that belongs to the module.'], ['View', 'A `Uint8Array` with which JavaScript looks into this memory.'], ['SIMD', 'One command calculates with 16 numbers at once.'], ['Worker', 'A thread beside the page.'], ['wasm-unsafe-eval', 'The permission in the CSP.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['What it is.', 'The border.', 'The memory.', 'Measure the whole way.', 'When it wins.', 'Deliver it properly.'] }
    ],
    lesson: [
      {
        title: 'What it is',
        body: [
          { word: ['WebAssembly', 'Browsers understand not only JavaScript but also a second, very simple language made of bytes. Nobody writes it by hand.'] },
          { word: ['Compiler', 'You write in C, C++ or Rust, and a program translates it.'] },
          { word: ['Module', 'The result is a `.wasm` file. JavaScript loads it and can then call its functions like ordinary ones.'] },
          { play: { id: 'add', title: 'Try it: a real module of 41 bytes', wait: 300, js: "// this is what a compiler makes of: int add(int a, int b) { return a + b; }\nconst bytes = new Uint8Array([0,97,115,109, 1,0,0,0, 1,7,1,96,2,127,127,1,127, 3,2,1,0, 7,7,1,3,97,100,100,0,0, 10,9,1,7,0,32,0,32,1,106,11]);\nWebAssembly.instantiate(bytes).then(({ instance }) => {\n  const { add } = instance.exports;\n  console.log('size:', bytes.length, 'bytes');\n  console.log('add(2, 3) =', add(2, 3));\n  console.log('add(2000000000, 2000000000) =', add(2000000000, 2000000000));\n  console.log('add(\"4\", 2.9) =', add('4', 2.9));\n});", task: 'Why does the large sum become negative? In what does an `int` in C differ from a number in JavaScript?' } },
          'It runs in the same closed box as JavaScript: no files, no network, no DOM. If it needs something, it has to ask JavaScript.',
          { think: { q: 'Is a `.wasm` file therefore safe?', a: 'Not more than a script. It can only do what you allow it, but it is foreign code all the same, and one can read it even less.' } }
        ]
      },
      {
        title: 'Look into the file',
        body: [
          '41 bytes are few enough to read them all. Then the word "module" loses its mystery. A `.wasm` file always begins in the same way, and then come sections:',
          { table: { title: 'The 41 bytes', head: ['Bytes', 'Meaning'], rows: [
            ['`00 61 73 6d`', 'the letters "\\0asm". So everybody recognises the format.'],
            ['`01 00 00 00`', 'version 1'],
            ['section 1', 'the **types**: a function that takes two whole numbers and returns one'],
            ['section 3', 'there is one function, and it has type 0'],
            ['section 7', 'the **exports**: outside it is called `add`'],
            ['section 10', 'the **code**: get number 0, get number 1, add, end']
          ] } },
          'The code works with a pile. "Get" puts a value on top. "Add" takes the two uppermost ones away and puts the sum there:',
          { play: { id: 'stackmachine', title: 'Try it: calculate like the machine', task: 'Calculate `(2 + 3) * 4`. In which order do the commands have to stand?', js: "function run(code, args) {\n  const pile = [];\n  for (const [command, n] of code) {\n    if (command === 'get') pile.push(args[n]);\n    if (command === 'const') pile.push(n);\n    if (command === 'add') pile.push((pile.pop() + pile.pop()) | 0);          // | 0: whole number with 32 bits\n    if (command === 'mul') pile.push(Math.imul(pile.pop(), pile.pop()));\n    console.log(command.padEnd(6), n ?? '', '-> pile', pile);\n  }\n  return pile.pop();\n}\nconsole.log('result:', run([['get', 0], ['get', 1], ['add']], [40, 2]));" } },
          'Of course the browser does not really run it like this. It translates the commands into machine code, while the file is still loading. And because the types are fixed beforehand, it does not have to guess as with JavaScript. So it is quick **from the first call on**.',
          'With JavaScript the engine first watches a function for a while, and then translates it. If suddenly a text comes and not a number, it has to throw the fast version away. With Wasm this cannot happen. This is the real advantage: not "faster", but **reliably** the same speed.',
          { think: { q: 'Does one ever write such commands by hand?', a: 'Practically never. There is a readable form (WAT) for looking and searching for mistakes. One writes in Rust, C or another language, and a compiler makes the file.' } }
        ]
      },
      {
        title: 'The border',
        body: [
          { word: ['Border', 'Only **numbers** cross it directly. No text, no list, no object. The text "Hello" has to be put into the memory as bytes, and one passes on: "it begins at place 1024 and is 5 long".'] },
          'Crossing costs a little each time. That does not matter with one call. With a million it does:',
          { play: { id: 'calls', title: 'Try it: rarely, and with much', js: "const pixels = 1_000_000, cross = 0.00002, work = 0.000005;        // milliseconds, an example\nconst perPixel = pixels * (cross + work), once = cross + pixels * work;\nconsole.log('one call per pixel:', perPixel.toFixed(0), 'ms, of this for crossing:', (pixels * cross).toFixed(0));\nconsole.log('one call for all:  ', once.toFixed(0), 'ms, of this for crossing:', cross.toFixed(5));", task: 'What does this mean for a function that handles single short words?' } },
          { think: { q: 'Can Wasm change the page directly, that is, the DOM?', a: 'No, it has to go through JavaScript, so over the border each time. For ordinary surfaces it therefore brings nothing.' } }
        ]
      },
      {
        title: 'The memory',
        body: [
          { word: ['Linear memory', 'The module has one long row of bytes. In it lie all its data.'] },
          { word: ['View', 'JavaScript may look in and write in, with a `Uint8Array` on `memory.buffer`:'] },
          { stepper: 'photo' },
          'And here is the most frequent mistake. If the module needs more, the memory **grows**. Then the browser gives it a new place, and your old view suddenly has length 0:',
          { play: { id: 'grow', title: 'Try it: the view becomes empty', js: "const memory = new WebAssembly.Memory({ initial: 1 });            // 1 page = 65,536 bytes\nconst view = new Uint8Array(memory.buffer);\nview[0] = 42;\nconsole.log('before:', view.length, 'bytes, first:', view[0]);\nmemory.grow(1);\nconsole.log('old view:', view.length, 'bytes, first:', view[0]);\nconst fresh = new Uint8Array(memory.buffer);\nconsole.log('new view:', fresh.length, 'bytes, first:', fresh[0]);", task: 'The data are still there. So what is the rule for using a view?' } },
          'So make the view anew **directly before each use**. And: the memory only grows, it never shrinks. After a 200 MB photo it stays at 200 MB, until one ends the whole module.',
          { think: { q: 'How do you give the memory back, then?', a: 'Run the module in a worker, and end the worker when the work is done. With that everything is free again.' } }
        ]
      },
      {
        title: 'Measure the whole way',
        body: [
          'A test that measures only the calculation nearly always lies. The whole way is: load the file, copy in, calculate, copy out.',
          { table: { title: 'Brightening a photo of 48 MB, an example', head: ['Way', 'Copying', 'Calculating', 'Together'], rows: [
            ['JavaScript', '0', '72', '72 ms'],
            ['C as Wasm', '23', '46', '69 ms'],
            ['C with SIMD', '23', '12', '35 ms']
          ] } },
          { word: ['SIMD', 'What made the difference here is not Wasm itself but this: one command brightens 16 pixels at once. JavaScript does not have that.'] },
          'Good JavaScript is quick, since the browser translates frequent functions into machine code as well. So the first question is always whether it can be done better there.',
          { play: { id: 'whole', title: 'Try it: from when on is it worth it?', js: "const way = (mb, js, wasm, copy = 0.24, load = 60) => ({ js: mb * js, wasm: mb * (wasm + 2 * copy) + load });\nfor (const mb of [1, 10, 50, 500]) {\n  const r = way(mb, 1.5, 0.25);\n  console.log(String(mb).padStart(3) + ' MB  JavaScript', r.js.toFixed(0).padStart(4), 'ms | Wasm', r.wasm.toFixed(0).padStart(4), 'ms ->', r.js < r.wasm ? 'JavaScript' : 'Wasm');\n}", task: 'What happens to the result if the file is already loaded (`load = 0`)?' } },
          { demo: 0 },
          { think: { q: 'The calculation takes 2 ms. Is Wasm worth considering?', a: 'No. Even if it took nothing at all, nobody would notice the 2 ms.' } }
        ]
      },
      {
        title: 'When it wins',
        body: [
          { list: ['**Finished code** in another language: a database (SQLite), a video codec, a PDF engine. This is the best reason. Nobody writes that anew.', '**Much arithmetic, few calls**: pictures, sound, encryption, simulations.', '**64-bit numbers** and exact bytes, which are tedious in JavaScript.'] },
          'And when not: for the DOM, for forms, for JSON, for many short texts. There one only carries things back and forth.',
          { word: ['Worker', 'An important misunderstanding: Wasm does **not** run beside the page by itself. It runs on the thread that calls it. If it calculates for two seconds, the page freezes for two seconds.'] },
          'So call it in a worker. If the problem was "the page jerks", often a worker with ordinary JavaScript is already enough, without any Wasm.',
          { demo: 1 },
          { think: { q: 'A colleague wants to translate a working JavaScript program to Rust "because it is faster". What do you ask?', a: 'What is slow, for whom, and how was it measured? And who maintains it in two years, if only one person on the team knows Rust?' } }
        ]
      },
      {
        title: 'Deliver it properly',
        body: [
          { lines: { title: 'Loading', lang: 'js', rows: [
            ["WebAssembly.instantiateStreaming(fetch('/filter.wasm'))", 'Translates it while it is still arriving.'],
            ['Content-Type: application/wasm', 'The server has to say this, or it is refused.'],
            ["script-src 'self' 'wasm-unsafe-eval'", 'The CSP has to allow it.']
          ] } },
          { word: ['wasm-unsafe-eval', 'This permits **only** WebAssembly. Never take `\'unsafe-eval\'` for it: that would allow every `eval` in JavaScript as well.'] },
          'The files can be large. SQLite has about 1 MB, video tools 30 MB. So load it only when somebody needs it, with a version in the name, and keep it for long in the cache.',
          { play: { id: 'fallback', title: 'Try it: always with a way out', wait: 300, js: "const inJs = (a, b) => (a + b) | 0;\nasync function load(bytes) {\n  try {\n    const { instance } = await WebAssembly.instantiate(bytes);\n    if (instance.exports.add(2, 3) !== 5) throw new Error('calculates wrongly');\n    return ['Wasm', instance.exports.add];\n  } catch (e) { return ['JavaScript, because: ' + e.message.slice(0, 48), inJs]; }\n}\nconst good = new Uint8Array([0,97,115,109, 1,0,0,0, 1,7,1,96,2,127,127,1,127, 3,2,1,0, 7,7,1,3,97,100,100,0,0, 10,9,1,7,0,32,0,32,1,106,11]);\n(async () => {\n  for (const b of [good, good.slice(0, 20)]) { const [how, add] = await load(b); console.log(how, '->', add(20, 22)); }\n})();", task: 'For what else is the JavaScript version useful, apart from emergencies?' } },
          'Keep the simple JavaScript version: as a way out, and for **comparing**. With random data both have to give the same result.',
          { think: { q: 'How does one find mistakes in a Wasm module in the browser?', a: 'With a build that contains debugging information, Chrome shows the C or Rust code in the DevTools. In production there are only numbers, so test beforehand, outside the browser.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which language?', body: [
        'For finished code its own. For something new, often Rust, since `wasm-bindgen` writes the glue at the border. Go and others bring their whole runtime along, and with it several megabytes.'
      ] },
      { title: 'Several threads', body: [
        'They are possible with `SharedArrayBuffer`. For this the page needs two headers (COOP and COEP), and these make foreign pictures and widgets more difficult. So only if one core is not enough.'
      ] },
      { title: 'And the graphics card?', body: [
        'For very much identical arithmetic (large pictures, AI models), WebGPU can be far quicker still. But it is not available everywhere, and copying costs there as well.'
      ] },
      { title: 'Outside the browser', body: [
        'The same modules run on servers and at the edge. Some use them for plugins of other people, since the box is closed.'
      ] }
    ],
    walk: [
      'The whole way in a worker. The module offers `reserve(n)`, `brighten(at, n, by)` and its memory:',
      { code: { label: 'worker.js', lang: 'js', src: "export function createHandler({ load, reply }) {\n  let loading;\n  const open = () => (loading ??= load().catch(error => { loading = undefined; throw error; }));   // may be tried again\n\n  return async function onMessage({ id, pixels, by }) {\n    try {\n      const { memory, reserve, brighten } = await open();\n      const at = reserve(pixels.length);                              // the memory may grow here\n      new Uint8Array(memory.buffer, at, pixels.length).set(pixels);   // so make the view only now\n      brighten(at, pixels.length, by);                                // ONE call for the whole picture\n      const result = new Uint8Array(memory.buffer, at, pixels.length).slice();      // a copy of our own\n      reply({ id, result }, [result.buffer]);                         // hand it over, do not copy again\n    } catch (error) {\n      reply({ id, error: error.message });\n    }\n  };\n}\n\n// in the worker:\n// self.onmessage = e => handle(e.data);\n// load: async () => (await WebAssembly.instantiateStreaming(fetch('/filter.a1b2.wasm'))).instance.exports" } },
      'The same thing in JavaScript, for comparing and as a way out:',
      { code: { label: 'reference.js', lang: 'js', src: "export function brightenJs(pixels, by) {\n  const out = new Uint8Array(pixels.length);\n  for (let i = 0; i < pixels.length; i++) out[i] = Math.min(255, pixels[i] + by);\n  return out;\n}\n\nexport function sameResult(a, b, rounds = 200) {                       // random data for both\n  for (let r = 0; r < rounds; r++) {\n    const input = Uint8Array.from({ length: 1 + Math.floor(Math.random() * 200) }, () => Math.random() * 256);\n    const by = Math.floor(Math.random() * 256), x = a(input, by), y = b(input, by);\n    if (x.length !== y.length || x.some((v, i) => v !== y[i])) return { input: [...input], by };       // the example that shows it\n  }\n  return null;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['reserve(…) first, then new Uint8Array(…)', 'The order matters because of growing.'],
        ['.slice()', 'A copy. Otherwise the next picture overwrites the result.'],
        ['[result.buffer]', 'Handed over to the page without copying.']
      ] } }
    ],
    mistakes: [
      { wrong: '"WebAssembly is faster than JavaScript."', right: 'Sometimes. Measure the whole way.' },
      { wrong: '"It runs in the background."', right: 'It runs on the thread that calls it. Put it in a worker.' },
      { wrong: 'Keeping one view of the memory for ever.', right: 'After growing it is empty. Make it anew before each use.' },
      { wrong: 'One call for each pixel or word.', right: 'One call for everything.' },
      { wrong: '`\'unsafe-eval\'` in the CSP.', right: '`\'wasm-unsafe-eval\'` is enough.' }
    ],
    say: [
      'WebAssembly is a compact format that compilers make from C, C++ or Rust. The browser runs it in the same closed box as JavaScript. It has a memory of its own, and only numbers cross the border directly.',
      'Before using it, I would measure the whole way: loading, copying in, calculating, copying out. Often the copying eats up the gain.',
      'It is worth it for finished code such as SQLite or a codec, and for much arithmetic with few calls. Not for the DOM, JSON or small texts.',
      'It runs on the calling thread, so I put it in a worker. The server sends `application/wasm`, the CSP allows `wasm-unsafe-eval`, and a JavaScript version stays for comparing.'
    ],
    follow: [
      ['Why is JavaScript so quick, although it is not translated beforehand?', 'The browser watches which functions are called often and translates those into machine code while running. After a short time, simple loops over numbers are nearly as quick as C.'],
      ['How large may such a file be?', 'It depends on whether people wait for it. 1 MB when opening an editor is all right. 1 MB on the start page is not.'],
      ['Can one see the source text?', 'Not directly, but one can turn it back into something readable. So no secrets belong in it, just as with JavaScript.'],
      ['Which well-known apps use it?', 'Figma, Photoshop on the web, Google Earth, many video tools. All of them brought along large finished programs in C++.'],
      ['Why is Wasm quick from the start?', 'The types are fixed, and the browser translates while loading. JavaScript is first watched and translated later, and sometimes it has to be translated back.']
    ],
    quiz: [
      ['What can cross the border directly?', 'Only numbers.'],
      ['Why measure the whole way?', 'Copying in and out can eat up the gain.'],
      ['What happens to old views when the memory grows?', 'They have length 0.'],
      ['Does Wasm run beside the page by itself?', 'No, only in a worker.'],
      ['What is the best reason for it?', 'Finished code in another language.'],
      ['Which word belongs in the CSP?', '`wasm-unsafe-eval`'],
      ['With which four bytes does each `.wasm` file begin?', '`00 61 73 6d`, the letters "asm" after a zero.']
    ],
    takeaways: [
      'A second machine with its own memory.',
      'Carrying costs, too.',
      'Rarely, and with much.',
      'It freezes the page like everything else.',
      'Finished code is the best reason.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 170', title: 'Two machines, one border',
        desc: 'JS left with objects; Wasm right with memory; numbers cross; copies.',
        caption: 'Numbers go straight across. Everything else has to be copied into the memory of the module.',
        svg: `${B(6, 30, 118, 110, 'f-yellow', 'JavaScript', 'text, objects')}<path class="d-line d-dash" d="M172 10 V130"/>${B(236, 30, 118, 110, 'f-blue', 'module', 'only bytes')}${A('M128 58 H230')}${T(206, 48, 'numbers', 'd-dim d-small d-mid')}${A('M128 100 H230')}${T(208, 92, 'copy in', 'd-dim d-small d-mid')}${A('M232 124 H130')}${T(180, 146, 'copy out', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'photo', viewBox: '0 0 360 140', title: 'A photo goes across',
        desc: 'Reserve; copy in; one call; copy out.',
        svg: frames([['reserve(12)', '', 'f-grey', 'Ask the module for room. It says: "from place 1024 on".'], ['set(pixels)', 'photo', 'f-yellow', 'Copy the photo into its memory.'], ['brighten(1024, 12, 40)', 'brighter', 'f-green', 'One call with three numbers. The module calculates in its own memory.'], ['slice()', 'brighter', 'f-green', 'Copy the result out again.']].map(([a, m, c, t], i) => [t, `${T(180, 24, a, 'd-bold d-mid')}<rect class="f-grey" x="8" y="48" width="344" height="42" rx="6"/><rect class="${c}" x="120" y="50" width="150" height="38" rx="4"/>${m ? T(195, 74, m, 'd-text d-small d-mid') : ''}${T(122, 110, '1024', 'd-dim d-small d-mid')}${i === 3 ? A('M195 92 V130') : i === 1 ? A('M195 30 V48') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'The whole way',
        intro: 'Set how much data there is and how much there is to calculate for each megabyte.',
        markup: `<div class="demo-controls"><label>Megabytes <input type="range" class="wy-m" min="1" max="100" value="48"></label><label>Calculation in JavaScript, ms per MB <input type="range" class="wy-c" min="0.2" max="20" step="0.2" value="1.6"></label><label><input type="checkbox" class="wy-s"> SIMD</label></div><div class="demo-stage"><p>JavaScript: <b class="wy-j"></b></p><p>Wasm: <b class="wy-w"></b></p></div><p class="demo-readout wy-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const m = +$('.wy-m').value, c = +$('.wy-c').value, js = m * c, copy = m * .48, calc = js * ($('.wy-s').checked ? .17 : .64), w = copy + calc; G.put($('.wy-j'), js.toFixed(0) + ' ms'); G.put($('.wy-w'), w.toFixed(0) + ' ms (copying ' + copy.toFixed(0) + ', calculating ' + calc.toFixed(0) + ')'); const f = js / w; G.put($('.wy-r'), m + ' MB, ' + c + ' ms per MB: ' + (js < 8 ? 'nobody would notice this anyway.' : f < .95 ? 'JavaScript is quicker.' : f < 1.3 ? 'practically the same. Not worth the effort.' : 'Wasm is ' + f.toFixed(1) + ' times as quick.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'With little arithmetic per byte the copying wins. With much of it the calculation counts.'
      },
      {
        title: 'Wasm, a worker, or neither?',
        intro: 'What do you suggest?',
        markup: `<div class="demo-stage"><b class="wn-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Neither</button><button type="button" data-a="1">Worker with JavaScript</button><button type="button" data-a="2">Wasm in a worker</button><button type="button" class="wn-n">Next</button></div><p class="demo-readout wn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['Neither.', 'A worker with JavaScript.', 'Wasm in a worker.']; const Q = [['Open an SQLite file in the browser', 2, 'SQLite is finished in C. Nobody writes it anew.'], ['A form with 20 fields is slow', 0, 'That is the DOM and React. Look at the renderings.'], ['Sorting 300,000 rows makes the page jerk', 1, 'It should only happen beside the page.'], ['Cut a video in the browser', 2, 'Finished codecs, and enormous arithmetic.'], ['A sum over 200 numbers', 0, 'That is finished in microseconds.'], ['Search through 80 MB of JSON', 1, 'Text and objects would have to go over the border. A worker is enough.']]; let at = 0;
          const draw = () => { G.put($('.wn-q'), Q[at][0]); G.put($('.wn-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wn-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + ' ') + w); });
          $('.wn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: '"The page jerks" is mostly a question of the thread, and not of the language.'
      }
    ],
    prereqs: [['web-workers-offscreencanvas', 'work beside the page'], ['performance-basics', 'measuring before improving'], ['security-headers-csp', 'the header that says what may run']],
    related: ['web-workers-offscreencanvas', 'performance-basics', 'security-headers-csp', 'supply-chain-third-party-sri', 'streams-api-streaming-fetch'],
    staff: [
      'Ask who will repair the second language in two years.',
      'Measure from the press to the first result with an empty cache.',
      'Keep the JavaScript version as a reference and a way back.',
      'Treat a `.wasm` file like any foreign code, glue included.'
    ],
    sources: [
      ['MDN: WebAssembly concepts', 'https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts'],
      ['MDN: WebAssembly.instantiateStreaming()', 'https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static'],
      ['MDN: WebAssembly.Memory.grow()', 'https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Memory/grow'],
      ['MDN: CSP script-src, wasm-unsafe-eval', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src'],
      ['Web features: WebAssembly SIMD', 'https://web-platform-dx.github.io/web-features-explorer/features/wasm-simd'],
      ['web.dev: WebAssembly feature detection', 'https://web.dev/articles/webassembly-feature-detection'],
      ['WebAssembly: feature status', 'https://webassembly.org/features']
    ],
    portal: {
      good: ['WebAssembly is a second machine beside JavaScript with its **own memory**, and only numbers cross the border. Measure the **whole way**: loading, copying in, calculating, copying out. Often it is a draw. Good reasons: finished code (SQLite, codecs), much arithmetic with few calls, SIMD. Not for the DOM, JSON or small texts.', 'It runs on the **calling thread**, so put it in a worker. `memory.grow` empties all old views: make a new `Uint8Array` before each use. The memory never shrinks, so end the worker. Server: `Content-Type: application/wasm`. CSP: `\'wasm-unsafe-eval\'`, never `\'unsafe-eval\'`. Keep the JavaScript version for comparing.'],
      code: { lang: 'js', tags: ['webassembly', 'performance', 'worker', 'memory'], src: "// worker.js: load once, ONE call for the whole picture\nlet loading;\nconst open = () => loading ??= WebAssembly\n  .instantiateStreaming(fetch('/filter.a1b2.wasm'))                  // needs application/wasm\n  .then(({ instance }) => instance.exports)\n  .catch(error => { loading = undefined; throw error; });            // may be tried again\n\nself.onmessage = async ({ data: { id, pixels, by } }) => {\n  const { memory, reserve, brighten } = await open();\n  const at = reserve(pixels.length);                                 // the memory may grow here\n  new Uint8Array(memory.buffer, at, pixels.length).set(pixels);      // so make the view only now\n  brighten(at, pixels.length, by);\n  const result = new Uint8Array(memory.buffer, at, pixels.length).slice();\n  self.postMessage({ id, result }, [result.buffer]);\n};" }
    }
  });
})();
