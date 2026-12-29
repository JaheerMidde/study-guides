(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('output-scope-closures', {
    schema: 3,
    id: 'output-scope-closures',
    track: 'rapid',
    order: 6,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Output questions 1: scope, hoisting and closures (12 snippets)',
    concepts: ['javascript', 'hoisting', 'closures', 'scope', 'output questions'],
    goal: 'After this guide you can predict what 12 snippets about scope, hoisting and closures print, and name the rule behind each line.',
    ask: ['Which **scope** does this name belong to?', 'What does it hold **before** its own line has run?', 'Do two functions share **one variable**, or does each have its own?', 'When is the variable **read**: when the function is created, or when it is called?'],
    plain: 'An interviewer shows you ten lines of code and asks: "What does this print?" All 12 snippets here are about one thing: which variable a name means, and what that variable holds at this moment.',
    start: {
      know: 'You know `var`, `let`, `const`, functions, and what a closure is.',
      need: 'Do each snippet in the same way. Read it, say the output aloud, press Run, and only then open the explanation. A wrong guess is useful: it shows you which rule to read again.'
    },
    words: [
      ['Scope', 'The part of the code in which a name can be used.'], ['Execution context', 'The record that JavaScript creates for each function call. It holds the variables of this call.'], ['Hoisting', 'All names of a scope are registered before its first line runs.'], ['Temporal dead zone', 'The time between entering a scope and running the `let` or `const` line. Reading the name then throws an error.'], ['Shadowing', 'An inner variable hides an outer one with the same name.'], ['Closure', 'A function together with the variables of the scope in which it was created.'], ['IIFE', 'Immediately invoked function expression: a function that is called at the place where it is written.']
    ],
    big: [
      'JavaScript runs every scope in **two phases**. All 12 answers follow from them.',
      { figure: 'phases' },
      { ordered: ['**Creation phase:** JavaScript goes through the scope and registers every name. `var` gets `undefined`, a function declaration gets the whole function, `let`, `const` and `class` get no value yet.', '**Execution phase:** the lines run from top to bottom. Now each assignment happens.'] },
      'A function looks up a name in its own scope first, then in the scope around it, and so on. It uses the place where the function is **written**, not the place where it is called. This is called lexical scope.'
    ],
    lesson: [
      { title: 'var, let and function before their line', body: [
        { word: ['Hoisting', 'Registering happens in the creation phase, so a name exists before its line. What it holds depends on the keyword.'] },
        { play: { id: 'q1', title: 'Question 1', task: 'Three different names are read before their line. What does each one hold?', js: 'console.log(a);\nconsole.log(typeof b);\nconsole.log(b());\nvar a = 1;\nfunction b() { return a; }' } },
        { think: { q: 'Why does `b()` return `undefined` and not 1?', a: 'The creation phase stored the whole function in `b`, so it can be called. But the line `a = 1` has not run yet. `b` reads `a` at the moment of the call, and at this moment `a` still holds `undefined`.' } },
        { play: { id: 'q2', title: 'Question 2', task: 'There are two things with the name `run`. Which one wins, and when?', js: 'console.log(typeof run);\nvar run = 5;\nfunction run() {}\nconsole.log(typeof run);' } },
        { think: { q: 'Why is it a function first and a number later?', a: 'In the creation phase, `var run` changes nothing if the name exists already, so the function stays. In the execution phase, the line `run = 5` replaces it. The line `function run() {}` does nothing any more, because it was handled in the creation phase.' } }
      ] },
      { title: 'The temporal dead zone', body: [
        { word: ['Temporal dead zone', '`let` and `const` are registered too, but without a value. JavaScript throws a `ReferenceError` if you read them too early, so that the mistake is noticed at once.'] },
        { word: ['Shadowing', 'If an inner scope registers the same name, every line of the inner scope means the inner variable, also the lines **before** the declaration.'] },
        { play: { id: 'q3', title: 'Question 3', task: 'Does the inner block print "outer"?', js: 'let name = \'outer\';\n{\n  try {\n    console.log(name);\n  } catch (error) {\n    console.log(error.name);\n  }\n  let name = \'inner\';\n  console.log(name);\n}\nconsole.log(name);' } },
        { think: { q: 'The outer `name` has a value. Why is there an error?', a: 'The block registers its own `name` in its creation phase. From then on, `name` means the inner variable in the whole block. It has no value until its line, so reading it throws. JavaScript does not go on to look in the outer scope.' } },
        { play: { id: 'q4', title: 'Question 4', task: 'A default value uses another parameter. In which call does it work?', js: 'function show(a = 1, b = a + 1) { return [a, b]; }\nconsole.log(show());\nconsole.log(show(5));\n\nfunction wrong(a = b, b = 2) { return [a, b]; }\ntry { console.log(wrong()); } catch (error) { console.log(error.name); }\nconsole.log(wrong(1));' } },
        { think: { q: 'Why does `wrong(1)` work, but `wrong()` does not?', a: 'Parameters are filled from left to right, and they have a temporal dead zone like `let`. In `wrong()`, the default of `a` reads `b` before `b` has a value. In `wrong(1)`, `a` gets 1, so its default `b` is never read.' } }
      ] },
      { title: 'var ignores blocks', body: [
        { word: ['Scope', '`let` and `const` belong to the nearest block `{ }`. `var` belongs to the nearest **function**, whatever blocks are in between.'] },
        { play: { id: 'q5', title: 'Question 5', task: 'How many variables called `x` exist here? And how many called `y`?', js: 'var x = 1;\nlet y = 1;\nif (true) {\n  var x = 2;\n  let y = 2;\n}\nconsole.log(x, y);' } },
        { think: { q: 'Why does `var x = 2` change the outer `x`?', a: 'An `if` block makes no new scope for `var`. So both lines mean the same `x`, and the second one only assigns 2. `let y` in the block is a second variable. It exists only until the closing brace.' } },
        { play: { id: 'q6', title: 'Question 6', task: 'The function never runs the `if` block. Does this matter?', js: 'var level = \'global\';\nfunction test() {\n  console.log(level);\n  if (false) {\n    var level = \'local\';\n  }\n  console.log(level);\n}\ntest();\nconsole.log(level);' } },
        { think: { q: 'The line `var level = …` never runs. Why does it have an effect?', a: 'Registering names happens in the creation phase, before any condition is checked. So `test` has its own `level`, and it hides the global one. The assignment never runs, so the value stays `undefined`.' } }
      ] },
      { title: 'Closures read the variable late', body: [
        { word: ['Execution context', 'Each call creates a new one, with new variables. Normally they are removed when the call ends.'] },
        { word: ['Closure', 'If an inner function still needs these variables, they stay in memory. The function keeps a link to the **variable**, not a copy of its value.'] },
        { figure: 'shared' },
        { play: { id: 'q7', title: 'Question 7', task: 'Write down the value of `count` in each of the two calls of `counter`.', js: 'function counter() {\n  let count = 0;\n  return { up: () => ++count, now: () => count };\n}\nconst a = counter();\nconst b = counter();\na.up();\na.up();\nb.up();\nconsole.log(a.now(), b.now());' } },
        { think: { q: 'Do `a.up` and `a.now` share something? Do `a` and `b`?', a: '`a.up` and `a.now` were created in the same call, so both see the same `count`. `b` comes from a second call with its own execution context, so it has its own `count`.' } },
        { play: { id: 'q8', title: 'Question 8', task: 'When is `price` read?', js: 'let price = 10;\nconst early = \'costs \' + price;\nconst late = () => \'costs \' + price;\nprice = 20;\nconsole.log(early);\nconsole.log(late());' } },
        { think: { q: 'What is the difference between the two lines?', a: '`early` is a finished text. It was put together when the line ran, with the value 10. `late` is a function, and its body runs only at the call. Then it looks up `price` and finds 20.' } }
      ] },
      { title: 'Closures in loops', body: [
        'This is the most frequent output question of all. The only thing that matters: how many variables does the loop create?',
        { play: { id: 'q9', title: 'Question 9', task: 'Six callbacks run after the loops have finished. What does each one find?', js: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(\'var\', i));\n}\nfor (let j = 0; j < 3; j++) {\n  setTimeout(() => console.log(\'let\', j));\n}' } },
        { think: { q: 'Where does the 3 come from, if the loop ends at 2?', a: 'The loop stops when `i < 3` is false, so `i` is 3 at the end. With `var` there is one `i`, and all three callbacks read it after the loop. With `let`, the loop creates a new `j` for each round and copies the value over.' } },
        { stepper: 'loop' },
        { word: ['IIFE', 'Before `let` existed, a function that is called at once was used to create a new variable per round.'] },
        { play: { id: 'q10', title: 'Question 10', task: 'All loops use `var`. Which one still prints 0, 1, 2?', js: 'var out = [];\nfor (var i = 0; i < 3; i++) out.push(() => i);\nconsole.log(out.map(f => f()));\n\nvar fixed = [];\nfor (var k = 0; k < 3; k++) {\n  (function (copy) { fixed.push(() => copy); })(k);\n}\nconsole.log(fixed.map(f => f()));' } },
        { think: { q: 'Why does the inner function help?', a: 'Each call of it creates a new execution context with its own `copy`. The argument `k` is copied into it at the moment of the call. So each arrow function has a variable of its own that nobody changes later.' } }
      ] },
      { title: 'Two harder ones', body: [
        { play: { id: 'q11', title: 'Question 11', task: '`show` is called inside `run`. Which `x` does it use?', js: 'const x = \'module\';\nfunction show() { console.log(x); }\nfunction run(callback) {\n  const x = \'run\';\n  callback();\n  console.log(x);\n}\nrun(show);' } },
        { think: { q: 'Why does `show` not see the `x` of `run`?', a: 'The scope chain is fixed where the function is **written**. `show` is written at the top level, so the next scope around it is the top level. Where it is called does not matter. This is lexical scope.' } },
        { play: { id: 'q12', title: 'Question 12', task: 'A named function expression. Where is the name `inner` known?', js: 'const outer = function inner(n) {\n  return n <= 1 ? 1 : n * inner(n - 1);\n};\nconsole.log(outer(4));\nconsole.log(typeof inner);\nconsole.log(outer.name);' } },
        { think: { q: 'What is the name of a function expression good for?', a: 'It is known only **inside** the function. So the function can call itself, even if `outer` later gets another value. The name also appears in error messages. Outside, `typeof` of an unknown name gives "undefined" and no error.' } }
      ] }
    ],
    deeper: [
      { title: 'Where the variables of a closure live', body: [
        'The variables of a call are kept in an object that the specification calls an **environment record**. A function has a hidden link to the record of the scope in which it was created. In the DevTools you can see it as `[[Scopes]]`.',
        'The garbage collector removes data that nothing refers to any more. As long as the function can be reached, its record can be reached too. So a listener that is never removed also keeps these variables in memory.'
      ] },
      { title: 'typeof is not always safe', body: [
        '`typeof unknown` gives "undefined" for a name that does not exist at all. But `typeof x` throws a `ReferenceError` if `x` is a `let` that comes later in the same scope. The name exists, and it is in its temporal dead zone.'
      ] },
      { title: 'Function declarations inside a block', body: [
        'In strict mode, `function f() {}` inside a block belongs to this block. In old scripts without strict mode, the name also becomes a `var` of the outer function when the line is reached. Modules are always strict, so in modern code only the first rule matters.'
      ] },
      { title: 'What a loop with let really does', body: [
        'The specification creates a new environment record for each round. At the end of a round, it copies the current value of `j` into the new one, and then runs `j++` there. That is why each callback keeps its own number, although it looks like one variable.'
      ] }
    ],
    walk: [
      'One larger snippet that mixes the rules. Write down the output first:',
      { play: { id: 'mix', title: 'All together', task: 'Say for each printed line which rule decides it.', js: 'var a = 1;\nfunction first() {\n  console.log(a);\n  var a = 2;\n  return () => a++;\n}\nconst next = first();\nconsole.log(next());\nconsole.log(next());\nconsole.log(a);' } },
      { lines: { title: 'Line by line', lang: 'js', rows: [
        ['console.log(a);', 'Prints `undefined`. `var a` inside `first` is registered in the creation phase and hides the outer `a`.'],
        ['return () => a++;', 'The arrow function closes over the inner `a`, which is 2 by now.'],
        ['console.log(next());', 'Prints 2. `a++` returns the old value and then stores 3.'],
        ['console.log(next());', 'Prints 3. It is still the same variable, because `next` keeps it in memory.'],
        ['console.log(a);', 'Prints 1. At the top level, `a` means the outer variable. Nobody changed it.']
      ] } }
    ],
    mistakes: [
      { wrong: '"`let` is not hoisted."', right: 'It is registered, but it has no value until its line. Reading it earlier throws a `ReferenceError`.' },
      { wrong: '"A closure stores the value."', right: 'It keeps a link to the variable and reads it at the call.' },
      { wrong: '"The function uses the variables of the place where it is called."', right: 'It uses the scopes around the place where it is written.' },
      { wrong: '"Code in `if (false)` has no effect."', right: 'A `var` in it is still registered for the whole function.' },
      { wrong: 'Saying only the output.', right: 'Say the output and the rule. The rule is what the interviewer listens for.' }
    ],
    say: [
      'I look at each scope in two phases. In the creation phase all names are registered: var gets undefined, function declarations get the function, and let and const stay in the temporal dead zone until their line runs.',
      'For a function I look at where it is written, because scope is lexical. A closure keeps a reference to the variable and reads it when the function is called.',
      'In a loop with var, all callbacks share one variable. With let, each iteration gets its own binding, so each callback keeps its own value.'
    ],
    follow: [
      ['How do you repair a loop with `var` without using `let`?', 'I create a new scope per iteration: a function that takes the value as a parameter, or `forEach`, whose callback gets its own parameter each time. `setTimeout` also accepts the value as a third argument.'],
      ['Why does `let` have a temporal dead zone at all?', 'So that using a variable too early fails at the line with the mistake. With `var` you get `undefined`, and the program goes wrong somewhere later.'],
      ['Can a closure cause a memory leak?', 'Yes, if the function lives longer than needed. A listener on `window` that was never removed keeps its variables, and everything they refer to. So I remove listeners and timers in a cleanup.'],
      ['What is the difference between a function declaration and a function expression here?', 'A declaration is ready before the first line. An expression is an ordinary assignment, so with `const` the name is in the temporal dead zone, and with `var` it is `undefined` and calling it throws a `TypeError`.']
    ],
    quiz: [
      ['What does `console.log(x); var x = 5;` print?', '`undefined`. The name is registered, but the assignment has not run yet.'],
      ['What does `f(); const f = () => 1;` do?', 'It throws a `ReferenceError`, because `f` is in the temporal dead zone.'],
      ['How many variables does `for (let i = 0; i < 3; i++)` create for the callbacks?', 'One new `i` for each iteration.'],
      ['Which scope does `var` belong to?', 'The nearest function, or the global scope. Blocks do not matter.'],
      ['When does a closure read its variable?', 'When the function is called.'],
      ['What does `typeof notDefinedAnywhere` give?', 'The text "undefined", and no error.']
    ],
    takeaways: [
      'First the creation phase, then the execution phase.',
      '`var`: `undefined`. Function declaration: ready. `let` and `const`: temporal dead zone.',
      'Scope is decided by where the function is written.',
      'A closure keeps the variable, not the value.',
      'One `var` for the whole loop, one `let` for each iteration.'
    ],
    figures: [
      { id: 'phases', viewBox: '0 0 360 190', title: 'Two phases of every scope', desc: 'Creation phase: var gets undefined, function gets the function, let and const have no value. Execution phase: lines run from top to bottom.', caption: 'Most output questions ask what a name holds between the two phases.',
        svg: `${T(180, 18, '1. creation phase', 'd-bold d-mid')}${B(4, 28, 112, 56, 'f-yellow', 'var a', 'undefined')}${B(124, 28, 112, 56, 'f-green', 'function b', 'ready to call')}${B(244, 28, 112, 56, 'f-red', 'let, const', 'no value: error')}${A('M180 90 V110')}${T(180, 128, '2. execution phase', 'd-bold d-mid')}${B(4, 138, 352, 44, 'f-blue', 'lines run, values are assigned')}` },
      { id: 'shared', viewBox: '0 0 360 160', title: 'Two calls, two variables', desc: 'a.up and a.now point to one count, b.up and b.now point to another count.', caption: 'Functions from the same call share a variable. A second call creates a second one.',
        svg: `${B(4, 10, 80, 40, 'f-blue', 'a.up')}${B(4, 60, 80, 40, 'f-blue', 'a.now')}${B(104, 34, 70, 44, 'f-green', 'count', '2')}${A('M86 30 L102 46')}${A('M86 80 L102 64')}${B(190, 10, 80, 40, 'f-purple', 'b.up')}${B(190, 60, 80, 40, 'f-purple', 'b.now')}${B(288, 34, 68, 44, 'f-green', 'count', '1')}${A('M272 30 L286 46')}${A('M272 80 L286 64')}${T(88, 134, 'first call of counter', 'd-dim d-small d-mid')}${T(274, 134, 'second call of counter', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'loop', viewBox: '0 0 360 150', title: 'The loop with var, step by step', desc: 'The three callbacks are queued while i goes from 0 to 3. They run afterwards and all read 3.',
        svg: frames([[0, 0, 'Round 1: i is 0. The first callback is queued. It does not run yet.'], [1, 1, 'Round 2: i is 1. The second callback is queued.'], [2, 2, 'Round 3: i is 2. The third callback is queued.'], [3, 2, 'i becomes 3, the condition is false, and the loop ends.'], [3, 3, 'Only now the callbacks run. All three read the same i, and it is 3.']].map(([i, q, t]) => [t, `${B(20, 40, 90, 56, 'f-green', 'i', String(i))}${[0, 1, 2].map(n => n <= Math.min(q, 2) ? B(150 + n * 68, 40, 60, 56, q > 2 ? 'f-yellow' : 'f-blue', q > 2 ? 'prints' : 'waits', q > 2 ? '3' : 'reads i') : '').join('')}${T(65, 24, 'one variable', 'd-dim d-small d-mid')}${T(250, 24, 'callbacks', 'd-dim d-small d-mid')}`])) }
    ],
    demos: [],
    prereqs: [['var-let-const', 'the three keywords'], ['closures', 'what a closure is'], ['execution-context-tdz', 'the two phases in detail']],
    related: ['js-output-prediction', 'closures-loops-sibling-leak', 'output-this-prototypes', 'let-var', 'execution-context-tdz', 'closures', 'output-promises-order'],
    staff: ['Name the rule before the result.', 'Say how you would write the code so that nobody has to guess: `const`, small functions, no reused names.', 'Mention the lint rules that catch it: `no-use-before-define`, `no-shadow`, `no-var`.'],
    sources: [
      ['MDN: Hoisting', 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting'],
      ['MDN: let, with the temporal dead zone', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let'],
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'],
      ['ECMAScript: Environment Records', 'https://tc39.es/ecma262/#sec-environment-records']
    ],
    portal: { good: ['Each scope runs in two phases: names are registered first (`var` as `undefined`, functions ready, `let` and `const` in the temporal dead zone), then the lines run.', 'Scope is lexical, and a closure keeps the variable and reads it at the call. One `var` for the whole loop, a new `let` binding per iteration.'], code: { lang: 'js', tags: ['closures', 'hoisting', 'output'], src: 'for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3 3 3\nfor (let j = 0; j < 3; j++) setTimeout(() => console.log(j));   // 0 1 2\nconsole.log(typeof f, v);   // function undefined\nvar v = 1;\nfunction f() {}' } }
  });
})();
