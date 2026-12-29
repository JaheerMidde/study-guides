(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('execution-context-tdz', {
    schema: 3,
    id: 'execution-context-tdz',
    track: 'js',
    order: 21,
    level: 'Hard',
    title: 'Execution contexts, this, the TDZ and Annex B hoisting: why a script-to-module migration broke',
    concepts: ['javascript', 'execution-context', 'hoisting', 'esm'],
    verified: '2026-12-29',
    goal: 'After this guide you know what JavaScript prepares before the first line runs, and why old code can break when you make a module out of a script.',
    ask: ['Is it about the rules, or about a concrete **error message**?', 'Is the code a normal script or a **module**?', 'Is there HTML with `onclick="…"` that calls into it?', 'Is there a build step in between?'],
    plain: 'A team changes `<script src="shop.js">` to `<script type="module" src="shop.js">`. Not one line in `shop.js` is different, and yet the page is broken. What has changed?',
    start: {
      know: 'You know `var`, `let` and `const`, functions, and you have written `import` once.',
      need: 'JavaScript runs a piece of code in **two steps**: first it prepares all names, then it runs the lines. Almost everything in this guide follows from that.'
    },
    words: [
      ['Execution context', 'The notes that JavaScript keeps for a running piece of code.'], ['Binding', 'The connection between a name and its value.'], ['Hoisting', 'Names exist before their line has run.'], ['Temporal dead zone', 'The time in which a name exists but may not be read.'], ['Classic script', 'A `<script>` without `type="module"`.'], ['Module', 'A file with its own names, `import` and `export`.'], ['Strict mode', 'Stricter rules. Always on in modules.'], ['Sloppy mode', 'The old, forgiving rules.'], ['Annex B', 'Old browser habits written down in the standard.'], ['globalThis', 'The object with all global things. In the browser: `window`.'],
      ['Call stack', 'All execution contexts that are open at the moment, one on top of the other.'],
      ['Environment record', 'The list of names and values that belongs to one scope.']
    ],
    big: [
      { figure: 'steps' },
      { table: { title: 'What a name is worth before its line runs', head: ['Written with', 'Reading too early gives'], rows: [['`var`', '`undefined`'], ['`function f() {}`', 'the whole function'], ['`let`, `const`, `class`', 'an error']] } },
      { ordered: ['Prepare, then run.', 'What the dead zone is.', 'What a script shares with others.', 'What a module does differently.', 'Reading error messages.', 'Changing over without breaking anything.'] }
    ],
    lesson: [
      {
        title: 'Prepare, then run',
        body: [
          { word: ['Execution context', 'Whenever a script, a module or a function starts, JavaScript makes notes for it: which names are there, what is `this`, and where do I look for names that are missing here?'] },
          { word: ['Binding', 'In the first step it goes through the code and enters every declared name in these notes. Only in the second step do the lines run.'] },
          { word: ['Hoisting', 'That is why a name is already known **above** its line. Nothing is moved. It was only entered earlier:'] },
          { play: { id: 'hoist', title: 'Try it: read too early', js: "console.log(typeof hello);      // the whole function is there\nconsole.log(count);             // undefined\ntry {\n  console.log(price);           // error\n} catch (error) {\n  console.log(error.message);\n}\n\nvar count = 1;\nlet price = 20;\nfunction hello() { return 'Hello'; }", task: 'Change `let price` into `var price`. Which line prints something different now?' } },
          { think: { q: 'Three names, three results. What do they have in common?', a: 'All three were entered in the first step. The only difference is **what** they were entered with: a function, `undefined`, or "not ready yet".' } },
          '**Where are these notes?** If a function calls another one, the first is not finished yet. So its notes must be kept. They lie on a pile:',
          { word: ['Call stack', 'At each call, a new execution context is put on top. At the `return` it is taken away, and the one below goes on. What lies on top is what is running now.'] },
          { play: { id: 'stack', title: 'Try it: see the pile', task: 'Read the names from top to bottom. Who has called whom? Then call `inner()` directly and compare.', js: "function inner() {\n  const lines = new Error().stack.split('\\n');\n  const names = lines.map(l => l.match(/inner|middle|outer/)?.[0]).filter(Boolean);\n  console.log([...new Set(names)].join(' <- '));\n}\nfunction middle() { inner(); }\nfunction outer() { middle(); }\n\nouter();" } },
          'This is also what you read in every error message: the "stack trace" is a photo of this pile. And "Maximum call stack size exceeded" means that the pile has become too high, mostly because a function calls itself without an end.',
          { word: ['Environment record', 'The names of a context are stored here: each name with its value, and a link to the record of the surroundings. If a name is missing, the search goes on along this link.'] },
          'A context has **two** such references. One is for `var` and functions, and it stays the same for the whole function. The other is for `let`, `const` and `class`, and it changes at each `{` and `}`.',
          'That is the reason why a `var` in an `if` is visible in the whole function, and a `let` is not.'
        ]
      },
      {
        title: 'The dead zone is a time, not a place',
        body: [
          { word: ['Temporal dead zone', 'From the start of the block until the line with `let`, `const` or `class` has run, the name may not be touched. "Temporal" means: it is about **when**, not about where it stands.'] },
          { play: { id: 'time', title: 'Try it: above it, and nevertheless fine', js: "function show() {\n  return 'Price: ' + price;     // stands above, runs later\n}\n\ntry { show(); } catch (e) { console.log('too early:', e.message); }\n\nlet price = 20;\nconsole.log(show());            // now it works", task: 'Move the line `let price` to the very top. What does the first call do now?' } },
          'The error is meant kindly. With `var` you would have received `undefined`, and the mistake would only have shown much later: "Price: undefined".',
          { stepper: 'tdz' },
          { think: { q: 'A `let x` stands outside, and inside a block there is another `let x`. Before it, in the block, you read `x`. What do you get?', a: 'An error. The inner name is already entered in the notes of the block, so it covers the outer one from the beginning of the block.' } },
          '**Default values have a dead zone too.** Parameters are entered from left to right. So a default value may use what stands **before** it, but nothing that comes later:',
          { play: { id: 'params', title: 'Try it: parameters look to the left', task: 'Guess the three lines. Why does the last one fail, although `b` is passed?', js: "function box(width, height = width) {\n  return width + ' x ' + height;\n}\nconsole.log(box(5));\nconsole.log(box(5, 2));\n\nfunction wrong(a = b, b = 1) {\n  return a + b;\n}\nconsole.log(wrong(3, 4));\ntry {\n  wrong(undefined, 4);\n} catch (error) {\n  console.log(error.message);\n}" } },
          'With `wrong(3, 4)` nothing happens, because the default value of `a` is not needed. Only when `a` is missing does JavaScript calculate `b`, and at this moment `b` is still in its dead zone. Such an error can stay hidden for a long time.',
          'There is a second surprise. Default values do not see the variables **inside** the function. The parameters have an environment of their own, which lies around the body.'
        ]
      },
      {
        title: 'A classic script shares its names',
        body: [
          { word: ['Classic script', 'All classic scripts of a page share **one** global room. What one declares at the top, all others can see:'] },
          { lines: { title: 'Three ways a name becomes global', lang: 'js', rows: [
            ["var TAX = 0.18;", 'Also becomes `window.TAX`.'],
            ['function addToCart() { … }', 'Also becomes `window.addToCart`.'],
            ['let total = 0;', 'Visible to other scripts, but **not** on `window`.']
          ] } },
          { word: ['globalThis', 'The global object under a name that works everywhere: in the browser it is `window`.'] },
          'Old pages rely on this. `<button onclick="addToCart()">` looks for the function on `window`. This works only because it landed there.',
          { word: ['Sloppy mode', 'In addition, a forgotten `let` is forgiven: `totl = 5` silently creates a new global name. Even a typing mistake.'] },
          { think: { q: 'Two scripts of different teams both write `var data = …`. What happens?', a: 'No error, but the second one overwrites the first. This was one of the reasons for inventing modules.' } }
        ]
      },
      {
        title: 'What a module does differently',
        body: [
          { word: ['Module', 'With `type="module"` five rules change **at the same time**:'] },
          { table: { title: 'Script or module', head: ['', 'classic', 'module'], rows: [
            ['Names at the top', 'global', 'only in this file'],
            ['Forgotten `let`', 'silently global', 'error'],
            ['`this` at the top', '`window`', '`undefined`'],
            ['Runs', 'at once', 'after the HTML has been read'],
            ['Function in an `if` block', 'visible outside, too', 'only in the block']
          ] } },
          { word: ['Strict mode', 'Rows two and five come from the strict rules. In modules they are always on. In scripts you get them with `"use strict"` at the top.'] },
          { demo: 0 },
          { think: { q: 'Which of the five can you try out beforehand, without making a module of it?', a: 'Those from strict mode: write `"use strict"` at the top of the old script. The private names and the later running are not included.' } }
        ]
      },
      {
        title: 'From the error message to the rule',
        body: [
          'Every one of these changes has an error message of its own. Whoever knows them finds the place quickly:',
          { table: { title: 'After changing to a module', head: ['Message', 'Reason'], rows: [
            ['addToCart is not defined (on a click)', '`onclick` in the HTML looks at `window`, but the name is private now'],
            ['total is not defined (when loading)', 'a forgotten `let`'],
            ['Cannot set properties of undefined', '`this.shop = …` at the top'],
            ['TAX is not defined (in another script)', 'the other one runs **before** the module, or the name is private'],
            ['`Cannot access \'x\' before initialization`', 'dead zone, often with files that import each other']
          ] } },
          { demo: 1 },
          { think: { q: 'No red message when loading. Is the change finished?', a: 'No. The first row only shows on a click. So go through every path of the page once, and watch the error reports after the release.' } }
        ]
      },
      {
        title: 'Functions in blocks',
        body: [
          { word: ['Annex B', 'In the old days browsers made a function from an `if` block visible outside, too. Too many pages relied on it, so the standard wrote it down in an appendix called Annex B. It holds only in sloppy mode.'] },
          { play: { id: 'annex', title: 'Try it: the same code, two results', js: "const code = `\n  if (true) {\n    function slot() { return 'Saturday'; }\n  }\n  return typeof slot;\n`;\n\nconsole.log('sloppy:', new Function(code)());\nconsole.log('strict:', new Function('\"use strict\";' + code)());", task: 'Rewrite the code so that both give the same: `const slot = true ? () => \'Saturday\' : () => \'Sunday\';`' } },
          'The repair is simple: one name **outside**, and the condition chooses the value. This works under both rules, and is easier to read.',
          { think: { q: 'Why does the module not simply keep the old behaviour?', a: 'It is surprising: a name from a block should end with the block, as with `let`. Modules were new, no old page relied on them, so one could tidy up.' } }
        ]
      }
    ],
    after: [
      { word: ['Classic script', 'So how do you change over a page without customers noticing? In small steps that can be undone:'] },
      { ordered: ['Repair the code so that it works in **both** worlds: all names declared, no `this` at the top, no functions in blocks.', 'Change **one** file at a time.', 'What the HTML still needs is put on `globalThis` for the time being, with a date when it is to be removed.', 'Replace `onclick="…"` by `addEventListener`.', 'Watch the error reports after every step.'] }
    ],
    deeper: [
      { title: 'Two rooms for names', body: [
        'Strictly speaking a function has two sets of notes: one for `var` (for the whole function) and one for `let` and `const` (for each block). That is why a `var` in an `if` is visible outside.'
      ] },
      { title: '`typeof` is not always safe', body: [
        '`typeof x` gives "undefined" for a name that does not exist at all. In the dead zone it throws nevertheless.'
      ] },
      { title: 'Order of modules', body: [
        'Modules run after the HTML has been read, in the order of their script tags, and before `DOMContentLoaded`. A normal inline script further down on the page therefore runs **before** them.'
      ] },
      { title: 'One broken module', body: [
        'If a module throws an error, everything fails that imports it. Other script tags go on. So a page can be half alive.'
      ] }
    ],
    walk: [
      'The old file, with all five problems:',
      { code: { label: 'shop.js (classic)', lang: 'js', src: "var TAX = 0.18;                              // others read window.TAX\ntotal = 0;                                   // forgotten: let\nthis.track = name => console.log(name);      // this is window here\n\nif (new Date().getDay() === 6) {\n  function slot() { return 'Saturday 10:00'; }\n} else {\n  function slot() { return 'Wednesday 16:00'; }\n}\n\nfunction addToCart(price) {                  // called from onclick in the HTML\n  total += price * (1 + TAX);\n  track('added, pick up ' + slot());\n}" } },
      'And the version that works as a script **and** as a module:',
      { play: { id: 'fixed', title: 'shop.js (both worlds)', js: "'use strict';\nconst TAX = 0.18;\nlet total = 0;\nconst track = name => console.log(name);\n\nconst slot = new Date().getDay() === 6\n  ? () => 'Saturday 10:00'\n  : () => 'Wednesday 16:00';\n\nfunction addToCart(price) {\n  total += price * (1 + TAX);\n  track('added, pick up ' + slot());\n}\n\n// bridge for the old HTML, remove by 1 May\nglobalThis.addToCart = addToCart;\n\nglobalThis.addToCart(100);\nconsole.log(total);", task: 'Delete `let` in front of `total`. In strict mode, which message do you get?' } },
      { lines: { title: 'What was repaired', lang: 'js', rows: [
        ['let total = 0;', 'Now declared.'],
        ['const track = …', 'A name instead of `this`.'],
        ['const slot = … ? … : …', 'One name outside, two possible values.'],
        ['globalThis.addToCart = addToCart;', 'On purpose and visible, with a date. It goes when the last `onclick` is gone.']
      ] } },
      'The last step: the button is connected in the module.',
      { code: { label: 'afterwards', lang: 'js', src: "// HTML: <button class=\"add\" data-price=\"100\">Add</button>\nfor (const button of document.querySelectorAll('.add')) {\n  button.addEventListener('click', () => addToCart(Number(button.dataset.price)));\n}" } }
    ],
    mistakes: [
      { wrong: '"`let` and `const` are not hoisted."', right: 'They are entered as well, but must not be read before their line.' },
      { wrong: '"The dead zone is everything above the line."', right: 'It is a time. A function above may use the name if it is **called** later.' },
      { wrong: '"A module is a script with `import`."', right: 'It is also strict, private, and runs later.' },
      { wrong: 'Putting everything on `globalThis` for ever.', right: 'As a bridge, with a date.' },
      { wrong: 'No red message, so finished.', right: 'Click through every path. `onclick` only fails on the click.' },
      { wrong: 'A default value that uses a later parameter: `(a = b, b)`.', right: 'Parameters are entered from left to right. Put the independent one first.' }
    ],
    say: [
      'JavaScript works in two steps: first it enters all names, then it runs the lines. `var` starts as `undefined`, functions are complete, `let` and `const` are locked until their line has run. This time is the temporal dead zone.',
      'If I turn a script into a module, five things change at once: it is strict, its names are private, `this` at the top is `undefined`, it runs after the HTML, and functions in blocks stay in there.',
      'That is why `onclick` in the HTML no longer finds anything: it looks at `window`.',
      'I change over in small steps: first make the code work in both worlds, then file by file, with a dated bridge for the old HTML.'
    ],
    follow: [
      ['Why does `let` throw, instead of giving `undefined` like `var`?', 'So that a mistake is noticed where it happens. And with `const` there would be two values otherwise: first `undefined`, then the real one.'],
      ['Does `"use strict"` help as a first step?', 'Yes. It shows forgotten declarations and functions in blocks, without the names becoming private at the same time.'],
      ['What else is in an execution context?', 'What `this` is, and a reference to the notes of the surroundings. That is how closures find their outer names.'],
      ['Why do files that import each other fall into the dead zone?', 'One of the two has to run first. If it at once uses a `const` of the other one, this has not run yet.'],
      ['What is the difference between an execution context and an environment record?', 'The context belongs to one running call. It has `this`, its place in the code, and references to records. The record is the list of names and values of a scope. A closure can keep a record alive after the context is gone.'],
      ['Is there a dead zone in parameters?', 'Yes. In `(a = b, b = 1)` the default value of `a` reads `b` before it is ready. It fails only if `a` is not passed.']
    ],
    quiz: [
      ['Which two steps are there?', 'Prepare the names, then run the lines.'],
      ['What does reading a `var` too early give?', '`undefined`.'],
      ['When does the dead zone of a `let` end?', 'When its line has run.'],
      ['Why does `onclick="addToCart()"` fail after the change?', 'The name is private in the module and no longer on `window`.'],
      ['What is `this` at the top of a module?', '`undefined`.'],
      ['How do you repair a function in an `if` block?', 'One name outside, the condition chooses the value.'],
      ['What does a stack trace show?', 'The open execution contexts at this moment, the newest one on top.'],
      ['Which parameters may a default value use?', 'Only those to its left.']
    ],
    takeaways: [
      'First enter names, then run.',
      'The dead zone is a time.',
      'Scripts share names, modules do not.',
      'Each change has an error message of its own.',
      'Change over in small steps.',
      'Each call puts a context on the call stack. The names live in environment records with a link outwards.',
      'Default values may look only to the left.'
    ],
    figures: [
      {
        id: 'steps', viewBox: '0 0 360 200', title: 'Two steps',
        desc: 'Step 1 enters names: count undefined, hello function, price not ready. Step 2 runs the lines, count 1, price 20.',
        caption: 'On the left the notes after the first step, on the right at the end.',
        svg: `${T(88, 20, '1 prepare', 'd-bold d-mid')}${B(6, 30, 164, 44, 'f-blue', 'hello', 'whole function')}${B(6, 82, 164, 44, 'f-yellow', 'count', 'undefined')}${B(6, 134, 164, 44, 'f-red d-dash', 'price', 'not ready')}${A('M172 104 H188')}${T(272, 20, '2 run', 'd-bold d-mid')}${B(192, 30, 162, 44, 'f-blue', 'hello', 'whole function')}${B(192, 82, 162, 44, 'f-green', 'count', '1')}${B(192, 134, 162, 44, 'f-green', 'price', '20')}`
      }
    ],
    steppers: [
      {
        id: 'tdz', viewBox: '0 0 360 180', title: 'The way of price',
        desc: 'Block starts: price locked. First call show(): error. Line let price = 20 runs: price 20. Second call: Price: 20.',
        svg: frames([[0, 'The block starts. The name is entered, but locked.'], [1, 'show() is called and wants to read it. Too early: an error.'], [2, 'The line with let runs. The lock is gone.'], [3, 'Called again: the same function, the same line, and now it works.']].map(([n, t]) => [t, `${B(20, 24, 150, 56, n < 2 ? 'f-red d-dash' : 'f-green', 'price', n < 2 ? 'locked' : '20')}${n === 1 || n === 3 ? A('M210 52 H174') + B(214, 24, 130, 56, 'f-blue', 'show()', 'reads price') : ''}${T(180, 128, ['', 'ReferenceError', 'let price = 20;', 'Price: 20'][n], 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Script or module?',
        intro: 'Which lines still work after the change?',
        markup: `<div class="demo-controls"><label>Loaded as <select class="sm-t"><option value="0">classic script</option><option value="1">module</option></select></label><label>Line <select class="sm-l"><option value="0">var TAX = 0.18, then window.TAX</option><option value="1">total = 0 without let</option><option value="2">this.track = …</option><option value="3">onclick="addToCart()"</option><option value="4">function in an if, called outside</option></select></label></div><div class="demo-stage"><b class="sm-o"></b></div><p class="demo-readout sm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['0.18', 'The name becomes a property of window.', 'undefined', 'The name belongs only to this file.'], ['works', 'A new global name comes into being, even by mistake.', 'ReferenceError', 'Strict: every name must be declared.'], ['works', 'this is window here.', 'TypeError', 'this is undefined at the top of a module.'], ['works', 'The function lies on window.', 'ReferenceError on the click', 'The HTML looks at window and finds nothing.'], ['works', 'Annex B makes it visible outside.', 'ReferenceError', 'It ends with the block.']];
          function draw() { const m = +$('.sm-t').value, r = R[+$('.sm-l').value]; G.put($('.sm-o'), r[m * 2]); G.put($('.sm-r'), r[m * 2 + 1]); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'Every line works in the script. In the module not a single one.'
      },
      {
        title: 'Who runs first?',
        intro: 'Three scripts stand on the page in this order. The second one is an inline script.',
        markup: `<div class="demo-controls"><label>Script 1 <select class="or-1"><option value="0">classic</option><option value="1" selected>module</option></select></label><label>Script 3 <select class="or-3"><option value="0">classic</option><option value="1" selected>module</option></select></label></div><div class="demo-stage"><b class="or-o"></b></div><p class="demo-readout or-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = +$('.or-1').value, c = +$('.or-3').value; const l = [['1', a], ['2 inline', 0], ['3', c]].sort((x, y) => x[1] - y[1]).map(x => x[0]); G.put($('.or-o'), l.join(', then ')); G.put($('.or-r'), a ? 'The inline script runs before script 1. What script 1 prepares is not there yet.' : 'Script 1 runs at once. The inline script can use its names.'); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'Modules wait until the HTML has been read, and then run in their order.'
      }
    ],
    prereqs: [['var-let-const', 'scope and a first look at the dead zone'], ['this-rules', 'what decides about `this`'], ['esm-vs-cjs', 'what `import` and `export` do']],
    related: ['vite-dev-vs-prod', 'vite-dev-works-build-breaks', 'closures-loops-sibling-leak', 'let-var', 'closures'],
    staff: [
      'Make the code valid in both worlds first, then switch tags, then remove bridges, so every step can be undone alone.',
      'Check what your bundler does with top-level `this` and with files that gain their first `export`.',
      'Keep the remaining global surface small and named, because partner scripts still share it.',
      'Let ESLint with `sourceType: "module"` stop the old patterns, and turn on `blockScopedFunctions: "disallow"` while they last.'
    ],
    sources: [
      ['ECMAScript specification: Execution contexts', 'https://tc39.es/ecma262/#sec-execution-contexts'],
      ['ECMAScript specification: Annex B, block-level function declarations', 'https://tc39.es/ecma262/#sec-block-level-function-declarations-web-legacy-compatibility-semantics'],
      ['ECMAScript specification: Annex B, HTML-like comments', 'https://tc39.es/ecma262/#sec-html-like-comments'],
      ['HTML Standard: the script element (async, defer and module scripts)', 'https://html.spec.whatwg.org/multipage/scripting.html#the-script-element'],
      ['MDN: JavaScript modules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules'],
      ['MDN: let and the temporal dead zone', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz'],
      ['MDN: Strict mode', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode'],
      ['Node.js docs: vm.SourceTextModule', 'https://nodejs.org/api/vm.html#class-vmsourcetextmodule'],
      ['ESLint: no-inner-declarations', 'https://eslint.org/docs/latest/rules/no-inner-declarations']
    ],
    portal: {
      good: ['Setup enters every name first: `var` as `undefined`, functions complete, `let`/`const`/`class` uninitialised until their line has run (the TDZ is a time, not a place).', 'A module is strict, has private top-level names, `undefined` as top-level `this`, no Annex B copying of block functions, and runs after parsing. Migrate file by file, with a dated bridge on `globalThis`.'],
      code: { lang: 'js', tags: ['javascript', 'execution-context', 'hoisting', 'esm'], src: "// works the same as a classic script and as a module\nlet total = 0;                                        // declared, no implicit global\nconst track = name => console.log(name);              // no top-level this\nconst slot = isWeekend ? () => 'Saturday' : () => 'Wednesday';   // no function inside an if block\n\nfunction addToCart(price) { total += price; track('added ' + slot()); }\nglobalThis.addToCart = addToCart;                     // bridge for onclick=\"…\", remove by 1 May" }
    }
  });
})();
