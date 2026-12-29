(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('let-var', {
    schema: 3,
    id: 'let-var',
    track: 'rapid',
    order: 1,
    level: 'Easy',
    title: 'var, let and const in one minute',
    concepts: ['language'],
    verified: '2026-12-29',
    goal: 'After this guide you can answer this very frequent question in one minute, clearly and in a fixed order.',
    ask: ['What is the difference between `var`, `let` and `const`?', 'Why does a loop with `var` print the **same number** every time?', 'What is the **temporal dead zone**?', 'Is an object in a `const` **unchangeable**?'],
    plain: 'The question comes in nearly every interview. How do you answer it in one minute, without getting lost?',
    start: {
      know: 'You have already read the long guide about `var`, `let` and `const`, or you have used all three.',
      need: 'This is a **short guide for repeating**. You learn less that is new, but an order in which you say it. Remember three questions: **where, again, before?**'
    },
    words: [
      ['Declare', 'To introduce a name: `let x`.'], ['Scope', 'The area in which a name is valid.'], ['Block', 'Everything between two curly brackets.'], ['Reassign', 'To give a name another value.'], ['Hoisting', 'Names are set up before the code of their area runs.'], ['Temporal dead zone', 'From the beginning of the block to the line with `let`: the name must not be used.']
    ],
    big: [
      'The whole answer is in this table. Three questions, three columns:',
      { table: { title: 'Where, again, before?', head: ['', 'Where is it valid?', 'Again?', 'Before its line?'], rows: [['`var`', 'In the whole function', 'Yes', '`undefined`'], ['`let`', 'In the block', 'Yes', 'Error'], ['`const`', 'In the block', 'No', 'Error']] } },
      { figure: 'scope' },
      'And in everyday life: **`const` always, `let` if the value changes, `var` never.**'
    ],
    lesson: [
      {
        title: 'Where: function or block',
        body: [
          { word: ['Declare', 'All three do this. They differ in the rules.'] },
          { word: ['Scope', 'Outside of it, the name does not exist.'] },
          { word: ['Block', 'An `if`, a loop, or simply `{ … }`.'] },
          { play: { id: 'scope', title: 'Try it: who gets out of the block?', wait: 100, js: "function test() {\n  if (true) {\n    var a = 1;\n    let b = 2;\n  }\n  console.log('a:', a);\n  console.log('b:', typeof b);\n}\n\ntest();", task: 'Replace `typeof b` with `b`. Which error do you get?' } },
          '`var` ignores the block and is valid in the whole function. But it does not get out of a **function**.',
          { think: { q: 'Why is this bad with `var`?', a: 'A name from an `if` or a loop is still there afterwards. In a long function, you overwrite something by mistake.' } }
        ]
      },
      {
        title: 'Again: may the value change?',
        body: [
          { word: ['Reassign', '`let` allows it, `const` does not.'] },
          '`const` locks the **name**, not the content. An object behind it can still be changed:',
          { play: { id: 'const', title: 'Try it: const with an object', wait: 100, js: "const user = { name: 'Asha' };\nuser.name = 'Ravi';\nconsole.log(user.name);\n\ntry {\n  user = { name: 'Meena' };\n} catch (error) {\n  console.log(error.message);\n}", task: 'Write `const user = Object.freeze({ name: \'Asha\' })`. What is printed first now?' } },
          { think: { q: 'How do you make an object unchangeable?', a: '`Object.freeze` for the first level. Objects inside it can still be changed. In TypeScript, `as const` or `readonly` help while writing.' } }
        ]
      },
      {
        title: 'Before: the dead zone',
        body: [
          { word: ['Hoisting', 'JavaScript goes through each area first and notes all names. Only then does the code run.'] },
          'With `var`, the name already exists at that time and has the value `undefined`. With `let` and `const` it is also noted, but locked:',
          { word: ['Temporal dead zone', 'The short form is TDZ.'] },
          { play: { id: 'tdz', title: 'Try it: use it before the line', wait: 100, js: "console.log(a);\nvar a = 1;\n\ntry {\n  console.log(b);\n  let b = 2;\n} catch (error) {\n  console.log(error.name + ':', error.message);\n}", task: 'Delete the line `let b = 2`. The error message changes. Why?' } },
          'The error is better than `undefined`: you notice the mistake at once.',
          { think: { q: 'Is `let` hoisted?', a: 'Yes, but it is locked. JavaScript knows the name from the beginning of the block, and that is what hoisting means. It has no value yet, so using it before its line throws a `ReferenceError`. A `var` is hoisted too, but it starts with `undefined`.' } }
        ]
      },
      {
        title: 'What does the engine do first?',
        body: [
          'Why is there "before its line" at all? The engine goes over each piece of code **twice**. In the first round it runs nothing. It only looks for names and puts up boxes for them:',
          { table: { title: 'First round', head: ['It finds', 'It puts up'], rows: [
            ['`var a`', 'a box in the **function**, content `undefined`'],
            ['`let b`, `const c`, `class D`', 'a box in the **block**, content: "not ready"'],
            ['`function e() {}`', 'a box with the finished function in it']
          ] } },
          'In the second round it runs the lines. When it comes to `let b = 2`, it puts 2 into the box, and only now is it open. The dead zone is therefore no place in the code but a **time**: from the beginning of the block until this line.',
          { play: { id: 'time', title: 'Try it: time, not place', task: 'Move the call `show()` in front of the `let` line. What happens now?', js: "{\n  const show = () => console.log('b is', b);   // stands ABOVE let b\n  let b = 2;\n  show();                                       // but runs AFTER it: allowed\n}\ntry { console.log(typeof later); let later; } catch (e) { console.log(e.name + ':', e.message); }\nconsole.log(typeof neverDeclared);              // no box at all: 'undefined', no error" } },
          'The last two lines are a popular trap. `typeof` is normally safe, also for names that do not exist. But if there **is** a box that is not ready yet, even `typeof` throws an error.',
          { think: { q: 'Why can functions be called before the line where they are written?', a: 'In the first round the finished function was already put into the box. With `const f = () => …` only the box is there, and it is still locked.' } }
        ]
      },
      {
        title: 'The loop',
        body: [
          'This is the favourite follow-up question. What is printed?',
          { play: { id: 'loop', title: 'Try it: var and let in a loop', wait: 200, js: "for (var i = 1; i <= 3; i++) {\n  setTimeout(() => console.log('var', i));\n}\n\nfor (let j = 1; j <= 3; j++) {\n  setTimeout(() => console.log('let', j));\n}", task: 'First say aloud what you expect. Then run it.' } },
          { figure: 'loop' },
          'With `var` there is **one** `i` for the whole loop. The functions run only after the loop, and then `i` is 4. With `let`, every round has its **own** `j`.',
          { think: { q: 'Is it because `setTimeout` is slow?', a: 'No. Even with 0 milliseconds, the functions run only when the loop is finished. The reason is the common variable.' } }
        ]
      },
      {
        title: 'Say it in one minute',
        body: [
          'Now put it together. First the headline, then the three questions, then the habit:',
          { lines: { title: 'Your answer in five sentences', lang: 'text', rows: [
            ['Headline', '"They differ in where they are valid, whether they can be reassigned, and what happens before their line."'],
            ['Where', '"var is valid in the whole function, let and const only in the block."'],
            ['Again', '"const cannot be reassigned, but an object in it can be changed."'],
            ['Before', '"var is undefined there, let and const throw an error."'],
            ['Habit', '"I use const by default, let if the value changes, and no var."']
          ] } },
          { demo: 0 },
          'Then **stop**. The interviewer will ask about the loop or the dead zone if they want to know more. If you say everything at once, they have nothing left to ask, and you have used three minutes.',
          { think: { q: 'You are not sure about a detail. What do you say?', a: '"I am not certain about that. I would try it in the console." That is better than a wrong answer said with certainty.' } }
        ]
      }
    ],
    deeper: [
      { title: 'window.name', body: [
        'A `var` at the very top of a classic script becomes a property of `window`. `let` and `const` do not, and in modules `var` does not either.'
      ] },
      { title: 'const in loops', body: [
        '`for (const item of list)` works, because every round has a new name. `for (const i = 0; i < 3; i++)` does not work, because `i++` reassigns it.'
      ] },
      { title: 'Declaring twice', body: [
        '`var x; var x;` is allowed and unnoticed. `let x; let x;` is an error, and the script does not even start.'
      ] },
      { title: 'The rule in the team', body: [
        'Nobody has to discuss this. ESLint has the rules `no-var` and `prefer-const`, and repairs most places by itself.'
      ] }
    ],
    walk: [
      'A piece of code with three mistakes, as in a code review. Find them first:',
      { play: { id: 'review', title: 'Repair it', wait: 200, js: "function show(names) {\n  var result = [];\n  for (var i = 0; i < names.length; i++) {\n    result.push(() => names[i]);\n  }\n  return result;\n}\n\nconst functions = show(['Asha', 'Ravi']);\nconsole.log(functions[0]());\nconsole.log(functions[1]());", task: 'It prints `undefined` twice. Only one word is really to blame. Then tidy up the rest as well.', solution: "function show(names) {\n  const result = [];\n  for (let i = 0; i < names.length; i++) {\n    result.push(() => names[i]);\n  }\n  return result;\n}\n\nconst functions = show(['Asha', 'Ravi']);\nconsole.log(functions[0]());\nconsole.log(functions[1]());" } },
      { lines: { title: 'What was wrong', lang: 'js', rows: [
        ['for (var i = 0; …)', 'All functions share one `i`. After the loop it is 2, and `names[2]` does not exist.'],
        ['for (let i = 0; …)', 'Each round has its own `i`.'],
        ['const result = []', 'It is never reassigned, only filled.']
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: '`const` makes an object unchangeable.', right: 'It only locks the name. The content can be changed.' },
      { wrong: '`var` gets out of functions.', right: 'Only out of blocks, never out of a function.' },
      { wrong: 'The loop prints 4 because of the delay.', right: 'Because all functions share the same `i`.' },
      { wrong: '`let` does not exist before its line.', right: 'It exists, but is locked. That is why you get an error of its own.' },
      { wrong: 'Saying everything you know at once.', right: 'Headline, three points, habit, stop.' }
    ],
    say: [
      'They differ in where they are valid, whether they can be reassigned, and what happens before their line. Var is valid in the whole function, let and const in the block.',
      'Const cannot be reassigned, but an object in it can still be changed. Before its line var is undefined, while let and const throw an error. This is called the temporal dead zone.',
      'In loops, var gives one variable for all rounds and let a new one for each. I use const by default, let if the value changes, and no var.'
    ],
    follow: [
      ['How do you repair the loop without `let`?', 'Pass the value on as a parameter: `setTimeout(n => console.log(n), 0, i)`. A function call for each round works too.'],
      ['Why does `var` still exist?', 'So that old websites keep working. In JavaScript, nothing is simply taken away.'],
      ['What if you leave out the word completely: `x = 5`?', 'In a module an error. In an old script without strict mode, a global variable is created, which is a frequent mistake.'],
      ['Is `const` faster than `let`?', 'You will not notice a difference. The advantage is for people: you see that the name keeps its value.'],
      ['Is the dead zone a place or a time?', 'A time: from the beginning of the block until the line with `let` has run. A function above it may use the name if it is only called later.']
    ],
    quiz: [
      ['Which one is valid in the whole function?', '`var`.'],
      ['`const list = []; list.push(1)`: allowed?', 'Yes. The name is not reassigned.'],
      ['What gives `var` before its line?', '`undefined`.'],
      ['What gives `let` before its line?', 'A `ReferenceError`.'],
      ['What does the `var` loop from 1 to 3 print?', '4, 4, 4.'],
      ['Which three questions structure your answer?', 'Where, again, before.'],
      ['What does `typeof x; let x;` give in the same block?', 'A `ReferenceError`. The box exists but is not ready.']
    ],
    takeaways: [
      'Where, again, before: this is the order.',
      '`var` function, `let` and `const` block.',
      '`const` locks the name, not the content.',
      'Loop: `var` shares one variable, `let` makes a new one.',
      '`const` always, `let` if necessary, `var` never.'
    ],
    figures: [
      {
        id: 'scope', viewBox: '0 0 360 180', title: 'Where is it valid?',
        desc: 'A function box contains an if box. var is valid in the whole function, let only in the if.',
        caption: 'Yellow: the area of var. Blue: the area of let and const.',
        svg: `<rect class="f-yellow" x="6" y="6" width="348" height="168" rx="10"/>${T(20, 30, 'function', 'd-bold')}${T(20, 156, 'var a is still valid here', 'd-text')}<rect class="f-blue" x="40" y="44" width="280" height="88" rx="8"/>${T(54, 68, 'if { … }', 'd-bold')}${T(54, 94, 'var a', 'd-text')}${T(54, 116, 'let b, const c: only here', 'd-text')}`
      },
      {
        id: 'loop', viewBox: '0 0 360 170', title: 'One variable or three',
        desc: 'With var, three functions point to one i with the value 4. With let, each function points to its own j.',
        caption: 'When the functions run, they look into their box.',
        svg: `${T(86, 18, 'var', 'd-bold d-mid')}${T(274, 18, 'let', 'd-bold d-mid')}${[0, 1, 2].map(i => B(6, 30 + i * 46, 64, 34, 'f-grey', 'f' + (i + 1)) + A(`M74 ${47 + i * 46} L112 ${[84, 93, 102][i]}`)).join('')}${B(116, 70, 54, 46, 'f-red', 'i = 4')}${[0, 1, 2].map(i => B(194, 30 + i * 46, 64, 34, 'f-grey', 'f' + (i + 1)) + A(`M262 ${47 + i * 46} H286`) + B(290, 30 + i * 46, 64, 34, 'f-green', 'j = ' + (i + 1))).join('')}`
      }
    ],
    demos: [
      {
        title: 'What is printed?',
        intro: 'Quick round. Answer before you count to five.',
        markup: `<div class="demo-stage"><div class="lv-q"></div></div><div class="demo-controls"><button type="button" class="lv-a"></button><button type="button" class="lv-b"></button><button type="button" class="lv-n">Next</button></div><p class="demo-readout lv-r" aria-live="polite"></p>`,
        css: '.lv-q{white-space:pre-wrap;font-family:ui-monospace,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['if (true) { var x = 1; }\nconsole.log(x);', '1', 'an error', 0, 'var ignores the block.'], ['if (true) { let x = 1; }\nconsole.log(x);', '1', 'an error', 1, 'let is only valid in the block.'], ['const a = [1];\na.push(2);\nconsole.log(a.length);', '2', 'an error', 0, 'The name stays, the content may change.'], ['console.log(y);\nvar y = 3;', '3', 'undefined', 1, 'The name is there, the value comes only later.'], ['console.log(z);\nlet z = 3;', 'undefined', 'an error', 1, 'That is the temporal dead zone.']];
          let at = 0;
          function draw() { $('.lv-q').textContent = Q[at][0]; $('.lv-a').textContent = Q[at][1]; $('.lv-b').textContent = Q[at][2]; G.put($('.lv-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          const say = k => G.put($('.lv-r'), (k === Q[at][3] ? 'Right. ' : 'No, ' + Q[at][1 + Q[at][3]] + '. ') + Q[at][4]);
          $('.lv-a').addEventListener('click', () => say(0)); $('.lv-b').addEventListener('click', () => say(1));
          $('.lv-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If one was wrong, go back to the step with this question: where, again or before.'
      },
      {
        title: 'Your one-minute clock',
        intro: 'Start it and say your answer aloud.',
        markup: `<div class="demo-controls"><button type="button" class="ck-s">Start</button><button type="button" class="ck-e">I am finished</button></div><div class="demo-stage"><p><b class="ck-t">0</b> s, now: <b class="ck-n">headline</b></p></div><p class="demo-readout ck-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), P = [[8, 'headline'], [20, 'where'], [32, 'again'], [44, 'before'], [56, 'habit'], [999, 'stop']]; let t, s = 0;
          const draw = () => { $('.ck-t').textContent = s; $('.ck-n').textContent = P.find(p => s < p[0])[1]; };
          $('.ck-s').addEventListener('click', () => { clearInterval(t); s = 0; draw(); G.put($('.ck-r'), 'The clock is running.'); t = setInterval(() => { s++; draw(); }, 1000); });
          $('.ck-e').addEventListener('click', () => { if (!t) return; clearInterval(t); t = 0; G.put($('.ck-r'), s + ' seconds. ' + (s < 25 ? 'Short. Did you name all three points?' : s <= 75 ? 'Good.' : 'Too long. Leave out examples until someone asks.')); });
          G.put($('.ck-r'), 'Press Start.');
          return () => clearInterval(t);
        },
        read: 'Three rounds are enough. After that, you no longer have to think about the order.'
      }
    ],
    prereqs: [['var-let-const', 'the full explanation'], ['closures', 'what a function remembers'], ['js-basics', 'values and names']],
    related: ['var-let-const', 'js-rapid-fire', 'js-output-prediction', 'closures', 'equality-coercion'],
    staff: [
      'State which kind of file you mean before talking about globals.',
      'Offer `Object.freeze` with its limit, and copy before changing.',
      'Check popular claims by running them in a real file.',
      'Settle the style with lint rules, once.'
    ],
    sources: [
      ['MDN: let', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let'],
      ['MDN: var', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var'],
      ['MDN: const', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const'],
      ['MDN: Hoisting', 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting'],
      ['MDN: Object.freeze', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze'],
      ['ECMAScript: statements and declarations', 'https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html'],
      ['ESLint: no-var', 'https://eslint.org/docs/latest/rules/no-var'],
      ['ESLint: prefer-const', 'https://eslint.org/docs/latest/rules/prefer-const'],
      ['ESLint: no-loop-func', 'https://eslint.org/docs/latest/rules/no-loop-func'],
      ['ESLint: no-use-before-define', 'https://eslint.org/docs/latest/rules/no-use-before-define']
    ],
    portal: { good: ['Headline first: scope, reassignment, behaviour before the line. `var` is function scoped, `let` and `const` block scoped.', '`const` locks the name, not the object. A `var` loop shares one variable, so late callbacks see its last value.'], code: { lang: 'js', tags: ['language'], src: 'for (var i = 1; i <= 3; i++) setTimeout(() => console.log(i)); // 4 4 4\nfor (let i = 1; i <= 3; i++) setTimeout(() => console.log(i)); // 1 2 3' } },
  });
})();
