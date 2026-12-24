(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const names = ['Amira', 'Ben', 'Cleo'];
  // One stepper frame. top: the value of the one shared i. made: how many turns have run. done: how many timers have run.
  const fr = (top, made, done, note, k = 'd-dim') => `${T(16, 52, 'with var', 'd-bold')}${B(200, 24, 500, 42, top === 3 ? 'f-red' : 'f-blue', ['one shared i = ' + top, M])}
    ${[0, 1, 2].map(n => { if (n >= made) return ''; const x = 200 + n * 170, ran = n < done; return A(`M${x + 80} 98 V72`, ran ? '-bad' : '') + B(x, 100, 160, 44, ran ? 'f-red' : 'f-grey', [ran ? 'Dear undefined' : 'timer ' + (n + 1) + ' waits', ran ? 'd-bad' : 'd-text']); }).join('')}
    ${L('M10 158 H710', ' d-dash')}${T(16, 200, 'with let', 'd-bold')}
    ${[0, 1, 2].map(n => { if (n >= made) return ''; const x = 200 + n * 170, ran = n < done; return B(x, 170, 160, 40, 'f-green', ['own i = ' + n, M]) + A(`M${x + 80} 242 V216`, '-good') + B(x, 244, 160, 44, ran ? 'f-green' : 'f-grey', [ran ? 'Dear ' + names[n] : 'timer ' + (n + 1) + ' waits', ran ? 'd-good' : 'd-text']); }).join('')}
    ${T(360, 314, note, k + ' d-mid')}`;

  registerGuide('var-let-const', {
    schema: 2,
    id: 'var-let-const', track: 'js', order: 1, level: 'Easy',
    title: 'var, let and const: scope, hoisting and the temporal dead zone',
    concepts: ['javascript', 'scope', 'hoisting', 'tdz'],
    verified: '2026-12-24',
    goal: 'A toy lending library sends three reminders to children whose toys are late. All three arrive as "Dear undefined, please bring back the undefined". One small word in the loop is the cause. By the end of this guide you will know where a name made with `var`, `let` or `const` can be used, what it holds before its line has run, what `const` really protects, and how to predict what a snippet prints without guessing.',
    question: ['var, let and const: scope, hoisting and the temporal dead zone.'],
    ask: [
      'What is the difference between **function scope** and **block scope**?',
      'Are `let` and `const` **hoisted**, and what is the temporal dead zone?',
      'Why does a `for` loop with `var` and `setTimeout` print the same number three times?',
      'Does `const` make an object **unchangeable**?'
    ],
    plain: 'A program gives names to its values. JavaScript has three words for making a name, and they differ in where the name works, when it becomes usable and whether it can point at something else later. What are those differences?',
    expects: [
      'That you can say where each name is visible: the **function** around it, or the nearest **block**.',
      'That you know `let` and `const` are set up early too, but **cannot be used** before their line.',
      'That you can explain the loop with timers, and why `let` repairs it.',
      'That you say `const` stops **reassignment**, not changes inside an object.',
      'That you give a clear default: `const`, then `let`, and `var` only to read old code.'
    ],
    words: [
      ['Declaration', 'A line that creates a name, such as `let total = 0;`.'],
      ['Initialise', 'Give a new name its first value.'],
      ['Binding', 'The link between a name and the value it holds.'],
      ['Scope', 'The part of the program where a name can be used.'],
      ['Block', 'Code between `{` and `}`, for example the body of an `if` or a loop.'],
      ['Function scope', 'The name works in the whole function around it.'],
      ['Block scope', 'The name works only inside the nearest block.'],
      ['Hoisting', 'JavaScript sets up the names of a scope before it runs the first line of that scope.'],
      ['Temporal dead zone (TDZ)', 'The time in which a name is set up but not yet usable.'],
      ['Reassign', 'Make an existing name hold another value.'],
      ['Mutate', 'Change something inside an object or array, while the name still holds the same object.'],
      ['Closure', 'A function together with the variables it can still see from where it was created.'],
      ['Global object', 'The one object that holds things every script can reach. In a browser page it is `window`.'],
      ['Module', 'A JavaScript file with its own scope, loaded with `import` or with `type="module"`.']
    ],
    prereqs: [['js-basics', 'values, functions and loops in JavaScript'], ['async-js', 'what `setTimeout` does and when its function runs']],
    analogy: {
      title: 'the labels in the lending library',
      paras: [
        'Picture the toy library on a Saturday. A label on the **front door** can be read by everybody in the building. A label inside a **drawer** can be read only while the drawer is open. `var` puts its label up for the whole function, even if you wrote it inside a small `if`. `let` and `const` put it inside the drawer, that is, inside the nearest pair of braces.',
        'There is a second difference. Before the library opens, the helper prepares all labels. A `var` label hangs there with nothing written on it. A `let` or `const` label exists too, but it is covered with a cloth. You may not read it until the line that fills it in has been reached. And a `const` label is glued: it stays on the same box, although you may still put things into the box.'
      ]
    },
    figures: [
      {
        id: 'scope', viewBox: '0 0 720 262', title: 'Where the name can be seen',
        desc: 'Two copies of the same function with an if block inside. On the left the name urgent is made with var, and the whole function can see it. On the right it is made with let, and only the if block can see it.',
        caption: 'The braces of an `if` stop `let` and `const`, but **not** `var`.',
        svg: `${[['var urgent', 'f-blue', 'f-none', 'seen in the whole function', 'd-warn'], ['let urgent', 'f-none', 'f-green', 'seen only inside the if', 'd-good']].map(([d, outer, inner, say, k], i) => { const x = 12 + i * 354; return `${T(x + 171, 24, d, 'd-title d-mid')}<rect class="${outer}" x="${x}" y="40" width="342" height="178" rx="8"/>${T(x + 14, 66, 'function message(loan) {', M)}<rect class="${inner} d-dash" x="${x + 30}" y="80" width="296" height="92" rx="8"/>${T(x + 46, 106, 'if (loan.daysLate &gt; 3) {', M)}${T(x + 70, 130, d + ' = ...;', M)}${T(x + 46, 156, '}', M)}${T(x + 14, 202, '}', M)}${T(x + 171, 244, say, k + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'start', viewBox: '0 0 720 250', title: 'What a name holds when its scope starts',
        desc: 'A table with three columns: the declaration, what the name holds when the scope starts, and what happens if you read it above its line. var holds undefined and reads as undefined. A function declaration holds the whole function and can be called. let, const and class hold nothing yet, and reading them throws a ReferenceError.',
        caption: 'All of these names are set up early. They differ in **what is in them** at that moment.',
        svg: `${T(306, 24, 'at the start of the scope', 'd-dim d-mid')}${T(585, 24, 'used above its line', 'd-dim d-mid')}${[['var', 'undefined', 'gives undefined', 'f-orange'], ['function', 'the whole function', 'works', 'f-green'], ['let, const, class', 'nothing usable', 'ReferenceError', 'f-red']].map(([a, b, c, k], i) => { const y = 40 + i * 66; return `${T(16, y + 33, a, 'd-mono d-bold')}${B(186, y, 240, 54, k, b)}${B(460, y, 250, 54, 'f-grey', c)}`; }).join('')}`
      },
      {
        id: 'tdz', viewBox: '0 0 720 262', title: 'The temporal dead zone of fee',
        desc: 'A block of code. From the opening brace to the line let fee = 40 the name fee is in the temporal dead zone, shaded red, and reading it throws. After that line, shaded green, reading fee gives 40.',
        caption: 'The zone begins at the **start of the block**, not at the line, and ends when the line has **run**.',
        svg: `<rect class="f-red" x="12" y="34" width="430" height="104" rx="8"/><rect class="f-green" x="12" y="146" width="430" height="74" rx="8"/>${T(28, 24, '{', M)}${T(48, 62, 'const loan = loans[0];', M)}${T(48, 92, 'console.log(fee);', M)}${T(48, 122, '// still in the zone', 'd-mono d-dim')}${T(48, 174, 'let fee = 40;', M)}${T(48, 204, 'console.log(fee);', M)}${T(28, 244, '}', M)}
          ${A('M462 92 H446', '-bad')}${T(470, 96, 'ReferenceError', 'd-bad')}${T(470, 76, 'the zone', 'd-dim')}${A('M462 172 H446', '-good')}${T(470, 176, 'the zone ends here', 'd-good')}${A('M462 204 H446', '-good')}${T(470, 208, 'prints 40', 'd-good')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 258', title: 'One box for the loop, or one box for each turn',
        desc: 'Top: with var there is a single variable i with the value 3, and the three reminder functions all point to it. Bottom: with let each turn has its own variable i, holding 0, 1 and 2, and each function points to its own.',
        caption: 'A function does not copy the value of `i`. It keeps a link to the **variable**.',
        svg: `${T(16, 34, 'var', 'd-title')}${B(300, 12, 130, 40, 'f-red', ['i = 3', M])}${[0, 1, 2].map(n => `${B(130 + n * 200, 84, 150, 36, 'f-grey', ['reminder ' + (n + 1), S])}${A(`M${205 + n * 200} 84 L${335 + n * 30} 56`, '-bad')}`).join('')}
          ${L('M10 136 H710', ' d-dash')}${T(16, 168, 'let', 'd-title')}${[0, 1, 2].map(n => `${B(130 + n * 200, 148, 150, 36, 'f-green', ['i = ' + n, M])}${A(`M${205 + n * 200} 214 V188`, '-good')}${B(130 + n * 200, 216, 150, 36, 'f-grey', ['reminder ' + (n + 1), S])}`).join('')}`
      },
      {
        id: 'lock', viewBox: '0 0 720 220', title: 'const locks the name, not the object',
        desc: 'The const name loan points at an object with child Amira, toy wooden train and daysLate 3. The property daysLate can change from 2 to 3. Pointing the name at another object is crossed out and throws a TypeError.',
        caption: '`const` fixes **which object** the name holds. The inside of the object stays open to change.',
        svg: `${B(20, 40, 160, 46, 'f-grey', ['const loan', M])}${A('M184 63 H256', '-good')}${B(260, 24, 270, 118, 'f-yellow', ["child: 'Amira'", M], ["toy: 'wooden train'", M], ['daysLate: 3', M])}${T(545, 72, 'was 2:', 'd-good')}${T(545, 92, 'changing is fine', 'd-good')}
          ${B(260, 160, 270, 46, 'f-grey', ["{ child: 'Ben' }", M])}${A('M100 90 C100 182 160 182 252 182', '-bad')}${T(545, 180, 'loan = ... throws', 'd-bad')}${T(545, 200, 'TypeError', 'd-bad')}`
      }
    ],
    steppers: [{
      id: 'timers', viewBox: '0 0 720 324', title: 'Three reminders, turn by turn',
      desc: 'Seven frames. The top half shows the loop with var, with one shared variable i that counts from 0 to 3. The bottom half shows the loop with let, with a separate i for each turn holding 0, 1 and 2. Then the three timers run. With var all three say Dear undefined. With let they say Dear Amira, Dear Ben and Dear Cleo.',
      svg: `<g class="step-frame" data-caption="Step 1: the first turn of the loop. i is 0, and a function is handed to setTimeout. It does not run yet. It only waits.">${fr(0, 1, 0, 'turn 1 of the loop')}</g>
        <g class="step-frame" data-caption="Step 2: the second turn. With var the same i now holds 1. With let a second i is made, holding 1, and the first one still holds 0.">${fr(1, 2, 0, 'turn 2 of the loop')}</g>
        <g class="step-frame" data-caption="Step 3: the third turn. There are three waiting functions. With var they share one variable. With let each has its own.">${fr(2, 3, 0, 'turn 3 of the loop')}</g>
        <g class="step-frame" data-caption="Step 4: i becomes 3, the test i &lt; loans.length is false, and the loop ends. No timer has run yet.">${fr(3, 3, 0, 'the loop has ended, only now can timers run', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the first timer runs. With var it reads i, which is 3, and there is no loan at position 3. With let it reads its own 0 and greets Amira.">${fr(3, 3, 1, 'first timer')}</g>
        <g class="step-frame" data-caption="Step 6: the second timer. var: still 3, so undefined again. let: its own 1, so Ben.">${fr(3, 3, 2, 'second timer')}</g>
        <g class="step-frame" data-caption="Step 7: the third timer. var has sent three reminders to nobody. let has reached Amira, Ben and Cleo.">${fr(3, 3, 3, 'same loop, one word different', 'd-good')}</g>`
    }],
    bigPicture: [
      'To answer questions about `var`, `let` and `const`, ask three things about a name. **Where** can it be used? **When** can it be used? Can it be given **another value**? The three words answer these differently, and almost every surprise comes from one of the three.',
      { figure: 'start' },
      'The running example is a tiny library that lends toys. There are three late loans: **Amira** has a wooden train (2 days late), **Ben** a marble run (5 days) and **Cleo** a kite (1 day). The fee is 20 pence for each late day, so they owe 40p, 100p and 20p. A short script sends each of them a reminder, one second after the other.'
    ],
    stepsIntro: ['We go through the questions one at a time. Each step has a small piece of code that was run in Node.js 26, and the messages quoted are from those runs. Browsers may word the error messages differently, but the kind of error is the same.'],
    steps: [
      {
        title: 'find where the name can be seen',
        body: [
          'The **scope** of a name is the part of the program where you can use it. A `var` belongs to the **function** that contains it. A `let` or `const` belongs to the nearest **block**, which is any pair of braces: an `if`, a `for`, a `try` or braces standing alone.',
          { figure: 'scope' },
          'In the reminder, a second sentence is added when a toy is more than 3 days late: "Please come this week." If that sentence is stored with `var urgent` inside the `if`, the name can still be read after the `if` has ended. For Amira, who is only 2 days late, the `if` body never ran, so `urgent` holds `undefined`, and a message built by adding it would end in the word "undefined". With `let` or `const`, the line after the `if` cannot see the name at all, and JavaScript says `ReferenceError: urgent is not defined`.',
          'Inner code can always read outer names: it looks outwards until it finds the name, and never inwards.',
          'If an inner block declares a name that already exists outside, the inner one hides the outer one inside that block. This is called **shadowing**. It is allowed, and it can be confusing, so many teams let a linter warn about it.'
        ]
      },
      {
        title: 'know what happens before the line runs',
        body: [
          'JavaScript reads a whole scope before it runs the first line of it. It sets up every name that the scope declares. This is called **hoisting**, because it is as if the names were lifted to the top. The text does not move.',
          'What differs is what each name holds at that moment. A `var` starts as `undefined`, so reading it early is silent. A **function declaration** is ready at once, with its full body, so you may call it above the line where you wrote it. A `let`, a `const` and a `class` are set up too, but hold nothing usable, and reading them early throws.',
          { table: { title: 'Using a name above its line', head: ['Written as', 'Early use gives', 'Why'], rows: [['`var fee = 40;`', '`undefined`', 'Set up and filled with `undefined`'], ['`function remind() {}`', 'The function, it works', 'Set up with the whole function'], ['`var remind = function () {};`', '`TypeError` when called', 'Only the `var` is early, so it holds `undefined`'], ['`let fee = 40;`', '`ReferenceError`', 'In the dead zone'], ['`const fee = 40;`', '`ReferenceError`', 'In the dead zone'], ['`class Loan {}`', '`ReferenceError`', 'In the dead zone, like `let`']], note: 'Arrow functions stored in a `const` or `let` follow the rows for `const` and `let`, not the row for function declarations.' } },
          'The third row is a favourite question. `var remind = function () {}` is two things: a `var` named `remind`, which is hoisted and holds `undefined`, and later an assignment that puts a function into it. Calling `remind()` above the line therefore calls `undefined`, and the error is a `TypeError`, "remind is not a function", not a `ReferenceError`.'
        ]
      },
      {
        title: 'understand the temporal dead zone',
        body: [
          { figure: 'tdz' },
          'The **temporal dead zone**, or TDZ, is the time between the start of a scope and the moment when the `let` or `const` line has run. The name is in scope, so JavaScript knows that you mean this one, but it may not be read or written yet.',
          'Hoisting is real here. Suppose an outer `let fee = 10;` exists, and an inner block says `console.log(fee); let fee = 40;`. If the inner name did not exist yet, this would print 10. Instead it throws. The inner `fee` already hides the outer one from the opening brace.',
          'The word **temporal** means "about time". What counts is the order in which lines run, not where they stand on the page. A function written above `let total = 0;` may safely read `total`, as long as it is **called** after that line has run. Call it before, and it throws.',
          'Even `typeof` does not protect you. For a name that was never declared anywhere, `typeof nobodyDeclaredThis` gives the text `\'undefined\'`. For a name that is in the dead zone, `typeof fee` throws the same `ReferenceError` as reading it.',
          { callout: { kind: 'staff', paras: ['The same error appears in larger programs when two modules import each other in a circle. One module asks for a `const` that the other has not reached yet, and you read `Cannot access X before initialization`. The cure is to break the circle, not to change the word to `var`.'] } }
        ]
      },
      {
        title: 'declare once, and reassign with care',
        body: [
          'In one scope, `var` may be declared again and again. `var member = \'Amira\';` followed later by `var member = \'Ben\';` is legal, and the second silently replaces the first.',
          'With `let` and `const`, a second declaration of the same name in the same scope is a `SyntaxError`: "Identifier \'fee\' has already been declared". It is found **before the program starts**, so not one line of that file runs, not even the lines above the mistake. That is different from the dead zone, which is an error while the program runs.',
          '**Reassigning** means giving an existing name another value, without a new declaration. A `var` or `let` can be reassigned. A `const` cannot: the line `PENCE_PER_DAY = 30;` throws a `TypeError`, "Assignment to constant variable". A `const` must also be given its value on the same line. `const a;` on its own is a `SyntaxError`.',
          'One trap catches even people who know all of this. All the `case` labels of a `switch` share **one** block. Two cases that both write `const result = ...` clash. The repair is to wrap each case in braces of its own.'
        ]
      },
      {
        title: 'see that const locks the name, not the object',
        body: [
          { figure: 'lock' },
          '`const` means: this name will always hold the same value. For a number or a string that is the whole story, because those cannot be changed from inside. For an object or array, the value that the name holds is a **link to the object**. The link cannot be replaced, but the object behind it can be edited freely.',
          'So `loan.daysLate = 3;` works on a `const loan`, and so does `list.push(\'kite\')` on a `const` array. If you want an object that cannot be changed, use `Object.freeze`. In strict mode, writing to a frozen property throws a `TypeError`; in old sloppy code the write is ignored without a word.',
          'Freezing goes only one level deep. With `const shelf = Object.freeze({ toys: [\'kite\'] });` you cannot give `shelf` a new `toys` array, but `shelf.toys.push(\'marble run\')` still works, because the array inside is not frozen. To lock everything, you must freeze each level, or keep your data private and hand out copies.'
        ]
      },
      {
        title: 'give each turn of a loop its own name',
        body: [
          'Here is the library bug. The loop runs three turns, and each turn hands a function to `setTimeout`. A timer function never runs in the middle of the loop. It waits until the running code has finished, even if the delay is zero.',
          { stepper: 'timers' },
          'With `var i` there is **one** variable for the whole function. Every function keeps a link to that one variable, not a copy of its value. By the time any timer runs, the loop has finished, and `i` is 3. There is no loan at position 3, so each message reads "Dear undefined".',
          'With `let i` in the header of a `for` loop, JavaScript makes a **new** `i` for each turn. The language specification says so: before the next turn, it creates a fresh copy of the variable, gives it the current value, and only then runs `i++` on the copy. The function from turn 1 keeps the old one, which still holds 0.',
          { figure: 'loop' },
          'The same rule is why closures behave well with `for...of` and `for...in`: each turn gets its own `const` or `let`. A plain `for` loop cannot use `const` for a counter, because `i++` would reassign it and throw.'
        ]
      },
      {
        title: 'choose the word, and watch the global object',
        body: [
          'A good rule for new code: use `const` for everything, switch to `let` only when you really reassign the name, and do not write `var`. A reader then knows that `let` signals "this one changes".',
          'You still need to read `var`, because it is in many old programs and examples. It has one more habit. At the top level of a **classic script**, that is a normal `<script>` without `type="module"`, a `var` or a function declaration becomes a property of the global object. In a browser, `var fee = 40;` also creates `window.fee`. A `let` or `const` at the top level is visible to later scripts, but is not a property of `window`.',
          { table: { title: 'A declaration at the top of a file', head: ['Where the file runs', '`var fee` creates `globalThis.fee`?', '`let fee` creates it?'], rows: [['Classic browser script', 'Yes', 'No'], ['Module (`type="module"` or `.mjs`)', 'No', 'No'], ['Node.js CommonJS file', 'No', 'No']], note: 'A module has its own top-level scope. That is one reason why modern code avoids the old global-variable problems.' } },
          '`window` already has properties, such as `window.name`, which stores whatever you give it as text. A top-level `var name = [\'Amira\'];` in a classic script therefore gives you a string, not an array. Modules and `let` avoid this.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How to predict a snippet' },
      { ordered: ['Find the scope of each name: the function, or the nearest braces.', 'Ask what the name holds at the start of that scope: `undefined`, a function, or nothing usable.', 'Follow the lines in the order in which they **run**, not as they are written.', 'For callbacks, ask which variable they see, and what it holds **when they run**.', 'Check for a reassignment of a `const`, or a second declaration.'] }
    ],
    staffIntro: 'A senior answer adds how these rules show up in real projects: where errors appear, what the tools can stop, and how to change old code safely.',
    staffPoints: [
      { title: 'Let a linter enforce the rule', body: [
        'ESLint has the rules `no-var` and `prefer-const`. With both on, nobody needs to argue about the choice in a review. `no-shadow` can warn when an inner name hides an outer one.',
        { callout: { kind: 'version', paras: ['`let` and `const` arrived with ES2015. All current browsers and Node.js versions support them, so there is no reason left to write `var` for compatibility in new code.'] } }
      ] },
      { title: 'Do not change var to let without reading', body: [
        'Replacing `var` in old code can change behaviour. A name used after its block stops existing. A name read above its line starts to throw. A script that relied on `window.something` loses that property. So change one file at a time, run the tests, and read the places where the name is used.'
      ] },
      { title: 'The dead zone can depend on import order', body: [
        'A file that uses a value from another file while it is loading depends on the order in which files are run. With a circle between files, that order can differ between your test runner, your bundler and the browser. An error `Cannot access ... before initialization` that shows only in production often points here.',
        'The fix is to move the shared value into a third file, or to read it later, inside a function.'
      ] },
      { title: 'Strict mode closes a hidden door', body: [
        'In sloppy mode, assigning to a name that was never declared, such as `totl = 5;`, creates a global variable. In strict mode the same line throws a `ReferenceError`. Modules and class bodies are always strict, which is another reason to write modules.'
      ] }
    ],
    walks: [
      { label: 'reminders.js: the version with var', lang: 'js',
        code: `// reminders.js: the first version
var loans = [
  { child: 'Amira', toy: 'wooden train', daysLate: 2 },
  { child: 'Ben', toy: 'marble run', daysLate: 5 },
  { child: 'Cleo', toy: 'kite', daysLate: 1 }
];

function sendReminders() {
  for (var i = 0; i < loans.length; i++) {
    setTimeout(function () {
      var loan = loans[i];
      console.log('Dear ' + loan?.child + ', please bring back the ' + loan?.toy + '.');
    }, 1000 * (i + 1));
  }
  console.log('after the loop, i is ' + i);
}

sendReminders();

// Output:
// after the loop, i is 3
// Dear undefined, please bring back the undefined.
// Dear undefined, please bring back the undefined.
// Dear undefined, please bring back the undefined.`,
        notes: [
          'The line "after the loop" comes out **first**. No timer runs until the current code has finished.',
          'The delay `1000 * (i + 1)` is worked out during the loop, when `i` is still 0, 1 and 2. So the messages arrive one second apart. Only the text is wrong.',
          '`loan?.child` uses optional chaining. Without the `?.`, reading a property of `undefined` would throw a `TypeError` in each timer.',
          'The `i` after the loop can be read, because `var` belongs to the function and not to the loop.'
        ] },
      { label: 'reminders-fixed.js: const and let', lang: 'js',
        code: `// reminders-fixed.js: the same job with const and let
const LOANS = [
  { child: 'Amira', toy: 'wooden train', daysLate: 2 },
  { child: 'Ben', toy: 'marble run', daysLate: 5 },
  { child: 'Cleo', toy: 'kite', daysLate: 1 }
];
const PENCE_PER_DAY = 20;

function message(loan) {
  const fee = loan.daysLate * PENCE_PER_DAY;
  let text = \`Dear \${loan.child}, the \${loan.toy} is late. Fee: \${fee}p.\`;
  if (loan.daysLate > 3) {
    const urgent = ' Please come this week.';
    text += urgent;
  }
  return text;
}

for (let i = 0; i < LOANS.length; i++) {
  setTimeout(() => console.log(message(LOANS[i])), 1000 * (i + 1));
}

// Output:
// Dear Amira, the wooden train is late. Fee: 40p.
// Dear Ben, the marble run is late. Fee: 100p. Please come this week.
// Dear Cleo, the kite is late. Fee: 20p.`,
        notes: [
          '`LOANS` and `PENCE_PER_DAY` never change, so they are `const`. `text` is added to, so it is `let`.',
          '`fee` is a `const`, although it differs between calls. Each call of `message` makes a new one.',
          '`urgent` exists only inside the `if`. A line after the `if` could not read it.',
          '`let i` gives every turn its own `i`. A `for (const loan of LOANS)` loop would work just as well and needs no counter.'
        ] },
      { label: 'before.js: using a name above its line', lang: 'js',
        code: `// before.js: what you get if you use a name above its line
function tryIt(label, action) {
  try {
    console.log(label, action());
  } catch (error) {
    console.log(label, error.name + ': ' + error.message);
  }
}

tryIt('var       ', () => { const seen = fee; var fee = 40; return seen; });
tryIt('let       ', () => { const seen = fee; let fee = 40; return seen; });
tryIt('const     ', () => { const seen = fee; const fee = 40; return seen; });
tryIt('function  ', () => { return remind(); function remind() { return 'sent'; } });
tryIt('class     ', () => { const seen = new Loan(); class Loan {} return seen; });
tryIt('expression', () => { return remind(); var remind = function () {}; });
tryIt('typeof TDZ', () => { const seen = typeof fee; let fee = 40; return seen; });
tryIt('typeof new', () => typeof nobodyDeclaredThis);

// Output:
// var        undefined
// let        ReferenceError: Cannot access 'fee' before initialization
// const      ReferenceError: Cannot access 'fee' before initialization
// function   sent
// class      ReferenceError: Cannot access 'Loan' before initialization
// expression TypeError: remind is not a function
// typeof TDZ ReferenceError: Cannot access 'fee' before initialization
// typeof new undefined`,
        notes: [
          'Each line uses a small function of its own, so that the names in one test do not mix with the next.',
          'Only `var` and the function declaration let the early use pass.',
          'The `expression` line fails with a `TypeError`, because `remind` exists but holds `undefined`.',
          'The last two lines show that `typeof` is safe for a name that does not exist, but not for a name in the dead zone.'
        ] },
      { label: 'locked.js: what const protects', lang: 'js',
        code: `// locked.js: what const locks, and what it does not
'use strict';

const loan = { child: 'Amira', toy: 'wooden train', daysLate: 2 };
loan.daysLate = 3;
console.log(loan.daysLate);

try {
  loan = { child: 'Ben' };
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

const shelf = Object.freeze({ toys: ['kite'] });

try {
  shelf.toys = [];
} catch (error) {
  console.log(error.name + ': ' + error.message);
}

shelf.toys.push('marble run');
console.log(shelf.toys);

// Output:
// 3
// TypeError: Assignment to constant variable.
// TypeError: Cannot assign to read only property 'toys' of object '#<Object>'
// [ 'kite', 'marble run' ]`,
        notes: [
          'Changing `daysLate` is fine. `const` never looks inside the object.',
          'Pointing `loan` at another object is a reassignment, and it throws while the program runs.',
          '`Object.freeze` protects the property `toys` of `shelf`. Strict mode makes the failed write loud.',
          'The array inside was not frozen, so `push` still changes it.'
        ] }
    ],
    demos: [
      {
        title: 'Read a name too early',
        intro: 'Choose how the name is declared, where you use it and how. The demo really runs the code.',
        markup: `<div class="demo-controls"><label>Declared as <select class="vl-kind"><option value="var">var fee = 40</option><option value="let">let fee = 40</option><option value="const">const fee = 40</option><option value="function">function fee() {}</option><option value="class">class fee {}</option><option value="expr">var fee = function () {}</option></select></label><label>Used <select class="vl-where"><option value="early">above the declaration</option><option value="late">below the declaration</option></select></label><label>How <select class="vl-how"><option value="read">read fee</option><option value="type">typeof fee</option></select></label></div>
          <div class="demo-stage"><p><code class="vl-first"></code></p><p><code class="vl-second"></code></p></div><p class="demo-readout vl-out" aria-live="polite"></p>`,
        css: '.vl-first,.vl-second{white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const run = {
            var: (early, t) => { if (early) return t ? typeof fee : fee; var fee = 40; return t ? typeof fee : fee; },
            let: (early, t) => { if (early) return t ? typeof fee : fee; let fee = 40; return t ? typeof fee : fee; },
            const: (early, t) => { if (early) return t ? typeof fee : fee; const fee = 40; return t ? typeof fee : fee; },
            function: (early, t) => { if (early) return t ? typeof fee : fee; function fee() {} return t ? typeof fee : fee; },
            class: (early, t) => { if (early) return t ? typeof fee : fee; class fee {} return t ? typeof fee : fee; },
            expr: (early, t) => { if (early) return t ? typeof fee : fee; var fee = function () {}; return t ? typeof fee : fee; }
          };
          const code = { var: 'var fee = 40;', let: 'let fee = 40;', const: 'const fee = 40;', function: 'function fee() {}', class: 'class fee {}', expr: 'var fee = function () {};' };
          const show = v => typeof v === 'function' ? (String(v).startsWith('class') ? 'the class itself' : 'the function itself') : typeof v === 'string' ? "'" + v + "'" : String(v);
          function update() {
            const kind = $('.vl-kind').value, early = $('.vl-where').value === 'early', t = $('.vl-how').value === 'type';
            const use = 'const seen = ' + (t ? 'typeof fee;' : 'fee;');
            G.put($('.vl-first'), early ? use : code[kind]); G.put($('.vl-second'), early ? code[kind] : use);
            let text;
            try { text = 'seen is ' + show(run[kind](early, t)) + '.'; } catch (e) { text = e.name + ': ' + e.message; }
            G.put($('.vl-out'), text);
          }
          ['.vl-kind', '.vl-where', '.vl-how'].forEach(s => $(s).addEventListener('change', update));
          update();
        },
        read: 'Above the declaration, `var` and `var fee = function () {}` give `undefined`, a function declaration gives the function itself, and `let`, `const` and `class` throw a `ReferenceError`, for `typeof` too. Below the declaration, every kind works. The wording of the error depends on your browser.'
      },
      {
        title: 'Send the three reminders',
        intro: 'Choose how the loop declares its counter, then send. Each reminder waits for its own timer.',
        markup: `<div class="demo-controls"><label>Loop <select class="rm-kind"><option value="var">for (var i ...)</option><option value="let">for (let i ...)</option><option value="helper">for (var i ...) with a helper function</option></select></label><button type="button" class="rm-send">Send reminders</button></div>
          <div class="demo-stage"><ol class="rm-log"></ol></div><p class="demo-readout rm-read" aria-live="polite"></p>`,
        css: '.rm-log{margin:0;padding-left:1.4em}.rm-log .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .rm-log .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const loans = [['Amira', 'wooden train'], ['Ben', 'marble run'], ['Cleo', 'kite']];
          let timers = [], sent = 0, good = 0;
          function send(i) {
            const loan = loans[i], ok = loan !== undefined;
            sent++; if (ok) good++;
            $('.rm-log').append(G.el('li', { class: ok ? null : 'is-bad' }, 'Dear ' + (ok ? loan[0] : undefined) + ', please bring back the ' + (ok ? loan[1] : undefined) + '.'));
            if (sent === 3) G.put($('.rm-read'), good === 3 ? 'All three reminders reached the right child.' : 'Three reminders, and none has a name.');
          }
          const wait = (n, fn) => timers.push(setTimeout(fn, 400 * n));
          function clear(text) { timers.forEach(clearTimeout); timers = []; sent = 0; good = 0; G.clear($('.rm-log')); G.put($('.rm-read'), text); }
          $('.rm-send').addEventListener('click', () => {
            clear('');
            const kind = $('.rm-kind').value;
            if (kind === 'let') {
              for (let i = 0; i < loans.length; i++) wait(i + 1, () => send(i));
              G.put($('.rm-read'), 'The loop has ended. No i exists outside it.');
            } else if (kind === 'var') {
              for (var i = 0; i < loans.length; i++) wait(i + 1, () => send(i));
              G.put($('.rm-read'), 'The loop has ended, and i is ' + i + '.');
            } else {
              const later = (n) => wait(n + 1, () => send(n));
              for (var j = 0; j < loans.length; j++) later(j);
              G.put($('.rm-read'), 'The loop has ended, and i is ' + j + '. Each call of the helper kept its own copy.');
            }
          });
          $('.rm-kind').addEventListener('change', () => clear('Press Send reminders.'));
          clear('Press Send reminders.');
        },
        read: 'With `var` the timers all find 3 in the shared `i`, and every message says `undefined`. With `let` each timer finds its own number. The helper version keeps `var` but passes the number as an argument, so each call gets its own variable. This is how the bug was repaired before `let` existed.'
      }
    ],
    mistakes: [
      { wrong: '`let` and `const` are not hoisted.', right: 'They are set up at the start of their scope, like `var`. They only stay unusable until their line runs, which is why the outer name is already hidden.' },
      { wrong: '`const` makes an object unchangeable.', right: 'It stops the name from getting another value. Use `Object.freeze` for one level of protection.' },
      { wrong: 'The timer loop prints 3 three times because the timers are slow.', right: 'Timers always wait for the running code to finish. The problem is that they share one `i`, which is 3 by then.' },
      { wrong: 'A `var` inside an `if` stays inside the `if`.', right: 'It belongs to the whole function. Only `let`, `const` and `class` stay inside braces.' },
      { wrong: '`typeof x` can never throw.', right: 'It gives `\'undefined\'` for a name that was never declared, but throws for a `let` or `const` in its dead zone.' },
      { wrong: 'A `var` at the top of every file ends up on `window`.', right: 'Only in classic scripts. In modules and in Node.js files it stays in the file.' },
      { wrong: 'I should use `let` everywhere, because it is flexible.', right: 'Default to `const`. A `let` should tell the reader that the name will be given a new value.' }
    ],
    say: [
      'They differ in scope, in what happens before the line runs, and in reassignment. var belongs to the function, let and const belong to the nearest block. var starts as undefined. let and const are hoisted too, but they are in the temporal dead zone until their line runs, so reading them early throws a ReferenceError.',
      'const means the name cannot be reassigned. It does not freeze an object: I can still change its properties. If I need that, I use Object.freeze, which works one level deep.',
      'In the loop with setTimeout, var gives one variable shared by all the callbacks, and they run after the loop, so they see the final value. let creates a new binding for every turn, so each callback sees its own.',
      'My default is const, then let when I reassign. I do not write var in new code, and I turn on no-var and prefer-const in the linter.'
    ],
    follow: [
      ['Why is `let` said to be "not hoisted" in some articles?', 'Because you cannot use it before its line. But the binding is created at the start of the scope: with an outer name of the same spelling, an early read inside the block throws instead of reading the outer value. So "hoisted but not yet usable" is accurate.'],
      ['Are function declarations inside an `if` block block-scoped?', 'In strict mode and in modules, yes: the function belongs to the block. In old sloppy scripts the behaviour is more complicated, and the name may also appear in the function around it. I would declare functions at the top of a function or module, or use a `const` holding an arrow function.'],
      ['Why can `const` be used in `for...of` but not in a classic `for` loop?', 'In `for...of`, each turn gets a brand new binding, which is given its value once and never changes. In a classic `for`, the header ends with `i++`, which reassigns the counter. With `const` that line throws a `TypeError` on the first turn that reaches it.'],
      ['What is the difference between a `ReferenceError` and a `TypeError` here?', 'A `ReferenceError` means the name cannot be used at all, either because it does not exist or because it is in the dead zone. A `TypeError` means the name is fine but the value is not right for what you do: calling `undefined` as a function, or assigning to a `const`.'],
      ['How would you fix the loop if you could not use `let`?', 'I would hand the value to a function, because a parameter is a new variable for each call. `function later(n) { setTimeout(() => send(n), 400); }` called in the loop does it. Older code wraps the loop body in a function that is called at once, which is the same idea.']
    ],
    quiz: [
      ['`console.log(a); var a = 1;` What is printed?', '`undefined`. The name exists from the start, and the value arrives on the second line.'],
      ['`console.log(b); let b = 1;` What happens?', 'A `ReferenceError`: the name is in the dead zone.'],
      ['`const list = []; list.push(1); list = [];` Which line fails, and how?', 'The third one, with a `TypeError`, "Assignment to constant variable". The `push` works.'],
      ['`for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);` What is printed?', '`3`, three times. All callbacks share one `i`, and they run after the loop has set it to 3.'],
      ['`let x = 1; { typeof x; let x = 2; }` What happens at `typeof x`?', 'It throws a `ReferenceError`. The inner `x` hides the outer one from the opening brace, and it is still in the dead zone.'],
      ['A classic script has `var total = 5;` at the top. What is `window.total`?', '`5`. With `let total = 5;` it would be `undefined`, although the script could still read `total`.'],
      ['Ben is 5 days late at 20 pence a day. What is the fee, and which `message` line is added?', '100 pence. Because 5 is more than 3, the message adds "Please come this week."']
    ],
    takeaways: [
      '`var` belongs to the function; `let`, `const` and `class` belong to the nearest braces.',
      'All declarations are set up before their scope runs. `var` starts as `undefined`; `let`, `const` and `class` cannot be used yet.',
      'A function declaration is ready from the start of its scope, but a function stored in a variable is not.',
      'The dead zone is about the order of running, not the order of writing, and even `typeof` throws in it.',
      '`const` stops reassignment, not changes inside an object; `Object.freeze` protects one level.',
      '`let` in a `for` loop makes a new variable for each turn, so callbacks see their own value.',
      'Only classic scripts put a top-level `var` on the global object.',
      'Write `const` first, `let` when needed, and use `var` only to read old code.'
    ],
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
      ['MDN: window.name', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/name']
    ],
    portal: {
      good: [
        '`var` is function-scoped and starts as `undefined`. `let` and `const` are block-scoped, hoisted, and unusable until their line runs.',
        '`const` blocks reassignment, not mutation, and `let` in a `for` loop gives each turn its own variable.'
      ],
      code: { lang: 'js', tags: ['javascript', 'scope', 'tdz'], src: "for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3\nfor (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2" }
    }
  });
})();
