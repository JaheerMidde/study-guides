(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('bundlers', {
    schema: 3,
    id: 'bundlers',
    track: 'obs',
    order: 5,
    level: 'Medium',
    title: 'How bundlers work: module graphs, tree shaking, code splitting and reading a bundle report',
    concepts: ['bundlers', 'performance', 'tooling', 'modules'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what a bundler does step by step, why some code stays in although nobody uses it, and how to make a large bundle smaller.',
    ask: ['Which tool: Vite, webpack, or something in a framework?', 'Is it about the **first** page or about all of it?', 'Are we building an app or a package for others?', 'What do we compare with? Is there a report from last week?', 'Do we count compressed or not?'],
    plain: '"Our start file has grown by 300 KB. Find out why." To answer this, you must know how a bundler decides what goes in. It is less mysterious than it looks: we will build a tiny one.',
    start: {
      know: 'You know `import` and `export`, and that `npm run build` makes finished files.',
      need: 'A bundler does four things one after the other: **collect, mark, cut, write**. Each question about size belongs to one of them.'
    },
    words: [
      ['Bundler', 'Makes few files for the browser out of many of yours.'], ['Entry', 'The file with which it begins.'], ['Module graph', 'The map of who imports whom.'], ['Tree shaking', 'Leaving out what nobody uses.'], ['Side effect', 'A file does something as soon as it is loaded.'], ['CommonJS', 'The old module form with `require`.'], ['Dynamic import', '`import()` loads something only when needed.'], ['Chunk', 'One finished file.'], ['Minify', 'Shorten names and remove spaces.'], ['Content hash', 'A piece of the file name that depends on the content.'], ['Barrel file', 'A file that only passes on others.'], ['Bundle report', 'A picture of what takes up how much space.'],
      ['Dependency graph', 'All files as points, with an arrow for each import. The bundler begins at the entry file and follows the arrows.'],
      ['Scope hoisting', 'Put many modules into one common function, so that nothing has to be fetched while running.'],
      ['External', 'A package that the bundler does not put in, because somebody else delivers it.'],
      ['Module Federation', 'Apps that are built separately load parts from each other while running.']
    ],
    big: [
      { word: ['Bundler', 'You write many small files, and use packages from others. A bundler makes a few finished files out of them that the browser can load quickly.'] },
      { figure: 'four' },
      { ordered: ['**Collect:** begin at the entry and follow all imports.', '**Mark:** what is really used?', '**Cut:** a new file at each `import()`.', '**Write:** shorten, and give each file a name with a hash.'] }
    ],
    lesson: [
      {
        title: 'Collect: the map',
        body: [
          { word: ['Entry', 'It begins with one file, mostly `main.jsx`.'] },
          { word: ['Module graph', 'It reads which imports are in there, opens these files, reads their imports, and so on. In the end it has a map:'] },
          { play: { id: 'graph', title: 'Try it: a tiny bundler, step 1', js: "const files = {\n  'main.js':   \"import { price } from './price.js'; import { Cart } from './cart.js';\",\n  'cart.js':   \"import { price } from './price.js'; import dates from 'big-dates';\",\n  'price.js':  \"export const price = n => '₹' + n;\",\n  'big-dates': \"export default {};\",\n  'old.js':    \"export const nobody = 1;\",\n};\n\nfunction collect(entry) {\n  const graph = new Map(), waiting = [entry];\n  while (waiting.length) {\n    const name = waiting.pop();\n    if (graph.has(name)) continue;                     // every file only once\n    const imports = [...files[name].matchAll(/from '(?:\\.\\/)?([^']+)'/g)].map(m => m[1]);\n    graph.set(name, imports);\n    waiting.push(...imports);\n  }\n  return graph;\n}\n\nconst graph = collect('main.js');\nfor (const [name, imports] of graph) console.log(name, '->', imports);\nconsole.log('old.js in it?', graph.has('old.js'));", task: 'Who brings `big-dates` in? Remove one single import so that it disappears.' } },
          'So the first thing that you can say: a file to which no import leads is never in it.',
          { think: { q: 'Two files import each other. Does the program above go round in circles?', a: 'No, because of `graph.has(name)`. Each file is visited only once. Such circles are allowed, but often confusing.' } }
        ]
      },
      {
        title: 'Mark: leave out what is unused',
        body: [
          { word: ['Tree shaking', 'You import one function from a file with twenty. The other nineteen should not go along. The bundler marks what is used and leaves out the rest.'] },
          'For this it must be certain **before running** what is used. That is why it needs `import` and `export`:',
          { word: ['CommonJS', 'With `require` one can write `require(name)[what]`. Only when running does it become clear what that is. So everything stays in, to be on the safe side.'] },
          { word: ['Side effect', 'And one more reason to keep something: a file **does** something when it is loaded, for example `window.x = 1` or a call at the top level. The bundler does not know whether you need it, so it leaves it in.'] },
          { lines: { title: 'Does it stay in, although nobody uses it?', lang: 'js', rows: [
            ['export const add = (a, b) => a + b;', 'Can go. It is only defined.'],
            ["export const now = new Date().toISOString();", 'A call. Often stays in.'],
            ["import './style.css';", 'Stays. That is intended.'],
            ['export const x = /* @__PURE__ */ make();', 'Can go: you promise that it does nothing.']
          ] } },
          'Packages can make the promise for everything at once: `"sideEffects": false` in their `package.json`.',
          { think: { q: 'Your own package has `"sideEffects": false`, and suddenly the styles are missing. Why?', a: 'You have promised that no file does anything. So the import of the CSS was removed. Correct: `"sideEffects": ["*.css"]`.' } }
        ]
      },
      {
        title: 'Many files, one room: scope hoisting',
        body: [
          'The bundler has collected 300 modules. How do they get into one file? In every module there may be a variable `name`. If one simply writes them one after the other, they collide.',
          'The old way: each module gets a function of its own, and a small program at the top fetches one from the other. This works, but it costs: 300 functions, 300 look-ups when starting.',
          { word: ['Scope hoisting', 'The new way: all modules come into **one** common room. Names that occur twice are renamed. The `import` lines simply disappear. In webpack this is called "module concatenation".'] },
          { play: { id: 'hoist', title: 'Try it: both ways compared', task: 'Which of the two versions can still leave out `sub` afterwards?', js: "const before = `\nconst modules = {\n  math:  exports => { exports.add = (a, b) => a + b; exports.sub = (a, b) => a - b; },\n  price: (exports, need) => { exports.total = n => need('math').add(n, 50); },\n  main:  (exports, need) => { console.log(need('price').total(200)); },\n};\nconst done = {};\nconst need = id => done[id] ?? (done[id] = {}, modules[id](done[id], need), done[id]);\nneed('main');`;\nconst after = `\nconst add = (a, b) => a + b;\nconst total = n => add(n, 50);\nconsole.log(total(200));`;\nconsole.log('own functions:', before.length, 'characters');\neval(before);\nconsole.log('one room:     ', after.length, 'characters');\neval(after);" } },
          'The second version is shorter, and the browser can do more with it: `total` calls `add` directly, without a detour through an object. And one sees at once that nobody needs `sub`.',
          'When does it not work? With `require` and with modules that are fetched by `import()`. CommonJS modules get their own function again. So one old package can spoil a whole branch.',
          { think: { q: 'Why do variables in a finished bundle sometimes have names such as `name$1`?', a: 'Two modules had a `name`. In the common room each needs a name of its own, so the bundler has renamed one.' } }
        ]
      },
      {
        title: 'Cut: several files',
        body: [
          { word: ['Dynamic import', 'A normal `import` says: "I need this at once." `import()` says: "Fetch this only when I get here."'] },
          { word: ['Chunk', 'At each `import()` the bundler cuts and makes a file of its own:'] },
          { code: { label: 'fetch only on the click', lang: 'jsx', src: "const loadEditor = () => import('./Editor.jsx');\nconst Editor = lazy(loadEditor);\n\n<button onPointerEnter={loadEditor} onClick={() => setOpen(true)}>Edit</button>\n{open && <Suspense fallback=\"…\"><Editor /></Suspense>}" } },
          { stepper: 'cut' },
          'Where do you cut? First between **pages**, then at large things that few people need: an editor, a chart, a map. Not at every button: each file costs a round trip.',
          { think: { q: 'You have written `import(\'./Editor.jsx\')`, and nevertheless no file of its own comes into being. What do you look for?', a: 'For a normal `import` of the same file somewhere else. Then it is needed at the start anyway, and nothing can be cut. The bundler usually warns about it.' } }
        ]
      },
      {
        title: 'What the bundler leaves outside',
        body: [
          'Not everything has to go in. Sometimes somebody else already delivers a package:',
          { word: ['External', "You tell the bundler: \"Do not touch `react`. It will be there when this runs.\" The line `import React from 'react'` then remains in the finished file."] },
          { table: { title: 'When is something external?', head: ['Case', 'Who delivers it?'], rows: [
            ['you build a **package** for others', 'the app that uses it. Otherwise there would be two Reacts on the page, and hooks break.'],
            ['code for the server (Node)', '`node_modules` on the server'],
            ['the browser finds it through an import map', 'a file at a fixed address']
          ] } },
          { lines: { title: 'in Vite', lang: 'js', rows: [
            ['build: {', 'Settings for building.'],
            ["  lib: { entry: 'src/index.js', formats: ['es'] },", 'We build a package and not a page.'],
            ["  rolldownOptions: { external: [/^react($|\\/)/, 'react-dom'] },", 'Leave these out. The pattern also catches `react/jsx-runtime`. In older versions of Vite this is called `rollupOptions`.'],
            ['}', 'The end.']
          ] } },
          'And there is a step further. What if two **finished, separately published** apps want to use parts of each other?',
          { word: ['Module Federation', "At build time app A says: \"I offer the component `Cart`\", and app B says: \"I will fetch `Cart` from A\". Only while **running** does B load the code from A's address. And both agree to use one common React."] },
          { table: { title: 'Three ways to share code', head: ['Way', 'When is it put together?', 'New version goes live by'], rows: [
            ['npm package', 'when building', 'building and publishing **each** app'],
            ['external with import map', 'when loading', 'changing one address'],
            ['Module Federation', 'when it is needed', 'publishing A. B gets it by itself.']
          ] } },
          'The last line is the attraction and the danger at once: A can break B without B having done anything. That is why this is a topic of its own, micro-frontends, with contracts and versions. For a single app you do not need it.',
          { think: { q: 'You find two versions of React in the report of an app. What could be the reason?', a: 'A package has bundled React itself and did not list it as external. Or two packages demand versions that do not fit together. `npm ls react` shows it.' } }
        ]
      },
      {
        title: 'Write: names that may be kept',
        body: [
          { word: ['Minify', 'Spaces and comments go, long names become short ones. Then the server compresses it as well (gzip or Brotli).'] },
          { word: ['Content hash', 'The file is called for example `index-8f3a1c.js`. The piece in the middle is calculated from the content. If something changes, it is called differently.'] },
          'So the browser may keep such a file **for ever**: `Cache-Control: max-age=31536000, immutable`. If there is a new version, the new name is in `index.html`, which itself is not kept.',
          { play: { id: 'hash', title: 'Try it: which names change?', js: "function hash(text) {\n  let h = 5381;\n  for (const c of text) h = (h * 33 + c.charCodeAt(0)) >>> 0;\n  return h.toString(16).slice(0, 6);\n}\nconst build = parts => Object.entries(parts).map(([name, code]) => name + '-' + hash(code) + '.js');\n\nconsole.log(build({ app: 'show(cart)', react: 'react 19', editor: 'edit()' }));\nconsole.log(build({ app: 'show(cart, total)', react: 'react 19', editor: 'edit()' }));", task: 'Only our own code was changed. Which files does a returning visitor have to load again?' } },
          'That is why large packages such as React are often put into a file of their own: they change rarely.',
          { think: { q: 'After the release somebody still has the old page open and clicks on "Edit". What can happen?', a: 'The old page wants `Editor-1a2b.js`, which no longer exists on the server. So keep old files for a few days.' } }
        ]
      },
      {
        title: 'Read the report',
        body: [
          { word: ['Bundle report', 'A tool such as `rollup-plugin-visualizer` or `webpack-bundle-analyzer` draws a picture: the larger the box, the more space.'] },
          'Go through it with three questions:',
          { ordered: ['Is there something **large** that this page does not need?', 'Is there something **twice**, for example two versions of the same package?', 'Is there a **whole** package although we use one function of it?'] },
          { demo: 0 },
          { word: ['Barrel file', 'A frequent cause: `import { Button } from \'./components\'`, and `components/index.js` passes on everything. If one of these files has a side effect, it comes along. Then better import directly: `./components/Button`.'] },
          { think: { q: 'Which size counts: compressed or not?', a: 'Both. Compressed for the network. Uncompressed for the processor, because the phone must read and run all of it.' } }
        ]
      },
      {
        title: 'Who brought it in?',
        body: [
          'You have found something large, for example `big-dates`. Now you need the **way** that leads to it. That is a search in the map from step 1:',
          { play: { id: 'why', title: 'Try it: find the chain', js: "const graph = new Map([\n  ['main', ['App', 'theme']],\n  ['App', ['Home', 'Cart']],\n  ['Home', ['Button']],\n  ['Cart', ['Button', 'format']],\n  ['format', ['big-dates']],\n  ['theme', []], ['Button', []], ['big-dates', []],\n]);\n\nfunction why(target, entry = 'main') {\n  const ways = [[entry]], seen = new Set([entry]);\n  for (const way of ways) {\n    const last = way.at(-1);\n    if (last === target) return way.join(' > ');\n    for (const next of graph.get(last)) {\n      if (!seen.has(next)) { seen.add(next); ways.push([...way, next]); }\n    }\n  }\n  return 'not in it';\n}\n\nconsole.log(why('big-dates'));\nconsole.log(why('Button'));\nconsole.log(why('moment'));", task: 'Name two places at which one could break the first chain.' } },
          'In practice `npm ls big-dates` tells you which package needs it.',
          'Now there are four possibilities. Load it **later**, **replace** it with something smaller, or import only the **part** you need. Or leave it, because it is really needed. And afterwards a limit in the pipeline, so that it does not come back.',
          { demo: 1 },
          { think: { q: 'How do you prevent this from being noticed only months later?', a: 'With a check in each pull request: "This change makes the start file 40 KB larger." Then somebody can still ask why.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Dependency graph', 'All files as points, with an arrow for each import. The bundler begins at the entry file and follows the arrows.'] }
    ],
    deeper: [
      { title: 'Why is Vite so quick while developing?', body: [
        'It does not bundle your code then at all. The browser fetches the single files itself, and only those that this page needs. Only for the finished version is everything bundled.'
      ] },
      { title: 'Which tools are there?', body: [
        'webpack is old and can do everything. Vite is today\'s usual choice for apps. Under the surface newer ones are written in Rust or Go (Rolldown, Rspack, esbuild, Turbopack) and therefore much faster. The four steps are the same.'
      ] },
      { title: 'Server Components', body: [
        'Their code does not get into the bundle at all. Everything that a file with `"use client"` imports does. So put this line as far out as possible: at the button and not at the page.'
      ] },
      { title: 'Building a package', body: [
        'If you publish a package, do not bundle React into it, but list it under `peerDependencies`. And deliver ES modules, so that tree shaking works for the others.'
      ] }
    ],
    walk: [
      'The question from the beginning, played through once: the start file has grown by 300 KB.',
      { code: { label: 'the search', lang: 'text', src: "1. MEASURE    npm run build\n              dist/assets/index-8f3a1c.js   512 KB, gzip 168 KB\n              (last week: 210 KB, gzip 70 KB)\n\n2. REPORT     large and new: \"big-dates\", 290 KB\n\n3. CHAIN      main > App > Cart > format > big-dates\n\n4. ASK        What for? One line in format.js:\n              dates.format(day, 'D MMM')\n\n5. REPAIR     new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })\n\n6. MEASURE    index-c07d2e.js   221 KB, gzip 73 KB\n\n7. LIMIT      In the pipeline: more than 80 KB gzip stops the build" } },
      { lines: { title: 'Why in this order?', lang: 'text', rows: [
        ['MEASURE … REPORT', 'First know, then change. Always the finished build and not the development version.'],
        ['CHAIN', 'Not "Who added it?", but "Which import leads to it?".'],
        ['ASK', 'Perhaps it is really needed. Then `import()` would be the right thing.'],
        ['LIMIT', 'Otherwise the same thing happens again in three months.']
      ] } },
      'The report and the cutting in the configuration of Vite:',
      { code: { label: 'vite.config.js', lang: 'js', src: "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport { visualizer } from 'rollup-plugin-visualizer';\n\nexport default defineConfig({\n  plugins: [react(), visualizer({ filename: 'report.html', gzipSize: true })],\n  build: {\n    sourcemap: 'hidden',             // maps for error monitoring, but no hint to them in the code\n  },\n});" } }
    ],
    mistakes: [
      { wrong: '"Tree shaking removes everything that is not used."', right: 'Only what certainly does nothing when it is loaded.' },
      { wrong: '`"sideEffects": false` although a file loads CSS.', right: 'List such files, otherwise the styles are missing.' },
      { wrong: '`import()` and a normal import of the same file.', right: 'One of the two.' },
      { wrong: 'Cutting out every button.', right: 'Pages, and large things that are rarely needed.' },
      { wrong: 'Measuring in the development mode.', right: 'Always the finished build, compressed.' },
      { wrong: 'Bundling React into your own package.', right: 'Mark it as external and as `peerDependency`. Otherwise there are two on the page.' }
    ],
    say: [
      'A bundler starts at one file, follows all imports and builds the dependency graph. After that it tree-shakes unused exports, splits chunks at `import()`, and writes files with a content hash in the name.',
      'Tree shaking needs ES modules, whose imports are static, and files without side effects. A single call at the top level can keep a whole package.',
      'I split by route first, and then at large things that few people need.',
      'If the bundle has grown, I look in the report, find the chain of imports, and then ask whether this page needs it at all.'
    ],
    follow: [
      ['Do we still need bundlers when browsers know `import` themselves?', 'For large apps yes. A thousand small files with imports in imports mean many round trips one after the other. Besides, nobody would leave out unused code.'],
      ['How do you avoid a delay with lazy pages?', 'Load them a little earlier: when the mouse is over the link, or when the start page is finished and nothing else is going on.'],
      ['What does a source map have to do with this?', 'It is made while writing and translates the shortened code back. Needed for debugging and for readable error reports.'],
      ['How large may the start file be?', 'There is no fixed limit. I take what is good on an ordinary phone, and make a number out of it that the pipeline checks. For many apps this is 100 to 200 KB compressed.'],
      ['What is scope hoisting?', 'The bundler puts all ES modules into one common scope and renames equal names. So there are no small functions around each module, and unused things can be removed.'],
      ['When do you mark a package as external?', 'When somebody else delivers it: the app that uses my package, or `node_modules` on the server.'],
      ['What is Module Federation?', 'Apps that are built separately load parts of each other while running, and share packages such as React. For several teams that release independently.']
    ],
    quiz: [
      ['Which four steps does a bundler have?', 'Collect, mark, cut, write.'],
      ['Why does CommonJS prevent tree shaking?', 'Only when running is it clear what is used.'],
      ['What is a side effect here?', 'A file does something as soon as it is loaded.'],
      ['Where does the bundler cut?', 'At `import()`.'],
      ['What is the hash in the name for?', 'The file may be kept for ever, because a change gives a new name.'],
      ['What do you look for after finding something large?', 'The chain of imports that leads to it.'],
      ['Does scope hoisting work with CommonJS modules?', 'No. They get a function of their own around them.']
    ],
    takeaways: [
      'Collect, mark, cut, write.',
      'Unused code stays if it might do something.',
      'Cut at pages first.',
      'The hash makes long caching safe.',
      'Large thing, chain, question, limit.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 200', title: 'What a bundler does',
        desc: 'Collect: many files. Mark: used ones. Cut: at import(). Write: index-8f3a.js and Editor-1a2b.js.',
        caption: 'Whoever asks "Why is it in there?" looks for the answer in the first two steps.',
        svg: `${B(4, 8, 168, 60, 'f-blue', '1 collect', 'follow all imports')}${A('M172 38 H184')}${B(188, 8, 168, 60, 'f-yellow', '2 mark', 'what is used?')}${A('M272 68 V108')}${B(188, 112, 168, 60, 'f-yellow', '3 cut', 'at import()')}${A('M188 142 H176')}${B(4, 112, 168, 60, 'f-green', '4 write', 'index-8f3a.js')}`
      }
    ],
    steppers: [
      {
        id: 'cut', viewBox: '0 0 360 190', title: 'One file becomes two',
        desc: 'Static import of Editor: one file 400 KB. With import(): start 120 KB, Editor 280 KB loaded on click. With another static import: back to one file.',
        svg: frames([['a', 'A normal import: the editor is in the start file. Everybody loads 400 KB.'], ['b', 'With `import()` it gets a file of its own. At the start only 120 KB.'], ['c', 'Somebody clicks on "Edit". Now the second file comes.'], ['d', 'Another file imports the editor normally. The cut is gone, without an error message.']].map(([k, t]) => [t.replace(/`/g, ''), k === 'a' || k === 'd' ? `${B(20, 24, 100, 70, 'f-blue', 'app', '120 KB')}${B(122, 24, 216, 70, k === 'd' ? 'f-red' : 'f-yellow', 'editor', '280 KB')}${T(180, 130, 'at the start: 400 KB', 'd-bold d-mid')}` : `${B(20, 24, 100, 70, 'f-blue', 'app', '120 KB')}${B(142, 24, 196, 70, k === 'c' ? 'f-green' : 'f-grey d-dash', 'editor', k === 'c' ? 'loaded now' : 'not loaded')}${T(180, 130, k === 'c' ? 'on the click: 280 KB' : 'at the start: 120 KB', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Does it stay in?',
        intro: 'Nobody uses this export. Is it in the bundle all the same?',
        markup: `<div class="demo-stage"><code class="si-q"></code></div><div class="demo-controls"><button type="button" data-a="0">It can go</button><button type="button" data-a="1">It stays</button><button type="button" class="si-n">Next</button></div><p class="demo-readout si-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['export function tax(n) { return n * 0.18; }', 0, 'A function that is only defined does nothing.'], ['window.shop = {};', 1, 'It changes something outside. Somebody might rely on it.'], ['module.exports = { add, sub };', 1, 'CommonJS. The bundler can rarely be certain here.'], ['export const list = buildList();', 1, 'A call: it may do anything. With a pure mark it could go.'], ['export const LIMIT = 100;', 0, 'A plain value.']]; let at = 0;
          function draw() { G.put($('.si-q'), Q[at][0]); G.put($('.si-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.si-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It stays. ' : 'It can go. ')) + w); });
          $('.si-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Good bundlers sometimes look into the called function and recognise that it does nothing. Do not rely on it.'
      },
      {
        title: 'What do you do with it?',
        intro: 'You have found a large package in the start file.',
        markup: `<div class="demo-controls"><label>We use of it <select class="wd-u"><option value="0">one small function</option><option value="1">a lot</option></select></label><label>It is needed <select class="wd-w"><option value="0">on the first page</option><option value="1">only after a click</option></select></label></div><div class="demo-stage"><b class="wd-o"></b></div><p class="demo-readout wd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['Replace it, or import only the part', 'One function rarely justifies 290 KB. Perhaps the browser can do it by itself.'], ['Replace it, otherwise load it later', 'First ask whether it is needed at all. Then load it at the click.'], ['Leave it, or look for a smaller one', 'It is really needed. Perhaps there is a lighter package with the same functions.'], ['Load it later', 'The classic case: editor, chart, map.']];
          function draw() { const [o, r] = D[+$('.wd-u').value * 2 + +$('.wd-w').value]; G.put($('.wd-o'), o); G.put($('.wd-r'), r); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'Loading later does not make anything smaller. It only shifts it to those who need it.'
      }
    ],
    prereqs: [['npm-bundlers', 'packages and a first build'], ['react-lazy-code-splitting', 'loading parts of an app later'], ['performance-basics', 'why every kilobyte costs time']],
    related: ['npm-bundlers', 'react-lazy-code-splitting', 'use-client-bundle-bloat', 'performance-basics', 'monorepos'],
    staff: [
      'Turn an accident into a decision.',
      'Seconds for people, not kilobytes.',
      'Your own package decides for ten apps.',
      'The source matters more than the tool.'
    ],
    sources: [
      ['webpack: tree shaking', 'https://webpack.js.org/guides/tree-shaking/'],
      ['esbuild: tree shaking', 'https://esbuild.github.io/api/#tree-shaking'],
      ['Rolldown: documentation', 'https://rolldown.rs/'],
      ['Vite: why Vite', 'https://vite.dev/guide/why.html'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import'],
      ['web.dev: code splitting', 'https://web.dev/articles/reduce-javascript-payloads-with-code-splitting']
    ],
    portal: {
      good: ['Collect (module graph), mark (used names, side effects), cut (import()), write (minify, content hash). Tree shaking keeps top-level calls unless `sideEffects: false` or `/* @__PURE__ */`; CommonJS mostly stays complete.', 'import() plus a static import of the same file = no chunk. Report: needed on this page, twice, whole package for one function; then find the import chain. Limit in the pull request, compressed size for the network, full size for the CPU.'],
      code: { lang: 'js', tags: ['bundlers', 'performance'], src: "// kept, although nobody uses it: a call at the top level might do something\nexport const list = buildList(['Pen', 'Bag']);\n// may be left out: marked as pure, or the package.json says \"sideEffects\": false\nexport const other = /* @__PURE__ */ buildList(['Book']);\n\n// a file of its own, fetched on a click, and a little earlier when the pointer comes near\nconst loadEditor = () => import('./Editor.jsx');          // no plain import of Editor.jsx anywhere in the start\nconst Editor = lazy(loadEditor);\n<button onPointerEnter={loadEditor} onClick={() => setOpen(true)}>Edit</button>\n\n// who brings it in? the shortest chain of imports\nfunction why(graph, entry, target) {\n  const ways = [[entry]], seen = new Set([entry]);\n  for (const way of ways) {\n    if (way.at(-1) === target) return way.join(' > ');\n    for (const next of graph.get(way.at(-1)) ?? []) if (!seen.has(next)) { seen.add(next); ways.push([...way, next]); }\n  }\n}" }
    }
  });
})();
