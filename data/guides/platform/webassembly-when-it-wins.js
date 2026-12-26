(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four stations, the active one coloured, what is there right now below it.
  const st = [['the page', 14], ['the worker', 193], ['the memory', 372], ['the module', 551]];
  const fr = (at, what, got, line, c = 'f-yellow', k = 'd-dim', kw = R) => `${st.map(([n, x], i) => `${B(x, 14, 155, 42, i === at ? c : 'f-grey', [n, i === at ? 'd-bold d-small' : R])}${i < 3 ? A(`M${x + 155} 35 H${x + 175}`) : ''}`).join('')}${B(14, 74, 692, 46, c, [what, kw])}${T(14, 146, got, R)}${T(360, 176, line, k + ' d-small d-mid')}`;

  registerGuide('webassembly-when-it-wins', {
    schema: 2,
    id: 'webassembly-when-it-wins', track: 'platform', order: 5, level: 'Hard',
    title: 'WebAssembly: what it is, when it wins, and how to ship it',
    concepts: ['platform', 'performance', 'bundling', 'security'],
    verified: '2026-12-26',
    goal: 'At the Stonebeck herbarium, Aldous scans pages with pressed flowers. Beside them are notes in pencil, a hundred years old and almost invisible. A button is to make them darker. In JavaScript this takes 72 milliseconds for one page. Lucinda says: "Do it in WebAssembly, that is faster." Quillon does it, measures the whole way, and gets 69 milliseconds. Three milliseconds, for a second language in the project. A week later it is 35, thanks to something that JavaScript does not have at all. By the end of this guide you will know what WebAssembly is, how to tell beforehand whether it is worth it, and how to deliver it without freezing the page.',
    question: ['Somebody suggests rewriting a slow part of your page in WebAssembly. How do you find out whether that helps, and what do you have to look out for if you do it?'],
    ask: [
      'What is in a `.wasm` file, and **who** runs it?',
      'The calculation is twice as fast, and the whole is **not** faster. Where did the time go?',
      'Does WebAssembly run beside the page, so that nothing **freezes**?',
      'What do the server and the security header have to allow?'
    ],
    plain: 'A browser can run a second kind of program besides JavaScript, one that is made from languages like C or Rust. When is that a good idea?',
    expects: [
      'That you **measure** first, the entire way and not only the calculation.',
      'That you know the cost of the **border**: copying and converting.',
      'That it runs on the **same thread** as whoever calls it.',
      'That you can name good reasons: existing code, much arithmetic, even speed.',
      'That you know the delivery: header, CSP, size, memory.'
    ],
    words: [
      ['WebAssembly', 'A compact form for programs, which all browsers can run. Also called Wasm.'],
      ['Module', 'The content of a `.wasm` file: functions, ready-made, but not yet started.'],
      ['Compiler', 'A program that turns C, C++, Rust or Go into such a file.'],
      ['Memory', 'One long row of bytes that belongs to the module. JavaScript can read it and write to it.'],
      ['Border', 'Between JavaScript and the module. Only numbers get across directly.'],
      ['Page (of memory)', '64 kilobytes. The memory grows in such steps.'],
      ['View', 'A `Uint8Array` that looks at the memory of the module.'],
      ['SIMD', 'One instruction that calculates with 16 numbers at the same time.'],
      ['Trap', 'The module does something forbidden, and the browser stops it with an error.'],
      ['Worker', 'A second thread. What runs there does not freeze the page.'],
      ['`wasm-unsafe-eval`', 'The entry in the security header that permits WebAssembly, and only that.']
    ],
    prereqs: [['web-workers-offscreencanvas', 'work beside the page, and how data gets there'], ['performance-basics', 'measuring before improving'], ['security-headers-csp', 'the header that says what may run']],
    analogy: {
      title: 'the workshop across the river',
      paras: [
        'You own a small joinery. On the other side of the river there is a workshop with enormous machines. They plane a board four times as fast as you do. So you load the board onto the ferry, cross over, have it planed, and bring it back. For one board you have lost time. The planing was never the problem. The ferry was.',
        'It is worth it in two cases. If you bring a whole lorry of wood, and fetch finished cupboards. Or if they can do something over there that you cannot do at all, and that somebody has perfected over twenty years. What is never worth it: going across for each single nail. And one more thing: if you stand at the machine and watch, your shop is closed in the meantime. Somebody else should go.'
      ]
    },
    figures: [
      {
        id: 'speed', viewBox: '0 0 720 220', title: 'One page, 48 million bytes, four ways',
        desc: 'JavaScript in place: 72 milliseconds. C as WebAssembly: 46 for the calculation and 23 for copying, together 69. C with automatic SIMD: 42 and 23, together 65. C with SIMD by hand: 12 and 23, together 35.',
        caption: 'Measured with Node 24 on one computer, the middle of five runs. Other computers give other numbers. Measure your own case.',
        svg: `${[['JavaScript', 72, 0, '72 ms'], ['C', 46, 23, '69 ms'], ['C, SIMD by the compiler', 42, 23, '65 ms'], ['C, SIMD by hand', 12, 23, '35 ms']].map(([n, a, b, t], i) => `${T(14, 34 + i * 44, n, R)}<rect class="${i ? 'f-green' : 'f-blue'}" x="220" y="${16 + i * 44}" width="${a * 5.4}" height="28" rx="4"/>${b ? `<rect class="f-orange" x="${222 + a * 5.4}" y="${16 + i * 44}" width="${b * 5.4}" height="28" rx="4"/>` : ''}${T(236 + (a + b) * 5.4, 35 + i * 44, t, 'd-bold d-small')}`).join('')}${T(220, 206, 'orange: copying the page in and out', S)}`
      },
      {
        id: 'border', viewBox: '0 0 720 200', title: 'The two sides',
        desc: 'On the left JavaScript with the picture, strings, objects and the DOM. On the right the module with its functions. Between them the memory, one row of bytes. Numbers go across directly. The picture has to be copied into the memory. Strings have to be turned into bytes. The DOM does not get across at all.',
        caption: 'A call costs only a few nanoseconds. What is expensive is everything that has to be packed first.',
        svg: `${B(14, 20, 200, 150, 'f-blue', ['JavaScript', 'd-bold d-small'], ['picture, strings', S], ['objects, DOM', S])}${B(270, 60, 180, 70, 'f-yellow', ['the memory', 'd-bold d-small'], ['07 a3 ff 12 40 ...', M])}${B(506, 20, 200, 150, 'f-green', ['the module', 'd-bold d-small'], ['functions', S], ['made from C or Rust', S])}${A('M214 95 H266')}${A('M450 95 H502')}${A('M214 34 H502')}${T(360, 28, 'numbers: directly', 'd-good d-small d-mid')}${T(360, 156, 'pictures, texts: pack and unpack', 'd-warn d-small d-mid')}${T(360, 188, 'DOM: only by asking JavaScript', 'd-dim d-small d-mid')}`
      },
      {
        id: 'grow', viewBox: '0 0 720 184', title: 'When the memory grows, old views are empty',
        desc: 'Before: the memory has 2 pages, and a view shows 100 bytes in it. After grow: the memory has 3 pages. The old view has length 0. A new view has to be made.',
        caption: 'No error appears. The old view just has length 0, and writing into it does nothing.',
        svg: `${T(14, 24, 'before', S)}${B(14, 34, 110, 40, 'f-yellow', ['page 1', R])}${B(128, 34, 110, 40, 'f-yellow', ['page 2', R])}${B(14, 110, 150, 40, 'f-green', ['view: 100 bytes', R])}${A('M89 110 V78')}${A('M256 70 H330')}${T(293, 60, 'grow(1)', M + ' d-mid')}${T(350, 24, 'afterwards', S)}${B(350, 34, 110, 40, 'f-yellow', ['page 1', R])}${B(464, 34, 110, 40, 'f-yellow', ['page 2', R])}${B(578, 34, 110, 40, 'f-orange', ['page 3', R])}${B(350, 110, 170, 40, 'f-red', ['old view: 0 bytes', R])}${B(536, 110, 170, 40, 'f-green', ['new view: right', R])}${A('M621 110 V78')}`
      },
      {
        id: 'thread', viewBox: '0 0 720 190', title: 'WebAssembly does not run "in the background"',
        desc: 'Above: the page calls the module itself. During the calculation the page is frozen: no scrolling, no typing. Below: a worker calls the module. The page keeps going, and gets the result as a message.',
        caption: 'In the test, a clock was to tick every millisecond. During the direct call: 0 ticks. With the worker: 83.',
        svg: `${T(14, 24, 'the page calls', R)}${B(14, 34, 150, 38, 'f-blue', ['page runs', R])}${B(168, 34, 360, 38, 'f-red', ['frozen', R])}${B(532, 34, 174, 38, 'f-blue', ['page runs', R])}${T(14, 108, 'a worker calls', R)}${B(14, 118, 692, 28, 'f-blue', ['page runs', R])}${B(168, 152, 360, 28, 'f-green', ['worker calculates', R])}`
      },
      {
        id: 'when', viewBox: '0 0 720 206', title: 'Worth it or not',
        desc: 'Left, worth it: there is good code already, such as a codec, a database, a drawing engine. Much arithmetic on much data. Time has to be even. Right, not worth it: changing the DOM. Many small texts. A little calculation. JSON.',
        caption: 'The most frequent good reason is not speed. It is code that exists and has been tested for years.',
        svg: `${B(14, 14, 338, 34, 'f-green', ['worth a trial', 'd-bold d-small'])}${['finished code: codec, database, PDF', 'much arithmetic, much data, few calls', 'whole 64-bit numbers', 'the first run must be as fast as the tenth'].map((t, i) => B(14, 54 + i * 36, 338, 30, 'f-grey', [t, R])).join('')}${B(368, 14, 338, 34, 'f-red', ['rather not', 'd-bold d-small'])}${['changing the page, forms, lists', 'many small texts back and forth', 'reading JSON', 'what takes 5 ms today'].map((t, i) => B(368, 54 + i * 36, 338, 30, 'f-grey', [t, R])).join('')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 190', title: 'One scanned page, there and back',
      desc: 'Seven frames with the stations page, worker, memory and module. 1: press. 2: load the module. 3: make room. 4: copy in. 5: calculate. 6: copy out. 7: show.',
      svg: `<g class="step-frame" data-caption="Step 1: Aldous presses the button. The page sends the picture to the worker and goes on: one can scroll, type, and press something else.">${fr(0, 'brighten(page 212)', '48 million bytes, sent as a message', 'the page itself does not calculate', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 2: the first time, the worker fetches the module. It has 744 bytes and is translated while it is still arriving. The second time it is there already.">${fr(1, 'instantiateStreaming(fetch(&quot;brighten16.wasm&quot;))', 'only once, no matter how many pages', 'the header must say application/wasm', 'f-green', 'd-dim', M)}</g>
        <g class="step-frame" data-caption="Step 3: the memory of the module is much too small at first. It grows by as many pages as are needed. All views that existed until now are empty from here on.">${fr(2, 'memory.grow(732)', '732 pages of 64 kilobytes', 'it will never get smaller again', 'f-orange', 'd-warn', M)}</g>
        <g class="step-frame" data-caption="Step 4: a new view, and the picture is copied into the memory. The module can only see what lies in there.">${fr(2, 'room.set(pixels)', 'about 7 milliseconds', 'this is the ferry', 'f-yellow', 'd-dim', M)}</g>
        <g class="step-frame" data-caption="Step 5: one call. What goes across the border are four numbers: where, how many, how dark, how strong. Then 48 million bytes are calculated without coming back once.">${fr(3, 'brighten(at, 48000000, 40, 110)', 'about 12 milliseconds, 16 bytes at a time', 'one call for everything, not one per pixel', 'f-green', 'd-good', M)}</g>
        <g class="step-frame" data-caption="Step 6: copy out. The result must not stay in the memory, since the next page will be written over it.">${fr(2, 'room.slice()', 'about 15 milliseconds', 'more than the calculation itself', 'f-yellow', 'd-dim', M)}</g>
        <g class="step-frame" data-caption="Step 7: the worker hands the result to the page without copying it again. The pencil can be read: gathered on the north slope, June 1911.">${fr(0, '&quot;gathered on the north slope, June 1911&quot;', 'the page was never frozen', 'when Aldous is finished, the worker is ended and the memory is free', 'f-blue', 'd-good')}</g>`
    }],
    bigPicture: [
      'A `.wasm` file contains a program in a compact form. It is not written by hand. A compiler makes it from C, C++, Rust or Go. The browser translates it into instructions for your processor, and runs it in the same closed box as JavaScript: no files, no network, no other tabs. It cannot do anything that your page may not do.',
      { figure: 'border' },
      'So it is not a "faster JavaScript". It is a second machine next to it, with a memory of its own. JavaScript has become very fast for ordinary loops. The question is therefore never "which language is faster?" but "what does the whole way cost, there and back?"'
    ],
    stepsIntro: ['Quillon builds the button for the herbarium. The C code of this guide was really translated, with clang, and has nine tests: all versions give the same picture, the memory grows, the worker keeps the page free. They run in Node 24, which has the same engine as Chrome. It was not tried in a browser, and what is said about the CSP comes from the documentation.'],
    steps: [
      {
        title: 'write it in JavaScript first',
        body: [
          'Always, even if you are certain. You need it to compare, you need it to check the result, and quite often it is good enough. 72 milliseconds for 48 million bytes is not slow. If that happens once, on a press of a button, you are finished here.',
          { figure: 'when' },
          'Then look where the time really goes. If the page is slow because it draws 5,000 rows, no module in the world helps. The time is in the layout, and WebAssembly cannot touch the DOM.'
        ]
      },
      {
        title: 'measure the whole way',
        body: [
          { figure: 'speed' },
          'The first version in C needed 46 milliseconds instead of 72. In a presentation that would be "36 per cent faster". But the picture has to get into the memory of the module and out again, and that costs 23. Together: 69.',
          'Only SIMD brought something. The processor can calculate with 16 bytes at once, and JavaScript has no way of saying so. The compiler tries it by itself with `-msimd128`, and that brought little here. With the instructions written by hand it became 12, and 35 with the copying.',
          'Three things follow from this. Give the number with the copying. Do not expect a miracle from changing the language. And if you go across, use what only exists over there.'
        ]
      },
      {
        title: 'go across rarely, and with much',
        body: [
          { stepper: 'way' },
          'It is often said that the call itself is slow. In the measurement it took two to three billionths of a second. That was true years ago and is no longer the point. What costs is the **packing**. The module knows only numbers. A string has to be written into the memory as bytes, an object field by field.',
          'With 300,000 short words, each packed singly, JavaScript took 17 milliseconds and the module 29. For large 64-bit numbers it was the other way round: 32 against 6, since JavaScript needs `BigInt` for these.',
          'So the interface should be coarse: one call for a page, not one per pixel. If you can, leave the data over there. Whoever applies five filters copies in once, calls five times, and copies out once.'
        ]
      },
      {
        title: 'be careful with the memory',
        body: [
          { figure: 'grow' },
          'The memory is one row of bytes, and you decide where things go. `__heap_base` says from where on it is free. Before each large picture, check whether there is enough room, and let it grow.',
          'And then the trap: growing makes all old views empty. Whoever creates `new Uint8Array(memory.buffer)` once at the beginning and keeps it, writes into nothing after the first large picture. No error, just a black page. So make the view directly before use, always **after** growing.',
          'The second one: memory only grows. If Aldous opens one gigantic scan, the module keeps that size until the end. The only way of giving it back is to throw the module away, and the simplest way of doing this is to end the worker.'
        ]
      },
      {
        title: 'put it in a worker',
        body: [
          { figure: 'thread' },
          'WebAssembly runs on the thread that calls it. If the page calls it, the page stands still until it has finished. Faster, but frozen all the same. 35 milliseconds may just pass. A film that is being converted does not.',
          '`darkroom` hides the worker behind a function that returns a promise. Each question gets a number, so that the answers find the right one. The result is handed over with `[out.buffer]` and not copied. You can do the same on the way there, if the page no longer needs the picture afterwards.',
          'Think of the end too: if the worker crashes or is closed, all open promises must be rejected. Otherwise somebody waits for ever.'
        ]
      },
      {
        title: 'deliver it properly',
        body: [
          '`instantiateStreaming` translates while the file is arriving. For this, the server has to send `Content-Type: application/wasm`. In the test with the wrong header it refused with a `TypeError`. `scanner` looks at the header first, and takes the slower way if it has to. Repair the server all the same.',
          'With a strict security header, the browser refuses to translate the module. The right entry is `\'wasm-unsafe-eval\'` in `script-src`. It permits WebAssembly and nothing else. `\'unsafe-eval\'` works too, but it also permits `eval`, and with it you have opened a door that you did not need.',
          'Load the module when somebody needs it, not at the start. Ours has 744 bytes, because there is nothing around it. A finished library has one to several megabytes. Compress it with Brotli, give it a name with a fingerprint, and let it be kept for a long time.',
          { callout: { kind: 'version', paras: ['SIMD has been in all browsers since Safari 16.4 (March 2023). Several threads with shared memory need the two headers COOP and COEP, which can break embedded foreign content. The shortcut for passing strings, "string builtins", is in Chrome 130 and Firefox 134, but not in Safari yet (December 2026).'] } }
        ]
      },
      {
        title: 'check that it calculates the same',
        body: [
          'Now there are two versions, and they have to agree. The test compares them for all lengths from 0 to 40 and for extreme settings. That was necessary: the fast version works with 16-bit numbers, and with a strength above 257 these overflow. JavaScript is right there, and the module produces dots. So `scanner` refuses such values, with a message.',
          'If the module reads outside its memory, the browser stops it. That is called a trap, and the page goes on. But this protects the page from the module, and not the module from itself. **Inside** the memory, a mistake in C can overwrite your own data, and nobody notices. So what applies to C elsewhere applies here too: check lengths, and update the library.',
          { table: { title: 'Which way for which task', head: ['Task', 'Take', 'Because'], rows: [
            ['A loop over a few thousand numbers', 'JavaScript', 'No border, no second language'],
            ['A filter for pictures', 'CSS, canvas or WebGL first', 'The graphics card is faster still'],
            ['Reading an unusual format', 'A finished module', 'Years of work, tested'],
            ['A database in the browser', 'SQLite as WebAssembly', 'It exists'],
            ['A long calculation', 'Worker, with either', 'The thread matters more than the language'],
            ['A slow list', 'Fewer DOM elements', 'WebAssembly cannot help']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, "it is nearly as fast as native code" is the answer that everybody gives. Give the other one: "In my measurement the plain C version was just as fast as JavaScript, once I counted the copying." Then explain when it is different. This shows that you have done it.',
      'And name an example of finished code: SQLite, a video converter, a drawing engine such as the one in Figma. That is where WebAssembly has changed the web. Not with loops.'
    ],
    staffIntro: 'A staff-level answer adds four things: who looks after it, what it costs in start-up, how one gets rid of it again, and what it means for security.',
    staffPoints: [
      { title: 'A second language in the house', body: [
        'The button was finished in a week. But from now on, the build needs a compiler in the right version, on every computer and in CI. Errors arrive as `wasm-function[214]` without a line number, unless you keep the debugging information separately. And Quillon is the only one who can read C. Ask before the decision: who repairs this in two years? With a finished module from a maintained project the answer is easy. With forty lines of your own that save 37 milliseconds, it often is not.',
        { callout: { kind: 'staff', paras: ['Write the decision down with the number that justified it: "35 instead of 72 milliseconds, on a computer of the reading room, page of 48 MB." And with a date for looking at it again. JavaScript engines get faster, and one day the reason may be gone. Then you may delete it, and that will be a good day.'] } }
      ] },
      { title: 'The first run counts', body: [
        'A module of three megabytes has to be loaded, translated and started before anything happens. On a telephone that can take seconds. If somebody uses the function once per visit, this is most of the time. So measure it separately: from the press to the first result, with an empty cache. What helps: load it as soon as the mouse points at the button, split large modules, and show that something is happening. Browsers can also keep the translated form, if the file comes from the cache with `instantiateStreaming`.'
      ] },
      { title: 'A way back', body: [
        'Keep the JavaScript version, at least for a while. It is the reference in the tests. It steps in if the module does not load, because a company\'s header forbids it or an old browser does not know SIMD. And it makes a comparison possible: give half of the people one, half the other, and look at real times on real devices. Your computer is not the one in the reading room.'
      ] },
      { title: 'Foreign code in a file nobody can read', body: [
        'A `.wasm` file in a package is a black box. In a review nobody sees what is in it. The box is closed: without your help it reaches neither the network nor the DOM. But the JavaScript around it, the so-called glue code, is ordinary code with all rights. So treat both like any other dependency: from a known source, with a fixed version and a fingerprint, best built by yourself from the source. And watch out for security holes in the C library inside. The tools that check your packages often do not see that there is an old version of an image library in there.'
      ] }
    ],
    walks: [
      { label: 'brighten.c: the simple version', lang: 'c',
        code: `// Makes faint pencil visible: takes away the dark, stretches the rest.
__attribute__((export_name("brighten")))
void brighten(unsigned char *p, int n, int dark, int gain) {   // gain 64 = leave it as it is
  for (int i = 0; i < n; i++) {
    int v = p[i] - dark;
    v = v < 0 ? 0 : (v * gain) >> 6;
    p[i] = v > 255 ? 255 : v;
  }
}`,
        notes: [
          'Translated with `clang --target=wasm32 -O3 -nostdlib -Wl,--no-entry -Wl,--export=__heap_base`. This gives a file of 302 bytes.',
          '`export_name` says what the function is called on the other side.'
        ] },
      { label: 'brighten16.c: sixteen at a time', lang: 'c',
        code: `// The same, sixteen pixels at a time. Only right as long as 255 * gain fits into 16 bits.
#include <wasm_simd128.h>

__attribute__((export_name("brighten")))
void brighten(unsigned char *p, int n, int dark, int gain) {
  v128_t d = wasm_i8x16_splat(dark), g = wasm_i16x8_splat(gain);
  int i = 0;
  for (; i + 16 <= n; i += 16) {
    v128_t v = wasm_u8x16_sub_sat(wasm_v128_load(p + i), d);       // never below 0
    v128_t a = wasm_u16x8_extend_low_u8x16(v), b = wasm_u16x8_extend_high_u8x16(v);
    a = wasm_u16x8_shr(wasm_i16x8_mul(a, g), 6);
    b = wasm_u16x8_shr(wasm_i16x8_mul(b, g), 6);
    wasm_v128_store(p + i, wasm_u8x16_narrow_i16x8(a, b));         // never above 255
  }
  for (; i < n; i++) {                                             // the last few
    int v = p[i] < dark ? 0 : ((p[i] - dark) * gain) >> 6;
    p[i] = v > 255 ? 255 : v;
  }
}`,
        notes: [
          'Needs `-msimd128`. `sub_sat` and `narrow` stop at 0 and 255 by themselves, so the two comparisons disappear.',
          'The loop at the end takes care of the rest if the length cannot be divided by 16. Forgotten often, and only noticed with odd widths.'
        ] },
      { label: 'scanner.js: load, make room, call', lang: 'js',
        code: `// Loads the module once and hides its memory from everybody else.
const PAGE = 65536;
let loading;

async function open(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`The module is missing: \${res.status}\`);
  const ready = res.headers.get('content-type')?.startsWith('application/wasm')
    ? WebAssembly.instantiateStreaming(res)                  // compiles while it is arriving
    : WebAssembly.instantiate(await res.arrayBuffer());      // wrong header: slower, but it works
  return (await ready).instance.exports;
}

export function scanner(url) {
  loading ??= open(url).catch(e => { loading = undefined; throw e; });
  return loading.then(({ memory, __heap_base, brighten }) => ({
    brighten(pixels, dark, gain) {
      if (dark < 0 || dark > 255 || gain < 0 || gain > 257) throw new RangeError('dark 0 to 255, gain 0 to 257');
      const at = __heap_base.value, need = at + pixels.length - memory.buffer.byteLength;
      if (need > 0) memory.grow(Math.ceil(need / PAGE));
      const room = new Uint8Array(memory.buffer, at, pixels.length);   // AFTER growing, never before
      room.set(pixels);                                      // copy in
      brighten(at, pixels.length, dark, gain);               // one call for millions of pixels
      return room.slice();                                   // copy out
    }
  }));
}`,
        notes: [
          '`loading` keeps the promise, so that two calls at the same time load only once. After an error it is reset, and one can try again.',
          'Nobody outside sees the memory. That is on purpose: only one place has to know the rule with the views.'
        ] },
      { label: 'darkroom.js and worker.js: beside the page', lang: 'js',
        code: `// The page talks to this. The work happens in the worker.
export function darkroom(url, start = () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })) {
  let worker = null, next = 0;
  const waiting = new Map();
  const failAll = why => { for (const w of waiting.values()) w.reject(new Error(why)); waiting.clear(); };
  return {
    brighten(pixels, dark, gain) {
      if (!worker) {
        worker = start();
        worker.onmessage = ({ data: { id, out, error } }) => {
          const w = waiting.get(id); waiting.delete(id);
          error ? w?.reject(new Error(error)) : w?.resolve(out);
        };
        worker.onerror = () => { failAll('The worker has crashed'); worker.terminate(); worker = null; };
      }
      return new Promise((resolve, reject) => {
        waiting.set(++next, { resolve, reject });
        worker.postMessage({ id: next, url, pixels, dark, gain });
      });
    },
    // WebAssembly memory only grows. Ending the worker is what gives it back.
    close() { worker?.terminate(); worker = null; failAll('Closed'); }
  };
}

// ---- worker.js ----
import { scanner } from './scanner.js';

self.onmessage = async ({ data: { id, url, pixels, dark, gain } }) => {
  try {
    const out = (await scanner(url)).brighten(pixels, dark, gain);
    self.postMessage({ id, out }, [out.buffer]);            // hands it over, does not copy
  } catch (e) {
    self.postMessage({ id, error: e.message });
  }
};`,
        notes: [
          '`start` can be handed in. In the test a Node worker takes its place.',
          'Call `close` when the person leaves the view. The next call starts a new worker.'
        ] }
    ],
    demos: [
      {
        title: 'A real module',
        intro: 'This demo contains the 302 bytes of brighten.wasm. Eight grey values go through JavaScript and through the module.',
        markup: `<div class="demo-controls"><label>Take away dark <input type="range" class="wa-d" min="0" max="255" value="40"></label><label>Strength <input type="range" class="wa-g" min="0" max="257" value="110"></label><button type="button" class="demo-button wa-grow">Let the memory grow</button></div>
          <div class="demo-stage"><p class="wa-out"></p></div><p class="demo-readout wa-read" aria-live="polite"></p>`,
        css: '.wa-out{margin:0;font:13px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), from = [0, 30, 60, 90, 120, 160, 200, 255]; let w = null, first = null;
          try { const text = atob('AGFzbQEAAAABCAFgBH9/f38AAwIBAAQFAXABAQEFAwEAAgYPAn8BQYCIBAt/AEGAiAQLByMDBm1lbW9yeQIACGJyaWdodGVuAAALX19oZWFwX2Jhc2UDAQrTAQHQAQEFfwJAIAFBAUgNACABQQFxIQRBACEFAkAgAUEBRg0AIAFB/v///wdxIQZBACEFA0AgACAFaiIBQQAgAS0AACACayIHIANsQQZ1IghB/wEgCEH/AUgbIAdBAEgbOgAAIAFBAWoiAUEAIAEtAAAgAmsiASADbEEGdSIHQf8BIAdB/wFIGyABQQBIGzoAACAGIAVBAmoiBUcNAAsLIARFDQAgACAFaiIFQQAgBS0AACACayIFIANsQQZ1IgFB/wEgAUH/AUgbIAVBAEgbOgAACws='); w = new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(text, c => c.charCodeAt(0)))).exports; first = new Uint8Array(w.memory.buffer, w.__heap_base.value, 8); } catch { /* no WebAssembly here */ }
          const row = a => a.map(x => String(x).padStart(4)).join('');
          function show() { const d = +$('.wa-d').value, g = +$('.wa-g').value, js = from.map(p => Math.min(255, p < d ? 0 : ((p - d) * g) >> 6)); if (!w) { G.put($('.wa-out'), row(js)); return G.put($('.wa-read'), 'WebAssembly is not allowed or not available here, so only JavaScript was used.'); } const at = w.__heap_base.value, view = new Uint8Array(w.memory.buffer, at, 8); view.set(from); w.brighten(at, 8, d, g); const wasm = [...view]; G.put($('.wa-out'), `before      ${row(from)}\nJavaScript  ${row(js)}\nWebAssembly ${row(wasm)}`); G.put($('.wa-read'), `${js.join() === wasm.join() ? 'Both the same.' : 'DIFFERENT!'} Memory: ${w.memory.buffer.byteLength / 65536} pages. The view from the beginning has ${first.length} bytes.`); }
          $('.wa-d').addEventListener('input', show); $('.wa-g').addEventListener('input', show); $('.wa-grow').addEventListener('click', () => { if (w && w.memory.buffer.byteLength < 6e6) w.memory.grow(1); show(); }); show();
        },
        read: 'Let the memory grow once: the view from the beginning now has 0 bytes. The calculation still works, because it makes a new view each time.'
      },
      {
        title: 'Is it worth it?',
        intro: 'With the speeds measured for this guide. Set how much data there is, and how long loading the module takes.',
        markup: `<div class="demo-controls"><label>Data in MB <input type="range" class="wo-n" min="1" max="100" value="48"></label><label>Module <select class="wo-k"><option value="0.95">C</option><option value="0.26">C with SIMD by hand</option></select></label><label>Filters one after the other <input type="range" class="wo-f" min="1" max="8" value="1"></label><label>Loading in ms <input type="range" class="wo-l" min="0" max="300" step="10" value="0"></label></div>
          <div class="demo-stage"><p class="wo-out"></p></div><p class="demo-readout wo-read" aria-live="polite"></p>`,
        css: '.wo-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const n = +$('.wo-n').value, f = +$('.wo-f').value, k = +$('.wo-k').value, load = +$('.wo-l').value, js = n * 1.5 * f, calc = n * k * f, copy = n * .48, all = load + copy + calc, r = x => Math.round(x); G.put($('.wo-out'), `JavaScript   ${r(js)} ms\nWebAssembly  ${r(all)} ms = loading ${load} + copying ${r(copy)} + calculating ${r(calc)}`); G.put($('.wo-read'), all > js * .8 ? (all > js * 1.1 ? 'JavaScript wins.' : 'About the same. Not worth a second language.') : `WebAssembly wins, ${(js / all).toFixed(1)} times as fast.`); }
          for (const s of ['.wo-n', '.wo-k', '.wo-f', '.wo-l']) $(s).addEventListener('input', show); show();
        },
        read: 'Begin with C and 48 MB: a draw. Then more filters one after the other, with the data staying over there. Then 5 MB and 100 ms for loading.'
      }
    ],
    mistakes: [
      { wrong: '"WebAssembly is faster than JavaScript."', right: 'Sometimes. Plain C with copying was as fast as JavaScript here.' },
      { wrong: 'Measuring only the calculation.', right: 'The whole way: loading, copying in, calculating, copying out.' },
      { wrong: '"It runs in the background."', right: 'It runs on the thread that calls it. Put it in a worker.' },
      { wrong: 'Keeping one view of the memory for ever.', right: 'After growing it has length 0. Make it anew before each use.' },
      { wrong: 'One call per pixel, or per word.', right: 'One call for everything. The packing is what costs.' },
      { wrong: '`\'unsafe-eval\'` in the security header.', right: '`\'wasm-unsafe-eval\'` permits only WebAssembly.' },
      { wrong: 'Rewriting working JavaScript.', right: 'The best reason is finished code in another language.' }
    ],
    say: [
      'WebAssembly is a compact form for programs that a compiler makes from C, C++ or Rust. The browser runs it in the same closed box as JavaScript. It has a memory of its own, and only numbers get across the border directly.',
      'I would write it in JavaScript first and measure the whole way. In my example, the C version calculated faster, but with copying in and out it was a draw. It won only when I used SIMD, that is, something JavaScript does not have.',
      'It is worth it for finished code, such as SQLite or a codec, for much arithmetic with few calls, and for 64-bit numbers. Not for the DOM and not for many small texts.',
      'It runs on the thread that calls it, so I put it in a worker. The server sends `application/wasm`, so that it can be translated while arriving, and in the CSP I permit `wasm-unsafe-eval`. After growing the memory I make new views, and I end the worker to give the memory back.'
    ],
    follow: [
      ['Rust, C++, Go or something else?', 'Take the language in which the code already exists. If you begin anew, Rust is a good choice: small files, good tools for the border, and the compiler prevents many mistakes with memory. C and C++ have the largest stock of finished libraries. Go brings its entire runtime along, so even a small file has a megabyte or more, unless you take TinyGo. For people who only know TypeScript there is AssemblyScript, which looks similar but is a language of its own. Languages with a garbage collector, such as Kotlin and Dart, can now use that of the browser.'],
      ['Why not the graphics card?', 'For pictures, often the better idea. `filter: contrast(1.7)` in CSS costs nothing in development, and with WebGL or WebGPU each pixel is calculated in parallel. The price: the data has to get there and back too, and results can differ slightly between graphics cards. For the archive, where the same scan must always give the same picture, that spoke against it. If the picture is only to be **shown** and not stored, CSS would have been the right answer, and this guide would have been shorter.'],
      ['Can a module read my cookies?', 'No, not by itself. It sees its memory and the functions that you hand to it. If you hand it a function that sends something, it can send. That is why the JavaScript around it matters, since this has all the rights of the page. The box protects the page from mistakes in the module. It does not protect you from a package whose glue code is malicious.'],
      ['Is JavaScript not slow at first, until it is warm?', 'Yes, the engine begins with a slow version, watches, and then makes a fast one. If types change, it throws it away again. WebAssembly has fixed types, so its speed is more even. That matters for sound, for games, and wherever 16 milliseconds must never be exceeded. It is not entirely without warming up either: browsers first translate it quickly, and better in a second round. If even speed is your reason, look at the slowest runs, not at the average.'],
      ['When do I need several threads?', 'When one worker is not enough, and the work can be divided. Often it is simpler to start four ordinary workers, each with its own module and a quarter of the picture. Real threads in WebAssembly share one memory. For this the page needs the headers COOP and COEP, and then foreign content such as maps, payment forms or videos often no longer works without cooperation from the other side. So try the four workers first.']
    ],
    quiz: [
      ['The calculation takes 46 instead of 72 ms, the whole takes 69. Where is the rest?', 'In copying the picture into the memory of the module and out again.'],
      ['What can get across the border directly?', 'Numbers. Strings and pictures have to be written into the memory.'],
      ['You keep a view, and then the memory grows. What happens to it?', 'It has length 0. Writing into it does nothing, and there is no error.'],
      ['Does the page freeze during a long call?', 'Yes, if the page calls it. No, if a worker does.'],
      ['Which header does `instantiateStreaming` need?', '`Content-Type: application/wasm`. Otherwise it refuses with a `TypeError`.'],
      ['How do you give back the memory of a module?', 'It cannot shrink. End the worker in which it lives.'],
      ['What is the most frequent good reason for WebAssembly?', 'Finished, tested code in another language.']
    ],
    takeaways: [
      'JavaScript first, then measure.',
      'Count the ferry: copying in and out.',
      'One call with much, not many with little.',
      'It runs on the calling thread. Use a worker.',
      'New view after each growth.',
      'Memory never shrinks. End the worker.',
      '`application/wasm` and `wasm-unsafe-eval`.',
      'Finished code is the best reason.'
    ],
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
      good: [
        'WebAssembly is a second machine beside JavaScript, with its **own memory**; only numbers cross directly. Measure the **whole way**: 48 MB took 72 ms in JS, 46 + 23 ms copying in C (a draw), 12 + 23 with hand-written SIMD. Good reasons: finished code (SQLite, codecs), much arithmetic with few calls, 64-bit numbers. Not for the DOM, small strings or JSON.',
        'It runs on the **calling thread**: put it in a worker. `memory.grow` empties all old views, so make a new `Uint8Array` before each use; memory never shrinks, so end the worker. Server: `Content-Type: application/wasm` for `instantiateStreaming`. CSP: `\'wasm-unsafe-eval\'`, never `\'unsafe-eval\'`. Keep the JS version as reference and fallback.'
      ],
      code: { lang: 'js', tags: ['webassembly', 'performance', 'worker'], src: "// worker.js: load once, one call per picture\nlet loading;\nconst open = url => loading ??= WebAssembly.instantiateStreaming(fetch(url))   // needs application/wasm\n  .then(({ instance }) => instance.exports)\n  .catch(e => { loading = undefined; throw e; });                             // so it can be tried again\n\nself.onmessage = async ({ data: { id, url, pixels, dark, gain } }) => {\n  try {\n    const { memory, __heap_base, brighten } = await open(url);\n    const at = __heap_base.value, need = at + pixels.length - memory.buffer.byteLength;\n    if (need > 0) memory.grow(Math.ceil(need / 65536));\n    const room = new Uint8Array(memory.buffer, at, pixels.length);  // AFTER growing\n    room.set(pixels);                                               // copy in\n    brighten(at, pixels.length, dark, gain);                        // one call for everything\n    const out = room.slice();                                       // copy out\n    self.postMessage({ id, out }, [out.buffer]);                    // hand over\n  } catch (e) { self.postMessage({ id, error: e.message }); }\n};" }
    }
  });
})();
