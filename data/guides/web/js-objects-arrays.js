(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const walks = [['Biscuit', 1200, true], ['Luna', 2000, false], ['Pepper', 1600, true], ['Mo', 1200, false]];
  // One stepper frame of reduce. at: the walk being read (0 to 3), -1 before it starts, 4 after it.
  const fr = (at, acc, line, k = 'd-text') => `${walks.map(([n, fee], i) => B(40 + i * 164, 44, 148, 56, i === at ? 'f-yellow' : i < at ? 'f-green' : 'f-grey', [n, 'd-bold'], ['fee: ' + fee, M])).join('')}
    ${B(250, 124, 220, 48, 'f-blue', ['sum = ' + acc, 'd-mono d-title'])}${T(360, 206, line, k + ' d-mono d-mid')}`;

  registerGuide('js-objects-arrays', {
    schema: 2,
    id: 'js-objects-arrays', track: 'web', order: 8, level: 'Easy',
    title: 'JavaScript basics: objects, arrays, destructuring, JSON and modules',
    concepts: ['javascript', 'objects', 'arrays', 'immutability'],
    verified: '2026-12-24',
    goal: 'A dog walking service keeps a list of dogs and walks in a small program. Somebody copies the profile of the dog Biscuit for a new puppy, types the puppy\'s name, and Biscuit is now called Crumb too. By the end of this guide you will know why, how to copy objects safely, how to search, sort and total a list, how to read values out neatly, what JSON keeps and loses, and how to split the program into files.',
    question: ['JavaScript basics: objects, arrays, destructuring, JSON and modules.'],
    ask: [
      'What is the difference between a **reference** and a **copy**?',
      'When do you use `map`, `filter`, `find`, `reduce` and `sort`?',
      'What do **spread**, **destructuring**, `?.` and `??` do?',
      'What does **JSON** lose, and how do **modules** share code between files?'
    ],
    plain: 'How do you keep related pieces of information together, work through a list of them, copy them without surprises, send them as text and spread the code over several files?',
    expects: [
      'That you know two names can point at **one** object.',
      'That you can say which array methods change the array and which return a new one.',
      'That you know spread copies only **one level**.',
      'That you can name values that **JSON** drops or changes.',
      'That you can show a named export and import.'
    ],
    words: [
      ['Object', 'A collection of **properties**, each a name with a value.'],
      ['Property', 'One named value inside an object, such as `name: \'Biscuit\'`.'],
      ['Array', 'An ordered list of values, numbered from 0.'],
      ['Reference', 'What a variable holds for an object: a way to find it, not the object itself.'],
      ['Mutate', 'Change an existing object or array.'],
      ['Shallow copy', 'A new object whose properties still point at the same inner objects.'],
      ['Deep copy', 'A new object in which the inner objects are copied too.'],
      ['Method', 'A function that belongs to an object, such as `list.map(...)`.'],
      ['Callback', 'A function that you pass to another function, to be called by it.'],
      ['Destructuring', 'Taking values out of an object or array into variables in one line.'],
      ['Spread', 'The `...` syntax that lays out the items or properties of one thing inside another.'],
      ['JSON', 'A text format for data, based on the way JavaScript writes objects.'],
      ['Module', 'A file with its own scope that can export names and import them from other files.'],
      ['Optional chaining', 'The `?.` operator, which stops with `undefined` when something is missing.']
    ],
    prereqs: [['js-basics', 'values, variables and functions'], ['devtools', 'the console, where you can try each line']],
    analogy: {
      title: 'the card index and the sticky notes',
      paras: [
        'The dog walker keeps one card for each dog in a box. A card has the dog\'s name, its weight and a smaller slip with the vet\'s phone number. A **sticky note** that says "see card 3" is not a second card. If you write on card 3, everyone who follows the note sees the change. This is a **reference**.',
        'To make a card for a new dog, you can photocopy an old one. But if the vet slip is only clipped on, both cards share the same slip, and changing the number on one changes it on the other. That is a **shallow** copy. A careful copy redraws the slip too. The fix for Biscuit is to make a real copy, and to decide how deep it has to go.'
      ]
    },
    figures: [
      {
        id: 'ref', viewBox: '0 0 720 250', title: 'Assigning an object does not copy it',
        desc: 'On the left, two names, biscuit and puppy, both point at one object with name Crumb. On the right, after a copy with spread, biscuit points at an object with name Biscuit and puppy points at a second object with name Crumb.',
        caption: 'With `=`, both names point at the **same** object. A copy makes a **second** one.',
        svg: `${T(180, 24, 'const puppy = biscuit;', 'd-mono d-mid d-bad')}${B(20, 50, 110, 40, 'f-grey', ['biscuit', M])}${B(20, 130, 110, 40, 'f-grey', ['puppy', M])}${B(200, 88, 150, 48, 'f-red', ["name: 'Crumb'", M])}${A('M134 70 L196 100', '-bad')}${A('M134 150 L196 122', '-bad')}${T(180, 214, 'one object, two names', 'd-dim d-mid')}
          ${T(550, 24, 'const puppy = { ...biscuit };', 'd-mono d-mid d-good')}${B(385, 50, 100, 40, 'f-grey', ['biscuit', M])}${B(385, 130, 100, 40, 'f-grey', ['puppy', M])}${B(540, 46, 170, 48, 'f-green', ["name: 'Biscuit'", M])}${B(540, 126, 170, 48, 'f-green', ["name: 'Crumb'", M])}${A('M489 70 H536', '-good')}${A('M489 150 H536', '-good')}${T(550, 214, 'two objects', 'd-dim d-mid')}`
      },
      {
        id: 'shallow', viewBox: '0 0 720 270', title: 'A spread copy shares the inner object',
        desc: 'biscuit and puppy are two separate top level objects. Both have a property vet which points at one shared object with the phone number 0101. Changing puppy.vet.phone to 0999 therefore changes biscuit too. structuredClone would give each its own vet object.',
        caption: 'Spread copies **one level**. Inner objects are **shared** until you copy them as well.',
        svg: `${T(180, 26, 'biscuit', 'd-mono d-mid d-bold')}${B(40, 40, 280, 84, 'f-blue', ["name: 'Biscuit'", M], ['vet: (link)', M])}${T(540, 26, 'puppy (spread copy)', 'd-mono d-mid d-bold')}${B(400, 40, 280, 84, 'f-blue', ["name: 'Crumb'", M], ['vet: (link)', M])}
          ${B(270, 170, 180, 56, 'f-red', ["phone: '0999'", M], ['one shared object', S])}${A('M180 128 L282 168', '-bad')}${A('M540 128 L438 168', '-bad')}${T(360, 254, "puppy.vet.phone = '0999' changed biscuit too (was '0101')", 'd-mid')}`
      },
      {
        id: 'pipeline', viewBox: '0 0 720 210', title: 'Filter, then map, then add up',
        desc: 'Four walks. filter keeps the two unpaid walks, Luna and Mo. map turns them into the fees 2000 and 1200. reduce adds them to 3200. The original array of four walks is not changed.',
        caption: 'Each method gives a **new** result and leaves the list of four walks as it was.',
        svg: `${T(78, 26, 'walks (4)', 'd-bold d-mid')}${walks.map(([n, , paid], i) => B(20, 40 + i * 40, 116, 32, paid ? 'f-grey' : 'f-yellow', [n + (paid ? ' paid' : ' owes'), M])).join('')}${A('M140 100 H196')}${T(168, 90, 'filter', M + ' d-mid d-small')}
          ${B(200, 60, 116, 32, 'f-yellow', ['Luna', M])}${B(200, 108, 116, 32, 'f-yellow', ['Mo', M])}${A('M320 100 H376')}${T(348, 90, 'map', M + ' d-mid d-small')}
          ${B(380, 60, 116, 32, 'f-blue', ['2000', M])}${B(380, 108, 116, 32, 'f-blue', ['1200', M])}${A('M500 100 H556')}${T(528, 90, 'reduce', M + ' d-mid d-small')}
          ${B(560, 76, 130, 48, 'f-green', ['3200', 'd-mono d-title'], ['cents owed', S])}`
      },
      {
        id: 'json', viewBox: '0 0 720 250', title: 'What survives a trip through JSON',
        desc: 'A booking object with a string, a Date, undefined, a function, NaN and a Set. After JSON.stringify the string is kept, the date becomes a string, undefined and the function disappear, NaN becomes null and the Set becomes an empty object.',
        caption: 'JSON keeps **data**, not behaviour, and not every kind of data.',
        svg: `${T(180, 22, 'before', 'd-bold d-mid')}${T(540, 22, 'after JSON.stringify', 'd-bold d-mid')}${[["dog: 'Luna'", 'kept', 'f-green'], ['when: a Date', 'a string', 'f-yellow'], ['note: undefined', 'gone', 'f-red'], ['bark: a function', 'gone', 'f-red'], ['kg: NaN', 'null', 'f-yellow'], ['tags: a Set', '{}', 'f-red']].map(([a, b, k], i) => `${B(40, 34 + i * 34, 280, 28, 'f-grey', [a, M])}${A(`M324 ${48 + i * 34} H396`)}${B(400, 34 + i * 34, 280, 28, k, [b, M])}`).join('')}`
      },
      {
        id: 'modules', viewBox: '0 0 720 230', title: 'One module exports, another imports',
        desc: 'The file walks.js exports the constant walks and the function unpaidTotal. It keeps a helper private. The file app.js imports the two names by their names and cannot see the helper.',
        caption: 'Only what a file **exports** can be seen by other files.',
        svg: `${T(150, 24, 'walks.js', 'd-mono d-mid d-bold')}<rect class="f-grey" x="20" y="36" width="260" height="178" rx="8"/>${B(36, 52, 228, 40, 'f-green', ['export walks', M])}${B(36, 104, 228, 40, 'f-green', ['export unpaidTotal', M])}${B(36, 156, 228, 40, 'f-none', ['isUnpaid (private)', M])}
          ${T(570, 24, 'app.js', 'd-mono d-mid d-bold')}<rect class="f-grey" x="440" y="36" width="260" height="178" rx="8"/>${B(456, 78, 228, 70, 'f-blue', ['import {', M], ['walks, unpaidTotal }', M])}${A('M270 72 C360 72 360 100 452 100', '-good')}${A('M270 124 C360 124 360 130 452 130', '-good')}${T(360, 176, 'isUnpaid', 'd-dim d-mid')}${T(360, 196, 'stays here', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'reduce', viewBox: '0 0 720 224', title: 'reduce: one value, built step by step',
      desc: 'Seven frames. The sum starts at 0. Reading the fees of Biscuit, Luna, Pepper and Mo it becomes 1200, 3200, 4800 and 6000 cents. The result is 6000, while the unpaid walks of Luna and Mo come to 3200.',
      svg: `<g class="step-frame" data-caption="Step 1: walks.reduce((sum, walk) =&gt; sum + walk.fee, 0). The second argument, 0, is the starting value of sum.">${fr(-1, 0, 'start: sum = 0')}</g>
        <g class="step-frame" data-caption="Step 2: the callback gets sum 0 and the first walk. It returns 0 + 1200, and that becomes the new sum.">${fr(0, 1200, '0 + 1200 = 1200')}</g>
        <g class="step-frame" data-caption="Step 3: Luna's walk: 1200 + 2000 is 3200.">${fr(1, 3200, '1200 + 2000 = 3200')}</g>
        <g class="step-frame" data-caption="Step 4: Pepper's walk: 3200 + 1600 is 4800.">${fr(2, 4800, '3200 + 1600 = 4800')}</g>
        <g class="step-frame" data-caption="Step 5: Mo's walk: 4800 + 1200 is 6000.">${fr(3, 6000, '4800 + 1200 = 6000')}</g>
        <g class="step-frame" data-caption="Step 6: no walks are left, so reduce returns the last sum, 6000 cents, which is €60.00.">${fr(4, 6000, 'return 6000', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: only unpaid money? First filter the list to Luna and Mo, then reduce: 2000 + 1200 is 3200 cents, or €32.00.">${[1, 3].map((n, i) => B(200 + i * 172, 44, 148, 56, 'f-yellow', [walks[n][0], 'd-bold'], ['fee: ' + walks[n][1], M])).join('')}${B(250, 124, 220, 48, 'f-blue', ['sum = 3200', 'd-mono d-title'])}${T(360, 206, 'filter first, then reduce', 'd-good d-mono d-mid')}</g>`
    }],
    bigPicture: [
      'Real data comes in groups. A dog has a name, a weight and a vet. A day has several walks. JavaScript has two basic containers: the **object**, where you find a value by its name, and the **array**, where you find it by its position.',
      { figure: 'ref' },
      'Our example is **Paws on the Path**, a dog walking service. Today it has four walks: Biscuit for 30 minutes at €12.00, Luna for 60 at €20.00, Pepper for 45 at €16.00 and Mo for 30 at €12.00. Biscuit and Pepper have paid. All money is kept in whole cents, as in the guide before this one.'
    ],
    stepsIntro: ['We start with one object, then copy it, then work through a list, and at the end send data as text and split the code into files.'],
    steps: [
      {
        title: 'build objects and arrays',
        body: [
          'An object is written with braces: `const biscuit = { name: \'Biscuit\', kg: 9, vet: { phone: \'0101\' } };`. Read a property with a dot, `biscuit.name`, or with brackets, `biscuit[\'name\']`. Use brackets when the name is in a variable. Asking for a property that does not exist gives `undefined`, not an error.',
          'Choose between them like this. If each value has a meaning of its own, such as a name, a weight and a vet, use an object. If you have many things of the same kind, in an order, such as today\'s walks, use an array. Most programs use both together.',
          'An array is written with square brackets: `const names = [\'Biscuit\', \'Luna\'];`. Positions start at `0`, so `names[0]` is `\'Biscuit\'`. `names.length` is 2, and `names.at(-1)` is the last item. `names.push(\'Mo\')` adds to the end and changes the array.',
          'You can add or change a property at any time, with `biscuit.kg = 10;`, and remove one with `delete biscuit.kg;`. An object can also hold functions. A function stored in a property is called a **method**, and `walks.map(...)` is one that every array has.',
          'Objects can be inside arrays and arrays inside objects. That is how most data looks: a list of walks, each an object, some with objects inside them. `Object.keys(obj)`, `Object.values(obj)` and `Object.entries(obj)` turn an object into an array so that you can loop over it.'
        ]
      },
      {
        title: 'tell a reference from a copy',
        body: [
          'With a number or a string, `let b = a;` gives `b` the value itself. With an object, the variable holds a **reference**. Assigning it gives a second reference to the **same** object.',
          'This is the puppy bug. `const puppy = biscuit; puppy.name = \'Crumb\';` changes the one object, so `biscuit.name` is `\'Crumb\'` too. `const` did not protect anything, because it only locks the variable name.',
          'Picture it in two steps. The object lives somewhere in the computer\'s memory. The variable `biscuit` holds directions to it. `const puppy = biscuit;` copies the directions, not the house at the end of them. Two sets of directions now lead to one place.',
          'It also explains comparisons. `===` asks whether two references point at the same object. `{ kg: 9 } === { kg: 9 }` is `false`: they are two objects that happen to look alike.',
          'Passing an object to a function passes the reference as well. A function that changes a property changes it for the caller. This surprises people who expect a copy.',
          'But giving the parameter a **new** object inside the function does not change what the caller holds. `function rename(dog) { dog = { name: \'Rex\' }; }` only moves the local name. Changing a property reaches the shared object; assigning the name does not.'
        ]
      },
      {
        title: 'copy with spread, and know how deep it goes',
        body: [
          'The **spread** syntax copies the properties of an object into a new one: `const puppy = { ...biscuit, name: \'Crumb\' };`. A later property wins, so the new name replaces the copied one. For arrays, `[...names, \'Mo\']` makes a new array with one more item. The original is untouched.',
          'The order inside the braces matters. In `{ ...biscuit, name: \'Crumb\' }` the new name comes last and wins. In `{ name: \'Crumb\', ...biscuit }` the copied name comes last, so the puppy would be called Biscuit again.',
          'Spread is **shallow**: it copies one level. `puppy.vet` is the same object as `biscuit.vet`.',
          { figure: 'shallow' },
          'To change the puppy\'s vet safely, copy that level too: `{ ...biscuit, vet: { ...biscuit.vet, phone: \'0999\' } }`. To copy everything, use `structuredClone(biscuit)`. It copies inner objects, and keeps dates, maps and sets. It throws an error for functions, and an object made from a class comes out as a plain object.',
          'Do not copy everything deeply out of habit. Ask which level you are about to change. Copy the path from the top down to that level, and share the rest. This is cheap, and it is what you will see in real code.',
          { table: { title: 'Ways to copy the dog profile', head: ['Code', 'New outer object', 'New inner vet', 'Note'], rows: [['`const p = biscuit`', 'no', 'no', 'only a second name'], ['`const p = { ...biscuit }`', 'yes', 'no', 'one level'], ['`structuredClone(biscuit)`', 'yes', 'yes', 'deep, not for functions']] } }
        ]
      },
      {
        title: 'work through arrays with map, filter, find and reduce',
        body: [
          'You will often want a new list or one answer from a list. Array methods do this with a **callback**, a function they call once for each item.',
          'A callback looks like `w => !w.paid`. Here `w` is the name for one walk, chosen by you, and the part after the arrow is what the method gets back. You never call this function yourself. The method calls it, once for each walk, and collects what it returns.',
          { table: { title: 'The methods you will use most', head: ['Method', 'Gives back', 'On the walks'], rows: [['`map`', 'a new array, same length', 'the four dog names'], ['`filter`', 'a new array of the matches', 'the two unpaid walks'], ['`find`', 'the first match, or `undefined`', 'the walk of Luna'], ['`reduce`', 'one value built from all', 'the total 6000'], ['`some`, `every`', '`true` or `false`', 'is anyone unpaid?'], ['`forEach`', 'nothing (`undefined`)', 'print each walk']] } },
          '`walks.filter(w => !w.paid)` gives a new array with Luna and Mo. `map` then turns each into its fee, and `reduce` adds the fees.',
          'You can write the steps one after another, `walks.filter(...).map(...).reduce(...)`, because each of the first two gives back an array, on which the next method can be called. Read such a chain from left to right, one question at a time.',
          { figure: 'pipeline' },
          '`reduce` is the one that looks hardest. It keeps one value, the **accumulator**, and passes it from turn to turn. Step through it.',
          { stepper: 'reduce' },
          'Always give `reduce` a starting value. Without it, the first item is used as the start, and an empty array throws a `TypeError`. Use `map` to make a new list and `forEach` only when you want an effect, such as printing.'
        ]
      },
      {
        title: 'sort without surprises',
        body: [
          '`sort()` changes the array you call it on, and returns that same array. `toSorted()` returns a new sorted array and leaves the original alone. It has been available in all main browsers since 2023. The same pattern gives `toReversed`, `toSpliced` and `with`.',
          'The default order is **as text**. `[9, 30, 4].sort()` gives `[30, 4, 9]`, because `\'30\'` comes before `\'4\'`. Those are the weights of three dogs. The method turns each number into text and then compares the characters one by one, so the first digit decides. Pass a **compare function**: `(a, b) => a - b` for numbers. It returns a negative number when `a` should come first, a positive number when `b` should, and `0` when their order does not matter.',
          'For walks by length, `walks.toSorted((a, b) => a.minutes - b.minutes)` gives Biscuit, Mo, Pepper, Luna. Biscuit and Mo both walk 30 minutes, and the sort keeps them in their old order, because JavaScript sorting is **stable**. For names, use `a.dog.localeCompare(b.dog)`.'
        ]
      },
      {
        title: 'read values with destructuring, ?. and ??',
        body: [
          '**Destructuring** takes values out into variables. `const { name, kg } = biscuit;` makes two variables from two properties. The names on the left must match the property names, and the order does not matter. For arrays it goes by position: `const [first, ...rest] = names;` puts the first name in `first` and the others in `rest`.',
          'You can rename, `const { name: dogName } = biscuit;`, and give a default, `const { allergy = \'none\' } = biscuit;`. A default is used only when the value is `undefined`, not when it is `null`.',
          'Functions often take one object and destructure it: `function book({ dog, minutes = 30 }) { ... }`. The caller writes the names, so the order does not matter and the call reads well.',
          'Mo has no vet on file. `mo.vet.phone` throws a `TypeError`, because you cannot read a property of `undefined`. `mo.vet?.phone` stops at the missing `vet` and gives `undefined`. Add `?? \'no vet on file\'` for a friendly text. Use `?.` where something may really be absent, not everywhere, or real mistakes go unnoticed.'
        ]
      },
      {
        title: 'send data as JSON, and split code into modules',
        body: [
          '**JSON** is text, used to save data or send it between programs. `JSON.stringify(data)` makes the text and `JSON.parse(text)` reads it back into new objects. JSON allows strings, numbers, `true`, `false`, `null`, arrays and objects with string keys in double quotes. There are no comments and no trailing commas.',
          'Not everything survives.',
          { figure: 'json' },
          'A `Date` comes back as a string, and stays a string until you build a new date from it. A property with `undefined` or a function is left out, and inside an array it becomes `null`. A `bigint` or an object that contains itself makes `stringify` throw. `JSON.parse` also throws on broken text, so put it in `try` when the text comes from outside.',
          'To make the text easier to read while you are looking for a mistake, pass two more arguments: `JSON.stringify(data, null, 2)` puts each property on its own line, indented by two spaces. The meaning stays the same.',
          'A **module** is a file with its own scope. You mark what others may use with `export`, and get it with `import`.',
          'Before modules, every script on a page shared one space of names. Two files that both used `total` could overwrite each other. A module keeps its names to itself, so each file can be read on its own, and the `import` lines at the top tell you exactly what it depends on.',
          { figure: 'modules' },
          '**Named** exports are imported by their names in braces. A **default** export is one main thing per file, imported without braces under any name. Imports are **live**: they show later changes made by the exporting file, but the importer cannot assign to them.',
          'In a web page, load the first file with `<script type="module" src="app.js">`. Module scripts are deferred, run in strict mode, and each module runs once however often it is imported. They need a web server: opened straight from disk with `file://`, the browser refuses to load them.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When data changes unexpectedly: a short order of checks' },
      { ordered: ['Find every place that assigns the object with `=` or passes it into a function.', 'Is something using a method that mutates: `push`, `splice`, `sort`, `reverse`?', 'Is the copy shallow and the change inside a nested object?', 'Replace the mutation with a new object or a method such as `toSorted`.'] }
    ],
    staffIntro: 'A stronger answer adds four points about keeping data predictable as a program grows.',
    staffPoints: [
      { title: 'Treat data as read-only by habit', body: [
        'Return new objects instead of changing the ones you were given. A caller can then keep the old value and compare it. Many user interface libraries rely on this to notice that something changed.',
        { callout: { kind: 'staff', paras: ['`Object.freeze` stops changes to one level. It is a safety net in development, not a replacement for the habit.'] } }
      ] },
      { title: 'Know the cost of a copy', body: [
        'Spreading a list inside `reduce` copies the whole growing array on every turn, so the work grows with the square of the length. For a few walks it does not matter. For many thousands, push into a new array that you made yourself, or use `map` and `filter`.',
        'Deep copies of big data cost time and memory too. Copy only what you change.'
      ] },
      { title: 'Check data that comes in', body: [
        '`JSON.parse` returns whatever the text says. A fee may arrive as `"1200"` or be missing. Check the shape once, at the edge, and convert dates there.',
        'A schema library can do this and describe the shape in one place.'
      ] },
      { title: 'Keep module edges clear', body: [
        'Export a small set of names, and keep helpers private. Then you can change the inside of a file without breaking others.',
        'Prefer named exports in a team, because a rename is then visible at every import. Avoid two files that import each other: the order of setup becomes hard to follow.'
      ] }
    ],
    walks: [
      { label: 'dogs.js: references and copies', lang: 'js',
        code: `// dogs.js: one dog profile, copied three ways
const biscuit = { name: 'Biscuit', kg: 9, vet: { phone: '0101' } };

const alias = biscuit;
console.log(alias === biscuit);            // true

const puppy = { ...biscuit, name: 'Crumb' };
puppy.vet.phone = '0999';
console.log(biscuit.name);                 // Biscuit
console.log(biscuit.vet.phone);            // 0999, shared!

const safe = structuredClone(biscuit);
safe.vet.phone = '0202';
console.log(biscuit.vet.phone);            // 0999
console.log(safe.vet === biscuit.vet);     // false

const mo = { name: 'Mo' };
console.log(mo.vet?.phone ?? 'no vet on file'); // no vet on file`,
        notes: [
          'The spread copy protects the name but not the vet object. `structuredClone` protects both.',
          '`?.` stops before reading `phone` from `undefined`, and `??` gives the text in that case.'
        ] },
      { label: 'reports.js: the walks of the day', lang: 'js',
        code: `// reports.js: questions about today's walks, without changing them
const walks = [
  { dog: 'Biscuit', minutes: 30, fee: 1200, paid: true },
  { dog: 'Luna',    minutes: 60, fee: 2000, paid: false },
  { dog: 'Pepper',  minutes: 45, fee: 1600, paid: true },
  { dog: 'Mo',      minutes: 30, fee: 1200, paid: false },
];

const unpaid = walks.filter(w => !w.paid);
console.log(unpaid.map(w => w.dog));              // [ 'Luna', 'Mo' ]
console.log(unpaid.reduce((s, w) => s + w.fee, 0)); // 3200
console.log(walks.reduce((s, w) => s + w.fee, 0));  // 6000
console.log(walks.find(w => w.dog === 'Luna').minutes); // 60

const byTime = walks.toSorted((a, b) => a.minutes - b.minutes);
console.log(byTime.map(w => w.dog)); // [ 'Biscuit', 'Mo', 'Pepper', 'Luna' ]
console.log(walks[1].dog);           // Luna, unchanged

console.log([9, 30, 4].sort());                    // [ 30, 4, 9 ]
console.log([9, 30, 4].toSorted((a, b) => a - b)); // [ 4, 9, 30 ]`,
        notes: [
          'Every question builds a new value. The list `walks` stays in booking order.',
          '`find` returns `undefined` if nothing matches, so for an unknown dog this line would need `?.`.'
        ] },
      { label: 'save.js: JSON there and back', lang: 'js',
        code: `// save.js: what survives a trip through text
const booking = {
  dog: 'Luna',
  when: new Date('2026-12-28T09:30:00Z'),
  note: undefined,
  bark: () => 'woof',
  kg: NaN,
  tags: new Set(['shy']),
};

const text = JSON.stringify(booking);
console.log(text);
// {"dog":"Luna","when":"2026-12-28T09:30:00.000Z","kg":null,"tags":{}}

const back = JSON.parse(text);
console.log(typeof back.when);             // string
console.log(new Date(back.when).getUTCHours()); // 9
console.log('note' in back);               // false

try { JSON.parse('{dog: "Luna"}'); }
catch (e) { console.log(e.name); }         // SyntaxError`,
        notes: [
          'The `Z` in the date means UTC, the common reference time, so the hour is the same on every computer.',
          'The broken text has a key without double quotes. JSON is stricter than JavaScript objects.'
        ] },
      { label: 'walks.js and app.js: two modules', lang: 'js',
        code: `// walks.js: the data and one question about it
export const walks = [
  { dog: 'Luna', fee: 2000, paid: false },
  { dog: 'Mo',   fee: 1200, paid: false },
];
const isUnpaid = (w) => !w.paid;           // private
export function unpaidTotal(list) {
  return list.filter(isUnpaid).reduce((s, w) => s + w.fee, 0);
}

// app.js: a second file that uses it
import { walks, unpaidTotal } from './walks.js';
console.log(unpaidTotal(walks));           // 3200`,
        notes: [
          'These are two files. Save them under the names in the comments, and load `app.js` with `type="module"` from a web server. Include the `./` in front of the file name.',
          'This short file holds only the two unpaid walks, so that the example stays small.'
        ] }
    ],
    demos: [
      {
        title: 'Copy a dog, then change the copy',
        intro: 'Choose how to copy Biscuit and what to change on the puppy. Then look at what happened to Biscuit. The browser runs the real copy.',
        markup: `<div class="demo-controls"><label>Copy with <select class="cp-how"><option value="assign">puppy = biscuit</option><option value="spread">{ ...biscuit }</option><option value="clone">structuredClone</option></select></label><label>Change on the puppy <select class="cp-what"><option value="name">name to Crumb</option><option value="vet">vet phone to 0999</option></select></label></div>
          <div class="demo-stage"><p class="cp-bis"></p><p class="cp-pup"></p></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-bis,.cp-pup{margin:4px 0;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const show = d => "{ name: '" + d.name + "', vet: { phone: '" + d.vet.phone + "' } }";
          function draw() {
            const biscuit = { name: 'Biscuit', vet: { phone: '0101' } };
            const how = $('.cp-how').value, what = $('.cp-what').value;
            const puppy = how === 'assign' ? biscuit : how === 'spread' ? { ...biscuit } : structuredClone(biscuit);
            if (what === 'name') puppy.name = 'Crumb'; else puppy.vet.phone = '0999';
            G.put($('.cp-bis'), 'biscuit: ' + show(biscuit));
            G.put($('.cp-pup'), 'puppy:   ' + show(puppy));
            const hurt = biscuit.name !== 'Biscuit' || biscuit.vet.phone !== '0101';
            G.put($('.cp-read'), hurt ? 'Biscuit changed too. Something is still shared.' : 'Biscuit is unchanged.');
          }
          ['.cp-how', '.cp-what'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'At the start `puppy = biscuit` renames Biscuit. Choose spread: the name change is now safe, but change the vet phone and Biscuit gets 0999 too. `structuredClone` keeps Biscuit unchanged for both changes. Each choice starts again from a fresh Biscuit.'
      },
      {
        title: 'Ask the walk list',
        intro: 'Filter and sort the four walks. Watch the line that shows the original array.',
        markup: `<div class="demo-controls"><label>Show <select class="wl-f"><option value="all">all walks</option><option value="unpaid">unpaid</option><option value="long">45 minutes or more</option></select></label><label>Sort by <select class="wl-s"><option value="none">booking order</option><option value="minutes">minutes</option><option value="fee">fee</option><option value="dog">name</option></select></label><label>Method <select class="wl-m"><option value="toSorted">toSorted</option><option value="sort">sort on the original</option></select></label></div>
          <div class="demo-stage"><ul class="wl-list"></ul></div><p class="demo-readout wl-read" aria-live="polite"></p>`,
        css: '.wl-list{margin:0;padding-left:20px}',
        js(root, G) {
          const $ = s => root.querySelector(s), euros = c => '€' + (c / 100).toFixed(2);
          function draw() {
            const walks = [['Biscuit', 30, 1200, true], ['Luna', 60, 2000, false], ['Pepper', 45, 1600, true], ['Mo', 30, 1200, false]].map(([dog, minutes, fee, paid]) => ({ dog, minutes, fee, paid }));
            const key = $('.wl-s').value;
            const cmp = (a, b) => key === 'dog' ? a.dog.localeCompare(b.dog) : a[key] - b[key];
            const sorted = key === 'none' ? walks : $('.wl-m').value === 'sort' ? walks.sort(cmp) : walks.toSorted(cmp);
            const f = $('.wl-f').value;
            const shown = sorted.filter(w => f === 'unpaid' ? !w.paid : f === 'long' ? w.minutes >= 45 : true);
            G.put($('.wl-list'), ...shown.map(w => G.el('li', {}, w.dog + ', ' + w.minutes + ' min, ' + euros(w.fee) + (w.paid ? ', paid' : ', unpaid'))));
            G.put($('.wl-read'), shown.length + (shown.length === 1 ? ' walk, ' : ' walks, ') + euros(shown.reduce((s, w) => s + w.fee, 0)) + ' in total. Original array: ' + walks.map(w => w.dog).join(', ') + '.');
          }
          ['.wl-f', '.wl-s', '.wl-m'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'At the start all four walks total €60.00. Choose unpaid for Luna and Mo, €32.00. Sort by minutes: Biscuit, Mo, Pepper, Luna, and the original stays Biscuit, Luna, Pepper, Mo. Now pick `sort` on the original: the shown list looks the same, but the original line changes. The filter never changes the original.'
      }
    ],
    mistakes: [
      { wrong: '`const b = a` copies the object.', right: 'It copies the reference. Both names see the same object.' },
      { wrong: 'Spread makes a full copy.', right: 'Only one level. Copy inner objects too, or use `structuredClone`.' },
      { wrong: '`sort()` returns a new array.', right: 'It sorts the array in place and returns the same one. Use `toSorted()`.' },
      { wrong: '`[9, 30, 4].sort()` sorts numbers.', right: 'It compares them as text. Pass `(a, b) => a - b`.' },
      { wrong: '`map` is a good way to print each item.', right: '`map` builds a new array. Use `forEach` or `for...of` for effects.' },
      { wrong: 'JSON keeps whatever I put in.', right: 'It drops `undefined` and functions, turns dates into strings and `NaN` into `null`.' },
      { wrong: 'I can open my module page from the disk.', right: 'Module scripts need a web server, because `file://` is blocked.' }
    ],
    say: [
      'Objects and arrays are held by reference, so assigning one does not copy it. Spread makes a shallow copy, and structuredClone makes a deep one for plain data.',
      'For lists I use map to transform, filter to select, find for one item and reduce for a single result. I prefer methods that return new arrays, such as toSorted, because sort changes the original and compares as text by default.',
      'Destructuring, optional chaining and ?? keep reading code short, with defaults only when a value is missing.',
      'JSON carries plain data only, so dates and special values need care. Modules give each file its own scope, with named imports and exports.'
    ],
    follow: [
      ['How do you copy an array of objects so that changing one object does not affect the original?', 'For one change, map over the array and return a new object for the item you change: `walks.map(w => w.dog === \'Mo\' ? { ...w, paid: true } : w)`. The other objects are shared, which is fine as long as nobody mutates them. For a full deep copy, `structuredClone`.'],
      ['What is the difference between `??` and `||` after `?.`?', '`?.` gives `undefined` when something is missing. `??` replaces only `null` or `undefined`, while `||` also replaces `0` or an empty string, which may be real data.'],
      ['Why does `reduce` need a starting value?', 'Without it, the first item becomes the start and the callback begins at the second. That breaks when the items are objects and the result is a number, and an empty array throws.'],
      ['What is the difference between a named and a default export?', 'A file can have many named exports and they are imported by exact name. It can have one default, imported under any name. I prefer named exports, as they are easier to search for and rename.'],
      ['Why do some projects use a bundler if browsers understand modules?', 'A bundler joins many small files, removes unused code, handles packages from `node_modules` and prepares the output for older browsers. Browsers can load modules themselves, but many small requests can be slower.']
    ],
    quiz: [
      ['After `const a = { n: 1 }; const b = a; b.n = 2;`, what is `a.n`?', '`2`. Both names refer to one object.'],
      ['After `const p = { ...biscuit }; p.vet.phone = \'0999\';`, what is `biscuit.vet.phone`?', '`\'0999\'`. The inner object is shared.'],
      ['What does `[9, 30, 4].sort()` give?', '`[30, 4, 9]`. The items are compared as text.'],
      ['Which method finds the first unpaid walk, and what does it give?', '`find(w => !w.paid)`, which gives the Luna walk object. With no match it would give `undefined`.'],
      ['What is the sum of the unpaid walks?', '3200 cents, from Luna (2000) and Mo (1200).'],
      ['What does `JSON.stringify([undefined])` give?', '`\'[null]\'`. Inside an array, `undefined` becomes `null`.'],
      ['Can `app.js` use `isUnpaid` from `walks.js`?', 'No. It was not exported, so it is private to `walks.js`.']
    ],
    takeaways: [
      'An object variable holds a reference, so `=` does not copy.',
      'Spread copies one level, and `structuredClone` copies deeply.',
      '`map`, `filter`, `find` and `reduce` leave the array as it is.',
      '`sort` changes the array and compares as text unless you pass a function.',
      'Destructuring takes values out, and `?.` with `??` handles missing ones.',
      'JSON carries plain data, so check what comes back.',
      'Each module has its own scope, and only exports are visible.',
      'Prefer making new values to changing shared ones.'
    ],
    related: ['js-basics', 'shallow-deep-copy', 'map-filter-reduce-spec', 'optional-chaining-edge-cases', 'esm-vs-cjs'],
    staff: [
      'Return new values instead of mutating what you were given.',
      'Watch copies inside loops on large data.',
      'Validate data from outside at the edge.',
      'Keep a small public surface for each module.'
    ],
    sources: [
      ['MDN: Working with objects', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects'],
      ['MDN: Array', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array'],
      ['MDN: structuredClone()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: Destructuring', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring'],
      ['MDN: JSON', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON'],
      ['MDN: JavaScript modules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules'],
      ['Web Platform Status: change arrays by copy', 'https://webstatus.dev/features/array-by-copy']
    ],
    portal: {
      good: [
        'Explain reference against copy, and shallow against deep.',
        'Pick `map`, `filter`, `reduce` and `toSorted` on purpose, and say what JSON loses.'
      ],
      code: { lang: 'js', tags: ['javascript', 'arrays', 'objects'], src: "const copy = structuredClone(dog);\nconst owed = walks.filter(w => !w.paid).reduce((s, w) => s + w.fee, 0);\nconst byTime = walks.toSorted((a, b) => a.minutes - b.minutes);" }
    }
  });
})();
