(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('esm-cycles-tdz-prod', {
    schema: 3,
    id: 'esm-cycles-tdz-prod',
    track: 'js',
    order: 28,
    level: 'Hard',
    title: '"Cannot access X before initialization" only in the production build: ESM cycles and evaluation order',
    concepts: ['javascript', 'esm', 'bundlers', 'tdz'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain in which order files run, why two files that import each other can crash, and why this sometimes only happens in the finished version.',
    ask: ['Does it crash **only** in the finished version, or also while developing?', 'Do several pages share the code?', 'Are there `index.js` files that pass everything on?', 'Is the message readable, or are the names shortened?'],
    plain: 'While developing everything works. The tests are green. After the release the page is white: `Cannot access \'P\' before initialization`. There is no `P` anywhere in your code. What has happened?',
    start: {
      know: 'You know `import` and `export`, and that a `const` may not be read before its line.',
      need: 'If file A imports file B, and B imports A, one of the two must run **first**, although it needs the other. Usually it goes well. Which one it is can change through the build.'
    },
    words: [
      ['Module graph', 'The map of who imports whom.'], ['Import cycle', 'A circle in this map.'], ['Linking', 'First all imports are connected.'], ['Evaluation', 'Then the files run.'], ['Live binding', 'An import is a connection, not a copy.'], ['Dead zone', 'A `const` exists, but its line has not run yet.'], ['Top-level read', 'Reading an import immediately when the file runs.'], ['Entry', 'The file where it begins.'], ['Leaf module', 'A file that imports nothing.'], ['Barrel file', 'An `index.js` that only passes things on.'],
      ['Base class', 'The class behind extends. It is read immediately when the file runs.']
    ],
    big: [
      { figure: 'circle' },
      { ordered: ['In which order files run.', 'What happens in a circle.', 'What survives and what does not.', 'Why only in the finished version.', 'How you find circles.', 'How you break one up for good.'] }
    ],
    lesson: [
      {
        title: 'First connect, then run',
        body: [
          { word: ['Module graph', 'Beginning with the first file, the browser follows all imports and draws a map.'] },
          { word: ['Linking', 'Then it connects each import with its export. At this moment **nothing** has run yet. A `const` exists, but has no value.'] },
          { word: ['Evaluation', 'Only then do the files run, each one exactly once. The rule: **first what I need, then I myself**.'] },
          { play: { id: 'order', title: 'Try it: in which order?', js: "const imports = {\n  main:  ['cart', 'header'],\n  cart:  ['price', 'api'],\n  header: ['api'],\n  price: [], api: [],\n};\n\nconst done = new Set(), order = [];\nfunction run(file) {\n  if (done.has(file)) return;      // every file only once\n  done.add(file);\n  imports[file].forEach(run);      // first what it needs\n  order.push(file);                // then the file itself\n}\nrun('main');\nconsole.log(order.join(' > '));", task: 'Swap `cart` and `header` in main. What changes in the order, and what does not?' } },
          { think: { q: 'Which file always runs last?', a: 'The one where it begins, the entry. It has to wait for all the others.' } }
        ]
      },
      {
        title: 'What happens in a circle?',
        body: [
          { word: ['Import cycle', 'A needs B, and B needs A. The rule "first what I need" cannot be kept for both. The browser notices that A is already on its way, does not wait, and lets B run first.'] },
          { stepper: 'cycle' },
          { word: ['Live binding', 'An import is a connection to the variable in the other file, not a copy. So it does no harm if it has no value **yet**, as long as nobody reads it too early.'] },
          { word: ['Top-level read', 'It only becomes critical if B reads something from A **immediately while running**, and not only later in a function:'] },
          { lines: { title: 'b.js runs before a.js', lang: 'js', rows: [
            ["import { RATE } from './a.js';", 'Fine. Only connected.'],
            ['export const tax = n => n * RATE;', 'Fine. Is only read when someone calls it.'],
            ['export const table = [100, 200].map(n => n * RATE);', 'Crash: read at once, and a.js has not run yet.']
          ] } },
          { think: { q: 'A colleague says: "Circles are forbidden in JavaScript." True?', a: 'No. They are allowed and often harmless. They are like a loose step: nothing happens for a long time, until someone steps on it.' } }
        ]
      },
      {
        title: 'What survives?',
        body: [
          { word: ['Dead zone', 'It depends on what kind of export you read too early:'] },
          { table: { title: 'Read too early', head: ['Export', 'Result'], rows: [
            ['`export const`, `let`, `class`', 'error'],
            ['`export default {…}`', 'error'],
            ['`export function f() {}`', 'works: is complete from the beginning'],
            ['`export var`', '`undefined`']
          ] } },
          { play: { id: 'kinds', title: 'Try it: the same in one file', js: "const attempt = f => { try { return f(); } catch (e) { return e.name; } };\n\nconsole.log('const   ', attempt(() => RATE));\nconsole.log('class   ', attempt(() => new Cart()));\nconsole.log('function', attempt(() => tax(100)));\nconsole.log('var     ', attempt(() => old));\n\nconst RATE = 0.18;\nclass Cart {}\nfunction tax(n) { return typeof n; }\nvar old = 1;", task: 'Let `tax` use `RATE`. Does the third line still survive?' } },
          'So "just make a `function` out of it" helps only sometimes. If this function itself reads a `const` that is not ready, it crashes there.',
          { think: { q: 'In the finished version it says `Cannot read properties of undefined` instead. Can this be the same mistake?', a: 'Yes. Some tools turn `const` into `var` while building. Then there is no clear error, but a silent `undefined`.' } },
          '**The most frequent victim is `extends`.** A class line looks as if it only described something. But `class Cart extends Base` has to **read** `Base` at once, when the file runs:',
          { word: ['Base class', 'It must be finished before the line with `extends`. So `extends` is a top-level read, although you see no call and no brackets.'] },
          { lines: { title: 'A circle through a base class', lang: 'js', rows: [
            ["import { Dialog } from './dialog.js';", 'In `base.js`. The base class wants to open a dialog.'],
            ['export class Base { ask() { return new Dialog(); } }', 'Harmless: `Dialog` is only read when someone calls `ask`.'],
            ["import { Base } from './base.js';", 'In `dialog.js`.'],
            ['export class Dialog extends Base {}', 'Dangerous: reads `Base` at once.']
          ] } },
          'If you enter at `dialog.js`, `base.js` runs first, and everything is fine. If you enter at `base.js`, then `dialog.js` runs first, and `Base` is still in the dead zone.',
          { table: { title: 'Two messages, one cause', head: ['Message', 'When'], rows: [['`Cannot access \'Base\' before initialization`', 'ES modules, or a build that keeps `const` and `class`'], ['`Class extends value undefined is not a constructor or null`', 'CommonJS, or a tool that made `var` out of it']] } },
          { play: { id: 'ext', title: 'Try it: both messages', task: 'Which of the two tells you more clearly what to do?', js: "const attempt = f => { try { f(); } catch (e) { console.log(e.message); } };\n\nattempt(() => {\n  class Dialog extends Base {}\n  class Base {}\n});\n\nattempt(() => {\n  class Dialog extends OldBase {}\n  var OldBase = class {};\n});" } },
          'The repair is the same as always: the base class knows nothing about its children. If it needs a dialog, someone hands it over as an argument.'
        ]
      },
      {
        title: 'Why only in the finished version?',
        body: [
          { word: ['Entry', 'Which file of a circle runs first depends on **where one enters it**. And here development and build differ:'] },
          { table: { title: 'Who enters where?', head: ['', 'Entrance'], rows: [
            ['developing', 'each page begins with its own file'],
            ['test', 'each test file, often directly at one part'],
            ['finished', 'the shared code is in **one** file with **one** order for all pages']
          ] } },
          'If two pages enter the same circle from different sides, one order cannot suit both. While developing, each had its own.',
          { demo: 0 },
          'Added to this are the shortened names: from `PRICES` comes `P`. That is why you do not find the name in your code.',
          { think: { q: 'How do you reproduce it without releasing?', a: '`npm run build`, then `npm run preview`, and open **each** page directly. With `build.minify: false` you also get the real names.' } }
        ]
      },
      {
        title: 'Find circles',
        body: [
          'By eye it is hopeless: the circle may lead through six files. A tool finds it in seconds:',
          { code: { label: 'terminal', lang: 'text', src: "npx madge --circular src\n\n✖ Found 1 circular dependency!\n1) cart.js > format.js > index.js" } },
          { word: ['Barrel file', 'Very often an `index.js` is among them. Anyone who writes `import { price } from \'./index.js\'` in its own folder imports **everything** that is passed on there, and with it himself.'] },
          { play: { id: 'find', title: 'Try it: a circle finder', js: "const imports = {\n  main: ['index'],\n  index: ['cart', 'format', 'price'],\n  cart: ['format'],\n  format: ['index'],        // wanted only: price\n  price: [],\n};\n\nfunction findCycle(file, way = []) {\n  if (way.includes(file)) return [...way.slice(way.indexOf(file)), file];\n  for (const next of imports[file]) {\n    const found = findCycle(next, [...way, file]);\n    if (found) return found;\n  }\n  return null;\n}\n\nconsole.log(findCycle('main')?.join(' > ') ?? 'no circle');", task: 'Change one single entry so that "no circle" appears, and `format` still gets the price.' } },
          { think: { q: 'So which rule do you take with you for folders with an `index.js`?', a: 'The index is for others, from **outside**. Inside the folder, files import each other directly.' } }
        ]
      },
      {
        title: 'Break it up for good',
        body: [
          { word: ['Leaf module', 'The best repair: take out what both need and put it in a file of its own that imports nothing. A leaf always runs first, no matter from where one comes:'] },
          { lines: { title: 'before and after', lang: 'js', rows: [
            ['// before: cart.js needs format.js, format.js needs RATE from cart.js', 'The starting point: two files that need each other.'],
            ['// rates.js, a leaf', 'The solution is a third file. It is a "leaf", which means that it imports nothing itself.'],
            ['export const RATE = 0.18;', 'The value that both files need moves here.'],
            ['// format.js', 'The second file.'],
            ['import { RATE } from \'./rates.js\';', 'It now takes the value from the leaf and no longer from `cart.js`.'],
            ['export const table = [100, 200].map(n => n * RATE);', 'This line runs while the file is loading. It works now, because `rates.js` has always finished by then.'],
            ['// cart.js', 'The third file.'],
            ['import { RATE } from \'./rates.js\';', 'It also takes the value from the leaf.'],
            ['import { table } from \'./format.js\';', 'It may still import the table. The arrows now all point in one direction, so the circle is gone.']
          ] } },
          'If this is not possible, there are two other ways. Hand the thing over as an **argument** instead of importing it. Or move the reading into a function that runs later.',
          { demo: 1 },
          'And so that no new one comes into being: the check goes into the pipeline, with `madge --circular` or the lint rule `import-x/no-cycle`.',
          { think: { q: 'Someone has "repaired" it by swapping two import lines. What do you say?', a: 'It has only changed the order for this page. The circle is still there, and the next change turns it round again.' } }
        ]
      }
    ],
    deeper: [
      { title: 'With `require`', body: [
        'In CommonJS there is no error in a circle, but a **half-finished** object: only what the other file had exported so far. The result is `undefined`, somewhere much later.'
      ] },
      { title: '`await` at the top', body: [
        'If a file waits with `await` at the very top, all wait that import it. In a circle with this, two files can wait for each other for ever.'
      ] },
      { title: 'Types do no harm', body: [
        '`import type { Order } from …` in TypeScript disappears completely when building. Circles made only of types are harmless.'
      ] },
      { title: '`import()` as an emergency exit', body: [
        'A dynamic import inside a function runs later and so breaks the circle when starting. But it makes a separate file, and the bad structure remains.'
      ] }
    ],
    walk: [
      'The whole search, from the message to the repair:',
      { code: { label: 'the way', lang: 'text', src: "1. MESSAGE    Cannot access 'P' before initialization\n              at index-8f3a.js:1:20417\n\n2. READABLE   build with minify: false, start the preview\n              Cannot access 'RATE' before initialization\n              at format.js, line 2\n\n3. QUESTION   Who should have run before format.js?   cart.js\n              Why has it not?                          a circle\n\n4. PROOF      npx madge --circular src\n              cart.js > format.js\n\n5. REPAIR     RATE goes into rates.js, which imports nothing\n\n6. CHECK      build, open every page directly, both orders\n\n7. PREVENT    madge --circular in the pipeline" } },
      { play: { id: 'both', title: 'Which page crashes?', js: "// format reads RATE from its import immediately\nfunction start(entry, imports, reads) {\n  const begun = new Set(), finished = new Set();\n  function run(file) {\n    if (begun.has(file)) return;\n    begun.add(file);\n    imports[file].forEach(run);\n    const missing = (reads[file] ?? []).find(f => !finished.has(f));\n    if (missing) throw file + ' reads from ' + missing + ' too early';\n    finished.add(file);\n  }\n  try { run(entry); return 'works'; } catch (problem) { return problem; }\n}\n\nconst circle = { cart: ['format'], format: ['cart'] };\nconsole.log('enter at cart:  ', start('cart', circle, { format: ['cart'] }));\nconsole.log('enter at format:', start('format', circle, { format: ['cart'] }));\n\nconst repaired = { cart: ['rates', 'format'], format: ['rates'], rates: [] };\nconsole.log('repaired:       ', start('cart', repaired, { format: ['rates'] }), '/', start('format', repaired, { format: ['rates'] }));", task: 'The first two lines are the whole mystery: the same circle, two entrances, two results.' } }
    ],
    mistakes: [
      { wrong: '"Files run in the order of the import lines."', right: 'First what a file needs, then the file itself. Each one once.' },
      { wrong: '"It works while developing, so also in the build."', right: 'The order can be different there.' },
      { wrong: 'Swapping import lines as a repair.', right: 'Remove the circle.' },
      { wrong: '"The build would warn me."', right: 'Often not. Check with madge.' },
      { wrong: 'Importing from your own `index.js` inside a folder.', right: 'Directly from the file.' },
      { wrong: 'A base class that imports one of its children.', right: '`extends` reads at once, so this circle crashes from one of its two sides. Hand the child over as an argument.' }
    ],
    say: [
      'Modules are first connected and then run: first everything a file needs, then the file itself.',
      'In a circle you have to run although the other is not finished. If it reads a `const` from there at once, it crashes. If it reads it only later in a function, everything is fine.',
      'It often happens only in the finished version, because the shared code there has one order for all pages, while developing each page has its own.',
      'I repair it with a file that imports nothing and contains what both need. And madge in the pipeline prevents the next one.'
    ],
    follow: [
      ['How do you recognise it if the message is a different one?', 'By the pattern: only in the build, right at the start, and something is `undefined` that is certainly exported. Then I look for a circle.'],
      ['Can you simply forbid circles?', 'With a lint rule, yes. In old code I first freeze the number: no new ones, and the old ones one by one.'],
      ['Why does `export default function` survive but not `export default {}`?', 'A function declaration is complete when connecting. An object only comes into being when the line runs.'],
      ['Two classes really need each other. What do you do?', 'Mostly only one of them needs the other when starting. The other one receives it as an argument, or asks for it later in a method.'],
      ['What does `Class extends value undefined` tell you?', 'The base class was not ready when the line with `extends` ran. Mostly it is a circle of imports in which the base class imports one of its children.']
    ],
    quiz: [
      ['What happens before the first file runs?', 'All imports are connected with their exports.'],
      ['Which file runs last?', 'The entry.'],
      ['When is a circle dangerous?', 'If something from it is read immediately while running.'],
      ['Which exports survive reading too early?', 'Function declarations.'],
      ['Why can the build behave differently?', 'Shared code gets one single order for all pages.'],
      ['What is a leaf module?', 'A file that imports nothing. It is always finished in time.'],
      ['Is `class A extends B {}` a read at the top level?', 'Yes. `B` must be finished when this line runs.']
    ],
    takeaways: [
      'First what I need, then I myself.',
      'Dangerous is reading at once, not the circle itself.',
      'The entrance decides who runs first.',
      'What both need goes into a leaf.',
      'A check prevents the next one.',
      '`extends` reads its base class at once. A base class must not import its children.'
    ],
    figures: [
      {
        id: 'circle', viewBox: '0 0 360 200', title: 'A circle, and the repair',
        desc: 'Left: cart.js and format.js import each other. Right: both import rates.js, cart also format.',
        caption: 'Arrow means "imports". On the right there is no way back.',
        svg: `${T(84, 20, 'before', 'd-dim d-small d-mid')}${B(24, 32, 120, 46, 'f-red', 'cart.js')}${B(24, 130, 120, 46, 'f-red', 'format.js')}${A('M66 78 V126')}${A('M102 130 V82')}${T(270, 20, 'after', 'd-dim d-small d-mid')}${B(196, 32, 104, 46, 'f-blue', 'cart.js')}${B(196, 130, 104, 46, 'f-blue', 'format.js')}${B(310, 81, 46, 46, 'f-green', 'leaf')}${A('M230 78 V126')}${A('M300 58 L322 78')}${A('M300 152 L322 130')}`
      }
    ],
    steppers: [
      {
        id: 'cycle', viewBox: '0 0 360 180', title: 'Enter at cart.js',
        desc: 'main wants cart. cart wants format first. format wants cart, already on its way, so format runs first and reads RATE: error.',
        svg: frames([['f-yellow', 'f-grey', 'wants to run', 'waiting', 'Start with cart.js. It imports format.js, so that one first.'], ['f-yellow', 'f-yellow', 'on its way', 'wants to run', 'format.js imports cart.js. But that one is already on its way, so it does not wait.'], ['f-yellow', 'f-red', 'RATE: not ready', 'reads RATE', 'format.js runs first, and reads RATE at once. In cart.js this line has not run yet: error.']].map(([c1, c2, l1, l2, t], i) => [t, `${B(16, 50, 140, 58, c1, 'cart.js', l1)}${B(204, 50, 140, 58, c2, 'format.js', l2)}${i === 0 ? A('M156 79 H200') : A('M204 79 H160')}${i === 2 ? T(180, 146, 'Cannot access RATE', 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Two pages, one circle',
        intro: 'The cart page enters at cart.js, the invoice page at format.js. format.js reads RATE at once.',
        markup: `<div class="demo-controls"><label>Run as <select class="tp-m"><option value="0">developing: each page for itself</option><option value="1">finished: shared file, begun by the cart page</option><option value="2">finished: shared file, begun by the invoice page</option></select></label><label><input type="checkbox" class="tp-l"> RATE is in a leaf</label></div><div class="demo-stage"><p>Cart page: <b class="tp-a"></b></p><p>Invoice page: <b class="tp-b"></b></p></div><p class="demo-readout tp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const m = +$('.tp-m').value, l = $('.tp-l').checked; const ok = e => l || e === 'format'; const a = m === 0 ? 'cart' : m === 1 ? 'cart' : 'format', b = m === 0 ? 'format' : a; G.put($('.tp-a'), ok(a) ? 'works' : 'white page'); G.put($('.tp-b'), ok(b) ? 'works' : 'white page'); G.put($('.tp-r'), l ? 'The leaf always runs first. The order no longer matters.' : m === 0 ? 'Only one page is broken. If you happen to test the other one, you do not notice it.' : m === 1 ? 'One order for all: now even the page is broken that worked while developing.' : 'By chance everything works. A new page can change this.'); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', draw); draw();
        },
        read: 'The invoice page works while developing and is white after the release. This is the case from the beginning.'
      },
      {
        title: 'Read at once or later?',
        intro: 'format.js runs before cart.js. Does this line survive?',
        markup: `<div class="demo-stage"><code class="al-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Survives</button><button type="button" data-a="1">Crashes</button><button type="button" class="al-n">Next</button></div><p class="demo-readout al-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['export const tax = n => n * RATE;', 0, 'RATE is only read when someone calls tax.'], ['export const label = `${RATE * 100} %`;', 1, 'Is calculated at once.'], ['class Bill extends Cart {}', 1, 'extends needs the class immediately.'], ['export const f = { rate: RATE };', 1, 'The object is built at once.'], ['export const g = { rate: () => RATE };', 0, 'A function in it: later.'], ['export default memoize(RATE);', 1, 'The call happens at once.']]; let at = 0;
          function draw() { G.put($('.al-q'), Q[at][0]); G.put($('.al-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.al-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It crashes. ' : 'It survives. ')) + w); });
          $('.al-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Look for what stands outside every function.'
      }
    ],
    prereqs: [['execution-context-tdz', 'the dead zone and hoisting'], ['esm-vs-cjs', 'how ES modules differ from CommonJS'], ['vite-dev-vs-prod', 'what is different between developing and building']],
    related: ['execution-context-tdz', 'esm-vs-cjs', 'vite-dev-works-build-breaks', 'vite-dev-vs-prod', 'npm-bundlers'],
    staff: [
      'Make the module graph order-independent rather than trying to make dev match prod.',
      'Enforce one-way layers so cycles cannot form, with leaf modules for data and types.',
      'Smoke-test every entry of the minified production build.',
      'Record existing cycles, fail on new ones, and remove top-level-read cycles first.'
    ],
    sources: [
      ['ECMAScript: Cyclic Module Records', 'https://tc39.es/ecma262/#sec-cyclic-module-records'],
      ['MDN: JavaScript modules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules'],
      ['MDN: Temporal dead zone', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz'],
      ['Rolldown: strictExecutionOrder', 'https://rolldown.rs/reference/OutputOptions.strictExecutionOrder'],
      ['Vite: Building for production', 'https://vite.dev/guide/build'],
      ['madge', 'https://github.com/pahen/madge'],
      ['eslint-plugin-import-x: no-cycle', 'https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-cycle.md']
    ],
    portal: {
      good: ['Modules link first, then run depth-first: what a file needs, then the file. In a cycle one of them runs before the other is ready, and a top-level read of a `const`, `let` or `class` throws. Function declarations survive.', 'Developing, tests and builds enter the graph at different places; a shared chunk has one order for every page. Extract a leaf module, do not swap import lines, and check cycles in the pipeline (`madge --circular`, `import-x/no-cycle`).'],
      code: { lang: 'js', tags: ['javascript', 'esm', 'bundlers', 'tdz'], src: "// rates.js: imports nothing, so it is ready in every order\nexport const RATE = 0.18;\n\n// format.js\nimport { RATE } from './rates.js';              // before: from './cart.js', which imports format.js\nexport const table = [100, 200].map(n => n * RATE);   // read at once: needs a finished module\nexport const tax = n => n * RATE;                     // read later: harmless even in a cycle" }
    }
  });
})();
