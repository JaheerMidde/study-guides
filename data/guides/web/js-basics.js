(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame of the total loop. at: the item being added (0 to 4), -1 before the loop, 5 after it.
  const fr = (at, total, line, k = 'd-text') => `${[60, 60, 60, 80, 80].map((p, i) => B(70 + i * 120, 44, 100, 52, i === at ? 'f-yellow' : i < at ? 'f-green' : 'f-grey', [String(p), 'd-mono d-bold'], [i < 3 ? 'cupcake' : 'brownie', S])).join('')}
    ${B(260, 120, 200, 48, 'f-blue', ['total = ' + total, 'd-mono d-title'])}${T(360, 204, line, k + ' d-mono d-mid')}`;

  registerGuide('js-basics', {
    schema: 2,
    id: 'js-basics', track: 'web', order: 7, level: 'Easy',
    title: 'JavaScript basics: values, variables, conditions, loops and functions',
    concepts: ['javascript', 'variables', 'functions', 'equality'],
    verified: '2026-12-24',
    goal: 'Two pupils run the till of a cake stall at the school fair, on an old laptop. A customer picks 2 cakes, presses the plus button once, and the screen says 21 cakes. Then the price of two toppings shows as `0.30000000000000004`. By the end of this guide you will know why both happen, and you will be able to write the small program behind the till with values, variables, conditions, loops and functions.',
    question: ['JavaScript basics: values, variables, conditions, loops and functions.'],
    ask: [
      'Which **types** of value does JavaScript have, and what do `let` and `const` do?',
      'Why is `0.1 + 0.2` not equal to `0.3`, and how do you handle **money**?',
      'What is the difference between `===` and `==`, and which values are **falsy**?',
      'How do conditions, loops and **functions** work, and what is a **closure**?'
    ],
    plain: 'A program keeps pieces of information, gives them names, compares them, repeats work and groups that work into reusable parts. How does JavaScript do each of these, and where does it surprise people?',
    expects: [
      'That you can name the **primitive** types and say how they differ from objects.',
      'That you use `const` by default, and know that it locks the **name**, not the contents.',
      'That you compare with `===` and can say why `==` surprises.',
      'That you know which values count as false, and choose `??` or `||` on purpose.',
      'That you can explain **scope** and show a small closure.'
    ],
    words: [
      ['Value', 'One piece of information, such as `60`, `\'brownie\'` or `true`.'],
      ['Type', 'The kind of a value: number, string, boolean and so on.'],
      ['Primitive', 'A simple value that cannot be changed from inside: a string, number, boolean, `undefined`, `null`, bigint or symbol.'],
      ['Object', 'A collection of named values. Arrays and functions are objects too.'],
      ['Variable', 'A name that refers to a value.'],
      ['Declaration', 'The line that creates a name, such as `let total = 0;`.'],
      ['Expression', 'Code that produces a value, such as `60 * 3`.'],
      ['Condition', 'An expression that a program tests to choose what to do.'],
      ['Truthy and falsy', 'How a value behaves where a yes or no is needed. A falsy value counts as no.'],
      ['Nullish', 'A value that is `null` or `undefined`.'],
      ['Loop', 'Code that repeats, once for each item or while a condition holds.'],
      ['Function', 'A named or unnamed piece of code that can be called, with inputs and an output.'],
      ['Scope', 'The part of the program where a name can be used.'],
      ['Closure', 'A function together with the variables that were around it where it was created.']
    ],
    prereqs: [['html-basics', 'a script lives in a web page'], ['devtools', 'the console, where you can try each line']],
    analogy: {
      title: 'the till on the trestle table',
      paras: [
        'The pupils at the cake stall have a price list, a cash box and a notepad. Each item on the list has a price, and each price has a name, such as "cupcake price". In a program a name for a value is a **variable**. Some things on the table never change during the day, like the price list. Others change with every sale, like the running total.',
        'For each customer they follow the same routine: add up the items, take off the discount if the order is big enough, and count out the change. A routine that they can repeat with different numbers is a **function**. The surprises come from small things, such as writing a price as text instead of as a number. So the fix is to be clear about what kind of value you hold.'
      ]
    },
    figures: [
      {
        id: 'types', viewBox: '0 0 720 270', title: 'Seven primitive types, and objects',
        desc: 'Seven boxes of primitive values: string brownie, number 80, boolean true, undefined, null, bigint 900n and a symbol. Below them one box for an object with name brownie and price 80. An array and a function are also objects.',
        caption: 'Primitives are **single, fixed values**. Everything else, including arrays and functions, is an **object**.',
        svg: `${T(360, 22, 'primitives', 'd-title d-mid')}${[['string', "'brownie'"], ['number', '80'], ['boolean', 'true'], ['undefined', 'undefined']].map(([a, b], i) => B(20 + i * 175, 34, 155, 50, 'f-blue', [b, M], [a, S])).join('')}${[['null', 'null'], ['bigint', '900n'], ['symbol', "Symbol('id')"]].map(([a, b], i) => B(105 + i * 175, 96, 155, 50, 'f-blue', [b, M], [a, S])).join('')}
          ${T(360, 180, 'objects', 'd-title d-mid')}${B(20, 192, 300, 54, 'f-yellow', ["{ name: 'brownie', price: 80 }", M])}${B(340, 192, 170, 54, 'f-yellow', ['[60, 60, 80]', M], ['array', S])}${B(530, 192, 170, 54, 'f-yellow', ['basketTotal', M], ['function', S])}`
      },
      {
        id: 'binding', viewBox: '0 0 720 250', title: 'What const and let lock',
        desc: 'The const name CUPCAKE points at the value 60 and cannot be pointed elsewhere. The let name total points first at 0 and later at 340. The const name order points at an object; the name cannot be moved, but the property cakes inside the object changes from 2 to 3.',
        caption: '`const` stops the **name** from being moved. It does not freeze the **object** the name points at.',
        svg: `${B(20, 24, 200, 44, 'f-grey', ['const CUPCAKE', M])}${A('M224 46 H316')}${B(320, 24, 100, 44, 'f-blue', ['60', M])}${T(450, 51, 'cannot be given a new value', 'd-dim')}
          ${B(20, 96, 200, 44, 'f-grey', ['let total', M])}${A('M224 118 H316')}${B(320, 96, 100, 44, 'f-green', ['340', M])}${T(450, 115, 'started at 0, then moved', 'd-dim')}${T(450, 133, 'to new numbers', 'd-dim')}
          ${B(20, 180, 200, 44, 'f-grey', ['const order', M])}${A('M224 202 H316')}${B(320, 180, 200, 44, 'f-yellow', ['{ cakes: 3 }', M])}${T(545, 199, 'was 2: the object', 'd-dim')}${T(545, 217, 'itself can change', 'd-dim')}`
      },
      {
        id: 'cents', viewBox: '0 0 720 240', title: 'Why the toppings cost 0.30000000000000004',
        desc: 'On the left the two prices written in euros, 0.1 plus 0.2, giving 0.30000000000000004, because a number is stored in binary and 0.1 has no exact binary form. On the right the prices in cents, 10 plus 20, giving exactly 30, which is formatted as 0.30 only for display.',
        caption: 'Count money in **whole cents**, and turn it into a decimal only when you **show** it.',
        svg: `${T(180, 26, 'euros as numbers', 'd-bad d-mid d-bold')}${B(40, 44, 280, 46, 'f-red', ['0.1 + 0.2', M])}${A('M180 94 V124', '-bad')}${B(40, 128, 280, 46, 'f-red', ['0.30000000000000004', M])}${T(180, 204, 'stored in binary, not exact', 'd-dim d-mid')}
          ${T(540, 26, 'whole cents', 'd-good d-mid d-bold')}${B(400, 44, 280, 46, 'f-green', ['10 + 20', M])}${A('M540 94 V124', '-good')}${B(400, 128, 280, 46, 'f-green', ['30', M])}${A('M540 178 V190', '-good')}${B(400, 192, 280, 34, 'f-grey', ["shown as '€0.30'", M])}`
      },
      {
        id: 'scope', viewBox: '0 0 720 290', title: 'Scope: boxes inside boxes',
        desc: 'Three nested boxes. The outer box is the file till.js, which has the constant basket. Inside it the function basketTotal has the variable total. Inside that the loop body has the constant price. Code in an inner box can read names of outer boxes, but code outside cannot read inner names.',
        caption: 'Looking up a name goes **outwards** only, never inwards.',
        svg: `<rect class="f-none" x="20" y="16" width="680" height="262" rx="8"/>${T(36, 40, 'till.js (the whole file)', 'd-bold')}${T(36, 62, 'const basket = [ ... ];', M)}
          <rect class="f-grey" x="60" y="76" width="600" height="190" rx="8"/>${T(76, 100, 'function basketTotal(items)', 'd-mono d-bold')}${T(76, 122, 'let total = 0;', M)}
          <rect class="f-blue" x="100" y="136" width="520" height="80" rx="8"/>${T(116, 162, 'for (const item of items) {', M)}${T(140, 188, 'const price = priceOf(item); total += price;', M)}${T(116, 208, '}', M)}
          ${T(76, 244, 'here total exists, price does not', 'd-dim')}${A('M560 184 C690 184 690 60 260 58', '-good')}${T(470, 46, 'look outwards', 'd-good')}`
      },
      {
        id: 'closure', viewBox: '0 0 720 270', title: 'The till remembers its takings',
        desc: 'Calling makeTill creates a variable takings with the value 0 and returns the function sell. The function sell keeps a link to takings after makeTill has finished. Calling sell with 290 makes takings 290, and calling sell with 120 makes it 410.',
        caption: 'A function **keeps the variables** around it. This pair is a **closure**.',
        svg: `${B(20, 30, 210, 60, 'f-grey', ['makeTill()', M], ['finished', S])}${A('M234 60 H276')}${B(280, 30, 150, 60, 'f-blue', ['sell', M], ['function', S])}${A('M434 60 H496', '-good')}${B(500, 30, 200, 60, 'f-green', ['takings', M], ['kept alive', S])}
          ${[['sell(290)', 'takings = 290'], ['sell(120)', 'takings = 410']].map(([a, b], i) => `${B(280, 130 + i * 60, 150, 44, 'f-blue', [a, M])}${A(`M434 ${152 + i * 60} H496`, '-good')}${B(500, 130 + i * 60, 200, 44, 'f-green', [b, M])}`).join('')}
          ${T(20, 160, 'nothing else can', 'd-dim')}${T(20, 180, 'reach takings', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'loop', viewBox: '0 0 720 224', title: 'Adding up a basket, one item at a time',
      desc: 'Seven frames. A basket holds five items priced 60, 60, 60, 80 and 80 cents. total starts at 0, becomes 60, 120, 180, 260 and 340, and the function returns 340.',
      svg: `<g class="step-frame" data-caption="Step 1: before the loop, total is 0. The basket has five items, three cupcakes and two brownies. Each box shows the price of one in cents.">${fr(-1, 0, 'let total = 0;')}</g>
        <g class="step-frame" data-caption="Step 2: the loop takes the first price, 60, and adds it. total is now 60.">${fr(0, 60, 'total += 60;')}</g>
        <g class="step-frame" data-caption="Step 3: the second cupcake. total goes from 60 to 120.">${fr(1, 120, 'total += 60;')}</g>
        <g class="step-frame" data-caption="Step 4: the third cupcake. total is 180.">${fr(2, 180, 'total += 60;')}</g>
        <g class="step-frame" data-caption="Step 5: the first brownie costs 80, so total is 260.">${fr(3, 260, 'total += 80;')}</g>
        <g class="step-frame" data-caption="Step 6: the second brownie. total is 340 cents.">${fr(4, 340, 'total += 80;')}</g>
        <g class="step-frame" data-caption="Step 7: no items are left, so the loop ends and the function returns 340, which is €3.40.">${fr(5, 340, 'return total;', 'd-good')}</g>`
    }],
    bigPicture: [
      'A JavaScript program is a list of **statements** that run from top to bottom. They create values, give them names, test conditions, repeat work and call functions. You can type any line of this guide into the console of your browser\'s developer tools and see the result.',
      { figure: 'types' },
      'Our example is the till of the **Year 6 cake stall**. A cupcake costs 60 cents and a brownie 80 cents. A basket of 3 cupcakes and 2 brownies comes to 340 cents. Orders of 300 cents or more get 50 cents off, so this customer pays 290 cents, hands over 500 and gets 210 back.'
    ],
    stepsIntro: ['We write the till from the bottom up: the values first, then names, money, comparisons, choices, repetition and at last functions.'],
    steps: [
      {
        title: 'know the kinds of value',
        body: [
          'Every value has a type. There are seven **primitive** types: `string` (text), `number`, `boolean` (`true` or `false`), `undefined`, `null`, `bigint` (very large whole numbers, written with `n`) and `symbol` (a unique label). Everything else is an **object**.',
          'Why care about types? The same symbol can do different work for different types. `+` adds two numbers, but it glues two strings together. So when a result looks strange, the first question is always: what type is this value?',
          '`undefined` means "nothing has been given yet": a variable that you declared without a value, or a property that does not exist. `null` means "I put nothing here on purpose". The operator `typeof` tells you the type, with one famous mistake: `typeof null` is `\'object\'`. It has been kept so that old pages do not break.',
          'Primitives cannot be changed from inside. `name.toUpperCase()` does not alter `name`. It returns a new string. Objects can be changed, and two names can refer to the same object, which the next guide of this track explores.',
          'A variable itself has no fixed type. The line `let x = 60;` followed by `x = \'sixty\';` is allowed, and `typeof x` changes from `\'number\'` to `\'string\'`. The type belongs to the value, not to the name. This freedom is also why mistakes can hide until the program runs.',
          'Text goes in quotes. A string in backticks, a **template literal**, can hold expressions: `` `${count} cupcakes` `` gives `3 cupcakes` when `count` is 3.'
        ]
      },
      {
        title: 'name values with const and let',
        body: [
          'Use `const` for a name that will not be given another value: `const CUPCAKE = 60;`. Use `let` when it will, as with a running total: `let total = 0;`. A later `CUPCAKE = 70;` throws a `TypeError`, "Assignment to constant variable".',
          '`const` does not freeze an object. After `const order = { cakes: 2 };`, the line `order.cakes = 3;` works, because the name still points at the same object. Only `order = {}` fails.',
          'It helps to picture a name as a label with a string tied to a value. `const` means the string can never be moved to something else. `let` means it can. With a primitive such as `60`, moving the string is the only way to get a different value, because the number `60` itself can never become `61`.',
          { figure: 'binding' },
          'Both `let` and `const` exist only inside the nearest pair of braces, and reading one **before** its line throws a `ReferenceError`. The older keyword `var` behaves differently: it ignores blocks, belongs to the whole function, and reading it early gives `undefined` without complaint. You will meet `var` in old code. In new code, do not use it.',
          'Choosing `const` first also helps the reader. When they see `let`, they know that the value is going to change.'
        ]
      },
      {
        title: 'work with strings and numbers, and keep money in cents',
        body: [
          'All ordinary numbers are one type, `number`. There is no separate type for whole numbers. They are stored in binary, so many decimal fractions are only close. That is why `0.1 + 0.2` gives `0.30000000000000004`, and `0.1 + 0.2 === 0.3` is `false`. The stall found this when it added sprinkles at €0.10 and icing at €0.20.',
          'The cure is to count in the smallest unit. Keep every price as a whole number of cents. `10 + 20` is exactly `30`. Turn cents into euros only for display, with `(30 / 100).toFixed(2)`, which gives the **string** `\'0.30\'`.',
          'Think of one third written with decimals: 0.333 and so on, for ever. You must cut it somewhere, so it is slightly wrong. In binary, one tenth is like that. The computer keeps the nearest value it can, and the tiny errors show when you add.',
          { figure: 'cents' },
          'Whole numbers are exact up to `9007199254740991`. A cake stall will not reach it.',
          'Now the plus bug. A value typed into a form field arrives as a **string**. With `+`, if either side is a string, the two are joined: `\'2\' + 1` is `\'21\'`. Other operators convert to numbers: `\'60\' - 20` is `40`. This is why the bug is easy to miss: subtraction seems to work, and only addition goes wrong. Do not rely on either. Convert at the edge of the program with `Number(\'2\')`, which gives `2`.',
          '`Number` is strict: `Number(\'60p\')` gives `NaN`, "not a number". But an empty string becomes `0`, so check for an empty field yourself. `parseInt(\'60p\', 10)` reads the digits at the start and gives `60`, which can hide a typing mistake. Test the result with `Number.isNaN(x)`, because `NaN === NaN` is `false`.'
        ]
      },
      {
        title: 'compare with ===, and know what is falsy',
        body: [
          '`===` is **strict equality**: the values must have the same type and the same value. `\'5\' === 5` is `false`. `==` first converts the two sides, by rules that few people remember. `\'5\' == 5` is `true`, and so are `0 == \'\'` and `0 == \'0\'`, although `\'\' == \'0\'` is `false`. Use `===` and `!==`. Some teams allow `x == null` to mean "is `null` or `undefined`".',
          'For objects, `===` asks whether both sides are the **same object**, not whether they look alike. `{ cakes: 2 } === { cakes: 2 }` is `false`.',
          'Two copies of a price list can hold the same prices and still be two different lists. To compare contents, you compare the values inside, one by one.',
          'Where a condition is needed, every value is treated as **truthy** or **falsy**. The list of falsy values is short.',
          { table: { title: 'Falsy values, and some that look falsy but are not', head: ['Value', 'In `if`', 'Note'], rows: [['`false`', 'falsy', 'the boolean itself'], ['`0`, `-0`, `0n`', 'falsy', 'even when zero is a real answer'], ['`\'\'`', 'falsy', 'the empty string'], ['`null`, `undefined`, `NaN`', 'falsy', 'nothing, or a failed number'], ['`\'0\'`, `\'false\'`', '**truthy**', 'any non-empty string'], ['`[]`, `{}`', '**truthy**', 'every object, even an empty one']] } },
          'The only odd extra is `document.all`, an old browser object that counts as falsy.',
          'This matters for defaults. The stall gives a free tasting square with price `0`. The code `price || 60` sees a falsy `0` and charges 60 cents. `price ?? 60` uses 60 only when `price` is `null` or `undefined`, so the square stays free. Use `||` when any falsy value should be replaced, and `??` when only a missing one should.'
        ]
      },
      {
        title: 'choose with if and switch',
        body: [
          'An `if` runs a block when its condition is truthy. You can add `else if` and `else`. For the stall: `if (total >= 300) { total = total - 50; }`. The order of `else if` lines matters, because the first truthy condition wins and the rest are skipped. Test the narrowest case first: a check for 1000 cents must come before a check for 300. The comparisons are `>`, `>=`, `<` and `<=`, and you join conditions with `&&` (and), `||` (or) and `!` (not).',
          'These operators stop early. In `a && b`, if `a` is falsy, `b` is never looked at. In `a || b`, if `a` is truthy, `b` is skipped. And they return one of the values, not always a boolean: `\'\' || \'none\'` gives `\'none\'`.',
          'A `switch` compares one value with several cases, using strict equality. Without `break` or `return`, execution **falls through** into the next case. Sometimes that is wanted: `case \'tea\': case \'squash\': return 50;` gives both drinks one price. Forgetting a `break` by accident is a common bug. Keep a `default` case for unexpected input.',
          'For a short choice between two values there is the conditional operator: `const label = total === 0 ? \'free\' : \'paid\';`. Do not nest several of them.'
        ]
      },
      {
        title: 'repeat work with loops',
        body: [
          'A **loop** runs a block many times. `for (const item of items)` visits each item of an array in turn. Use it when you want the values.',
          'Read the loop in words: "for each item in the basket, add its price to the total". The variable `total` is declared **before** the loop, so that it survives from one turn to the next. If you declared it inside the braces, it would start again at 0 each time and be gone after the loop.',
          { stepper: 'loop' },
          'The classic `for (let i = 0; i < items.length; i++)` gives you a position `i`. Positions start at `0`, so the last one is `length - 1`. Writing `<=` there reads one past the end and gets `undefined`. In a list of prices, adding that turns the total into `NaN`.',
          'A `while` loop repeats as long as its condition is truthy. The till uses one to count change, coin by coin. Make sure that something inside changes the condition, or the loop never ends and the page freezes.',
          'Inside a loop, `break` leaves it and `continue` goes to the next turn. Avoid `for...in` on arrays. It walks over property names, as strings, and is meant for objects.'
        ]
      },
      {
        title: 'package work in functions, and keep state with closures',
        body: [
          'A function has a name, **parameters** (the names for its inputs) and a body. `return` sends a value back and ends the function. A function without `return` gives `undefined`. Printing with `console.log` is not the same as returning: it shows a value on the screen but hands nothing back to the code that called. When you call it, the values you pass are the **arguments**. A parameter can have a default, `function change(paid, due = 0)`, used when the argument is missing or `undefined`.',
          'There are three common ways to write one: a declaration `function add(a, b) { return a + b; }`, a function expression `const add = function (a, b) { return a + b; };`, and an arrow function `const add = (a, b) => a + b;`. An arrow without braces returns its expression. With braces, you must write `return`. Arrow functions also treat `this` differently, which you will meet later.',
          'A name is visible inside its **scope**. Code in an inner scope can read names from outer scopes, and not the other way round.',
          { figure: 'scope' },
          'A function also keeps access to the scope where it was **created**, even after the outer function has finished. That is a **closure**. The till can keep its takings in a variable that no other code can touch.',
          'Normally the variables of a call disappear when it ends. Here the returned function still refers to `takings`, so JavaScript keeps it. Think of the stall holder who hands over only a slot to drop money into. You can add money, but you cannot open the box and change the sum.',
          { figure: 'closure' },
          'Each call of `makeTill()` makes a fresh `takings`, so two stalls would not share their money.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a number on the screen looks wrong: a short order of checks' },
      { ordered: ['Print the value and its type: `console.log(x, typeof x)`. A string where you expected a number is the usual cause.', 'Is it `NaN`? Find the first place where a conversion failed or an `undefined` was added.', 'Are you comparing with `==`? Switch to `===`.', 'Is a real `0` or empty string replaced by `||`? Use `??`.', 'Is it a long decimal? Move the sums to whole cents.'] }
    ],
    staffIntro: 'A stronger answer adds four points about code that other people can trust.',
    staffPoints: [
      { title: 'Check at the boundaries', body: [
        'Data from forms, addresses and servers is text or unknown shape. Convert and check it once, where it enters, and let the rest of the program work with proper numbers.',
        'In the till that means: an empty field or `\'two\'` is rejected with a message, not added to the total.'
      ] },
      { title: 'Prefer small pure functions', body: [
        'A **pure** function returns a result that depends only on its arguments, and changes nothing outside. `basketTotal` is one. It is easy to test with a few lines.',
        { callout: { kind: 'staff', paras: ['Keep the screen and the clock outside the calculation. A function that reads the page itself is much harder to test.'] } }
      ] },
      { title: 'Decide how money works once', body: [
        'Store amounts in the smallest unit, decide where rounding happens, and format in one function. Rounding `1.005 * 100` gives `100`, not `101`, so rounding late does not repair decimals that were never exact.',
        'For many currencies, use `Intl.NumberFormat` for display. Some currencies have no cents.'
      ] },
      { title: 'Let tools catch type mistakes', body: [
        'Plain JavaScript only discovers a wrong type while the program runs. A linter can forbid `var` and `==`. TypeScript can report a string passed where a number is expected, before the code runs.',
        'Neither replaces a check of outside data, because their knowledge stops at the boundary.'
      ] }
    ],
    walks: [
      { label: 'till.js: prices and the total', lang: 'js',
        code: `// till.js: the price list and the basket of the cake stall
function priceOf(item) {
  switch (item) {
    case 'cupcake': return 60;
    case 'brownie': return 80;
    case 'tea':
    case 'squash':  return 50;
    case 'taster':  return 0;
    default:        return null;
  }
}

function basketTotal(items) {
  let total = 0;
  for (const item of items) {
    const price = priceOf(item);
    if (price === null) throw new Error('unknown item: ' + item);
    total += price;
  }
  return total;
}

const basket = ['cupcake', 'cupcake', 'cupcake', 'brownie', 'brownie'];
console.log(basketTotal(basket)); // 340
console.log(priceOf('taster') ?? 60); // 0
console.log(priceOf('taster') || 60); // 60, which is wrong`,
        notes: [
          '`priceOf` returns `null` for something that is not on the list. That is different from `0`, which is a real price.',
          'The loop stops with an error for an unknown item. A silent wrong total would be worse.'
        ] },
      { label: 'pay.js: discount, change and coins', lang: 'js',
        code: `// pay.js: what the customer pays and gets back
const DISCOUNT = 50;
const DISCOUNT_FROM = 300;

function amountDue(total) {
  return total >= DISCOUNT_FROM ? total - DISCOUNT : total;
}

function coinsFor(change) {
  const coins = [];
  let left = change;
  for (const coin of [200, 100, 50, 20, 10]) {
    while (left >= coin) {
      coins.push(coin);
      left -= coin;
    }
  }
  return coins;
}

const euros = (cents) => '€' + (cents / 100).toFixed(2);

const due = amountDue(340);
console.log(due, euros(due));           // 290 €2.90
console.log(euros(500 - due));          // €2.10
console.log(coinsFor(500 - due));       // [ 200, 10 ]`,
        notes: [
          'All amounts stay in whole cents. `euros` is the only place that makes a decimal, and it makes a string.',
          'The `while` loop takes the largest coin as often as it fits before moving on. This works for these coins, but not for every possible set of coins. A change that ends in 5 cents would be left over, so the stall prices everything in tens.'
        ] },
      { label: 'input.js: text from the keyboard, and comparisons', lang: 'js',
        code: `// input.js: what comes out of a form field is a string
const typed = '2';

console.log(typed + 1);              // 21, joined as text
console.log(Number(typed) + 1);      // 3
console.log(typed === 2);            // false
console.log(Number(typed) === 2);    // true

console.log(Number(''));             // 0, so test for empty first
console.log(Number('two'));          // NaN
console.log(Number.isNaN(Number('two'))); // true

function quantity(text) {
  const n = Number(text);
  const ok = text.trim() !== '' && Number.isInteger(n) && n >= 0;
  return ok ? n : null;
}
console.log(quantity('3'), quantity(''), quantity('2.5')); // 3 null null`,
        notes: [
          '`Number.isInteger` is `false` for `NaN` and for `2.5`, so one test covers both.',
          '`trim` removes spaces at both ends. Without that test, an empty field would count as zero cakes.'
        ] },
      { label: 'tally.js: a till that remembers', lang: 'js',
        code: `// tally.js: each till keeps its own takings
function makeTill() {
  let takings = 0;
  return function sell(cents) {
    takings += cents;
    return takings;
  };
}

const sell = makeTill();
console.log(sell(290)); // 290
console.log(sell(120)); // 410

const otherStall = makeTill();
console.log(otherStall(80)); // 80`,
        notes: [
          'The variable `takings` cannot be read or changed from outside. The only way is to call `sell`.',
          'The second till starts again at 0, because every call of `makeTill` creates new variables.'
        ] }
    ],
    demos: [
      {
        title: 'Ring up a basket',
        intro: 'Type how many of each cake the customer takes and what they pay. The demo counts in cents, as the walk code does.',
        markup: `<div class="demo-controls"><label>Cupcakes (60c) <input class="tl-c" type="number" min="0" max="20" step="1" value="3"></label><label>Brownies (80c) <input class="tl-b" type="number" min="0" max="20" step="1" value="2"></label><label>Customer pays <select class="tl-p"><option value="200">€2.00</option><option value="500" selected>€5.00</option><option value="1000">€10.00</option></select></label></div>
          <div class="demo-stage"><p class="tl-math"></p></div><p class="demo-readout tl-read" aria-live="polite"></p>`,
        css: '.tl-math{margin:0;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), euros = c => '€' + (c / 100).toFixed(2);
          const count = el => { const n = Number(el.value); return el.value.trim() !== '' && Number.isInteger(n) && n >= 0 && n <= 20 ? n : null; };
          function draw() {
            const c = count($('.tl-c')), b = count($('.tl-b'));
            if (c === null || b === null) { G.put($('.tl-math'), ''); G.put($('.tl-read'), 'Type a whole number from 0 to 20 in both fields.'); return; }
            const total = c * 60 + b * 80, off = total >= 300 ? 50 : 0, due = total - off, paid = Number($('.tl-p').value);
            G.put($('.tl-math'), c + ' × 60 + ' + b + ' × 80 = ' + total + ' cents' + (off ? ', minus 50 = ' + due : ''));
            if (paid < due) { G.put($('.tl-read'), 'To pay ' + euros(due) + '. That is ' + euros(due - paid) + ' more than the customer gave.'); return; }
            const coins = []; let left = paid - due;
            for (const coin of [200, 100, 50, 20, 10]) while (left >= coin) { coins.push(euros(coin)); left -= coin; }
            G.put($('.tl-read'), 'To pay ' + euros(due) + (off ? ' after €0.50 off' : '') + '. Change ' + euros(paid - due) + (coins.length ? ': ' + coins.join(' + ') : '') + '.');
          }
          ['.tl-c', '.tl-b', '.tl-p'].forEach(s => $(s).addEventListener('input', draw));
          draw();
        },
        read: 'At the start the total is 340 cents, the discount makes it 290, and €5.00 gives change of €2.00 + €0.10. With 4 cupcakes and 0 brownies the total is 240 and there is no discount. Empty one field and the demo asks for a number, not counting it as zero. Choose €2.00 for the first basket and it says how much is missing.'
      },
      {
        title: 'Compare two values',
        intro: 'Pick two values. The browser runs the real comparisons for you.',
        markup: `<div class="demo-controls"><label>a <select class="eq-a"></select></label><label>b <select class="eq-b"></select></label></div><div class="demo-stage"><p class="eq-code">a === b, a == b, a || 60, a ?? 60</p></div><p class="demo-readout eq-read" aria-live="polite"></p>`,
        css: '.eq-code{margin:0;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const values = [['0', 0], ["'0'", '0'], ["''", ''], ['1', 1], ["'1'", '1'], ['null', null], ['undefined', undefined], ['NaN', NaN], ['false', false], ["'false'", 'false'], ['[]', []]];
          const show = v => typeof v === 'string' ? "'" + v + "'" : Array.isArray(v) ? '[]' : String(v);
          ['.eq-a', '.eq-b'].forEach(s => G.put($(s), ...values.map((v, i) => G.el('option', { value: i }, v[0]))));
          $('.eq-b').value = '1';
          function draw() {
            const a = values[$('.eq-a').value][1], b = values[$('.eq-b').value][1];
            G.put($('.eq-read'), 'a === b is ' + (a === b) + '. a == b is ' + (a == b) + '. a is ' + (a ? 'truthy' : 'falsy') + '. a || 60 gives ' + show(a || 60) + '. a ?? 60 gives ' + show(a ?? 60) + '.');
          }
          ['.eq-a', '.eq-b'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'At the start a is `0` and b is `\'0\'`: `===` says false, `==` says true, `||` replaces the zero and `??` keeps it. Choose `null` and `undefined`: they are `==` but not `===`. Choose `NaN` for both: neither comparison is true. Choose `[]` for a and it is truthy, and `[] == false` is true, which shows why `==` confuses.'
      }
    ],
    mistakes: [
      { wrong: '`const` makes a value impossible to change.', right: 'It stops the name from getting a new value. The inside of an object can still change.' },
      { wrong: 'A number field gives me a number.', right: 'Its `value` is a string. Convert it with `Number` and check the result.' },
      { wrong: '`0.1 + 0.2` is a JavaScript bug.', right: 'It comes from binary floating point, used by many languages. Count money in whole cents.' },
      { wrong: '`||` is fine for any default.', right: 'It also replaces `0`, `\'\'` and `false`. Use `??` when only a missing value should be replaced.' },
      { wrong: 'An empty array is false.', right: 'Every object is truthy. Test `items.length === 0`.' },
      { wrong: 'A `switch` stops after the matching case.', right: 'It runs on into the next case unless you `break` or `return`.' },
      { wrong: 'A function\'s variables are always gone when it returns.', right: 'A function created inside it keeps them alive. That is a closure.' }
    ],
    say: [
      'JavaScript has seven primitive types and objects. I declare with const by default and let when I need to reassign, and I avoid var, because it ignores block scope and is initialised as undefined.',
      'I compare with ===, because == converts types first. The falsy values are false, zero, minus zero, zero n, the empty string, null, undefined and NaN. Everything else is truthy, including empty arrays.',
      'For money I work in whole cents, because decimal fractions are not exact in binary. Input from forms is text, so I convert and check it at the edge.',
      'Functions take parameters and return a value. A closure is a function with the variables around its creation, and I use it to keep state private.'
    ],
    follow: [
      ['What is the difference between `null` and `undefined`?', '`undefined` is what the language gives when nothing has been set: an unassigned variable, a missing property, a function without `return`. `null` is what a programmer writes to say "no value". Both are nullish, so `??` treats them alike.'],
      ['What is the temporal dead zone?', 'It is the time between entering a block and reaching the line of a `let` or `const`. The name is known to the block, but reading it throws a `ReferenceError`. With `var` you would get `undefined` and no error.'],
      ['When is a `for` loop better than `forEach`?', 'A `for` or `for...of` loop can `break`, `continue` and `return` from the surrounding function, and works well with `await`. `forEach` cannot be stopped early. For simply visiting values, either reads well.'],
      ['Why is `typeof null` `\'object\'`?', 'It is a mistake from the first version of the language that was kept, because changing it would break existing pages. To test for null, compare with `=== null`.'],
      ['How do arrow functions differ from other functions?', 'They are shorter, can return an expression without `return`, have no `this` or `arguments` of their own and cannot be used with `new`. I use them for short callbacks.']
    ],
    quiz: [
      ['What does `\'3\' + 4 + 5` give?', 'The string `\'345\'`. The first `+` joins because `\'3\'` is a string, and the result joins with 5.'],
      ['What does `price ?? 60` give when `price` is `0`, and `price || 60`?', '`??` gives `0` and `||` gives `60`, because `0` is falsy but not nullish.'],
      ['Is `0.1 + 0.2 === 0.3`?', 'No. The sum is `0.30000000000000004`.'],
      ['What is logged: `const o = { n: 1 }; o.n = 2; console.log(o.n);`?', '`2`. The name `o` still points at the same object, so changing a property is allowed.'],
      ['A basket costs 300 cents. What does the till take?', '250 cents. The rule is "300 or more", and `>=` includes 300.'],
      ['What does `if ([])` do?', 'It runs the block. An empty array is an object, and every object is truthy.'],
      ['After `const sell = makeTill(); sell(50); sell(50);`, what does `sell(0)` return?', '`100`. The closure keeps `takings` between calls.']
    ],
    takeaways: [
      'There are seven primitive types, and everything else is an object.',
      'Use `const` by default, `let` when the value will change, and not `var`.',
      'Text from a form is a string, so convert and check it first.',
      'Keep money in whole cents and format it only for display.',
      'Compare with `===`, and use `??` when zero is a real value.',
      'Every object is truthy, even an empty array.',
      'A function gives back `undefined` unless it returns something.',
      'A closure lets a function remember variables that nothing else can reach.'
    ],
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
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures']
    ],
    portal: {
      good: [
        'Use `const` by default, compare with `===`, and name the falsy values.',
        'Show the money rule: whole cents, formatted for display only, and convert form text with `Number`.'
      ],
      code: { lang: 'js', tags: ['javascript', 'equality', 'money'], src: "const price = priceFromList ?? 60;\nconst total = Number(typed) * price; // cents\nconsole.log((total / 100).toFixed(2));" }
    }
  });
})();
