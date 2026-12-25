(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // One stepper frame: the page on the left, what runs in the middle, the console on the right.
  const fr = (time, page, runs, con, note, k = 'd-dim') => `${T(360, 22, time, 'd-dim d-mid')}${T(120, 46, 'the page', 'd-bold d-mid')}${T(360, 46, 'what runs now', 'd-bold d-mid')}${T(600, 46, 'console', 'd-bold d-mid')}
    ${B(12, 58, 216, 92, page[0], ...page[1])}${B(252, 58, 216, 92, runs[0], ...runs[1])}${B(492, 58, 216, 92, con[0], ...con[1])}${T(360, 186, note, k + ' d-mid')}`;

  registerGuide('execution-context-tdz', {
    schema: 2,
    id: 'execution-context-tdz', track: 'js', order: 21, level: 'Hard',
    title: 'Execution contexts, this, the TDZ and Annex B hoisting: why a script-to-module migration broke',
    concepts: ['javascript', 'execution-context', 'hoisting', 'esm'],
    verified: '2026-12-25',
    goal: 'A farm shop page worked for six years. Then somebody changed three script tags to `type="module"`, and the page threw four different errors before anybody clicked anything. Nothing in the code had changed. By the end of this guide you will be able to say what an execution context holds, explain the temporal dead zone as a state and not as a place, name every rule that changes when a classic script becomes a module, read each error message back to its cause, and plan the migration so that the page never breaks in front of customers.',
    question: ['Execution contexts, this, the TDZ and Annex B hoisting: why a script-to-module migration broke.'],
    ask: [
      'What does JavaScript set up **before** the first line of a script, a module or a function runs?',
      'What is the **temporal dead zone**, and why does it throw where `var` gave `undefined`?',
      'What changes **silently** when a classic `<script>` becomes `<script type="module">`?',
      'What is **Annex B** block function hoisting, and why does a module switch it off?'
    ],
    plain: 'Old script files all share one big room, and a few old, forgiving rules apply there. A module gets a room of its own with strict rules, and it runs later. Which habits of the old files stop working, and how do you find them before customers do?',
    expects: [
      'That you describe the **two steps**: set up every name, then run line by line.',
      'That you explain the TDZ as a binding that **exists but is not initialised**.',
      'That you list the module changes: **strict mode, `this`, private scope, timing** and lost syntax.',
      'That you know **Annex B** copies block functions out only in sloppy code.',
      'That you map each error to its rule and migrate in **small, reversible steps**.'
    ],
    words: [
      ['Execution context', 'The record an engine keeps for one running piece of code: a script, a module or a function call. It says which names can be seen and what `this` is.'],
      ['Environment record', 'A table of names and values. Blocks, functions, modules and the global scope each have one, linked to the one outside.'],
      ['LexicalEnvironment', 'The part of a context used to look names up. It changes as code enters and leaves blocks.'],
      ['VariableEnvironment', 'The part of a context that holds the `var` names of that function or script.'],
      ['Binding', 'One name in an environment record, with its value. A binding can exist before it has a value.'],
      ['Instantiation', 'The setup step before the first line runs. Many articles call it the creation phase.'],
      ['Temporal dead zone (TDZ)', 'The time between the creation of a `let`, `const` or `class` binding and the line that initialises it. Any access then throws.'],
      ['Hoisting', 'An informal word for names being created during setup, before their line runs.'],
      ['Classic script', 'A `<script>` without `type="module"`. It shares one global scope with the other classic scripts and blocks the parser unless it has `defer` or `async`.'],
      ['Module', 'A file loaded with `type="module"` or `import`. Strict, private at the top level, deferred, and run once per URL.'],
      ['Sloppy mode', 'The forgiving default of old JavaScript: an undeclared write makes a global, and a plain call gets the global object as `this`.'],
      ['Strict mode', 'Stricter rules, on with `"use strict"`, in classes and in every module. Mistakes that sloppy mode hid become errors.'],
      ['Annex B', 'An appendix of the specification with old behaviour browsers keep for existing pages. Parts of it apply only to sloppy code or only outside modules.'],
      ['`globalThis`', 'The global object under one name everywhere: scripts, modules, workers and Node. In a page it is `window`.']
    ],
    prereqs: [['var-let-const', 'scope, hoisting and the first look at the temporal dead zone'], ['this-rules', 'how a call decides what `this` is'], ['esm-vs-cjs', 'what `import` and `export` do and when a module runs']],
    analogy: {
      title: 'from one open barn to lockable sheds',
      paras: [
        'For six years the farm market ran in one open barn. Every stallholder pinned notes to one board: the price of a punnet, the running total, the time slots. Anyone could read any note or pin a new one without asking. When somebody shouted "add a punnet" from the door, whoever had pinned that job answered.',
        'Then the market moved into lockable sheds, one per stall, each with its own board and a strict manager who refuses unregistered notes. The doors open only after the morning delivery is unpacked, so an early customer finds every shed closed. The stalls did not change; the **rules of the building** did. Shouts from the door go unanswered and notes stay inside. The fix is not to tear the sheds down, but to put a clear sign on each door and send customers to the right one on purpose.'
      ]
    },
    figures: [
      {
        id: 'context', viewBox: '0 0 720 300', title: 'What an execution context holds',
        desc: 'Left: one execution context with four parts. The LexicalEnvironment holds let, const, class and the bindings of blocks. The VariableEnvironment holds var and, inside a function, function declarations. The this binding holds the window, undefined or an object. The last row names the Function, the Realm and the ScriptOrModule. Right: the global environment of classic scripts, made of two records. The object record is the window and holds var PRICE and function addPunnet, which can be read as window.PRICE. The declarative record holds top-level let, const and class: shared by every classic script, but not on window.',
        caption: 'Every running piece of code has a context. At the top level of a classic script, names go into a **global environment that every other classic script shares**.',
        svg: `${T(177, 24, 'one execution context', 'd-title d-mid')}${T(540, 24, 'the global environment (classic scripts)', 'd-title d-mid')}
          <rect class="f-none" x="12" y="34" width="330" height="254" rx="10"/>
          ${B(24, 46, 306, 54, 'f-blue', ['LexicalEnvironment', 'd-bold'], ['let, const, class, blocks', S])}${B(24, 108, 306, 54, 'f-orange', ['VariableEnvironment', 'd-bold'], ['var, and functions inside a function', S])}
          ${B(24, 170, 306, 54, 'f-purple', ['this binding', 'd-bold'], ['window, undefined or an object', S])}${B(24, 232, 306, 46, 'f-grey', ['Function, Realm, ScriptOrModule', R])}
          <rect class="f-none" x="372" y="34" width="336" height="254" rx="10"/>
          ${B(388, 50, 304, 100, 'f-orange', ['object record = window', 'd-bold'], ['var PRICE, function addPunnet', M], ['can be read as window.PRICE', S])}
          ${B(388, 168, 304, 100, 'f-blue', ['declarative record', 'd-bold'], ['let total, const RATE', M], ['shared by scripts, not on window', S])}`
      },
      {
        id: 'phases', viewBox: '0 0 720 260', title: 'Set up first, then run line by line',
        desc: 'A grid with three rows and three columns. The code is: show(); const PRICE = 4.5; function show() returns PRICE.toFixed(2). Columns: after setup, when line 1 calls show, after line 2. Row function show: ready in all three columns. Row const PRICE: uninitialised, then ReferenceError, then 4.5. Row var PRICE, if the code used var: undefined, then a TypeError about toFixed, then 4.5.',
        caption: 'Setup creates **every** name before line 1. Only `var` and functions get a value then. A `const` throws a clear error that names `PRICE`; a `var` gives a confusing one about `toFixed`.',
        svg: `${T(96, 28, 'binding', 'd-dim d-mid')}${T(300, 28, 'after setup', 'd-dim d-mid')}${T(460, 28, 'line 1: show()', 'd-dim d-mid')}${T(620, 28, 'after line 2', 'd-dim d-mid')}
          ${[['function show', ['f-green', 'ready'], ['f-green', 'ready'], ['f-green', 'ready']],
             ['const PRICE', ['f-red', 'uninitialised'], ['f-red', 'ReferenceError'], ['f-green', '4.5']],
             ['var PRICE', ['f-orange', 'undefined'], ['f-orange', 'TypeError: toFixed'], ['f-green', '4.5']]]
            .map(([n, ...cells], i) => `${T(20, 80 + i * 64, n, 'd-mono')}${cells.map(([k, s], j) => B(226 + j * 160, 52 + i * 64, 148, 46, k, s)).join('')}`).join('')}
          ${T(360, 246, 'show();  const PRICE = 4.5;  function show() { … }', 'd-mono d-dim d-mid')}`
      },
      {
        id: 'scopes', viewBox: '0 0 720 290', title: 'One shared scope, or one scope per module',
        desc: 'Left: three classic scripts, prices.js, basket.js and slots.js, each with an arrow into one global scope that holds PRICE, total, addPunnet and pickSlot. Anyone can read and overwrite. Names travel by accident. Right: three modules, prices.js with PRICE and track, basket.js with addPunnet, slots.js with pickSlot, each with a scope of its own. Green arrows from prices and slots to basket stand for imports. Grey arrows from each module down to the global scope stand for lookups of names such as window and document.',
        caption: 'In classic scripts, top-level names are **shared by default**. In modules they are **private by default** and travel only through `import` and `export`.',
        svg: `${T(176, 24, 'classic scripts', 'd-title d-mid')}${T(540, 24, 'modules', 'd-title d-mid')}${L('M354 10 V280')}
          ${['prices.js', 'basket.js', 'slots.js'].map((f, i) => `${B(16 + i * 110, 44, 100, 40, 'f-grey', [f, M])}${A(`M${66 + i * 110} 84 V142`, '-bad')}`).join('')}
          ${B(16, 150, 320, 96, 'f-orange', ['one global scope', 'd-bold'], ['PRICE, total, addPunnet, pickSlot', M], ['anyone can read and overwrite', S])}${T(176, 274, 'names travel by accident', 'd-bad d-mid')}
          ${[['prices.js', 'PRICE, track'], ['basket.js', 'addPunnet'], ['slots.js', 'pickSlot']].map(([f, n], i) => `${B(372 + i * 116, 44, 100, 76, 'f-blue', [f, M], [n, S])}${A(`M${422 + i * 116} 120 V162`)}`).join('')}
          ${A('M474 82 H486', '-good')}${A('M602 82 H590', '-good')}
          ${B(372, 170, 332, 76, 'f-grey', ['global scope', 'd-bold'], ['window, document, globalThis', S])}${T(538, 274, 'names travel only by import', 'd-good d-mid')}`
      },
      {
        id: 'annexb', viewBox: '0 0 720 270', title: 'A function declared inside an if block',
        desc: 'Left, a sloppy classic script: the scope of slots.js holds a var-like pickSlot that is undefined at first and becomes the function. Inside the if block there is a second binding, pickSlot equals the function. A green arrow marked copied goes from the block binding to the outer one, so after the if, pickSlot() works. Right, a module: the scope of slots.js has no pickSlot at that level. The block has its binding, a dashed line is marked not copied, and after the if, calling pickSlot gives a ReferenceError.',
        caption: 'Annex B gives a sloppy script **two** bindings and copies the function out when the declaration is evaluated. Strict code keeps **one**, inside the block.',
        svg: `${T(180, 24, 'sloppy classic script', 'd-title d-mid')}${T(540, 24, 'module (always strict)', 'd-title d-mid')}
          <rect class="f-none" x="16" y="40" width="328" height="196" rx="10"/>${T(30, 62, 'scope of slots.js', 'd-dim')}
          ${B(32, 72, 296, 46, 'f-orange', ['pickSlot: undefined, then the function'])}
          <rect class="f-none" x="48" y="142" width="264" height="84" rx="8"/>${T(300, 162, 'if block', 'd-dim d-small d-end')}${B(64, 172, 232, 42, 'f-green', ['pickSlot = the function'])}
          ${A('M180 172 V124', '-good')}${T(190, 136, 'copied', 'd-good d-small')}${T(180, 260, 'after the if: pickSlot() works', 'd-good d-mid')}
          <rect class="f-none" x="376" y="40" width="328" height="196" rx="10"/>${T(390, 62, 'scope of slots.js', 'd-dim')}
          ${B(392, 72, 296, 46, 'f-red', ['no pickSlot at this level'])}
          <rect class="f-none" x="408" y="142" width="264" height="84" rx="8"/>${T(660, 162, 'if block', 'd-dim d-small d-end')}${B(424, 172, 232, 42, 'f-green', ['pickSlot = the function'])}
          ${L('M540 170 V124', ' d-dash')}${T(550, 136, 'not copied', 'd-bad d-small')}${T(540, 260, 'after the if: ReferenceError', 'd-bad d-mid')}`
      },
      {
        id: 'timing', viewBox: '0 0 720 236', title: 'When each script runs',
        desc: 'Two timelines. Classic: the parser parses, stops to run prices, basket and slots one after the other, runs the inline script, parses the rest, then DOMContentLoaded. Module: the parser keeps parsing while the three modules are fetched in the background. The inline classic script runs in the middle of parsing. Only when parsing ends do the three modules run, in order, and then DOMContentLoaded fires.',
        caption: 'Modules are **fetched early and run late**: after parsing, before `DOMContentLoaded`. An inline classic script below them now runs **first**.',
        svg: `${T(12, 70, 'classic', 'd-bold')}${T(12, 160, 'module', 'd-bold')}
          ${B(100, 50, 80, 34, 'f-green', ['parse', R])}${['prices', 'basket', 'slots'].map((s, i) => B(184 + i * 74, 50, 70, 34, 'f-orange', [s, R])).join('')}${B(406, 50, 70, 34, 'f-purple', ['inline', R])}${B(480, 50, 150, 34, 'f-green', ['parse the rest', R])}
          ${B(100, 140, 140, 34, 'f-green', ['parse', R])}${B(244, 140, 70, 34, 'f-purple', ['inline', R])}${B(318, 140, 182, 34, 'f-green', ['parse the rest', R])}${['prices', 'basket', 'slots'].map((s, i) => B(504 + i * 44, 140, 40, 34, 'f-orange', [s.slice(0, 1).toUpperCase(), R])).join('')}
          ${L('M110 196 H494', ' d-dash')}${T(300, 214, 'the three modules are fetched in the background', 'd-dim d-small d-mid')}
          ${L('M652 34 V200', ' d-dash')}${T(646, 226, 'DOMContentLoaded', 'd-dim d-small d-mid')}${T(560, 126, 'P, B, S run here', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'load', viewBox: '0 0 720 200', title: 'Sam opens the page the morning after the switch',
      desc: 'Seven frames, each with the page, what runs now and the console. 1: parsing starts and the three modules are fetched, nothing runs. 2: the inline script runs and throws ReferenceError, PRICE is not defined. 3: parsing ends, prices.js runs and throws a TypeError because this is undefined. 4: basket.js throws ReferenceError, total is not defined. 5: slots.js throws ReferenceError, pickSlot is not defined. 6: Sam clicks the button and the inline handler throws ReferenceError, addPunnet is not defined. 7: after the fix, two clicks show 9.00 pounds and the console is empty.',
      svg: `<g class="step-frame" data-caption="Step 1: the parser reads the head and finds three script tags with type=module. It starts fetching all three in the background, and keeps parsing. Nothing has run yet.">${fr('0 ms: parsing starts', ['f-grey', [['reading the head', R]]], ['f-blue', [['fetching 3 modules', 'd-text'], ['nothing runs yet', S]]], ['f-grey', [['empty', S]]], 'type=module means: fetch now, run after parsing')}</g>
        <g class="step-frame" data-caption="Step 2: the parser reaches the small inline script that writes the price into the page. It is still a classic script, so it runs at once. PRICE was never global in a module, and the module has not even run, so the price label stays empty.">${fr('parser reaches the inline script', ['f-yellow', [['price label: empty', R]]], ['f-purple', [['inline classic script', 'd-bold'], ['PRICE.toFixed(2)', M]]], ['f-red', [['ReferenceError:', R], ['PRICE is not defined', M]]], 'two causes at once: private scope and late timing', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: parsing ends and the modules run in order. prices.js passes this to an old analytics wrapper. In a module, top-level this is undefined, so writing root.track throws a TypeError.">${fr('parsing ends, modules run', ['f-grey', [['page drawn', R]]], ['f-blue', [['prices.js', M], ['…})(this);', M]]], ['f-red', [['TypeError: Cannot set', R], ['properties of undefined', R], ["(setting 'track')", R]]], 'top-level this is undefined in a module', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: basket.js starts with total = 0 and no declaration. In sloppy mode that line made a global. In strict mode it is an error, so the rest of basket.js never runs.">${fr('basket.js runs', ['f-grey', [['page drawn', R]]], ['f-blue', [['basket.js', M], ['total = 0;', M]]], ['f-red', [['ReferenceError:', R], ['total is not defined', M]]], 'strict mode: no globals by accident', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: slots.js declares pickSlot inside an if block and calls it after the block. In a module there is no Annex B copy outside the block, so the name is not found.">${fr('slots.js runs', ['f-grey', [['no time slot shown', R]]], ['f-blue', [['slots.js', M], ['pickSlot();', M]]], ['f-red', [['ReferenceError:', R], ['pickSlot is not defined', M]]], 'the block function stays in its block', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: DOMContentLoaded has fired. Sam clicks Add a punnet. The onclick attribute looks the name up in the global scope, where addPunnet no longer lives.">${fr('Sam clicks the button', ['f-yellow', [['Add a punnet', 'd-bold'], ['nothing happens', S]]], ['f-purple', [['onclick="addPunnet()"', M]]], ['f-red', [['ReferenceError:', R], ['addPunnet is not defined', M]]], 'module names are not global names', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: after the fix. Each module imports what it needs, basket.js attaches its own click listener, and the slot is chosen with a const. Two clicks show 9.00 pounds and the console stays empty.">${fr('after the fix', ['f-green', [['£9.00 after 2 clicks', 'd-text'], ['slot: Sat 10:00', S]]], ['f-green', [['imports and', 'd-text'], ['addEventListener', M]]], ['f-green', [['no errors', 'd-text']]], 'every name has one clear home', 'd-good')}</g>`
    }],
    bigPicture: [
      'Whenever JavaScript starts a piece of code, it first builds a record of which names exist, what they hold, and what `this` is. That record is the **execution context**. A classic script and a module get records with different rules, and that is the whole story of the farm shop.',
      { figure: 'context' },
      'The record shows up in two moments: when a name is used before its line, and when code moves from one kind of record to another. A migration to modules is the second moment for a whole page at once, and each habit that leaned on the shared room breaks with an error that points to one rule.'
    ],
    stepsIntro: ['The page is `pick.example`, the booking page of Brook Lane Farm for pick-your-own strawberries. A 1 kg punnet costs £4.50, and the Saturday slots start at 10:00. Ola, who looks after the site, wanted to use one small date library with `import`, and changed the three script tags to `type="module"` in one go. Every error quoted below was reproduced in Node 24.24.0, which uses the same V8 engine as Chrome, by running the same files as classic scripts and as modules.'],
    steps: [
      {
        title: 'see the two steps behind every piece of code',
        body: [
          'An engine never runs a file from the top in one pass. First it **instantiates**: it reads every declaration and creates every name. Then it **evaluates**: it runs the statements in order. The specification calls the first step `GlobalDeclarationInstantiation` for a script and `FunctionDeclarationInstantiation` for a call.',
          { figure: 'phases' },
          'After setup, a `var` holds `undefined` and a function declaration holds the whole function, which is why a function can be called above its line. A `let`, `const` or `class` holds **nothing**: the binding exists but is not initialised. That is the only difference between "hoisted" and "not hoisted" that matters.',
          'So with `const PRICE`, calling `show()` too early throws a `ReferenceError` that names `PRICE`. With `var PRICE`, it throws a `TypeError` about `toFixed`. Both are bugs; only one tells you where to look.'
        ]
      },
      {
        title: 'treat the TDZ as a state in time, not a place in the file',
        body: [
          'The temporal dead zone is the **time** between the creation of a binding and the moment its declaration runs. A function written above `const PRICE` is fine, as long as it is called after that line.',
          'Four cases surprise people: `typeof` throws inside the zone; a default parameter can read only parameters to its left; a `class` is in the zone like `let`; and all `case` clauses of a `switch` share one block. The fourth walk below runs each of them.',
          'The zone can even last for ever. If a classic script throws while it initialises a top-level `let`, that binding stays uninitialised for the life of the page. In Node 24, a later script that wrote to it got `Cannot access \'stock\' before initialization`, and one that declared it again got `Identifier \'stock\' has already been declared`.',
          { callout: { kind: 'warn', paras: ['The TDZ turns "used too early" from a silent `undefined` into an error at the exact name. When moving from `var` to `const` makes new errors appear, the code did not get worse. It got honest about an order that was already wrong.'] } }
        ]
      },
      {
        title: 'know where top-level names live in a classic script',
        body: [
          'The global environment of classic scripts has **two** records. The object record is `window`: top-level `var` and function declarations become its properties, so an `onclick` attribute can find `addPunnet`. The declarative record holds top-level `let`, `const` and `class`, shared by every classic script but **not** on `window`.',
          'That is how classic scripts talked without `import`, and it is a trap. Two classic scripts that both declare `let total` collide, and the second fails with `SyntaxError: Identifier \'total\' has already been declared` before **any** of its lines run.',
          { figure: 'scopes' },
          'A module gets a **module environment record** whose outer link is the global environment. It can still read `window`, `document` and even a global `let` from an older script. Nothing it declares goes the other way, and two modules can both declare `let total` without conflict.'
        ]
      },
      {
        title: 'list everything that changes when a script becomes a module',
        body: [
          '`type="module"` looks like a switch for `import` syntax. It changes several rules at once.',
          { table: { title: 'Classic script against module', head: ['What', 'Classic script', 'Module'], rows: [
            ['Mode', 'Sloppy unless `"use strict"`', 'Always strict'],
            ['Top-level `this`', '`window`', '`undefined`'],
            ['Top-level `var` and functions', 'Properties of `window`', 'Private to the file'],
            ['Function in an `if` block', 'Copied out by Annex B', 'Stays in the block'],
            ['When it runs', 'At once, blocking the parser', 'After parsing, before `DOMContentLoaded`'],
            ['Same URL twice', 'Runs twice', 'Runs once'],
            ['`<!--` comments, `010`, `with`', 'Allowed', '`SyntaxError`, no line runs']
          ], note: 'The last row is easy to miss: Node 24 says `HTML comments are not allowed in modules`, and no line of the file runs.' } },
          'Strict mode alone has several parts: writes to undeclared names or read-only properties throw, `delete` of a plain name and duplicate parameters are errors, and a plainly called function gets `undefined` as `this`, which matters for every helper inside a module.'
        ]
      },
      {
        title: 'read each error back to its rule',
        body: [
          { stepper: 'load' },
          'Each message names its rule: a name expected in the shared scope, a wrapper that received `undefined` as `this`, an implicit global refused, a block function no longer copied out. The click error is the one customers see: an inline handler looks names up in a scope chain that ends at the global object and never enters a module.',
          'One failing module does not stop the others, because each `<script type="module">` is its own module graph. That is why a half-migrated page can look half alive.',
          { callout: { kind: 'staff', paras: ['The inline script failed because `PRICE` is private **and** because the module had not run yet. Adding `globalThis.PRICE = PRICE` fixes only the first cause. When an error survives a fix, look for a second rule.'] } }
        ]
      },
      {
        title: 'understand Annex B block functions before you remove them',
        body: [
          'Before 2015 the language did not define functions declared in blocks, but browsers allowed them. ES2015 scoped them to their block, and Annex B keeps the old meaning alive for **sloppy** code only.',
          { figure: 'annexb' },
          'In sloppy code a block function makes two bindings: one in the block, and a `var`-like one outside that starts as `undefined` and receives the function when the declaration is evaluated. So calling `pickSlot()` before the `if` gives `TypeError: pickSlot is not a function`, and after it works. At the top of a script the outer copy even becomes `window.pickSlot`.',
          'In strict code, and so in every module, only the block binding exists. Do not try to bring the old rule back. Declare one name and choose its value: `const pickSlot = weekend ? () => "Sat 10:00" : () => "Wed 16:00";` works the same in both worlds.'
        ]
      },
      {
        title: 'plan the move so customers never see the break',
        body: [
          { figure: 'timing' },
          'Timing is the change no linter sees. A classic script runs when the parser reaches it. A module, inline or external, is fetched in parallel and runs after parsing, in document order with deferred scripts. `defer` has no effect on modules, and `async` runs them as soon as they are ready.',
          'Ola\'s second attempt took four small releases. First, a linter run with `sourceType: "module"` that listed every implicit global, the block function and the top-level `this`. Second, fixes valid in **both** worlds: `let total`, `globalThis`, one `const` for `pickSlot`. Third, one file at a time to a module, with a deliberate bridge, `globalThis.addPunnet = addPunnet`. Fourth, the inline handler replaced by `addEventListener` and the bridge deleted.',
          'Test over `http://`: modules are fetched with CORS rules, so a page opened from `file://` fails for reasons unrelated to the code.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before you add type="module"' },
      { ordered: ['Lint with `sourceType: "module"`.', 'Find inline handlers and inline classic scripts below the modules.', 'Replace top-level `this` with `globalThis` and block functions with one `const`.', 'Move one file at a time, with explicit, dated bridges.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: why the migration should be boring, what bundlers quietly do with the same code, the risk of the shared global scope that remains, and how to keep the old rules from coming back.',
    staffPoints: [
      { title: 'Make every step reversible and boring', body: [
        'The first attempt changed three tags and broke five things. The second changed nothing visible for three releases. That is the right shape for any change of runtime rules: make the code valid in **both** worlds, switch, then remove the bridges. Each step can be undone alone and has one obvious way to fail.',
        'Measure it as well: an error handler that counts `ReferenceError` and `TypeError` by message shows within minutes whether a release broke a path no test covers.'
      ] },
      { title: 'Know what the bundler does with the same file', body: [
        'Many migrations happen when old files move into Vite, webpack or esbuild. A bundler treats a file with `import` or `export` as a module and applies the same rules, sometimes silently.',
        { callout: { kind: 'version', paras: ['esbuild 0.28.2, tried for this guide, turned `(function (root) { … })(this)` into `(function (root) { … })(void 0)` in a file with an `export`, with no warning. Without any `export`, the file was wrapped as CommonJS and received `exports`. So the bug can appear when a harmless-looking `export` is added.'] } }
      ] },
      { title: 'The shared global scope does not go away', body: [
        'Modules protect their own names. They do not protect the page from classic scripts that a tag manager or a chat widget still adds. Two partner scripts with `let config` at the top level collide, and the second runs no line at all.',
        'Keep the global surface small: one name space such as `globalThis.brookLane`, and every new global name treated as a decision in review.'
      ] },
      { title: 'Let the tools hold the line', body: [
        'After the migration, old habits return with copied snippets. ESLint with `sourceType: "module"` reports implicit globals through `no-undef`, top-level `this` through `no-invalid-this`, and refuses `<!--` and `010` as parse errors.',
        'One rule needs care. In ESLint 9.39.5, `no-inner-declarations` with default options did **not** report a function in an `if` block of a module, because that is legal strict code. Turn on `blockScopedFunctions: "disallow"` while the old pattern is still around.'
      ] }
    ],
    walks: [
      { label: 'index.html and three classic scripts: the page that worked', lang: 'js',
        code: `<!-- index.html (before): three classic scripts and an inline one -->
<script src="prices.js"></script>
<script src="basket.js"></script>
<script src="slots.js"></script>
<script>
  document.querySelector('#price').textContent = '£' + PRICE.toFixed(2);
</script>
<button onclick="document.querySelector('#total').textContent = addPunnet()">
  Add a punnet
</button>

// prices.js
var PRICE = 4.5; // pounds for a 1 kg punnet
(function (root) {
  root.track = function (event) { (root.events = root.events || []).push(event); };
})(this);

// basket.js
total = 0;
function addPunnet() {
  total = total + PRICE;
  track('add');
  return '£' + total.toFixed(2);
}

// slots.js
var weekend = new Date(2027, 5, 12).getDay() === 6; // Saturday 12 June 2027
if (weekend) {
  function pickSlot() { return 'Sat 10:00'; }
} else {
  function pickSlot() { return 'Wed 16:00'; }
}
var firstSlot = pickSlot();`,
        notes: [
          'Every file leans on the shared scope: `basket.js` reads `PRICE` and calls `track` without importing anything, because `prices.js` ran first.',
          '`total = 0` quietly creates `window.total`, and the wrapper passes top-level `this`, which is `window` here. `pickSlot` works after its block only because Annex B copies it out.',
          'All of it is legal in a sloppy classic script: two clicks return `£9.00` and the first slot is `Sat 10:00`.'
        ] },
      { label: 'migrate-check.mjs: run the same files both ways', lang: 'js',
        code: `// migrate-check.mjs: run each legacy file as a classic script and as a module.
// Run: node --experimental-vm-modules migrate-check.mjs
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const files = ['prices.js', 'basket.js', 'slots.js'];

function asScripts() {
  const realm = vm.createContext({});          // one global object, shared like window
  for (const f of files) {
    try { new vm.Script(readFileSync(f, 'utf8'), { filename: f }).runInContext(realm); }
    catch (e) { return \`\${f}: \${e.name}: \${e.message}\`; }
  }
  const click = vm.runInContext('addPunnet(); addPunnet()', realm);
  return \`all ran; two clicks give \${click}, slot \${vm.runInContext('firstSlot', realm)}\`;
}

async function asModules() {
  const realm = vm.createContext({});
  const out = [];
  for (const f of files) {                      // each file is its own module graph
    const m = new vm.SourceTextModule(readFileSync(f, 'utf8'), { context: realm, identifier: f });
    await m.link(() => { throw new Error('no imports here'); });
    try { await m.evaluate(); out.push(\`\${f}: ran\`); }
    catch (e) { out.push(\`\${f}: \${e.name}: \${e.message}\`); }
  }
  try { vm.runInContext('addPunnet()', realm); }  // what onclick="addPunnet()" does
  catch (e) { out.push(\`click: \${e.name}: \${e.message}\`); }
  return out.join('\\n  ');
}

console.log('classic scripts:\\n  ' + asScripts());
console.log('modules:\\n  ' + await asModules());

// Output in Node 24.24.0:
// classic scripts:
//   all ran; two clicks give £9.00, slot Sat 10:00
// modules:
//   prices.js: TypeError: Cannot set properties of undefined (setting 'track')
//   basket.js: ReferenceError: total is not defined
//   slots.js: ReferenceError: pickSlot is not defined
//   click: ReferenceError: addPunnet is not defined`,
        notes: [
          '`vm.Script` runs source as a classic script against one shared global object; `vm.SourceTextModule` runs the same text as a module in the same realm.',
          'The last `runInContext` imitates an inline handler, which looks `addPunnet` up from global code. It fails because the module kept the function private.',
          'It is a cheap preview before any browser sees the change. It does not imitate timing or the DOM; those need a real page served over `http://`.'
        ] },
      { label: 'prices.js, slots.js, basket.js: the modules after the fix', lang: 'js',
        code: `// prices.js: a module now, so it says what it shares
export const PRICE = 4.5; // pounds for a 1 kg punnet

export function track(event) {
  (globalThis.events ??= []).push(event);
}

// slots.js: one binding, chosen once, at the top level
const weekend = new Date(2027, 5, 12).getDay() === 6;

export const pickSlot = weekend
  ? () => 'Sat 10:00'
  : () => 'Wed 16:00';

// basket.js: imports what it needs and wires its own button
import { PRICE, track } from './prices.js';
import { pickSlot } from './slots.js';

let total = 0;

export function addPunnet() {
  total = total + PRICE;
  track('add');
  return '£' + total.toFixed(2);
}

document.querySelector('#add').addEventListener('click', () => {
  document.querySelector('#total').textContent = addPunnet();
});
document.querySelector('#slot').textContent = pickSlot();

// Bridge for old code that still calls addPunnet() from HTML. Delete by 1 March.
globalThis.addPunnet = addPunnet;`,
        notes: [
          'Every name that crosses a file now crosses it by `import` and `export`, so `basket.js` says where `PRICE` comes from. `globalThis` replaces top-level `this`.',
          '`pickSlot` is one `const`, chosen once, so there is nothing left for Annex B to do.',
          'The bridge is deliberate and dated. Run with a stand-in `document` in Node 24, two clicks gave `£9.00`, the slot was `Sat 10:00`, and `globalThis.PRICE` stayed `undefined`.'
        ] },
      { label: 'tdz-cases.mjs: six ways into the temporal dead zone', lang: 'js',
        code: `// tdz-cases.mjs: six ways to meet the temporal dead zone. Run: node tdz-cases.mjs
import vm from 'node:vm';

const tryIt = (name, fn) => {
  try { console.log(name.padEnd(22), 'ok:', fn()); }
  catch (e) { console.log(name.padEnd(22), \`\${e.name}: \${e.message}\`); }
};

tryIt('call before const', () => {
  function show() { return '£' + PRICE.toFixed(2); }
  const early = show();            // PRICE exists but is not initialised yet
  const PRICE = 4.5;
  return early;
});

tryIt('call after const', () => {
  function show() { return '£' + PRICE.toFixed(2); }
  const PRICE = 4.5;
  return show();                   // same function, called later: fine
});

tryIt('typeof in the zone', () => {
  const kind = typeof punnets;     // typeof does not protect here
  let punnets = 2;
  return kind;
});

tryIt('default parameters', () => {
  function book(slot = day, day = 'Sat') { return slot; }
  return book();                   // slot's default reads day too early
});

tryIt('class before its line', () => {
  const b = new Basket();
  class Basket {}
  return b;
});

tryIt('one block, two cases', () => {
  switch ('pay') {
    case 'add': let note = 'added'; break;
    case 'pay': note = 'paid'; return note; // same block, never initialised
  }
});

// A classic script that throws leaves its global let in the zone for good.
const page = vm.createContext({});
const run = src => { try { return new vm.Script(src).runInContext(page); } catch (e) { return \`\${e.name}: \${e.message}\`; } };
console.log('script 1'.padEnd(22), run('let stock = loadStock(); function loadStock() { throw new Error("stock feed down"); }'));
console.log('script 2 writes'.padEnd(22), run('stock = 40'));
console.log('script 3 declares'.padEnd(22), run('let stock = 40'));

// Output in Node 24.24.0:
// call before const      ReferenceError: Cannot access 'PRICE' before initialization
// call after const       ok: £4.50
// typeof in the zone     ReferenceError: Cannot access 'punnets' before initialization
// default parameters     ReferenceError: Cannot access 'day' before initialization
// class before its line  ReferenceError: Cannot access 'Basket' before initialization
// one block, two cases   ReferenceError: Cannot access 'note' before initialization
// script 1               Error: stock feed down
// script 2 writes        ReferenceError: Cannot access 'stock' before initialization
// script 3 declares      SyntaxError: Identifier 'stock' has already been declared`,
        notes: [
          'The first two cases are the same function; only **when** it is called differs. Old checks such as `typeof thing === "undefined"` change meaning when `thing` becomes a `let` in the same scope.',
          'Defaults run left to right, so they may use earlier parameters only. Wrap a `case` in braces to give it a block of its own.',
          'In the same Node run, a later script that only read `stock` got `stock is not defined`, another wording for the same state, so do not search logs for one wording only.'
        ] }
    ],
    demos: [
      {
        title: 'Classic script or module?',
        intro: 'Pick one line from the old farm shop code. The demo shows what it did as a classic script, what it does as a module, and a version that works in both. The results were recorded by running each line in Node 24.24.0, with the same engine as Chrome; the demo looks them up, it does not run them.',
        markup: `<div class="demo-controls"><label>Old line <select class="cm-line"></select></label><label><input type="checkbox" class="cm-fix"> show the version that works in both</label></div>
          <div class="demo-stage"><p class="cm-code"><code class="cm-src"></code></p><table><thead><tr><th scope="col">Run as</th><th scope="col">Result</th></tr></thead><tbody class="cm-rows"></tbody></table></div><p class="demo-readout cm-read" aria-live="polite"></p>`,
        css: '.cm-rows .is-bad{color:#f87171;font-weight:700}.cm-rows .is-good{color:#4ade80}:root[data-theme="light"] .cm-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .cm-rows .is-good{color:#15803d}.cm-code{margin:0 0 8px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const lines = [
            ['top-level this', 'typeof this', '"object" (the window)', '"undefined"', 'typeof globalThis', 'A module has no global this at the top level.'],
            ['undeclared total', 'total = 0;', 'makes window.total', 'ReferenceError: total is not defined', 'let total = 0;', 'Strict mode refuses globals made by accident.'],
            ['analytics wrapper', '(function (root) { root.track = fn; })(this);', 'sets window.track', 'TypeError: Cannot set properties of undefined (setting \'track\')', '(function (root) { root.track = fn; })(globalThis);', 'The wrapper received undefined as root.'],
            ['var on window', 'var shop = "Brook Lane"; window.shop', '"Brook Lane"', 'undefined', 'globalThis.shop = "Brook Lane";', 'Top-level var in a module is private, so window never sees it.'],
            ['block function', 'if (weekend) { function pickSlot() {…} } pickSlot();', '"Sat 10:00"', 'ReferenceError: pickSlot is not defined', 'const pickSlot = weekend ? … : …;', 'Annex B copies the function out only in sloppy code.'],
            ['HTML comment', '<!-- old comment', 'the line is ignored', 'SyntaxError: HTML comments are not allowed in modules', '// old comment', 'The whole module fails to parse, so not one line runs.'],
            ['octal number', 'var n = 010;', '8', 'SyntaxError: Octal literals are not allowed in strict mode.', 'var n = 0o10;', 'Write octal with 0o, which means the same in both modes.'],
            ['plain call', 'function who() { return typeof this; } who()', '"object"', '"undefined"', 'who.call(globalThis)', 'A plainly called function gets undefined as this in strict code.']
          ];
          G.put($('.cm-line'), lines.map((l, i) => G.el('option', { value: String(i) }, l[0])));
          function show() {
            const [, src, classic, mod, fix, why] = lines[Number($('.cm-line').value)];
            const fixed = $('.cm-fix').checked, bad = /Error/.test(mod) || mod === '"undefined"' || mod === 'undefined';
            G.put($('.cm-src'), fixed ? fix : src);
            const rows = fixed ? [['classic script', 'works', 'is-good'], ['module', 'works', 'is-good']]
              : [['classic script', classic, null], ['module', mod, bad ? 'is-bad' : null]];
            G.put($('.cm-rows'), rows.map(([a, b, k]) => G.el('tr', {}, G.el('th', { scope: 'row' }, a), G.el('td', { class: k }, b))));
            G.put($('.cm-read'), fixed ? 'This version means the same thing under both sets of rules, so it can be released before the switch.' : why);
          }
          $('.cm-line').addEventListener('change', show); $('.cm-fix').addEventListener('change', show);
          show();
        },
        read: 'Go through all eight lines with the box unticked, then tick it. Every fix works in both worlds, which is the point: you can release the fixes first and switch the tags later.'
      },
      {
        title: 'Walk through setup and the temporal dead zone',
        intro: 'This is a model of a slightly longer version of the program in the second figure. A helper catches errors, so the program can go on after the early call. Choose how `PRICE` is declared, then run it one line at a time and watch the bindings.',
        markup: `<div class="demo-controls"><label>Declare PRICE with <select class="tz-kind"><option value="const">const</option><option value="let">let</option><option value="var">var</option></select></label><button type="button" class="tz-next">Run the next line</button><button type="button" class="tz-again">Start again</button></div>
          <div class="demo-stage"><ol class="tz-code" start="0"></ol><table><thead><tr><th scope="col">Binding</th><th scope="col">Holds now</th></tr></thead><tbody class="tz-rows"></tbody></table></div><p class="demo-readout tz-read" aria-live="polite"></p>`,
        css: '.tz-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.92rem;margin:0 0 10px;padding-left:2.2em}.tz-code .is-now{outline:2px solid #7c9cff;outline-offset:2px}.tz-rows .is-zone{color:#f87171}:root[data-theme="light"] .tz-rows .is-zone{color:#b91c1c}:root[data-theme="light"] .tz-code .is-now{outline-color:#3b5bdb}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const ZONE = 'nothing yet (in the zone)';
          let at, b;
          const code = kind => ['(setup: every name is created)', 'const kind = typeof show;', 'const label = safeShow();', kind + ' PRICE = 4.5;', 'const again = safeShow();', 'function safeShow() { try { return show(); } catch (e) { return e.name; } }', 'function show() { return "£" + PRICE.toFixed(2); }'];
          function draw(msg) {
            G.put($('.tz-code'), code($('.tz-kind').value).map((c, i) => G.el('li', { class: i === at ? 'is-now' : null }, c)));
            G.put($('.tz-rows'), ['kind', 'label', 'PRICE', 'again', 'safeShow', 'show'].map(n => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', { class: b[n] === ZONE ? 'is-zone' : null }, b[n]))));
            $('.tz-next').disabled = at >= 4;
            G.put($('.tz-read'), msg);
          }
          function start() {
            const kind = $('.tz-kind').value;
            at = 0;
            b = { kind: ZONE, label: ZONE, PRICE: kind === 'var' ? 'undefined' : ZONE, again: ZONE, safeShow: 'the whole function', show: 'the whole function' };
            draw('Setup: both functions are ready, kind, label and again are in the zone, and PRICE is ' + (kind === 'var' ? 'undefined, because it is a var.' : 'in the zone, because it is a ' + kind + '.'));
          }
          function next() {
            const kind = $('.tz-kind').value;
            at++;
            if (at === 1) { b.kind = '"function"'; draw('Line 1: show is a function declaration, so it already holds the whole function. typeof gives "function".'); }
            if (at === 2) {
              b.label = kind === 'var' ? '"TypeError"' : '"ReferenceError"';
              draw(kind === 'var' ? 'Line 2: show() reads PRICE, which is undefined, and PRICE.toFixed throws TypeError: Cannot read properties of undefined (reading \'toFixed\'). The message never names PRICE.' : 'Line 2: show() reads PRICE while it is still in the zone: ReferenceError: Cannot access \'PRICE\' before initialization. The message names the binding.');
            }
            if (at === 3) { b.PRICE = '4.5'; draw('Line 3: the declaration runs. PRICE leaves the zone and holds 4.5. Nothing else changes.'); }
            if (at === 4) { b.again = '"£4.50"'; draw('Line 4: the same function, called after line 3, returns £4.50. Same code, later time: that is the temporal in temporal dead zone.'); }
          }
          $('.tz-next').addEventListener('click', next); $('.tz-again').addEventListener('click', start); $('.tz-kind').addEventListener('change', start);
          start();
        },
        read: 'Run all four lines with const, then with var. Both versions fail at line 2 and work at line 4; only the const version tells you which name was read too early.'
      }
    ],
    mistakes: [
      { wrong: '`type="module"` only lets me use `import` and `export`.', right: 'It also makes the file strict, sets top-level `this` to `undefined`, keeps top-level names private, defers it and runs it once per URL.' },
      { wrong: '`let` and `const` are not hoisted, `var` is.', right: 'All three are created during setup. `var` starts as `undefined`; `let` and `const` start uninitialised and throw until their line runs.' },
      { wrong: '`typeof x` never throws.', right: 'It does for a `let`, `const` or `class` that is still in the temporal dead zone.' },
      { wrong: 'A function in an `if` block is visible after the block, I have done it for years.', right: 'Only in sloppy code, through Annex B. In a module it stays in the block. Declare one name outside and choose its value inside.' },
      { wrong: 'The inline handler fails because the module is broken.', right: 'The module may be fine: inline handlers look in the global scope, and module names are private. Attach the listener in the module.' },
      { wrong: 'I set `globalThis.PRICE` in the module, so the inline script below works now.', right: 'Modules run after parsing, so the inline script still runs first. Move it into a module or wait for `DOMContentLoaded`.' },
      { wrong: 'No red errors on load, so the migration is done.', right: 'Click every path, count runtime errors after the release, remove each bridge by its date, and add lint rules against the old patterns.' }
    ],
    say: [
      'Before code runs, the engine builds an execution context and creates every declared name. A var starts as undefined, a function declaration as the whole function, and let, const and class start uninitialised. The temporal dead zone is the time until their line runs, so an early read throws a ReferenceError that names the binding.',
      'Switching a classic script to type module changes those rules. The module is strict, so implicit globals throw. Top-level this is undefined. Top-level var and functions stay private, so inline onclick handlers cannot see them. Annex B no longer copies block functions out of their block. And the module runs after parsing, so inline scripts below it run first. On the farm shop page each of those rules produced its own error message.',
      'I migrate in reversible steps: lint with sourceType module, fix the code so it works in both worlds, move one file at a time with an explicit, dated bridge to globalThis, replace inline handlers with addEventListener, and watch runtime errors after each release.'
    ],
    follow: [
      ['Why does reading a `let` early throw, when `var` just gives `undefined`?', 'Because an honest error beats a silent wrong value. Setup creates the `let` binding uninitialised, so an early access is reported at the exact name. `var` came first and gives `undefined`, which usually fails later, elsewhere, with a message about something else.'],
      ['Is `globalThis.addPunnet = addPunnet` in a module bad practice?', 'As a permanent design, yes: it brings back the shared scope and any script can overwrite it. As a migration bridge it is fine if it is explicit, in one place, and has an owner and a removal date. That beats leaving the file a classic script for ever.'],
      ['Could you add `"use strict"` first instead?', 'Yes, and it is a good step. A strict classic script loses Annex B block function copying and gets `undefined` as `this` in plain calls. It still has `window` as top-level `this`, still shares the global scope and still runs at once, so the later switch to modules becomes smaller.'],
      ['What is in an execution context besides the environments?', 'The code evaluation state, the Function being run (null for a script or module), the Realm with its built-ins and global object, and the ScriptOrModule record. Code contexts add the LexicalEnvironment, the VariableEnvironment and the PrivateEnvironment for `#private` names.'],
      ['Why does one failing module not stop the others?', 'Each `<script type="module">` starts its own module graph. A graph that throws fails with everything that imports it, but unrelated graphs still run. That isolates failures, and it is also why a half-migrated page can look half alive.']
    ],
    quiz: [
      ['`function f() { return x; } let x = 1; f();` Does this throw?', 'No. `f` is called after `let x = 1` has run. The zone is about when the read happens, not where the function is written.'],
      ['`if (ok) { function go() {} } go();` runs in a sloppy classic script with `ok` true. What changes in a module?', 'The sloppy script works, because Annex B copies `go` out. In a module the call throws `ReferenceError: go is not defined`.'],
      ['Same sloppy script, but `ok` is false. What does `go()` do?', 'It throws `TypeError: go is not a function`: the outer binding exists but is still `undefined`.'],
      ['A module contains `var region = "north";`. Can a classic script read `window.region`?', 'No. Top-level `var` in a module is private. Export it or assign `globalThis.region` on purpose.'],
      ['The inline script below the modules throws. You add `globalThis.PRICE = PRICE` in a module. Fixed?', 'No. The module runs after parsing, so the inline script still runs first. Move the code into a module or wait for `DOMContentLoaded`.'],
      ['Two partner scripts both start with `let config = {...}`. What does the second do?', 'Nothing at all: setup finds `config` already declared and throws a `SyntaxError` before any line runs.'],
      ['`function book(slot = day, day = "Sat") {}` is called as `book()`. What happens?', 'A `ReferenceError`: defaults run left to right, and `day` is still in the zone.']
    ],
    takeaways: [
      'Every script, module and call gets an execution context: environment records for names, a VariableEnvironment for `var`, and a `this` binding.',
      'Setup creates every name before line 1: `var` as `undefined`, functions as themselves, `let`, `const` and `class` uninitialised.',
      'The temporal dead zone is a time, not a place: the same function works when called after the declaration.',
      '`typeof` throws in the zone, and a classic script that throws can spoil a global `let` for good.',
      'A module is strict, has `undefined` top-level `this`, private top-level names, and runs after parsing.',
      'Annex B copies block functions out only in sloppy code; use one `const` instead.',
      'Inline handlers and inline scripts break first, because they need global names and early timing.',
      'Migrate in reversible steps and watch runtime errors after each release.'
    ],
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
      good: [
        'Setup creates every name first: `var` as `undefined`, functions as themselves, `let`/`const`/`class` uninitialised (the TDZ, a time, not a place).',
        'A module is strict, has `undefined` top-level `this`, private top-level names, no Annex B block function copying, and runs after parsing; migrate in reversible steps.'
      ],
      code: { lang: 'js', tags: ['javascript', 'execution-context', 'hoisting', 'esm'], src: "// works the same in a classic script and in a module\nconst pickSlot = weekend ? () => 'Sat 10:00' : () => 'Wed 16:00';\n(function (root) { root.track = track; })(globalThis);\nlet total = 0;" }
    }
  });
})();
