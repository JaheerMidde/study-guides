(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('var-let-const', {
    schema: 3,
    id: 'var-let-const',
    track: 'js',
    order: 1,
    level: 'Easy',
    title: 'var, let and const: scope, hoisting and the temporal dead zone',
    concepts: ['javascript', 'scope', 'hoisting', 'tdz'],
    verified: '2026-12-29',
    goal: 'After this guide you can say where a variable is valid, explain what hoisting is, and choose between `const`, `let` and `var`.',
    ask: ['What is the difference between **function scope** and **block scope**?', 'Are `let` and `const` **hoisted**, and what is the temporal dead zone?', 'Why does a `for` loop with `var` and `setTimeout` print the same number three times?', 'Does `const` make an object **unchangeable**?'],
    plain: 'There are three words for creating a variable. What is the difference, and which one do I use?',
    start: {
      know: 'You know variables, functions, loops and `setTimeout`.',
      need: 'Many boxes in this guide show an error on purpose. Read the message. You will meet the same ones in your work.'
    },
    words: [
      ['Declaration', 'The line that creates a variable.'], ['Assignment', 'Giving a variable a value.'], ['Scope', 'The part of the code in which a variable is valid.'], ['Block', 'The code between `{` and `}`.'], ['Hoisting', 'JavaScript knows all variables of a scope before the first line runs.'], ['Temporal dead zone', 'The time in which a variable exists but must not be used yet.'], ['Reassignment', 'Giving a variable a second value.'],
      ['Lexical environment', 'The list of names and values that the engine keeps for one scope.'],
      ['Shadowing', 'An inner variable hides an outer one with the same name.'],
      ['Implicit global', 'A global variable that appears because the declaration was forgotten.'],
      ['Strict mode', 'Stricter rules that turn silent mistakes into errors.']
    ],
    big: [
      'JavaScript first had only `var`. It has some rules that surprise people and lead to mistakes. In 2015, `let` and `const` were added to make this better. `var` still exists, because old websites need it.',
      { table: { title: 'The three words', head: ['', '`const`', '`let`', '`var`'], rows: [['Valid in', 'The block', 'The block', 'The whole function'], ['New value later?', 'No', 'Yes', 'Yes'], ['Used before its line', 'Error', 'Error', '`undefined`'], ['Use it?', 'Normally', 'When the value changes', 'No']] } },
      'The short answer for your work: use `const`, use `let` when the value must change, and never write `var`. The rest of this guide explains **why**. That is what the interview is about.'
    ],
    lesson: [
      {
        title: 'Block scope and function scope',
        body: [
          { word: ['Scope', 'Outside of it, the variable does not exist.'] },
          { word: ['Block', 'For example the body of an `if`, a loop or a function.'] },
          { lines: { lang: 'js', rows: [
            ['if (true) {', 'A block begins.'],
            ['  let a = 1;', '`a` is valid only in this block.'],
            ['  var b = 2;', '`b` ignores the block. It is valid in the whole function around it.'],
            ['}', 'The block ends.'],
            ['console.log(b);', '2. The variable is still there.'],
            ['console.log(a);', 'Error: `a is not defined`.']
          ] } },
          { figure: 'scope' },
          { play: { id: 'scope', title: 'Try it', task: 'Run it. Then change `var` to `let` and run it again.', js: "function test() {\n  if (true) {\n    var message = 'hello';\n  }\n  console.log(message);\n}\n\ntest();", solution: "function test() {\n  if (true) {\n    let message = 'hello';\n  }\n  console.log(message);\n}\n\ntest();" } },
          { think: { q: 'Why is it good that `let` is valid only in the block?', a: 'You can use the same name in another block without changing the first one by mistake. And you do not have to search the whole function to see who uses it.' } },
          '**How does the engine do this?** For each scope it keeps a small list.',
          { word: ['Lexical environment', 'The list of one scope: each name with its value, and a link to the list of the scope around it.'] },
          '"Lexical" means: it depends on where the code is **written**. When the engine needs a name, it looks in the list of the current scope. If the name is not there, it follows the link outwards. At the last list, the global one, it stops. If the name is not there either, you get `ReferenceError: x is not defined`.',
          'Each `{ … }` with a `let` or `const` in it gets its own list. A `var` is written into the list of the **function**, not into that of the block. That is the whole difference.',
          { word: ['Shadowing', 'You declare a name that exists outside too. The search finds the inner one first, so the outer one is hidden.'] },
          { play: { id: 'shadow', title: 'Try it', task: 'Guess the three lines. Then delete the word `let` inside the block and run it again. Which line changes, and why?', js: "let colour = 'red';\n\nif (true) {\n  let colour = 'blue';\n  console.log('inside', colour);\n}\n\nconsole.log('outside', colour);\n\nfunction show(colour) {\n  console.log('parameter', colour);\n}\nshow('green');", solution: "let colour = 'red';\n\nif (true) {\n  colour = 'blue';\n  console.log('inside', colour);\n}\n\nconsole.log('outside', colour);\n\nfunction show(colour) {\n  console.log('parameter', colour);\n}\nshow('green');" } },
          'Shadowing is allowed, and with short parameter names it happens often. But if you **wanted** to change the outer variable, the extra `let` is a mistake that gives no message. A linter can warn you with the rule `no-shadow`.'
        ]
      },
      {
        title: 'Hoisting',
        body: [
          { word: ['Declaration', '`let a` creates the variable.'] },
          { word: ['Assignment', '`a = 5` gives it a value. In `let a = 5`, both happen in one line.'] },
          { word: ['Hoisting', 'Before a function runs, JavaScript looks for all declarations in it. It is as if they were lifted to the top. The **assignment** stays where it is.'] },
          { lines: { title: 'With var', lang: 'js', rows: [
            ['console.log(a);', '`undefined`, and no error. JavaScript knows `a` already, but it has no value yet.'],
            ['var a = 5;', 'Only here does it get the value.'],
            ['console.log(a);', '5.']
          ] } },
          'Functions written with the word `function` are hoisted **completely**. So you can call them above the place where they are written:',
          { play: { id: 'hoist', title: 'Try it', task: 'Guess the three outputs. Then change the function to `const hello = () => console.log(\'Hello\');` and run it again.', js: "hello();\nconsole.log(a);\n\nvar a = 5;\nconsole.log(a);\n\nfunction hello() {\n  console.log('Hello');\n}" } },
          { think: { q: 'Why is `undefined` worse here than an error?', a: 'With an error you know the place at once. With `undefined` the program goes on, and the mistake shows up somewhere else.' } }
        ]
      },
      {
        title: 'What happens without any of the three words',
        body: [
          'You forget the declaration and write only `total = 5`. What does JavaScript do? It searches for `total` in all scopes and finds nothing. In old, loose code it then does something surprising: it **creates a global variable**.',
          { word: ['Implicit global', 'A variable that you never declared. It becomes a property of `window` and is visible in the whole page.'] },
          { lines: { lang: 'js', rows: [
            ['function sum(list) {', 'A function that should keep its variables to itself.'],
            ['  total = 0;', 'The `let` is missing. Now `window.total` exists.'],
            ['  for (const n of list) total += n;', 'Works as if nothing were wrong.'],
            ['  return total;', 'The result is even correct.'],
            ['}', 'But `total` stays, and every other script can change it.']
          ] } },
          'The danger: two functions that both forget the `let` share one variable. Each works alone, and together they give wrong results.',
          { word: ['Strict mode', 'With `\'use strict\'` at the top of a script, such mistakes become errors: here `ReferenceError: total is not defined`.'] },
          'In modules and in classes, strict mode is always on. So in modern projects this trap is closed. You still meet it in old scripts, in the console and in interview questions.',
          { play: { id: 'implicit', title: 'Try it', task: 'Guess what the last line shows. Then write `\'use strict\';` into the first line and run it again.', js: "function sum(list) {\n  total = 0;\n  for (const n of list) total += n;\n  return total;\n}\n\nconsole.log(sum([1, 2, 3]));\nconsole.log('outside:', total);", solution: "'use strict';\n\nfunction sum(list) {\n  let total = 0;\n  for (const n of list) total += n;\n  return total;\n}\n\nconsole.log(sum([1, 2, 3]));\nconsole.log(typeof total);" } },
          { think: { q: 'In `let a = b = 5;`, which variable is not declared?', a: '`b`. JavaScript reads it as `let a = (b = 5)`. So `a` is a local variable, and `b` becomes global, or gives an error in strict mode.' } }
        ]
      },
      {
        title: 'The temporal dead zone',
        body: [
          'Are `let` and `const` hoisted too? Yes. But they may not be used before their line:',
          { word: ['Temporal dead zone', 'The time from the start of the block until the line with the declaration. The short form is TDZ.'] },
          { lines: { lang: 'js', rows: [
            ['{', 'The block begins, and with it the TDZ of `a`.'],
            ['  console.log(a);', 'Error: a `ReferenceError`. You must not use `a` yet.'],
            ['  let a = 5;', 'The TDZ ends.'],
            ['  console.log(a);', '5. From here on, everything is fine.'],
            ['}', 'The end.']
          ] } },
          'How do we know that `let` is hoisted at all? This example proves it:',
          { play: { id: 'tdz', title: 'Try it', task: 'Outside there is an `x` with the value 1. Guess: does the inner line show 1?', js: "let x = 1;\n\n{\n  console.log(x);\n  let x = 2;\n}" } },
          'It does not show 1. There is an error. So JavaScript already knew at the beginning of the block that there is an inner `x`. That is hoisting.',
          { think: { q: 'What is the difference between "x is not defined" and "Cannot access x before …"?', a: 'In the first case there is no `x` at all. In the second case `x` exists, but its line has not run yet.' } }
        ]
      },
      {
        title: 'const does not mean unchangeable',
        body: [
          { word: ['Reassignment', '`const` forbids exactly this: the name gets no second value.'] },
          { lines: { lang: 'js', rows: [
            ["const user = { name: 'Asha' };", '`user` points to this object, for ever.'],
            ["user.name = 'Ravi';", 'Allowed. The object changes, but `user` still points to it.'],
            ["user = { name: 'Meena' };", 'Error: `Assignment to constant variable.`']
          ] } },
          { figure: 'constobj' },
          'If you want to protect the content too, use `Object.freeze(user)`. It works only for the first level.',
          { play: { id: 'const', title: 'Try it', task: 'Which of the two last lines gives an error?', js: "const list = [1, 2];\n\nlist.push(3);\nconsole.log(list);\n\nlist = [4];\nconsole.log(list);" } },
          { think: { q: 'Then why use `const` for objects at all?', a: 'The reader knows: this name means the same object everywhere. That is one thing less to think about.' } }
        ]
      },
      {
        title: 'The famous loop',
        body: [
          'This question comes up in many interviews. What does it show?',
          { play: { id: 'loop', wait: 300, title: 'Try it', task: 'Guess first. Then change `var` to `let`.', js: "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 100);\n}", solution: "for (let i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 100);\n}" } },
          { ordered: ['With `var` there is **one** `i` for the whole loop.', 'The loop is finished at once. After it, `i` is 3.', 'The three functions run only later. All three read the same `i`, and it is 3.'] },
          'With `let`, **every round gets its own** `i`. So the functions see 0, 1 and 2.',
          { demo: 0 },
          { think: { q: 'Would `setTimeout(…, 0)` help with `var`?', a: 'No. The functions still run only after the loop, and then `i` is already 3.' } }
        ]
      },
      {
        title: 'Which one do you use?',
        body: [
          { ordered: ['Write `const`.', 'If you get an error because the value must change, change it to `let`.', 'Do not write `var`. When you see it in old code, check the scope before you replace it.'] },
          'Typical cases for `let` are a counter in a loop and a value that you calculate step by step. In `for…of`, `const` works, because each round gets a new variable:',
          { lines: { lang: 'js', rows: [
            ['for (const colour of colours) { … }', 'Works. `colour` is new in each round.'],
            ['for (let i = 0; i < 3; i++) { … }', '`let` is needed, because `i++` changes the value.']
          ] } },
          { think: { q: 'You see `let total = 0; total = calculate();`. How do you write it better?', a: '`const total = calculate();`. The first value was never used, so you do not need two steps.' } }
        ]
      }
    ],
    deeper: [
      { title: 'var makes properties of window', body: [
        'In a normal script, `var a = 1` at the top level creates `window.a`. With `let` and `const` this does not happen. That is dangerous with names such as `name`: `window.name` exists already and turns everything into a text.'
      ] },
      { title: 'Declaring twice', body: [
        '`var a = 1; var a = 2;` is allowed, and the first value is lost without a message. With `let`, the second line is a `SyntaxError`, and the script does not even start.'
      ] },
      { title: 'typeof in the dead zone', body: [
        '`typeof something` normally never gives an error, even when the variable does not exist. In the TDZ it does. This is a small detail that interviewers like.'
      ] },
      { title: 'How was the loop repaired before let?', body: [
        'With a function. A parameter is a new variable for each call: `function later(n) { setTimeout(() => console.log(n), 100); }`. In the loop you call `later(i)`.'
      ] }
    ],
    walk: [
      'An old function with `var`, and the same one in modern code:',
      { code: { label: 'before and after', lang: 'js', src: "// before\nfunction sum(prices) {\n  var total = 0;\n  for (var i = 0; i < prices.length; i++) {\n    var price = prices[i];\n    total = total + price;\n  }\n  return total;\n}\n\n// after\nfunction sum(prices) {\n  let total = 0;\n  for (const price of prices) {\n    total = total + price;\n  }\n  return total;\n}", notes: [
        '**`total`** changes in each round, so it is `let`.',
        '**`price`** gets one value per round and keeps it, so it is `const`.',
        '**`i` and `price`** were still visible after the loop in the old version. Now they are gone.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'The code has three `var`. Replace each with `const` or `let`. The output must stay the same.', js: "var words = ['one', 'two', 'three'];\nvar longest = '';\n\nfor (var word of words) {\n  if (word.length > longest.length) {\n    longest = word;\n  }\n}\n\nconsole.log(longest);", solution: "const words = ['one', 'two', 'three'];\nlet longest = '';\n\nfor (const word of words) {\n  if (word.length > longest.length) {\n    longest = word;\n  }\n}\n\nconsole.log(longest);" } }
    ],
    mistakes: [
      { wrong: '`let` is not hoisted.', right: 'It is hoisted, but you may not use it before its line. This time is the temporal dead zone.' },
      { wrong: 'With `const`, an object cannot change.', right: 'Only the name is fixed. The properties can change.' },
      { wrong: '`var` in an `if` is valid only there.', right: 'It is valid in the whole function.' },
      { wrong: 'The loop shows 3 three times because of the time.', right: 'The reason is the one shared `i`. With `let`, each round has its own.' },
      { wrong: 'Writing `let` everywhere, just to be safe.', right: 'Use `const` first. Then the reader sees which values really change.' },
      { wrong: 'Without `let`, a variable is simply local.', right: 'In loose code it becomes global. In strict mode it is an error.' },
      { wrong: 'Writing `let` again inside a block to change the outer variable.', right: 'That creates a second variable and hides the first one. Leave the `let` out.' }
    ],
    say: [
      'var is valid in the whole function, let and const only in their block. All three are hoisted. But var starts with undefined, while let and const give an error until their line has run. That time is called the temporal dead zone.',
      'const forbids a new assignment, but the content of an object can still change. For real protection of the first level, there is Object.freeze.',
      'In a loop with var there is only one variable for all rounds, so callbacks see the last value. With let, each round has its own. I use const by default, let when the value changes, and no var.'
    ],
    follow: [
      ['Why do some people say that `let` is not hoisted?', 'Because you cannot use it before its line. But an outer variable with the same name is hidden from the start of the block. So the name is known.'],
      ['Are functions hoisted?', 'Functions with the word `function` completely, so you can call them earlier. Arrow functions in a `const` only like a `const`.'],
      ['Why does `const` work in `for…of` but not in a normal `for`?', 'In `for…of`, each round gets a new variable. In a normal `for`, `i++` gives the same variable a new value.'],
      ['What is the difference between a `ReferenceError` and a `TypeError` here?', '`ReferenceError`: the name cannot be used. `TypeError`: the name is fine, but the action is not allowed, such as a new value for a `const`.'],
      ['What is a lexical environment?', 'The list that the engine keeps for a scope: names, values and a link to the scope around it. A name is searched from the inside to the outside along these links.'],
      ['What is shadowing?', 'An inner variable has the same name as an outer one and hides it. The outer one keeps its value.'],
      ['What happens if you assign a value to a name that was never declared?', 'In loose code, a property of the global object is created. In strict mode, and so in every module, it is a `ReferenceError`.']
    ],
    quiz: [
      ['Where is a `var` valid that stands in an `if` inside a function?', 'In the whole function.'],
      ['What does `console.log(a); var a = 1;` show?', '`undefined`.'],
      ['And `console.log(a); let a = 1;`?', 'A `ReferenceError`, because of the temporal dead zone.'],
      ['`const a = []; a.push(1);` Is that allowed?', 'Yes. The array changes, but the name points to the same one.'],
      ['What does the loop with `let i` and `setTimeout` show?', '0, 1 and 2.'],
      ['Which word do you try first?', '`const`.'],
      ['`function f() { x = 1; } f(); console.log(x);` What does it show without strict mode?', '1. The variable became global.'],
      ['`let a = 1; { let a = 2; } console.log(a);`', '1. The inner variable only hid the outer one inside the block.']
    ],
    takeaways: [
      '`let` and `const` are valid in the block, `var` in the whole function.',
      'All declarations are hoisted. `var` starts as `undefined`, and `let` and `const` give an error before their line.',
      '`const` protects the name, not the content.',
      'In a loop with `let`, each round has its own variable.',
      'Use `const`, then `let`, and never `var`.',
      'Every scope has its own list of names, with a link to the scope around it.',
      'Without a declaration, loose code creates a global variable. Strict mode reports an error.'
    ],
    figures: [
      {
        id: 'scope', viewBox: '0 0 360 200', title: 'Where the variables are valid',
        desc: 'A large box, the function, and in it a small box, the block. a with let is in the small box, b with var is in the large one.',
        caption: 'let stays in the block. var belongs to the whole function.',
        svg: `<rect class="f-grey" x="8" y="8" width="344" height="184" rx="10"/>${T(24, 34, 'function', 'd-text')}${B(212, 22, 122, 40, 'f-red', 'var b')}<rect class="f-blue" x="30" y="78" width="300" height="98" rx="10"/>${T(46, 104, 'block { … }', 'd-text')}${B(48, 118, 122, 40, 'f-green', 'let a')}`
      },
      {
        id: 'constobj', viewBox: '0 0 360 130', title: 'What const protects',
        desc: 'The name user points to an object. The arrow is fixed. The content of the object can change.',
        caption: 'The arrow is fixed. The content is not.',
        svg: `${B(10, 34, 90, 52, 'f-blue', 'user')}${A('M104 60 H206')}${T(155, 48, 'fixed', 'd-dim d-small d-mid')}${B(210, 24, 140, 72, 'f-yellow', "name: 'Ravi'", 'can change')}`
      }
    ],
    demos: [
      {
        title: 'One i, or three?',
        intro: 'Go through the loop step by step, with `var` or with `let`.',
        markup: `<div class="demo-controls"><label>Word <select class="lp-w"><option>var</option><option>let</option></select></label><button type="button" class="lp-n">Next step</button><button type="button" class="lp-r">Start again</button></div><div class="demo-stage"><p>Variables: <b class="lp-v"></b></p><p>Output: <b class="lp-o"></b></p></div><p class="demo-readout lp-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let at = 0;
          function steps(v) {
            const own = v === 'let', S = [['none', '', 'Nothing has happened yet.']];
            for (let r = 0; r < 3; r++) S.push([own ? Array.from({ length: r + 1 }, (_, k) => 'i = ' + k).join(', ') : 'i = ' + r, '', 'Round ' + (r + 1) + ': a function is put aside for later. ' + (own ? 'It belongs to its own i.' : 'It belongs to the one shared i.')]);
            const end = own ? 'i = 0, i = 1, i = 2' : 'i = 3';
            S.push([end, '', own ? 'The loop is finished. There are three separate variables.' : 'The loop is finished. The one i is 3 now.']);
            for (let r = 0; r < 3; r++) S.push([end, Array.from({ length: r + 1 }, (_, k) => own ? k : 3).join(', '), 'Function ' + (r + 1) + ' runs and reads its i: ' + (own ? r : 3) + '.']);
            return S;
          }
          function draw() { const S = steps($('.lp-w').value), [v, o, t] = S[at]; G.put($('.lp-v'), v); G.put($('.lp-o'), o || 'nothing'); G.put($('.lp-t'), t); $('.lp-n').disabled = at === S.length - 1; }
          $('.lp-n').addEventListener('click', () => { at++; draw(); }); for (const [s, e] of [['.lp-r', 'click'], ['.lp-w', 'change']]) $(s).addEventListener(e, () => { at = 0; draw(); }); draw();
        },
        read: 'The functions do not remember the **value**. They remember the **variable**, and read it only when they run.'
      }
    ],
    prereqs: [['js-basics', 'variables, functions and loops'], ['async-js', '`setTimeout`']],
    related: ['closures', 'let-var', 'this-rules', 'js-basics', 'equality-coercion'],
    staff: [
      'Turn on `no-var` and `prefer-const`, so that review time goes to real questions.',
      'Treat `Cannot access X before initialization` in production as a possible circle of imports.',
      'Change old `var` code one file at a time, with tests, because behaviour can change.',
      'Write modules: strict mode and a private top level remove two old traps.'
    ],
    sources: [
      ['MDN: let and the temporal dead zone', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let'],
      ['MDN: var', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var'],
      ['MDN: const', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const'],
      ['MDN: function declaration', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function'],
      ['MDN: class declaration', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/class'],
      ['ECMAScript: the for statement and its per-iteration bindings', 'https://tc39.es/ecma262/#sec-forbodyevaluation'],
      ['MDN: window.name', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/name'],
      ['MDN: Strict mode', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode'],
      ['MDN: Closures and lexical scoping', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures']
    ],
    portal: { good: ['`var` is function-scoped and starts as `undefined`. `let` and `const` are block-scoped, hoisted, and unusable until their line runs.', '`const` blocks reassignment, not mutation, and `let` in a `for` loop gives each turn its own variable.'], code: { lang: 'js', tags: ['javascript', 'scope', 'tdz'], src: 'for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3\nfor (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2' } },
  });
})();
