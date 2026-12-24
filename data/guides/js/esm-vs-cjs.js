(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the three files on the left, the output of the program on the right.
  const FILES = ['report.js', 'readings.js', 'alert.js'];
  const fr = (lit, color, head, latest, out) => `${FILES.map((n, i) => B(20, 24 + i * 70, 180, 50, lit.includes(i) ? color : 'f-grey', [n, M])).join('')}
    ${B(230, 24, 190, 190, 'f-none', [head[0], 'd-bold'], [head[1], 'd-dim d-small'], [latest, 'd-mono'])}
    <rect class="f-grey" x="440" y="24" width="260" height="190" rx="8"/>${T(456, 48, 'output', 'd-dim')}${out.map((l, i) => T(456, 76 + i * 24, l, 'd-mono d-small')).join('')}`;

  registerGuide('esm-vs-cjs', {
    schema: 2,
    id: 'esm-vs-cjs', track: 'js', order: 8, level: 'Easy',
    title: 'ES modules vs CommonJS: syntax, loading, live bindings and tree shaking',
    concepts: ['javascript', 'modules', 'esm', 'bundlers'],
    verified: '2026-12-24',
    goal: 'A volunteer keeps a small set of tools for the weather station of the village of Oakford: a script that prints a morning report, a script that warns about frost, and a page for the browser. One day the report printed yesterday\'s temperature, and one changed line of import code was the reason. You will learn what the two module systems do differently, how Node decides which one a file uses, and how to mix them without surprises.',
    question: ['ES modules vs CommonJS: syntax, loading, live bindings and tree shaking.'],
    ask: [
      'How do **`import`** and **`export`** differ from **`require`** and **`module.exports`**, beyond the spelling?',
      'What is a **live binding**, and why does CommonJS give you a **copy** instead?',
      'How does **Node** decide whether a `.js` file is an ES module or CommonJS?',
      'Why can a bundler **tree-shake** ES modules so much better than CommonJS?'
    ],
    plain: 'JavaScript has two ways to split a program into files. They look similar, but they load files in a different order and share values in a different way. Which is which, and what happens when one file needs the other kind?',
    expects: [
      'That you can say **when** each system finds and runs a file, not only how it is written.',
      'That you can explain a **live binding** against a **copied value** with a small example.',
      'That you know how Node chooses, using `.mjs`, `.cjs` and the **`"type"`** field.',
      'That you can use one system from the other and name the **limits**.',
      'That you link **tree shaking** to the fact that `import` is static.'
    ],
    words: [
      ['Module', 'A file with its own private names that shares only what it exports.'],
      ['ES module (ESM)', 'The standard module system of JavaScript, written with `import` and `export`.'],
      ['CommonJS (CJS)', 'The older module system of Node, written with `require` and `module.exports`.'],
      ['Export', 'To offer a name or value to other files.'],
      ['Static', 'Known by reading the code, before it runs.'],
      ['Linking', 'The step in which each `import` is connected to the matching `export`.'],
      ['Evaluate', 'To run the code of a module.'],
      ['Live binding', 'A name that always shows the current value of the variable in the other file.'],
      ['Cycle', 'Two or more files that need each other, directly or through others.'],
      ['Top-level await', 'Using `await` in a module outside every function.'],
      ['Strict mode', 'A stricter way to run JavaScript, in which silent mistakes become errors.'],
      ['Bundler', 'A tool that joins many files into a few for the browser.'],
      ['Tree shaking', 'Leaving out exported code that no file uses.'],
      ['Package', 'A folder with a `package.json` file, often installed from the npm registry.']
    ],
    prereqs: [['js-basics', 'functions, objects, `const` and `let`'], ['js-objects-arrays', 'reading properties and copying values'], ['npm-bundlers', 'what a package and a bundler are']],
    analogy: {
      title: 'a window or a photocopy',
      paras: [
        'At the station, the current temperature is written on a board in the hut. A colleague in the office can look at the board through a **window**: when somebody writes a new number, she sees it at once. She cannot reach through the glass and change it. This is an ES module **import**.',
        'Or she can walk over in the morning, take a **photocopy** of the board and carry it back to her desk. The copy says 9 degrees all day, even when the board now says 14. She may scribble on her copy, and nothing happens to the board. This is what happens when CommonJS code takes a **number** out of another module.'
      ]
    },
    figures: [
      {
        id: 'binding', viewBox: '0 0 720 250', title: 'A window against a copy',
        desc: 'Top row, ES modules: readings.js holds the variable latest, which changes from 9 to 14. report.js has a name latest that points at the same variable, so it reads 14. Bottom row, CommonJS: module.exports holds a property latest that was set to 9 when the object was built. report.js copied that number into its own constant and still reads 9, although the private variable is 14.',
        caption: 'The import is a **window** on the variable. The destructured `require` is a **copy** of a number.',
        svg: `${T(14, 24, 'ES modules', 'd-bold')}${B(20, 36, 260, 64, 'f-blue', ['readings.js', M], ['let latest = 14', 'd-mono'])}${B(440, 36, 260, 64, 'f-green', ['report.js', M], ['latest reads 14', 'd-good d-mono'])}${A('M440 68 H282', '-good')}${T(360, 60, 'live', 'd-dim d-small d-mid')}
          ${L('M14 122 H706')}${T(14, 148, 'CommonJS', 'd-bold')}${B(20, 160, 260, 74, 'f-blue', ['variable latest = 14', 'd-mono'], ['exports.latest = 9', 'd-mono d-warn'])}${B(440, 160, 260, 74, 'f-orange', ['report.js', M], ['const latest = 9', 'd-mono d-bad'])}${A('M282 210 H438', '-bad')}${T(360, 202, 'copied once', 'd-dim d-small d-mid')}`
      },
      {
        id: 'when', viewBox: '0 0 720 260', title: 'When each system does its work',
        desc: 'ES modules in three stages before any code runs: first read every file and find its imports, then link each import to an export, then run the files, imported ones first. CommonJS in a single stage: run report.js from the top, and each require loads and runs that file at that moment.',
        caption: 'ESM **looks at everything first**. CommonJS **finds out as it goes**.',
        svg: `${T(14, 24, 'ES modules', 'd-bold')}${B(14, 36, 210, 60, 'f-blue', ['1. read and parse', 'd-text'], ['follow every import', S])}${A('M224 66 H256')}${B(258, 36, 210, 60, 'f-blue', ['2. link', 'd-text'], ['names must exist', S])}${A('M468 66 H500')}${B(502, 36, 204, 60, 'f-green', ['3. evaluate', 'd-text'], ['imported files first', S])}
          ${L('M14 130 H706')}${T(14, 158, 'CommonJS', 'd-bold')}${B(14, 172, 210, 60, 'f-orange', ['run report.js', 'd-text'], ['line by line', S])}${A('M224 202 H256')}${B(258, 172, 210, 60, 'f-orange', ['require(...)', M], ['load and run now', S])}${A('M468 202 H500')}${B(502, 172, 204, 60, 'f-orange', ['back to report.js', 'd-text'], ['next line', S])}`
      },
      {
        id: 'cycle', viewBox: '0 0 720 270', title: 'Two files that need each other',
        desc: 'On the left, CommonJS: a.cjs sets station, then requires b.cjs. b.cjs gets the half-finished exports of a.cjs, which has station but not yet unit, so it reads undefined. On the right, ES modules: a.mjs imports from b.mjs, so b.mjs runs first. b.mjs reads unit, which a.mjs has not initialised yet, and gets a ReferenceError.',
        caption: 'CommonJS hands you a **half-filled object**. ES modules **throw** when you read too early.',
        svg: `${T(180, 26, 'CommonJS', 'd-bold d-mid')}${T(540, 26, 'ES modules', 'd-bold d-mid')}${L('M360 10 V262')}
          ${B(40, 44, 280, 56, 'f-blue', ['a.cjs', M], ['station set, unit not yet', S])}${A('M110 100 V150')}${T(122, 130, 'require', 'd-dim d-small')}${B(40, 152, 280, 56, 'f-orange', ['b.cjs reads a.unit', M], ['undefined', 'd-warn d-mono'])}${A('M290 152 V102')}${T(300, 130, 'gets', 'd-dim d-small')}
          ${B(400, 44, 280, 56, 'f-blue', ['a.mjs', M], ['unit not initialised yet', S])}${A('M470 100 V150')}${T(482, 130, 'import', 'd-dim d-small')}${B(400, 152, 280, 56, 'f-red', ['b.mjs reads unit', M], ['ReferenceError', 'd-bad d-mono'])}${T(180, 242, 'no error, a wrong value', 'd-warn d-mid')}${T(540, 242, 'an error at the exact line', 'd-bad d-mid')}`
      },
      {
        id: 'decide', viewBox: '0 0 720 300', title: 'How Node decides',
        desc: 'A decision chain. A .mjs file is an ES module and a .cjs file is CommonJS. For a .js file, Node looks at the type field of the nearest package.json: module means ES module, commonjs means CommonJS. If there is no type field, Node tries CommonJS, and if the file has ES module syntax it treats it as an ES module and warns.',
        caption: 'The **file extension** wins. Then the **`"type"` field**. Only then does Node look at the code.',
        svg: `${[['.mjs or .cjs?', '.mjs: ESM, .cjs: CommonJS', 'f-green'], ['"type" in package.json?', '"module": ESM, "commonjs": CJS', 'f-blue'], ['look at the code', 'import or export: ESM, else CJS', 'f-yellow']].map(([q, a, k], i) => `${B(20, 24 + i * 90, 240, 56, k, [q, i === 1 ? 'd-mono d-small' : 'd-text'])}${B(380, 24 + i * 90, 320, 56, 'f-grey', [a, 'd-small d-text'])}${A(`M262 ${52 + i * 90} H378`, '-good')}${i < 2 ? T(318, 44 + i * 90, 'yes', 'd-dim d-small d-mid') : ''}${i < 2 ? A(`M140 ${80 + i * 90} V${112 + i * 90}`) + T(152, 100 + i * 90, 'no', 'd-dim d-small') : ''}`).join('')}${T(360, 292, 'last step: Node warns when it had to re-read the file', 'd-dim d-small d-mid')}`
      },
      {
        id: 'mix', viewBox: '0 0 720 240', title: 'One system using the other',
        desc: 'Two arrows between an ES module and a CommonJS module. From ESM, import of CommonJS gives module.exports as the default export, with some names detected. From CommonJS, require of an ES module works for a synchronous module and returns a namespace object, and fails with ERR_REQUIRE_ASYNC_MODULE if it uses top-level await. import() works from both.',
        caption: 'Both directions work, each with **one rule to remember**.',
        svg: `${B(20, 50, 190, 80, 'f-blue', ['ES module', 'd-bold'], ['.mjs', M])}${B(510, 50, 190, 80, 'f-orange', ['CommonJS', 'd-bold'], ['.cjs', M])}
          ${A('M212 70 H508', '-good')}${T(360, 46, 'import: module.exports is default', 'd-small d-text d-mid')}${A('M508 112 H212', '-good')}${T(360, 134, 'require: a namespace object', 'd-small d-text d-mid')}
          ${B(20, 165, 330, 56, 'f-red', ['require of a module with', 'd-small d-text'], ['top-level await: it fails', 'd-bad d-small'])}${B(370, 165, 330, 56, 'f-green', ['import() works from both', 'd-small d-text'], ['and gives a promise', S])}`
      }
    ],
    steppers: [{
      id: 'run', viewBox: '0 0 720 240', title: 'node report.js, with ES modules',
      desc: 'Seven frames. On the left the files report.js, readings.js and alert.js; in the middle the current stage and the value of latest; on the right the output so far. Node reads and links all files first, then runs readings.js, then alert.js, then report.js, which sees 9, adds a reading of 14 and sees 14.',
      svg: `<g class="step-frame" data-caption="Step 1: Node reads report.js and finds two import lines. No line of the program has run.">${fr([0], 'f-yellow', ['reading', 'report.js'], 'latest: not set', ['(nothing yet)'])}</g>
        <g class="step-frame" data-caption="Step 2: it follows them. readings.js and alert.js are read and parsed. alert.js also imports readings.js, which is found only once.">${fr([1, 2], 'f-yellow', ['reading', 'all three files'], 'latest: not set', ['(nothing yet)'])}</g>
        <g class="step-frame" data-caption="Step 3: linking. Every imported name is connected to an export. A missing name would be a SyntaxError here, before anything runs.">${fr([0, 1, 2], 'f-blue', ['linking', 'names connected'], 'latest: not set', ['(nothing yet)'])}</g>
        <g class="step-frame" data-caption="Step 4: evaluating starts at the bottom. readings.js runs first, because report.js depends on it, and sets latest to 9.">${fr([1], 'f-green', ['evaluate', 'readings.js'], 'latest: 9', ['readings.js runs'])}</g>
        <g class="step-frame" data-caption="Step 5: alert.js runs next, in the order of the import lines. It only plans a check for later.">${fr([2], 'f-green', ['evaluate', 'alert.js'], 'latest: 9', ['readings.js runs', 'alert.js runs'])}</g>
        <g class="step-frame" data-caption="Step 6: only now does report.js run, although its first line is a console.log. It reads 9 through the live binding.">${fr([0], 'f-green', ['evaluate', 'report.js'], 'latest: 9', ['readings.js runs', 'alert.js runs', 'report.js starts', 'report sees 9'])}</g>
        <g class="step-frame" data-caption="Step 7: report.js adds a reading of 14 and prints again. The same binding now reads 14, and the alert that runs later sees it too.">${fr([0, 1], 'f-green', ['after addReading(14)', 'then the timer'], 'latest: 14', ['readings.js runs', 'alert.js runs', 'report.js starts', 'report sees 9', 'report sees 14', 'alert sees 14'])}</g>`
    }],
    bigPicture: [
      'A **module** is a file that keeps its names to itself and shares only what it exports. JavaScript has two ways to do this. **CommonJS** came first, with Node: a function called `require` loads a file and gives you whatever it put into `module.exports`. **ES modules** are the standard: `import` and `export` are part of the language, and browsers understand them too.',
      { figure: 'when' },
      'The most important difference is not the spelling. It is **when** the work happens. That one difference explains live bindings, cycles and tree shaking.'
    ],
    stepsIntro: ['The station tools read a temperature, start at **9** degrees and record a new reading of **14**. There is also a rain total of **12.4** mm. Everything below was run with Node 26.15.1, and the bundle sizes with esbuild 0.28.2.'],
    steps: [
      {
        title: 'see the two syntaxes side by side',
        body: [
          'Both systems can export several names, or one main value. The forms are not interchangeable.',
          { table: { title: 'Same job, two spellings', head: ['Job', 'ES modules', 'CommonJS'], rows: [['export a name', '`export const unit = \'C\';`', '`exports.unit = \'C\';`'], ['export one main thing', '`export default format;`', '`module.exports = format;`'], ['import names', '`import { unit } from \'./units.js\';`', '`const { unit } = require(\'./units\');`'], ['import the main thing', '`import format from \'./units.js\';`', '`const format = require(\'./units\');`'], ['load later', '`await import(\'./units.js\')`', '`require(\'./units\')` anywhere']] } },
          'An `import` line is a **declaration**, not a function call. It must stand at the top level of a module, and the file name must be a plain string. You cannot put it inside an `if`, and you cannot build the name from a variable. Node reports a `SyntaxError` before running anything.',
          '`require` is an ordinary function. You may call it inside an `if`, inside a function, or with a name built at run time. That is flexible, and it is exactly what makes it hard for a tool to know what your program loads.',
          'The object `exports` is a shortcut for `module.exports`. Adding a property to it works. Assigning a new object to it (`exports = {...}`) breaks the link, and the file exports nothing new.'
        ]
      },
      {
        title: 'follow when files are loaded and run',
        body: [
          'With ES modules, Node does three things in order. It reads the first file and every file it imports, and every file those import. It **links** all the names. Only then does it **evaluate**, starting with the files that nothing else is waiting for.',
          { stepper: 'run' },
          'Here is the order in the station tools. `report.js` imports `readings.js` and `alert.js`, and `alert.js` imports `readings.js` too. So `readings.js` must run first, then `alert.js`, then `report.js`. `readings.js` runs only once, although two files ask for it.',
          'This has two results. First, a misspelt name is found **before** any line runs: if you import `nothing` from a file that does not export it, the program stops with a `SyntaxError` and prints nothing else. Second, imported files run before the file that imports them, even when the `import` line is near the bottom.',
          'With CommonJS, there is no looking ahead. Node runs `report.js` from the top. When it reaches `require`, it loads that file, runs it completely, and returns its `module.exports`. So `report.js starts` is printed **first**, and a `require` inside an `if` that is not taken never loads the file.',
          'In the station tools, a frost warning that is only needed in winter can therefore be `require`d inside an `if`. With ES modules you use `await import(\'./alert.js\')`, which returns a promise.'
        ]
      },
      {
        title: 'compare a live binding with a copy',
        body: [
          'The morning report printed 9 although the station had recorded 14. The CommonJS version had done this:',
          { figure: 'binding' },
          'In CommonJS, `module.exports` is an ordinary object. Writing `latest` in it copies the number **9** into a property. The destructuring line copies it **again**. `addReading(14)` changes the private variable, and nothing updates either copy.',
          'An ES module exports the **variable itself**. When the other file reads the imported name, it reads the variable now. You see 14. But the importer cannot write it: `latest = 3` throws `TypeError: Assignment to constant variable.`',
          'Do not think that CommonJS copies everything. If an export is an **object**, both files hold the same object, and changes to its properties are seen. It is the number, the string or the new assignment that is lost. To share a changing value in CommonJS, export a function such as `getLatest()`, or read `readings.latest` from the object after you have updated that property.'
        ]
      },
      {
        title: 'know that a module runs once, even in a cycle',
        body: [
          'Both systems keep a **cache**. A second `require` or `import` of the same file does not run it again: it gives you the same instance. That is why a module is a natural place for shared state, such as a list of today\'s readings.',
          'The cache is keyed by the **address** of the file. An `import` of `./readings.js?fresh` is another address, and the file runs a second time. In CommonJS you can delete an entry from `require.cache`, which some test tools do.',
          'A **cycle** is when two files need each other.',
          { figure: 'cycle' },
          'In CommonJS, `b.cjs` receives the exports of `a.cjs` **as they are at that moment**, half finished. It reads `undefined` for `unit` and the program goes on with a wrong value. In ES modules, the binding exists but is not yet initialised, so reading a `const` or `let` throws `ReferenceError: Cannot access \'unit\' before initialization`. A **function declaration** can be called in the cycle, because it is ready as soon as the modules are linked.',
          'Both faults go away if the two files move their shared part into a third file that imports neither of them.'
        ]
      },
      {
        title: 'let Node know which system a file uses',
        body: [
          'A `.js` file alone does not say which system it is. Node decides like this.',
          { figure: 'decide' },
          'Put `"type": "module"` or `"type": "commonjs"` into every `package.json`, even when you think it is obvious. Without it, a file with `import` in a `.js` file still runs, but Node prints a warning, because it had to read the file twice.',
          'An ES module has other differences too. It is **always strict**, so `y = 1` for an undeclared name throws `y is not defined`, while the CommonJS file silently creates a global variable. At the top, `this` is `undefined` in an ES module and is `module.exports` in CommonJS. Import paths need the **full file name**: `./m.js` works, `./m` fails with `ERR_MODULE_NOT_FOUND`. `require(\'./m\')` still adds `.js` for you.',
          'There is no `__dirname` or `__filename` in an ES module. Use `import.meta.dirname` and `import.meta.filename`, and `import.meta.url` for a URL. A JSON file needs `with { type: \'json\' }` on the import.',
          'If an ES module needs a real `require`, for example to load an old native add-on, `createRequire(import.meta.url)` from `node:module` makes one. It was tried with a CommonJS file and returned its exports.'
        ]
      },
      {
        title: 'use one system from the other',
        body: [
          { figure: 'mix' },
          'An ES module can **import** CommonJS. The whole `module.exports` becomes the **default** export. Node also guesses the names by reading the source without running it. The guess misses some styles: `exports.total = 12.4` and `module.exports = { total, unit }` are found, but `module.exports = { total: 12.4 }` with literal values is not, and neither is a computed key. When a named import fails, import the default and take the properties from it.',
          'A CommonJS file can **require** an ES module. This is new: it works without a flag since Node 20.19 and 22.12, and is no longer experimental since Node 25.4. It returns a **namespace object**, so the default export is in `.default`. It works only if the module, and everything it imports, has no **top-level `await`**. Otherwise you get `ERR_REQUIRE_ASYNC_MODULE`, and you must use `await import()`.',
          '**Top-level `await`** is ES modules only. A module can wait for a value before it finishes, and files that import it wait too. A **sibling** file that does not depend on it can still run in the meantime. In a test, with two side-by-side imports, the second one ran while the first was waiting.'
        ]
      },
      {
        title: 'see why static imports help bundlers',
        body: [
          'A bundler makes the page for the browser. It wants to leave out code that nobody uses. With `import { toF } from \'./units.js\'` it can see, without running anything, that only `toF` is wanted.',
          { table: { title: 'One function imported from three, minified by esbuild', head: ['Module style', 'Functions left', 'Size'], rows: [['ES modules', '`toF` only', '61 bytes'], ['CommonJS', '`toF`, `toKnots`, `dewPoint` and a helper', '294 bytes']], note: 'Some bundlers can analyse simple CommonJS better. This is one result, not a law.' } },
          'With `require`, the bundler cannot be sure what will be read from the object, so it keeps all of it.',
          'Tree shaking does not remove code that **does something** when the file loads. A top-level `console.log(\'units loaded\')` stays in the bundle, because removing it would change the behaviour. Packages can say in `package.json` with `"sideEffects": false` that their files are safe to drop.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Modules in the browser' },
      'A browser loads ES modules with `<script type="module" src="board.js"></script>`. Module scripts are deferred and always strict, and they are loaded over http, not from a `file://` page. The browser does not know `require`. It needs real addresses, such as `./units.js`: a bare name like `date-fns` needs an import map or a bundler.',
      { h3: 'Packages with two faces' },
      'A package can offer both kinds with the `exports` field: one file for `"import"` and another for `"require"`. The field also **hides** files that it does not list. Deep imports of an unlisted file fail with `ERR_PACKAGE_PATH_NOT_EXPORTED`.',
      'The risk is the **dual package hazard**. If your program uses the package through `import` in one place and through `require` in another, Node loads **two copies** with separate state. In the station example one list held the report entry and the other the alert entry. Ship one format, or keep shared state in a single CommonJS file that the ES module part only wraps.'
    ],
    staffIntro: 'A stronger answer says what you would do in a real code base with both kinds.',
    staffPoints: [
      { title: 'Migrate from the leaves', body: [
        'Start with files that nothing else in the project depends on heavily, and change one at a time. Add `"type"` first, rename files that must stay CommonJS to `.cjs`, and run the tests after each step.',
        { callout: { kind: 'staff', paras: ['Since `require(esm)` works in current Node, moving a library to ES modules breaks fewer old users than it did. Top-level `await` anywhere in its import graph still breaks them, so keep it out of library code.'] } }
      ] },
      { title: 'Publish one format when you can', body: [
        'Two builds mean two sets of behaviour to test and the hazard above. For a new library, ES modules only is often enough. If old Node versions matter, check which versions your users run before you decide.',
        { callout: { kind: 'version', paras: ['The limits of `require(esm)` are from the Node 26 documentation and tests on 26.15.1. On other versions, check the history table of the Node modules page.'] } }
      ] },
      { title: 'Watch the cycles', body: [
        'A cycle that works today can fail after somebody changes the order of an import. In a bundled build the order can differ again. Add a tool that reports cycles to your checks, and move shared constants into files that import nothing.',
        'Barrel files that re-export everything from a folder create many cycles by accident. Import from the real file in code that is close to it.'
      ] },
      { title: 'Mind what you measure', body: [
        'The 61 against 294 bytes come from a tiny example. In a large application, the gain depends on the libraries: check the built output before and after, and look at which packages are still CommonJS.',
        'For server code, size matters less than start-up time and clear errors.'
      ] }
    ],
    walks: [
      { label: 'ESM: report.js, readings.js, alert.js', lang: 'js',
        code: `// readings.js   (package.json: "type": "module")
console.log('readings.js runs');
export let latest = 9;
export function addReading(t) { latest = t; }

// alert.js
console.log('alert.js runs');
import { latest } from './readings.js';
setTimeout(() => console.log('alert sees', latest));

// report.js
console.log('report.js starts');
import { latest, addReading } from './readings.js';
import './alert.js';
console.log('report sees', latest);
addReading(14);
console.log('report sees', latest);
try { latest = 3; } catch (e) { console.log(e.constructor.name + ': ' + e.message); }
console.log(this);

// node report.js prints:
//   readings.js runs
//   alert.js runs
//   report.js starts
//   report sees 9
//   report sees 14
//   TypeError: Assignment to constant variable.
//   undefined
//   alert sees 14`,
        notes: [
          'The `console.log` lines above the imports still print after the imported files, because imports are handled first.',
          '`latest` shows 9, then 14, without a new import: it is a live binding.',
          'The last lines show that an import cannot be assigned, and that `this` is `undefined` at the top.'
        ] },
      { label: 'CommonJS: the same three files', lang: 'js',
        code: `// readings.js   (package.json: "type": "commonjs")
console.log('readings.js runs');
let latest = 9;
module.exports = {
  latest,
  addReading(t) { latest = t; },
  getLatest() { return latest; }
};

// alert.js
console.log('alert.js runs');
const readings = require('./readings.js');
setTimeout(() => console.log('alert sees', readings.latest, readings.getLatest()));

// report.js
console.log('report.js starts');
const { latest, addReading, getLatest } = require('./readings.js');
require('./alert.js');
console.log('report sees', latest);
addReading(14);
console.log('report sees', latest, 'and getLatest() gives', getLatest());
console.log(this === module.exports, require('./readings.js') === require('./readings'));

// node report.js prints:
//   report.js starts
//   readings.js runs
//   alert.js runs
//   report sees 9
//   report sees 9 and getLatest() gives 14
//   true true
//   alert sees 9 14`,
        notes: [
          'The output starts with `report.js starts`: files run when `require` is reached.',
          '`latest` is a copy and stays 9. `getLatest()` reads the variable and gives 14.',
          '`this === module.exports` is true, and two `require` calls give the same object.'
        ] },
      { label: 'mixing: import CommonJS, require ESM', lang: 'js',
        code: `// units.mjs
export const toF = c => c * 9 / 5 + 32;
export default function format(c) { return \`\${c} C\`; }

// rain.cjs
exports.total = 12.4;
exports.unit = 'mm';

// use.cjs: CommonJS requires an ES module
const units = require('./units.mjs');
console.log(units.default(9), units.toF(14));    // 9 C 57.2

// use.mjs: an ES module imports CommonJS
import rain from './rain.cjs';
import { total, unit } from './rain.cjs';
console.log(rain, total, unit);
// { total: 12.4, unit: 'mm' } 12.4 mm

// with a top-level await in slow.mjs:
try { require('./slow.mjs'); }
catch (e) { console.log(e.code); }        // ERR_REQUIRE_ASYNC_MODULE`,
        notes: [
          'From CommonJS, the default export is `units.default`, not `units` itself.',
          'From an ES module, `module.exports` is the default import. The named imports work because Node could find the names by reading the source.',
          'The last lines are a separate small file: `require` cannot wait, so a module that must wait is refused.'
        ] },
      { label: 'the dual package hazard in four small files', lang: 'js',
        code: `// node_modules/oak-log/package.json
// { "name": "oak-log",
//   "exports": { ".": { "import": "./index.mjs", "require": "./index.cjs" } } }

// index.mjs
export const entries = [];
export const add = e => entries.push(e);

// index.cjs
const entries = [];
exports.entries = entries;
exports.add = e => entries.push(e);

// alert.cjs (our own file)
const log = require('oak-log');
log.add('alert');
module.exports = () => log.entries.length;

// report.mjs (our own file)
import { add, entries } from 'oak-log';
import alertCount from './alert.cjs';
add('report');
console.log('report list:', entries, 'alert list length:', alertCount());
// report list: [ 'report' ] alert list length: 1`,
        notes: [
          'One package name, two files, two separate arrays. Each side sees only its own entry.',
          '`exports` also hides other files: `import` of `oak-log/index.cjs` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`.'
        ] }
    ],
    demos: [
      {
        title: 'What does the report see?',
        intro: 'This imitates the rules of both systems inside the page. The station starts at 9 degrees. Record new readings and compare what each way of importing shows.',
        markup: `<div class="demo-controls"><label>How report.js imports <select class="lv-kind"><option value="esm">ESM: import { latest }</option><option value="cjs">CJS: const { latest } = require(…)</option><option value="get">CJS: readings.getLatest()</option></select></label><button type="button" class="lv-add">Record a new reading</button><button type="button" class="lv-reset">Start again</button></div>
          <div class="demo-stage"><p>Inside readings.js: <strong class="lv-mod"></strong></p><p>report.js shows: <strong class="lv-rep"></strong></p></div><p class="demo-readout lv-read" aria-live="polite"></p>`,
        css: '.lv-mod,.lv-rep{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s), readings = [14, 11, 6];
          let latest = 9, copy = 9, n = 0;
          function show() {
            const kind = $('.lv-kind').value, seen = kind === 'cjs' ? copy : latest;
            G.put($('.lv-mod'), latest + ' degrees');
            G.put($('.lv-rep'), seen + ' degrees');
            G.put($('.lv-read'), seen === latest ? 'The report matches the module.' : 'The report is out of date: it holds a copy made when it started.');
            $('.lv-add').disabled = n === readings.length;
          }
          function start() { latest = 9; copy = 9; n = 0; show(); }
          $('.lv-add').addEventListener('click', () => { latest = readings[n++]; show(); });
          $('.lv-reset').addEventListener('click', start);
          $('.lv-kind').addEventListener('change', show);
          start();
        },
        read: 'Record a reading and the module shows 14, then 11, then 6 with each press. With ESM and with getLatest() the report follows. With the destructured require it stays at 9, because the number was copied once. The button stops after three readings.'
      },
      {
        title: 'How will Node read this file?',
        intro: 'Pick a file extension, the "type" field of the nearest package.json and what the file contains. The answers follow what Node 26.15.1 did for every one of these combinations.',
        markup: `<div class="demo-controls"><label>Extension <select class="nd-ext"><option>.js</option><option>.mjs</option><option>.cjs</option></select></label><label>"type" field <select class="nd-type"><option value="module">"module"</option><option value="commonjs">"commonjs"</option><option value="none">not set</option></select></label><label>The file contains <select class="nd-has"><option value="import">an import line</option><option value="require">a require call</option><option value="none">neither of them</option></select></label></div>
          <p class="demo-readout nd-read" aria-live="polite"></p>`,
        css: '.nd-read{font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() {
            const ext = $('.nd-ext').value, type = $('.nd-type').value, has = $('.nd-has').value;
            let kind = ext === '.mjs' ? 'esm' : ext === '.cjs' ? 'cjs' : type === 'module' ? 'esm' : type === 'commonjs' ? 'cjs' : has === 'import' ? 'esm' : 'cjs';
            const detected = ext === '.js' && type === 'none' && has === 'import';
            let out = kind === 'esm' ? 'Node reads it as an ES module.' : 'Node reads it as CommonJS.';
            if (detected) out += ' It runs, with a warning, because Node had to read it twice.';
            else if (kind === 'esm' && has === 'require') out += ' It fails: ReferenceError, require is not defined.';
            else if (kind === 'cjs' && has === 'import') out += ' It fails: SyntaxError, cannot use an import statement outside a module.';
            else out += ' It runs.';
            G.put($('.nd-read'), out);
          }
          ['.nd-ext', '.nd-type', '.nd-has'].forEach(s => $(s).addEventListener('change', show));
          show();
        },
        read: 'The .mjs and .cjs rows ignore the "type" field completely. A .js file follows the field. Only when the field is not set does the content of the file decide, and then an import line turns it into an ES module with a warning.'
      }
    ],
    mistakes: [
      { wrong: 'CommonJS copies the whole module when you require it.', right: 'It returns the same object. A number or string read out of it is copied, but shared objects are shared.' },
      { wrong: 'I can put an `import` line inside an `if`.', right: 'An `import` declaration must be at the top level. Use `await import()` for a conditional load.' },
      { wrong: 'ESM imports are copies that update later.', right: 'They are live views of the exporter\'s variable, and read only for the importer.' },
      { wrong: 'A `require` of an ES module always fails.', right: 'In current Node it works, unless the module graph uses top-level `await`.' },
      { wrong: 'I can use `__dirname` in my new ES module.', right: 'It does not exist there. Use `import.meta.dirname`.' },
      { wrong: 'Every import of a package gives one shared instance.', right: 'A package with separate `import` and `require` files can be loaded twice.' },
      { wrong: 'ES modules are tree-shaken, so unused code is always removed.', right: 'Code that runs at load time, and packages with side effects, may stay.' }
    ],
    say: [
      'ES modules are static: the imports are known before the code runs, so Node can link all names first and report a missing one early. CommonJS require is a function, run at the moment of the call, so the program finds its files as it goes.',
      'ESM exports are live bindings, so an importer sees the current value and cannot assign it. CommonJS gives you the module.exports object, and a number you destructure from it is a copy.',
      'Node looks at the extension first, .mjs or .cjs, then the type field in package.json, and only for ambiguous files at the code. ES modules are strict, have no __dirname and need full file names. They can import CommonJS as a default export, and CommonJS can require synchronous ES modules.',
      'Static imports let a bundler see what is used and drop the rest. With require that is much harder. Code that has effects when loaded is kept, and a package with two builds can be loaded twice.'
    ],
    follow: [
      ['Why did the report show the old temperature?', 'It destructured a number from `require`. The number was copied, and the later reading only changed the private variable. Exporting a function that returns the value, or using ES modules, fixes it.'],
      ['What happens with a cycle in each system?', 'CommonJS returns the partly filled exports object, so you may read `undefined`. ES modules link first and then throw a `ReferenceError` if a `const` or `let` is read before it is initialised. Function declarations are safe to call.'],
      ['When would you still choose CommonJS?', 'For an existing CommonJS code base that works, or a tool that must run on old Node versions. For new code I would choose ES modules, because browsers and tools use them.'],
      ['How do you load a module only when needed?', 'With `await import()` in an ES module, or in CommonJS with `require` inside the function, or `import()` there too. A bundler can turn `import()` into a separate file that is fetched later.'],
      ['Why can a package be loaded twice?', 'Because `exports` can point `import` and `require` to different files. Node treats them as two modules with two states. Publish one format, or keep the state in one of the two files.']
    ],
    quiz: [
      ['`const { latest } = require(\'./readings\')` then `addReading(14)`. What is `latest`?', 'Still 9. It is a copy made at the line of the `require`.'],
      ['An ES module has `console.log(\'first\')` above an `import` line. Which runs first?', 'The imported module. Imports are linked and evaluated before the importing file runs.'],
      ['`package.json` has `"type": "module"`. How does Node read `old.cjs`?', 'As CommonJS. The extension wins over the field.'],
      ['`require()` of an ES module fails with `ERR_REQUIRE_ASYNC_MODULE`. Why?', 'That module, or one it imports, uses top-level `await`. Use `await import()`.'],
      ['Why does `import { total } from \'./gauge.cjs\'` fail when the file is `module.exports = { [key]: 12.4 }`?', 'Node could not find the name by reading the source. Import the default and read `total` from it.'],
      ['Why does a bundler keep `toKnots` when you `require` only `toF`?', 'It cannot be sure which properties of the object are used at run time, so it keeps the whole object.'],
      ['Your report and your alert use one log package but see different entries. What happened?', 'One loaded it with `import` and one with `require`, so two copies exist: the dual package hazard.']
    ],
    takeaways: [
      '`import` is static and linked before code runs; `require` is a function run at call time.',
      'ESM imports are live and read only; a number destructured from CommonJS is a copy.',
      'A module runs once, so its state is shared.',
      'Extension first, then `"type"`, then the code.',
      'ES modules are strict and use `import.meta`, not `__dirname`.',
      '`require` of an ES module works if it has no top-level `await`.',
      'Static imports make tree shaking possible.',
      'A package with two builds can be loaded twice.'
    ],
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
      ['esbuild: tree shaking', 'https://esbuild.github.io/api/#tree-shaking']
    ],
    portal: {
      good: [
        '`import` is static and linked before code runs, with live read-only bindings. `require` runs at the call and returns an object, so copied numbers go stale.',
        'Node uses `.mjs`, `.cjs`, then the `"type"` field. Static imports allow tree shaking.'
      ],
      code: { lang: 'js', tags: ['javascript', 'modules', 'esm', 'bundlers'], src: "// ES module: live binding\nimport { latest } from './readings.js';\n\n// CommonJS: a copy of the number at this moment\nconst { latest: copy } = require('./readings.js');" }
    }
  });
})();
