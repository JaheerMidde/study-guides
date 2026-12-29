(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('esm-vs-cjs', {
    schema: 3,
    id: 'esm-vs-cjs',
    track: 'js',
    order: 8,
    level: 'Easy',
    title: 'ES modules vs CommonJS: syntax, loading, live bindings and tree shaking',
    concepts: ['javascript', 'modules', 'esm', 'bundlers'],
    verified: '2026-12-29',
    goal: 'After this guide you can read and write both kinds of JavaScript modules, and explain why `import` and `require` behave differently.',
    ask: ['How do **`import`** and **`export`** differ from **`require`** and **`module.exports`**, beyond the spelling?', 'What is a **live binding**, and why does CommonJS give you a **copy** instead?', 'How does **Node** decide whether a `.js` file is an ES module or CommonJS?', 'Why can a bundler **tree-shake** ES modules so much better than CommonJS?'],
    plain: 'Why are there two ways to load a file in JavaScript, and which one do I use?',
    start: {
      know: 'You know what a module is, and you have installed a package with npm.',
      need: 'Use `import` and `export` for new code. You learn the other way here, because you will meet it in older projects and in error messages.'
    },
    words: [
      ['Module', 'A file with its own variables that shares only what it wants.'], ['ES modules', 'The official way: `import` and `export`. Short: ESM.'], ['CommonJS', 'The older way of Node: `require` and `module.exports`. Short: CJS.'], ['Named export', 'An export with a name. A file can have many.'], ['Default export', 'The one main export of a file.'], ['Static', 'Known before the code runs.'], ['Live binding', 'A connection to the variable in the other file, not a copy.'], ['Tree shaking', 'Leaving out code that nobody imports.'],
      ['Import map', 'A list in the HTML that tells the browser which address a bare name means.'],
      ['Bare specifier', 'A name without a path, such as react.']
    ],
    big: [
      'For a long time, JavaScript had no modules at all. When Node appeared in 2009, it needed something and used **CommonJS**, with `require`. In 2015 the language got its own modules: **ES modules**, with `import`. Since then there have been two systems.',
      { table: { title: 'Side by side', head: ['', 'ES modules', 'CommonJS'], rows: [['Give', '`export`', '`module.exports`'], ['Get', '`import`', '`require()`'], ['In the browser', 'Yes', 'No, only with a bundler'], ['When is it loaded?', 'Before the code runs', 'At this line'], ['What do you get?', 'A live connection', 'A normal object']] } },
      'The last two rows are the important ones. Nearly every other difference follows from them.'
    ],
    lesson: [
      {
        title: 'Writing ES modules',
        body: [
          { word: ['ES modules', 'They work in browsers, in Node and in all modern tools.'] },
          { word: ['Module', 'What you do not export stays private in the file.'] },
          { lines: { title: 'math.js', lang: 'js', rows: [
            ['export const PI = 3.14;', 'A named export.'],
            ['export function add(a, b) { return a + b; }', 'One more. A file can have many of them.'],
            ['export default function multiply(a, b) { return a * b; }', 'The default export. Only one per file.'],
            ['const secret = 42;', 'Not exported. Nobody outside can see it.']
          ] } },
          { word: ['Named export', 'You import it with its name, in curly brackets.'] },
          { word: ['Default export', 'You import it without brackets, and choose the name yourself.'] },
          { lines: { title: 'main.js', lang: 'js', rows: [
            ["import multiply, { add, PI } from './math.js';", 'First the default, then the named ones.'],
            ["import { add as plus } from './math.js';", 'With another name.'],
            ["import * as math from './math.js';", 'Everything in one object: `math.add(1, 2)`.']
          ] } },
          { think: { q: 'Why do many teams prefer named exports?', a: 'The name is the same everywhere, and the editor can find and rename it. With a default export, each file can choose another name.' } }
        ]
      },
      {
        title: 'Writing CommonJS',
        body: [
          { word: ['CommonJS', 'Every file has an object `module.exports`. What you put into it, others can get.'] },
          { lines: { title: 'math.cjs', lang: 'js', rows: [
            ['function add(a, b) { return a + b; }', 'A normal function.'],
            ['module.exports = { add };', 'This object is given out.']
          ] } },
          { lines: { title: 'main.cjs', lang: 'js', rows: [
            ["const math = require('./math.cjs');", 'Runs the file and gives you its object.'],
            ["const { add } = require('./math.cjs');", 'With destructuring you take only one part.']
          ] } },
          '`require` is a normal function. So it can stand in an `if` or in the middle of a function. `import … from` cannot. It must stand at the top level of the file.',
          { think: { q: 'You write `require` in a script in the browser. What happens?', a: 'An error: `require is not defined`. The browser knows only ES modules.' } }
        ]
      },
      {
        title: 'When is it loaded?',
        body: [
          { word: ['Static', 'All `import` lines can be read without running the program. So the whole tree of files is known in advance.'] },
          'With ES modules, three things happen one after the other:',
          { ordered: ['**Load:** read all files, and follow their imports.', '**Link:** connect every import with its export. If a name does not exist, you get an error now, before anything runs.', '**Run:** execute the files, the deepest ones first.'] },
          { figure: 'order' },
          'CommonJS does everything at once: at the line with `require`, the file is loaded and run, and then your code goes on. A wrong name gives no error. You simply get `undefined`.',
          'If you want to load an ES module only when it is needed, there is a function for it: `const math = await import(\'./math.js\')`. It returns a promise.',
          { think: { q: 'An `import` line stands at line 50, after a `console.log`. What comes first?', a: 'The import. All imports are done before the first line of the file runs, no matter where they stand.' } }
        ]
      },
      {
        title: 'Connection or copy?',
        body: [
          'Suppose a file has a counter that changes later. What does the other file see?',
          { word: ['Live binding', 'With `import` you see the variable itself. If it changes in the other file, you see the new value.'] },
          { lines: { title: 'ES modules', lang: 'js', rows: [
            ['export let count = 0;', 'In `counter.js`: a variable.'],
            ['export function up() { count++; }', 'Changes it.'],
            ["import { count, up } from './counter.js';", 'In `main.js`.'],
            ['up(); console.log(count);', '**1.** The connection is live.']
          ] } },
          { lines: { title: 'CommonJS', lang: 'js', rows: [
            ['let count = 0;', 'In `counter.cjs`.'],
            ['module.exports = { count, up() { count++; } };', 'The number 0 is **copied** into the object.'],
            ["const { count, up } = require('./counter.cjs');", 'In `main.cjs`.'],
            ['up(); console.log(count);', '**0.** You have the old number.']
          ] } },
          { play: { id: 'copy', title: 'See why it is a copy', task: 'This is what happens with CommonJS, without any module. Then repair it: replace `count` in the object with a function `getCount: () => count`.', js: "function load() {\n  let count = 0;\n  return { count, up() { count++; } };\n}\n\nconst counter = load();\ncounter.up();\ncounter.up();\nconsole.log(counter.count);", solution: "function load() {\n  let count = 0;\n  return { getCount: () => count, up() { count++; } };\n}\n\nconst counter = load();\ncounter.up();\ncounter.up();\nconsole.log(counter.getCount());" } },
          { think: { q: 'Can `main.js` write `count = 5` after importing it?', a: 'No, that is an error. An import can only be read. Only the file that owns the variable can change it.' } }
        ]
      },
      {
        title: 'A module runs only once',
        body: [
          'Ten files import `config.js`. Does it run ten times? No. It runs at the first time, and then all of them get the same result. This is true for both systems.',
          'So a module is a simple place for something that should exist only once, for example a connection or a store.',
          'It gets difficult when two files import **each other**. This is called a circle:',
          { table: { title: 'What happens in a circle?', head: ['System', 'Result'], rows: [['CommonJS', 'One file gets the half-finished object of the other. A value is `undefined`.'], ['ES modules', 'A `ReferenceError`, if you use a `const` or `let` too early. Functions work.']] } },
          'The best repair is the same in both cases: move the part that both need into a third file.',
          { think: { q: 'A file with `console.log(\'loaded\')` is imported by three others. How often do you see the text?', a: 'Once.' } }
        ]
      },
      {
        title: 'How does Node know which one it is?',
        body: [
          'Both kinds can have the ending `.js`. Node looks at these things in this order:',
          { ordered: ['The ending `.mjs` always means ES module.', 'The ending `.cjs` always means CommonJS.', 'With `.js`, the nearest `package.json` decides: `"type": "module"` means ES modules, and `"type": "commonjs"` means CommonJS.', 'If there is no `type`, it is CommonJS. Newer versions of Node also look into the file: if it contains `import` or `export`, they treat it as an ES module.'] },
          { demo: 0 },
          'Two messages tell you that the wrong system was chosen. One is "Cannot use import statement outside a module". The other is "require is not defined in ES module scope".',
          { think: { q: 'You get "Cannot use import statement outside a module". What do you do?', a: 'Add `"type": "module"` to the `package.json`, or rename the file to `.mjs`.' } }
        ]
      },
      {
        title: 'Names without a path: import maps',
        body: [
          'You write `import confetti from \'confetti\'`. There is no path. How does anybody know which file is meant?',
          { word: ['Bare specifier', 'A name in an `import` that does not begin with `/`, `./`, `../` or `https:`.'] },
          'Node looks into `node_modules`. A bundler does the same. But the browser has no `node_modules`. Without help it stops with this message: `Failed to resolve module specifier "confetti"`.',
          { word: ['Import map', 'A piece of JSON in the HTML. It connects names with addresses.'] },
          { code: { label: 'index.html', lang: 'html', src: '<script type="importmap">\n{\n  "imports": {\n    "confetti": "/lib/confetti.js",\n    "tools/": "/lib/tools/"\n  }\n}\n</script>\n\n<script type="module">\n  import confetti from \'confetti\';\n  import { add } from \'tools/math.js\';\n</script>', notes: ['**`confetti`** now means the file `/lib/confetti.js`.', '**A name with a slash at the end** stands for a whole folder. `tools/math.js` becomes `/lib/tools/math.js`.', '**The import map comes first.** It should stand in the HTML before the modules that need it.'] } },
          'So small projects can work without any bundler. Large projects still use one, because hundreds of single files mean hundreds of requests, and because nobody removes the unused code.',
          { think: { q: 'Your `import React from \'react\'` works with Vite but not when you open the HTML file directly. Why?', a: 'Vite replaces the name `react` with a real path before the browser sees it. Without Vite, the browser gets the bare name and does not know the file.' } }
        ]
      },
      {
        title: 'Reading the error messages',
        body: [
          'Mixed projects give a few typical messages. If you know what each one means, you do not have to guess:',
          { table: { title: 'Message, meaning, repair', head: ['Message', 'What happened', 'What helps'], rows: [['Cannot use import statement outside a module', 'The file is read as CommonJS', '`"type": "module"`, or the ending `.mjs`'], ['require is not defined in ES module scope', 'The file is an ES module, but you use `require`', 'Change it to `import`, or use the ending `.cjs`'], ['`ERR_REQUIRE_ESM`', 'You load an ES module with `require` in an older Node', '`await import(…)`, or a newer Node'], ['`ERR_REQUIRE_ASYNC_MODULE`', '`require` meets an ES module with `await` at the top level', '`await import(…)`'], ['`ERR_MODULE_NOT_FOUND`', 'The path is wrong, often without `.js` at the end', 'Write the complete file name'], ['does not provide an export named …', 'The name does not exist in this file', 'Check the name, or import the default']] } },
          '**Why is `ERR_REQUIRE_ESM` so well known?** Many packages changed to ES modules only. Projects that still used `require` broke at the next update. The reason lies in the loading: `require` must give its result at once, but an ES module may wait for something with `await`.',
          'Newer versions of Node (from 20.19 and 22.12) therefore allow `require` for an ES module, if there is no `await` at its top level. So today you see the error mostly in older environments.',
          'The last message in the table often appears with old packages. A CommonJS package gives you its object as the default. So write `import pkg from \'old-package\'` and then `const { add } = pkg`.',
          { think: { q: 'After an update of a package you get `ERR_REQUIRE_ESM`. You cannot change your project today. What do you do?', a: 'Install the last version that still had CommonJS and fix that version. Or load the package with `await import(…)` at the one place where you need it.' } }
        ]
      },
      {
        title: 'Why bundlers prefer import',
        body: [
          { word: ['Tree shaking', 'The bundler keeps only what somebody imports.'] },
          'For this it must know **before running** what is used. With `import { add } from \'./math.js\'` this is clear: only `add`. With CommonJS it often is not:',
          { lines: { title: 'Hard for a bundler', lang: 'js', rows: [
            ["const math = require('./math.cjs');", 'The whole object.'],
            ['const name = getName();', 'Known only while the program is running.'],
            ['math[name](2, 3);', 'Which function is this? The bundler cannot know, so it keeps them all.']
          ] } },
          { figure: 'shake' },
          'A package can also say in its `package.json`: `"sideEffects": false`. That means: importing one of my files does nothing by itself. Then the bundler may leave out whole files.',
          { think: { q: 'You use one function from an old library, and your bundle grows by 70 kB. What could be the reason?', a: 'The library is probably written in CommonJS. Look for a version with ES modules, or import the single file of this function.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Using one from the other', body: [
        'An ES module can import a CommonJS file: `import math from \'./math.cjs\'`. You get `module.exports` as the default. The other way round, newer versions of Node allow `require` for an ES module, as long as it has no `await` at the top level. `await import()` always works.'
      ] },
      { title: 'More small differences', body: [
        { list: ['ES modules are always in strict mode.', '`this` at the top level is `undefined`. In CommonJS it is `module.exports`.', '`__dirname` does not exist in ES modules. In Node, use `import.meta.dirname`.', 'In Node and in browsers, the path in an `import` needs the ending: `./math.js`. Bundlers are less strict.', '`await` at the top level works only in ES modules.'] }
      ] },
      { title: 'A package for both', body: [
        'With the field `exports` in the `package.json`, a package can offer one file for `import` and another for `require`. Careful: these are two modules. If a program loads both, it has everything twice, also the state in it.'
      ] },
      { title: 'type="module" in HTML', body: [
        '`<script type="module">` loads like `defer`: it does not block the page and runs after the HTML has been read. It also runs only once, even if it is on the page twice. From another domain it needs CORS.'
      ] }
    ],
    walk: [
      'How you change an old file to ES modules, step by step:',
      { code: { label: 'before (CommonJS)', lang: 'js', src: "const fs = require('fs');\nconst { add } = require('./math');\n\nfunction total(prices) {\n  return prices.reduce(add, 0);\n}\n\nmodule.exports = { total };" } },
      { code: { label: 'after (ES module)', lang: 'js', src: "import fs from 'node:fs';\nimport { add } from './math.js';\n\nexport function total(prices) {\n  return prices.reduce(add, 0);\n}", notes: [
        '**`require`** becomes `import`, at the top of the file.',
        '**The path** gets the ending `.js`.',
        '**`module.exports`** becomes `export` directly at the function.',
        '**In the `package.json`** you add `"type": "module"`. After that, all `.js` files of the project must be changed, or renamed to `.cjs`.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: '`import` and `require` are only two spellings of the same thing.', right: '`import` is known before the code runs and gives a live connection. `require` runs at this line and gives an object.' },
      { wrong: '`import { add } from \'./math.js\'` is destructuring.', right: 'It only looks like it. It is a connection to the export, and renaming is written with `as`.' },
      { wrong: 'An `import` in an `if`.', right: 'Not allowed. Use `await import(…)`.' },
      { wrong: 'A module runs again for each file that imports it.', right: 'It runs once. After that, everybody gets the same one.' },
      { wrong: 'Forgetting the ending in `import … from \'./math\'`.', right: 'Browsers and Node need `./math.js`.' },
      { wrong: "`import x from 'x'` in the browser without a bundler.", right: 'The browser does not know the name. It needs a full path or an import map.' }
    ],
    say: [
      'ES modules are the standard, with import and export. CommonJS is the older system of Node, with require and module.exports.',
      'Imports are static: all files are loaded and connected before the code runs. So a bundler can see what is used, and leave out the rest. require is a normal function that runs at its line.',
      'An import is a live connection to the variable of the other file and can only be read. With require I get an object, and a number in it is a copy from that moment. Node decides by the ending, or by the field type in the package.json.'
    ],
    follow: [
      ['When would you still use CommonJS?', 'In an existing project that works with it, or for a tool that must run on old versions of Node. For new code I use ES modules.'],
      ['How do you load code only when it is needed?', 'With `await import(…)`. A bundler makes a separate file from it.'],
      ['What happens with a circle of imports?', 'CommonJS gives a half-finished object. ES modules give an error if I use a `const` too early. I move the shared part into its own file.'],
      ['Named or default export?', 'I prefer named ones. The name is the same everywhere, and tools can rename it safely.'],
      ['What is an import map?', 'A JSON block in the HTML. It tells the browser which address belongs to a bare name such as `react`. So modules work without a bundler.'],
      ['What does `ERR_REQUIRE_ESM` mean?', 'A CommonJS file loads an ES module with `require`, and this Node version does not allow it. I use `await import(…)`, a newer Node or an older version of the package.']
    ],
    quiz: [
      ['How do you import the default export of `./math.js`?', "`import anyName from './math.js'`, without curly brackets."],
      ['A counter changes in the other file. Which system shows the new value?', 'ES modules, because of the live binding.'],
      ['Which field in the `package.json` turns `.js` files into ES modules?', '`"type": "module"`.'],
      ['Can `import … from` stand inside a function?', 'No. For that there is `await import(…)`.'],
      ['How often does a module run when five files import it?', 'Once.'],
      ['Why does tree shaking work better with ES modules?', 'The imports are known before the code runs.'],
      ["What is a bare specifier?", "A name without a path in an import, such as `'react'`."],
      ['Why could `require` not load ES modules for a long time?', '`require` gives its result at once, but an ES module may contain `await` at the top level.']
    ],
    takeaways: [
      'Use `import` and `export` for new code.',
      'Imports are loaded and connected before anything runs.',
      '`import` is a live connection, `require` gives an object with values of that moment.',
      'A module runs only once.',
      'Node decides by `.mjs`, `.cjs` or `"type"`.',
      'Static imports make tree shaking possible.',
      'A browser needs a path or an import map. Bare names are resolved by Node or a bundler.'
    ],
    figures: [
      {
        id: 'order', viewBox: '0 0 360 210', title: 'What runs first',
        desc: 'main.js imports page.js, and page.js imports math.js. math.js runs first, then page.js, and main.js last.',
        caption: 'The files are run from the deepest one up. So everything that a file needs is ready.',
        svg: `${B(20, 10, 150, 46, 'f-blue', 'main.js')}${A('M95 58 V82')}${B(20, 86, 150, 46, 'f-blue', 'page.js')}${A('M95 134 V158')}${B(20, 162, 150, 42, 'f-green', 'math.js')}${T(110, 76, 'imports', 'd-dim d-small')}${T(110, 152, 'imports', 'd-dim d-small')}${T(200, 38, 'runs third', 'd-text')}${T(200, 114, 'runs second', 'd-text')}${T(200, 188, 'runs first', 'd-bold')}`
      },
      {
        id: 'shake', viewBox: '0 0 360 170', title: 'What ends up in the bundle',
        desc: 'The file math.js has three functions: add, sub and div. With import of add, only add is in the bundle. With require, all three are.',
        caption: 'With import, the bundler knows that only add is needed.',
        svg: `${T(88, 20, 'import { add }', 'd-text d-mid')}${B(18, 32, 140, 36, 'f-green', 'add')}${B(18, 74, 140, 36, 'f-grey d-dash', 'sub')}${B(18, 116, 140, 36, 'f-grey d-dash', 'div')}${T(272, 20, 'require(…)', 'd-text d-mid')}${B(202, 32, 140, 36, 'f-yellow', 'add')}${B(202, 74, 140, 36, 'f-yellow', 'sub')}${B(202, 116, 140, 36, 'f-yellow', 'div')}`
      }
    ],
    demos: [
      {
        title: 'Which system does Node choose?',
        intro: 'Choose the ending of the file and the field `type`.',
        markup: `<div class="demo-controls"><label>File <select class="no-f"><option>app.js</option><option>app.mjs</option><option>app.cjs</option></select></label><label>package.json <select class="no-t"><option value="">no type</option><option value="module">"type": "module"</option><option value="commonjs">"type": "commonjs"</option></select></label></div><div class="demo-stage"><b class="no-o"></b></div><p class="demo-readout no-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const f = $('.no-f').value, t = $('.no-t').value;
            const [o, r] = f === 'app.mjs' ? ['ES module', 'The ending .mjs always wins. The package.json is not needed.'] : f === 'app.cjs' ? ['CommonJS', 'The ending .cjs always wins, also in a project with "type": "module".'] : t === 'module' ? ['ES module', 'The package.json decides for all .js files.'] : t ? ['CommonJS', 'The package.json decides for all .js files.'] : ['CommonJS, unless the file has import or export', 'Without a type, newer versions of Node look into the file. It is better to write the type down.'];
            G.put($('.no-o'), o); G.put($('.no-r'), r);
          }
          for (const s of ['.no-f', '.no-t']) $(s).addEventListener('change', draw); draw();
        },
        read: 'If you write `"type"` in every project, nobody has to guess.'
      },
      {
        title: 'Live or copy?',
        intro: 'The file `counter` changes its variable. Watch what the file `main` sees.',
        markup: `<div class="demo-controls"><button type="button" class="lb-u">up()</button></div><div class="demo-stage"><p>count in the file counter: <b class="lb-c"></b></p><p>main with import: <b class="lb-e"></b></p><p>main with const { count } = require(…): <b class="lb-q"></b></p></div><p class="demo-readout lb-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let c = 0; const copy = c;
          function draw() { G.put($('.lb-c'), c); G.put($('.lb-e'), c); G.put($('.lb-q'), copy); G.put($('.lb-t'), c ? 'import shows ' + c + '. The copy from require is still 0.' : 'At the beginning, all three are the same.'); }
          $('.lb-u').addEventListener('click', () => { c++; draw(); }); draw();
        },
        read: 'In CommonJS, export a function that returns the value. Then you always get the current one.'
      }
    ],
    prereqs: [['js-objects-arrays', 'a first look at `import` and `export`'], ['npm-bundlers', 'packages and bundlers'], ['async-js', '`await`']],
    related: ['vite-dev-vs-prod', 'vite-dev-works-build-breaks', 'npm-bundlers', 'js-basics', 'js-objects-arrays'],
    staff: [
      'Set `"type"` in every `package.json`.',
      'Prefer publishing one module format for libraries.',
      'Keep top-level `await` out of code that others may `require`.',
      'Check the bundle before and after changes to module formats.'
    ],
    sources: [
      ['Node.js: Modules: ECMAScript modules', 'https://nodejs.org/api/esm.html'],
      ['Node.js: Modules: CommonJS modules', 'https://nodejs.org/api/modules.html'],
      ['Node.js: Modules: Packages', 'https://nodejs.org/api/packages.html'],
      ['MDN: JavaScript modules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules'],
      ['esbuild: tree shaking', 'https://esbuild.github.io/api/#tree-shaking'],
      ['MDN: Import maps', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap'],
      ['Node.js: Errors', 'https://nodejs.org/api/errors.html']
    ],
    portal: {
      good: ['`import` is static and linked before code runs, with live read-only bindings. `require` runs at the call and returns an object, so copied numbers go stale.', 'Node uses `.mjs`, `.cjs`, then the `"type"` field. Static imports allow tree shaking.'],
      code: { lang: 'js', tags: ['javascript', 'modules', 'esm', 'bundlers'], src: "// ES module: live connection\nimport { count } from './counter.js';\n\n// CommonJS: a copy of the number at this moment\nconst { count: copy } = require('./counter.cjs');" }
    }
  });
})();
