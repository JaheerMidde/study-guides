(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('js-basics', {
    schema: 3,
    id: 'js-basics',
    track: 'web',
    order: 7,
    level: 'Easy',
    title: 'JavaScript basics: values, variables, conditions, loops and functions',
    concepts: ['javascript', 'variables', 'functions', 'equality'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a small JavaScript program: store values, compare them, repeat work, and put code into functions.',
    ask: ['Which types of values does JavaScript have?', 'What is the difference between `let` and `const`?', 'What is the difference between `===` and `==`?', 'How do conditions, loops and functions work?'],
    plain: 'What is JavaScript, and what do I need to know to read and write simple code?',
    start: {
      know: 'You need no programming knowledge. We start with a single line.',
      need: 'The boxes run your code when you press **Run**. Guess the output first, then run it. That is the quickest way to learn.'
    },
    words: [
      ['Value', 'A piece of data, such as a number or a text.'], ['Type', 'The kind of a value: number, string, boolean and so on.'], ['Variable', 'A name for a value.'], ['Condition', 'A question with the answer true or false.'], ['Loop', 'Code that runs several times.'], ['Function', 'A block of code with a name that you can run again and again.'], ['Scope', 'The part of the code in which a variable can be used.'],
      ['Statement', 'One complete instruction. It usually ends with a semicolon.'],
      ['Operator', 'A sign that does something with values, such as `+` or `===`.'],
      ['Coercion', 'JavaScript changes the type of a value by itself.'],
      ['Truthy and falsy', 'Values that count as true or as false in a condition.'],
      ['Hoisting', 'JavaScript knows a name before the line that creates it has run.']
    ],
    big: [
      'HTML gives a page its structure, and CSS its design. JavaScript makes the page **do** something: calculate, react to a click, load new data.',
      'A program is a list of instructions. The computer runs them from top to bottom, one after the other. In every language, a program consists of the same few parts:',
      { figure: 'parts' },
      'You learn these four parts in this order. Everything that comes later in JavaScript is built from them.',
      '**Where does the code run?** Every browser contains a **JavaScript engine**. That is a program that reads your code, checks its grammar and then runs it. If the grammar is wrong, for example because a bracket is missing, nothing runs at all. If an error happens later, everything before it has already run.'
    ],
    lesson: [
      {
        title: 'Your first line, and the types of values',
        body: [
          { word: ['Statement', 'One complete instruction, such as `console.log(5);`. It usually ends with a semicolon.'] },
          '`console.log(…)` shows something in the console. The console is the output window for programmers. In this guide, the output appears below the code.',
          { word: ['Value', 'What a program works with. `5` is a value, and `\'hello\'` is one too.'] },
          { word: ['Type', 'It says what kind of value it is, and what you can do with it.'] },
          { word: ['Operator', 'A sign that does something with one or two values: `+`, `-`, `*`, `/`, `===`.'] },
          { table: { title: 'The types you need first', head: ['Type', 'Example', 'Used for'], rows: [['number', '`5` or `2.5`', 'Calculating'], ['string', '`\'hello\'`', 'Text. It is always written in quotes.'], ['boolean', '`true` or `false`', 'Yes or no'], ['undefined', '`undefined`', 'No value has been set yet'], ['null', '`null`', 'You say yourself: there is no value here']] } },
          { play: { id: 'types', title: 'Try it', task: 'Guess the three outputs, then press Run.', js: 'console.log(2 + 3);\nconsole.log(\'2\' + \'3\');\nconsole.log(typeof \'hello\');' } },
          { think: { q: 'Why does the second line show 23 and not 5?', a: 'Because `\'2\'` and `\'3\'` are strings. With strings, `+` does not calculate. It puts the texts together.' } },
          '`typeof` is an operator too. It gives you the name of the type as a text: `typeof 5` is `\'number\'`. Use it when you are not sure what you have.',
          '**What happens when the types do not fit?** JavaScript does not stop. It changes one of the values by itself. This is called coercion, and it is the reason for many surprises:',
          { word: ['Coercion', 'JavaScript changes the type of a value by itself, because an operator needs another type.'] },
          { table: { title: 'What the operators do', head: ['Code', 'Result', 'Why'], rows: [["`'5' + 1`", "`'51'`", 'One side is a string, so `+` puts texts together.'], ["`'5' * 2`", '`10`', '`*` works only with numbers, so the text becomes a number.'], ["`'5' - 1`", '`4`', 'The same for `-`.'], ["`'abc' * 2`", '`NaN`', 'The text is not a number. `NaN` stands for "not a number".'], ['`true + 1`', '`2`', '`true` becomes 1, and `false` becomes 0.']] } },
          'Do not leave this to chance. Convert it yourself: `Number(\'5\')` gives 5, and `String(5)` gives `\'5\'`. What a user types into a field is always a string, so you need `Number(…)` there.'
        ]
      },
      {
        title: 'Variables',
        body: [
          { word: ['Variable', 'A name for a value, so that you can use the value later.'] },
          { lines: { lang: 'js', rows: [
            ['const name = \'Asha\';', 'Creates the variable `name` with the value `\'Asha\'`. `const` means: this name always keeps this value.'],
            ['let points = 0;', 'Creates the variable `points`. `let` means: the value may change later.'],
            ['points = points + 10;', 'Calculates the right side first, and stores the result in `points`.'],
            ['console.log(name, points);', 'Shows both: `Asha 10`.']
          ] } },
          '**The rule:** use `const`. Only use `let` when you know that the value will change. In old code you also see `var`. Do not use it in new code.',
          'Names may contain letters, digits, `$` and `_`, but must not start with a digit. Upper and lower case are different: `points` and `Points` are two variables. By habit, a name of several words is written like this: `userName`.',
          'You can put variables into a text with backticks and `${…}`:',
          { play: { id: 'vars', title: 'Try it', task: 'Run the code. Then change `let` to `const` and run it again. Read the error message.', js: 'let points = 5;\npoints = points + 1;\nconsole.log(`You have ${points} points.`);' } },
          { think: { q: 'Why is there an error with `const`?', a: 'Because the second line gives `points` a new value. A `const` variable does not allow that.' } }
        ]
      },
      {
        title: 'Comparing values',
        body: [
          { word: ['Condition', 'An expression that gives `true` or `false`.'] },
          { table: { title: 'Operators for comparing', head: ['Operator', 'Meaning', 'Example that is true'], rows: [['`===`', 'is equal', '`5 === 5`'], ['`!==`', 'is not equal', '`5 !== 6`'], ['`>` and `<`', 'greater, less', '`5 > 3`'], ['`>=` and `<=`', 'greater or equal, less or equal', '`5 >= 5`'], ['`&&`', 'both must be true', '`5 > 3 && 5 < 9`'], ['`||`', 'at least one must be true', '`5 > 9 || 5 > 3`']] } },
          'There is also `==` with two signs. It changes the types before it compares, so `5 == \'5\'` is true. That leads to surprises. **Always use `===`.**',
          '**`&&` and `||` stop early.** JavaScript reads from left to right. With `&&`, a false left side already decides the result, so the right side does not run at all. With `||`, it is the same with a true left side. This is called **short-circuiting**.',
          'Programmers use that on purpose: `user && user.name` reads the name only if there is a user. Otherwise it would be an error.',
          { play: { id: 'compare', title: 'Try it', task: 'Guess first: which lines show `true`?', js: 'console.log(5 === 5);\nconsole.log(5 === \'5\');\nconsole.log(5 == \'5\');\nconsole.log(5 > 3 && 5 > 10);' } },
          { think: { q: 'What is the difference between `=` and `===`?', a: 'One sign **stores** a value in a variable. Three signs **compare** two values.' } }
        ]
      },
      {
        title: 'Decisions with if',
        body: [
          'With `if`, code runs only when a condition is true:',
          { lines: { lang: 'js', rows: [
            ['if (age >= 18) {', 'Is the condition true? Then run the next block.'],
            ['  console.log(\'adult\');', 'Runs only when `age` is 18 or more.'],
            ['} else {', 'Otherwise run this block:'],
            ['  console.log(\'child\');', 'Runs only when `age` is less than 18.'],
            ['}', 'The end. After this, the program goes on normally.']
          ] } },
          { figure: 'if' },
          'The condition does not have to be a comparison. JavaScript turns every value into true or false. These values count as **false**: `false`, `0`, `\'\'` (an empty text), `null`, `undefined` and `NaN`. Nearly everything else counts as true.',
          { word: ['Truthy and falsy', 'A value is falsy when it counts as false in a condition. All others are truthy.'] },
          'Some truthy values surprise people: the text `\'0\'`, the text `\'false\'`, an empty array `[]` and an empty object `{}`. Only the values in the list above are falsy.',
          { play: { id: 'if', title: 'Try it', task: 'Change the age to 12 and run it again. Then add a case for exactly 18 with `else if (age === 18)`.', js: 'const age = 20;\n\nif (age >= 18) {\n  console.log(\'adult\');\n} else {\n  console.log(\'child\');\n}', solution: 'const age = 18;\n\nif (age > 18) {\n  console.log(\'adult\');\n} else if (age === 18) {\n  console.log(\'just turned 18\');\n} else {\n  console.log(\'child\');\n}' } },
          { think: { q: 'What does `if (name) { … }` check when `name` is a text?', a: 'Whether the text is not empty. An empty text counts as false.' } }
        ]
      },
      {
        title: 'Many cases: switch and early return',
        body: [
          'Sometimes one value has many possible cases. A long chain of `else if` works, but `switch` is easier to read:',
          { lines: { lang: 'js', rows: [
            ['switch (status) {', 'Compare `status` with each case. It compares like `===`.'],
            ["  case 'open':", 'Is it `\'open\'`? Then start here.'],
            ["    console.log('You can enter');", 'The code for this case.'],
            ['    break;', 'Leave the switch. Without it, the code of the **next** case runs too.'],
            ["  case 'closed':", 'Two cases below each other without `break`:'],
            ["  case 'holiday':", 'both run the same code.'],
            ["    console.log('Come back tomorrow');", 'For `closed` and for `holiday`.'],
            ['    break;', 'Leave the switch.'],
            ['  default:', 'If no case fits.'],
            ["    console.log('Unknown');", 'Good for values that should never come.'],
            ['}', 'The switch ends.']
          ] } },
          'The forgotten `break` is the classic mistake. It is called **falling through**. Run this and count the lines:',
          { play: { id: 'switch', title: 'Try it', task: 'Guess the output. Then add the missing `break` and run it again.', js: 'const size = \'S\';\n\nswitch (size) {\n  case \'S\':\n    console.log(\'small\');\n  case \'M\':\n    console.log(\'medium\');\n    break;\n  default:\n    console.log(\'unknown\');\n}', solution: 'const size = \'S\';\n\nswitch (size) {\n  case \'S\':\n    console.log(\'small\');\n    break;\n  case \'M\':\n    console.log(\'medium\');\n    break;\n  default:\n    console.log(\'unknown\');\n}' } },
          'There is also a short form for exactly two cases, the **ternary operator**. It gives a value: `const text = age >= 18 ? \'adult\' : \'child\';` Read it as: condition, then the value for yes, then the value for no.',
          'You will also see many conditions at the start of a function. They deal with the special cases first and leave at once. This is called an **early return**:',
          { code: { label: 'early return', lang: 'js', src: 'function getPrice(product) {\n  if (!product) return 0;\n  if (product.isFree) return 0;\n\n  return product.price * 1.18;\n}', notes: ['**The first two lines** handle the special cases. `!` turns true into false and the other way round, so `!product` means: there is no product.', '**The last line** is the normal case. It sits at the left edge and not deep inside three nested blocks. That is why this style is easier to read.'] } },
          { think: { q: 'A `switch` compares a number with `case \'1\'`. The value is the number 1. Does the case fit?', a: 'No. `switch` compares like `===`, so the types must be equal too. The number 1 is not the text `\'1\'`.' } }
        ]
      },
      {
        title: 'Loops',
        body: [
          { word: ['Loop', 'Repeats a block of code as long as a condition is true.'] },
          { lines: { lang: 'js', rows: [
            ['for (let i = 1; i <= 3; i++) {', 'Three parts: start with `i = 1`. Go on while `i <= 3`. After each round, add 1 to `i`.'],
            ['  console.log(i);', 'Runs in each round.'],
            ['}', 'Back to the condition.']
          ] } },
          { demo: 0 },
          'If you have a list, `for…of` is easier. It gives you one item after the other, and you do not have to count:',
          { play: { id: 'forof', title: 'Try it', task: 'Add a third colour to the list.', js: 'const colours = [\'red\', \'green\'];\n\nfor (const colour of colours) {\n  console.log(colour);\n}', solution: 'const colours = [\'red\', \'green\', \'blue\'];\n\nfor (const colour of colours) {\n  console.log(colour);\n}' } },
          { think: { q: 'How often does `for (let i = 0; i < 3; i++)` run, and which values does `i` have?', a: 'Three times, with 0, 1 and 2. When `i` is 3, the condition `i < 3` is false.' } },
          'Two words change the way through a loop:',
          { lines: { lang: 'js', rows: [
            ['break;', 'Leave the loop completely. Good when you have found what you were looking for.'],
            ['continue;', 'Skip the rest of this round, and continue with the next one.']
          ] } },
          { play: { id: 'break', title: 'Try it', task: 'Guess which numbers appear. Then swap `continue` and `break`.', js: 'for (let i = 1; i <= 6; i++) {\n  if (i === 2) continue;\n  if (i === 5) break;\n  console.log(i);\n}' } },
          'And when you do not know how many rounds you need, use `while`. It has only the condition:',
          { lines: { lang: 'js', rows: [
            ['let money = 100;', 'The start.'],
            ['while (money >= 30) {', 'Check **before** each round.'],
            ['  money = money - 30;', 'This line must change the condition some day.'],
            ['}', 'After three rounds, 10 is left, and the loop ends.']
          ] } },
          'If the condition never becomes false, the loop never ends. The whole page then freezes, because JavaScript does only one thing at a time. If that happens to you, close the tab.',
          'There is also `for…in`. It goes through the **names** of the properties of an object. For arrays it is the wrong tool, because it gives you the positions as texts: `\'0\'`, `\'1\'`. For lists, take `for…of`.'
        ]
      },
      {
        title: 'Functions',
        body: [
          { word: ['Function', 'Code with a name. You write it once and run it as often as you need.'] },
          { lines: { lang: 'js', rows: [
            ['function add(a, b) {', 'Creates the function `add`. It takes two inputs, called **parameters**.'],
            ['  return a + b;', '`return` gives the result back and ends the function.'],
            ['}', 'Until here, nothing has been calculated.'],
            ['const sum = add(2, 3);', 'Now the function runs, with `a = 2` and `b = 3`. The result 5 goes into `sum`.']
          ] } },
          { figure: 'fn' },
          'There is a shorter way to write the same thing, the **arrow function**: `const add = (a, b) => a + b;`',
          { table: { title: 'Two ways to write a function', head: ['', '`function add(a, b) { … }`', '`const add = (a, b) => …`'], rows: [['Where do you use it?', 'For the main functions of a file', 'For short functions that you pass to others'], ['Can you call it above its line?', 'Yes', 'No'], ['`return`', 'You always write it', 'Not needed if there are no curly brackets'], ['`this`', 'It has its own', 'It takes the one from outside. A later guide explains it.']] } },
          'A parameter can have a **default value**. It is used when the caller gives nothing: `function greet(name = \'friend\') { … }`. Then `greet()` works too.',
          { play: { id: 'fn', title: 'Try it', task: 'Write a second function `double(n)` that returns `n * 2`. Then show `double(4)`.', js: 'function add(a, b) {\n  return a + b;\n}\n\nconsole.log(add(2, 3));\nconsole.log(add(10, 5));', solution: 'function add(a, b) {\n  return a + b;\n}\n\nfunction double(n) {\n  return n * 2;\n}\n\nconsole.log(add(2, 3));\nconsole.log(double(4));' } },
          { think: { q: 'What do you get if you forget `return`?', a: '`undefined`. The function calculates the sum, but does not give it back.' } }
        ]
      },
      {
        title: 'Where a variable is valid',
        body: [
          { word: ['Scope', 'The area in which a variable exists. For `let` and `const`, it is the block between `{` and `}`.'] },
          { lines: { lang: 'js', rows: [
            ['const a = 1;', '`a` is outside. It can be used everywhere below.'],
            ['if (true) {', 'A new block begins.'],
            ['  const b = 2;', '`b` exists only in this block.'],
            ['  console.log(a + b);', 'Works: 3. Code inside can see what is outside.'],
            ['}', 'The block ends, and `b` is gone.'],
            ['console.log(b);', 'Error: `b is not defined`.']
          ] } },
          'So you can look from the inside to the outside, but not the other way round.',
          { think: { q: 'A variable is created inside a function. Can you use it after the function?', a: 'No. It only exists inside. If you need the result, give it back with `return`.' } },
          '**What if two variables have the same name?** That is allowed when they are in different blocks. JavaScript looks from the inside to the outside and takes the first one that it finds. The inner one hides the outer one. It is legal but confusing, so choose another name.'
        ]
      },
      {
        title: 'Hoisting: what is known before its line',
        body: [
          'Before JavaScript runs a file, it reads it once completely. In this first pass it notes all names that are created. That has a visible effect:',
          { word: ['Hoisting', 'JavaScript knows a name before the line that creates it has run. The word means "lifting up".'] },
          { table: { title: 'What can you do above the line?', head: ['Created with', 'Using it above its line'], rows: [['`function add() { … }`', 'Works completely. You can call it.'], ['`let` and `const`', 'Error: `Cannot access \'x\' before initialization`.'], ['`var`', 'No error, but the value is `undefined`.']] } },
          { play: { id: 'hoist', title: 'Try it', task: 'Guess what happens in each of the two lines. Then run it.', js: 'console.log(double(4));\nconsole.log(price);\n\nfunction double(n) {\n  return n * 2;\n}\n\nconst price = 20;' } },
          'So you may write the helper functions at the end of the file and the important part at the top. For variables it does not work, and that is good. An error is better than an `undefined` that nobody notices. This is one more reason against `var`.',
          { think: { q: 'You change `function double(n)` into `const double = n => n * 2`. Does the first line still work?', a: 'No. Now `double` is a `const`, and you use it before its line. You get the error "Cannot access \'double\' before initialization".' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why 0.1 + 0.2 is not 0.3', body: [
        'The computer stores decimal numbers in binary, and some of them do not fit exactly. So `0.1 + 0.2` gives `0.30000000000000004`. For money, calculate in the smallest unit, for example 250 paise and not 2.5 rupees.'
      ] },
      { title: '?? and ||', body: [
        'Both give a replacement value. `count || 10` uses 10 for every value that counts as false, also for `0`. `count ?? 10` uses 10 only for `null` and `undefined`. If 0 is a valid value, you need `??`.'
      ] },
      { title: 'Closures', body: [
        'A function can use the variables around it, even after the outer function has ended. This is called a **closure**.',
        { play: { id: 'closure', title: 'A counter with a closure', task: 'Guess the output. The variable `n` is not visible from outside, but it is still there.', js: 'function makeCounter() {\n  let n = 0;\n  return () => {\n    n = n + 1;\n    return n;\n  };\n}\n\nconst next = makeCounter();\nconsole.log(next());\nconsole.log(next());' } },
        'It shows 1 and then 2. The inner function keeps `n` between the calls.'
      ] },
      { title: 'All types', body: [
        'JavaScript has seven simple types: string, number, boolean, undefined, null, bigint and symbol. Everything else is an **object**, also arrays and functions. `typeof null` gives `\'object\'`. That is an old mistake in the language that cannot be corrected any more.'
      ] }
    ],
    walk: [
      'This program uses all parts: a list, a loop, a condition and a function.',
      { code: { label: 'grades.js', lang: 'js', src: 'function getResult(points) {\n  if (points >= 50) {\n    return \'passed\';\n  }\n  return \'failed\';\n}\n\nconst allPoints = [72, 45, 50];\n\nfor (const points of allPoints) {\n  const result = getResult(points);\n  console.log(`${points}: ${result}`);\n}', notes: [
        '**The function** gets a number and returns a text. If the condition is true, `return` ends the function at once. So no `else` is needed.',
        '**The loop** takes one number after the other, calls the function and shows the result.',
        '**The output** is `72: passed`, `45: failed`, `50: passed`.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write a function `isEven(n)` that returns `true` for even numbers. Tip: `n % 2` is the rest after dividing by 2. Test it with the numbers from 1 to 4 in a loop.', js: 'function isEven(n) {\n  \n}\n\nconsole.log(isEven(2));', solution: 'function isEven(n) {\n  return n % 2 === 0;\n}\n\nfor (let i = 1; i <= 4; i++) {\n  console.log(i, isEven(i));\n}' } }
    ],
    mistakes: [
      { wrong: '`if (age = 18)`', right: '`if (age === 18)`. One sign stores a value and does not compare.' },
      { wrong: '`const` means that nothing can change.', right: 'It means that the **name** gets no new value. The content of an object or an array can still change.' },
      { wrong: 'The value of an input field is a number.', right: 'It is always a string. Convert it with `Number(…)`.' },
      { wrong: 'An empty array counts as false.', right: 'It counts as true. Check `list.length === 0`.' },
      { wrong: 'Forgetting `return` in a function.', right: 'Without `return`, the function gives back `undefined`.' },
      { wrong: 'Forgetting `break` in a `switch`.', right: 'The code of the next case then runs too. End each case with `break` or `return`.' },
      { wrong: '`for…in` for an array.', right: 'It gives the positions as texts. Use `for…of` for the items.' },
      { wrong: 'The text `\'false\'` counts as false.', right: 'It is a text that is not empty, so it counts as true.' }
    ],
    say: [
      'JavaScript has simple types such as string, number, boolean, null and undefined, and everything else is an object. I use const by default, let when the value changes, and no var in new code.',
      'I compare with three equal signs, because two of them convert the types first. In conditions, false, zero, the empty string, null, undefined and NaN count as false.',
      'Functions take parameters and return a value. A closure is a function that remembers the variables around it, and I use it to keep a state private.'
    ],
    follow: [
      ['What is the difference between `null` and `undefined`?', '`undefined` means that no value has been set. JavaScript uses it by itself. `null` is written by the programmer to say that there is no value on purpose.'],
      ['How do arrow functions differ from normal functions?', 'They are shorter, and they have no `this` of their own. That makes them practical for short functions that you pass to another function.'],
      ['When do you use `for…of`, and when `forEach`?', 'Both visit every item. You can stop a `for…of` early with `break`. With `forEach`, you cannot.'],
      ['What is `NaN`?', 'It stands for "not a number". You get it when a calculation makes no sense, such as `Number(\'abc\')`. Check it with `Number.isNaN(value)`.'],
      ['What is hoisting?', 'JavaScript reads the whole file first and registers all names. A function declaration can be called above its line. `let` and `const` are known too, but using them early is an error. `var` gives `undefined`.'],
      ['What is short-circuiting?', '`&&` and `||` stop as soon as the result is clear. With `a && b`, `b` does not run if `a` is falsy. I use it to read something only when it exists.'],
      ['When would you use `switch` and not `if`?', 'When one value is compared with many fixed cases. For ranges, such as greater than 18, `if` fits better. In a `switch` I take care that each case ends with `break` or `return`.']
    ],
    quiz: [
      ['What does `\'5\' + 1` give?', 'The text `51`. One side is a string, so `+` puts them together.'],
      ['`let` or `const` for a value that never changes?', '`const`.'],
      ['What is the result of `0 === \'0\'`?', '`false`, because the types are different.'],
      ['Which of these count as false: `0`, `\'0\'`, `\'\'`, `[]`?', '`0` and `\'\'`. The text `\'0\'` is not empty, and an array always counts as true.'],
      ['How often does `for (let i = 0; i <= 3; i++)` run?', 'Four times, with 0, 1, 2 and 3.'],
      ['What does `return` do?', 'It gives a value back and ends the function.'],
      ['What is the result of `\'6\' / \'2\'`?', 'The number 3. `/` works only with numbers, so both texts are converted.'],
      ['What is the difference between `break` and `continue`?', '`break` leaves the loop. `continue` skips the rest of this round only.'],
      ['Which of these can you call above its line: `function a() {}` or `const b = () => {}`?', '`a`. The name `b` is known, but it may not be used before its line has run.']
    ],
    takeaways: [
      'Values have types: number, string, boolean, undefined, null, and objects.',
      'Use `const`. Use `let` only when the value changes.',
      'Compare with `===`.',
      '`if` decides, and a loop repeats.',
      'A function takes parameters and gives back a result with `return`.',
      '`let` and `const` are valid only inside their block.',
      'Convert types yourself with `Number(…)` and `String(…)`. Do not rely on coercion.',
      'Each case of a `switch` needs a `break` or a `return`.',
      'A function declaration can be called above its line. `let` and `const` cannot be used there.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 190', title: 'The four parts of every program',
        desc: 'Four boxes. Variables store values. Conditions decide. Loops repeat. Functions put code together under a name.',
        caption: 'Store, decide, repeat, reuse.',
        svg: `${B(8, 8, 168, 82, 'f-blue', 'Variables', 'store a value')}${B(184, 8, 168, 82, 'f-yellow', 'Conditions', 'decide')}${B(8, 98, 168, 82, 'f-green', 'Loops', 'repeat')}${B(184, 98, 168, 82, 'f-purple', 'Functions', 'reuse code')}`
      },
      {
        id: 'if', viewBox: '0 0 360 200', title: 'Only one of the two blocks runs',
        desc: 'At the top the question age greater than or equal to 18. The arrow true leads to adult, the arrow false leads to child.',
        caption: 'The condition is checked once. Then the program takes one of the two ways.',
        svg: `${B(90, 10, 180, 48, 'f-yellow', 'age &gt;= 18 ?')}${A('M140 60 L90 126')}${A('M220 60 L270 126')}${B(20, 130, 140, 48, 'f-green', 'adult')}${B(200, 130, 140, 48, 'f-grey', 'child')}${T(86, 96, 'true')}${T(280, 96, 'false')}`
      },
      {
        id: 'fn', viewBox: '0 0 360 120', title: 'A function has inputs and one result',
        desc: 'The inputs 2 and 3 go into the box add. The result 5 comes out.',
        caption: 'Parameters go in, and the returned value comes out.',
        svg: `${B(10, 32, 70, 52, 'f-blue', '2, 3')}${A('M84 58 H122')}${B(126, 22, 110, 72, 'f-purple', 'add', 'a + b')}${A('M240 58 H278')}${B(282, 32, 68, 52, 'f-green', '5')}`
      }
    ],
    demos: [
      {
        title: 'Go through a loop step by step',
        intro: 'The code is `for (let i = 1; i <= 3; i++) { console.log(i); }`. Press the button and watch `i`.',
        markup: `<div class="demo-controls"><button type="button" class="lo-n">Next step</button><button type="button" class="lo-r">Start again</button></div><div class="demo-stage"><p>i = <b class="lo-i"></b></p><p>Output: <b class="lo-o"></b></p></div><p class="demo-readout lo-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const S = [['-', '', 'Nothing has happened yet.']];
          S.push(['1', '', 'Start: i gets the value 1.']);
          for (let i = 1; i <= 3; i++) {
            const out = Array.from({ length: i }, (_, k) => k + 1).join(', ');
            S.push([String(i), S[S.length - 1][1], 'Check: is ' + i + ' <= 3? Yes, so the block runs.'], [String(i), out, 'The block shows ' + i + '.'], [String(i + 1), out, 'i++ adds 1. Now i is ' + (i + 1) + '.']);
          }
          S.push(['4', '1, 2, 3', 'Check: is 4 <= 3? No. The loop ends.']);
          let at = 0;
          function draw() { const [i, o, t] = S[at]; G.put($('.lo-i'), i); G.put($('.lo-o'), o || 'nothing'); G.put($('.lo-read'), t); $('.lo-n').disabled = at === S.length - 1; }
          $('.lo-n').addEventListener('click', () => { at++; draw(); }); $('.lo-r').addEventListener('click', () => { at = 0; draw(); }); draw();
        },
        read: 'The check comes **before** every round. That is why the block does not run with 4.'
      }
    ],
    prereqs: [['html-basics', 'a script belongs to a web page']],
    related: ['js-objects-arrays', 'var-let-const', 'equality-coercion', 'closures', 'execution-context-tdz'],
    staff: [
      'Convert and check outside data once, at the edge.',
      'Write calculations as pure functions, away from the page.',
      'Keep money in the smallest unit and format in one place.',
      'Let a linter and TypeScript catch mistakes early, but still check real input.'
    ],
    sources: [
      ['MDN: JavaScript data types and data structures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures'],
      ['MDN: let', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let'],
      ['MDN: Number', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number'],
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['MDN: Falsy', 'https://developer.mozilla.org/en-US/docs/Glossary/Falsy'],
      ['MDN: switch', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch'],
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'],
      ['MDN: Hoisting', 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting'],
      ['MDN: Loops and iteration', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration'],
      ['MDN: Type coercion', 'https://developer.mozilla.org/en-US/docs/Glossary/Type_coercion']
    ],
    portal: {
      good: [
        'Use `const` by default and `let` when the value changes, compare with `===`, and know the values that count as false.',
        'Conditions decide, loops repeat, functions take parameters and return a result. A closure remembers the variables around it.'
      ],
      code: { lang: 'js', tags: ['javascript', 'functions', 'equality'], src: 'const getResult = points => (points >= 50 ? \'passed\' : \'failed\');\n\nfor (const points of [72, 45]) {\n  console.log(points, getResult(points)); // 72 passed, 45 failed\n}' }
    }
  });
})();
