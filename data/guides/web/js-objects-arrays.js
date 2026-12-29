(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('js-objects-arrays', {
    schema: 3,
    id: 'js-objects-arrays',
    track: 'web',
    order: 8,
    level: 'Easy',
    title: 'JavaScript basics: objects, arrays, destructuring, JSON and modules',
    concepts: ['javascript', 'arrays', 'objects', 'json'],
    verified: '2026-12-29',
    goal: 'After this guide you can store data in objects and arrays, copy it safely, and work through a list with `map`, `filter` and `reduce`.',
    ask: ['What is the difference between a **reference** and a **copy**?', 'When do you use `map`, `filter`, `find`, `reduce` and `sort`?', 'What do **spread**, **destructuring**, `?.` and `??` do?', 'What does **JSON** lose, and how do **modules** share code between files?'],
    plain: 'How do I keep many values together, and how do I work with them without breaking something?',
    start: {
      know: 'You know variables, `if`, loops and functions. If not, read JavaScript basics first.',
      need: 'Run every box. Change one value and run it again. Most mistakes with objects become clear when you see the output.'
    },
    words: [
      ['Object', 'Several values in one variable. Each value has a name.'], ['Property', 'One named value in an object.'], ['Array', 'A list of values in a fixed order.'], ['Reference', 'A pointer to the place in memory where an object is stored.'], ['Spread', 'Three dots that unpack an object or an array.'], ['Callback', 'A function that you give to another function.'], ['Destructuring', 'A short way to take values out of an object or an array.'], ['JSON', 'A text format for data.'], ['Module', 'A file that shares some of its code with other files.'],
      ['Mutation', 'Changing an existing object or array instead of making a new one.'],
      ['Method', 'A function that belongs to an object.'],
      ['Index', 'The position of an item in an array. It starts at 0.']
    ],
    big: [
      'A variable holds one value. Real programs have more: a user has a name **and** an age, and a shop has **many** products. For this, JavaScript has two containers.',
      { figure: 'two' },
      'Use an **object** when the values belong to one thing and have different names. Use an **array** when you have many things of the same kind. Usually you combine both: an array of objects.'
    ],
    lesson: [
      {
        title: 'Objects',
        body: [
          { word: ['Object', 'Several values in one variable. You write it with `{ }`.'] },
          { word: ['Property', 'A name and a value, with a colon between them: `age: 25`.'] },
          { lines: { lang: 'js', rows: [
            ["const user = { name: 'Asha', age: 25 };", 'Creates an object with two properties: `name` and `age`.'],
            ['console.log(user.name);', 'Reads a property with a dot. Shows `Asha`.'],
            ['user.age = 26;', 'Changes a property.'],
            ["user.city = 'Pune';", 'There is no `city` yet, so this adds it.'],
            ["console.log(user['age']);", 'Brackets work too. You need them when the name is stored in a variable.']
          ] } },
          { play: { id: 'obj', title: 'Try it', task: 'Run it. Then add a property `email` and show it.', js: "const user = { name: 'Asha', age: 25 };\nuser.age = 26;\n\nconsole.log(user.name);\nconsole.log(user);\nconsole.log(user.phone);", solution: "const user = { name: 'Asha', age: 25 };\nuser.email = 'asha@example.com';\n\nconsole.log(user.email);\nconsole.log(user);" } },
          { think: { q: 'Why does `user.phone` show `undefined` and not an error?', a: 'The object has no property `phone`. JavaScript answers a missing property with `undefined`. The program goes on.' } },
          'A property can also hold a function. Then it is called a **method**. You have used one already: `log` is a method of the object `console`.',
          { word: ['Method', 'A function that belongs to an object. You call it with a dot: `object.method()`.'] },
          'Three small things that you will see in every project:',
          { lines: { lang: 'js', rows: [
            ['const user = { name, age };', 'Short for `{ name: name, age: age }`, when the variables have the same names as the properties.'],
            ["const key = 'city';", 'A name that is stored in a variable.'],
            ["const data = { [key]: 'Pune' };", 'Square brackets on the left side: use the **value** of `key` as the name. The result is `{ city: \'Pune\' }`.'],
            ['delete user.age;', 'Removes the property completely.']
          ] } }
        ]
      },
      {
        title: 'Going through an object',
        body: [
          'You cannot use `for…of` directly on an object. First you turn it into a list. There are three functions for that:',
          { lines: { lang: 'js', rows: [
            ["const prices = { pen: 20, bag: 900 };", 'Our object.'],
            ['Object.keys(prices)', 'All names: `[\'pen\', \'bag\']`.'],
            ['Object.values(prices)', 'All values: `[20, 900]`.'],
            ['Object.entries(prices)', 'Both, as small lists of two: `[[\'pen\', 20], [\'bag\', 900]]`.'],
            ['Object.fromEntries(list)', 'The way back: from such a list to an object.']
          ] } },
          { play: { id: 'entries', title: 'Try it', task: 'Run it. Then show only the products that cost more than 100.', js: "const prices = { pen: 20, bag: 900 };\n\nfor (const [name, price] of Object.entries(prices)) {\n  console.log(name + ' costs ' + price);\n}\n\nconsole.log(Object.keys(prices).length);", solution: "const prices = { pen: 20, bag: 900 };\n\nfor (const [name, price] of Object.entries(prices)) {\n  if (price > 100) console.log(name + ' costs ' + price);\n}" } },
          'The `[name, price]` in the loop takes the two values out of each small list. Step 8 explains this way of writing.',
          'An object has no `length`. To count its properties, or to check whether it is empty, use `Object.keys(prices).length`.',
          { think: { q: 'How do you find out whether an object has the property `pen`?', a: 'With `Object.hasOwn(prices, \'pen\')`, or with `\'pen\' in prices`. Do not check `prices.pen` alone. It could exist and hold 0 or `undefined`.' } }
        ]
      },
      {
        title: 'Arrays',
        body: [
          { word: ['Array', 'A list of values in a fixed order. You write it with `[ ]`.'] },
          { word: ['Index', 'The position of an item in an array. The first item has the index 0.'] },
          { lines: { lang: 'js', rows: [
            ["const colours = ['red', 'green'];", 'Creates an array with two items.'],
            ['colours[0]', 'The first item: `red`. **Counting starts at 0.**'],
            ['colours.length', 'The number of items: 2.'],
            ["colours.push('blue');", 'Adds an item at the end.'],
            ["colours.includes('red')", 'Is this value in the list? `true`.']
          ] } },
          { figure: 'index' },
          { play: { id: 'arr', title: 'Try it', task: 'Guess the four outputs, then run it.', js: "const colours = ['red', 'green'];\ncolours.push('blue');\n\nconsole.log(colours[0]);\nconsole.log(colours.length);\nconsole.log(colours.at(-1));\nconsole.log(colours[3]);" } },
          '`at(-1)` gives the last item. You do not have to know how long the list is.',
          { think: { q: 'The array has three items. Why is `colours[3]` undefined?', a: 'The items have the positions 0, 1 and 2. There is nothing at position 3. The last position is always `length - 1`.' } },
          'These methods add and remove items. They are easy to mix up:',
          { table: { title: 'Adding and removing', head: ['Method', 'Where', 'What it gives back'], rows: [['`push(x)`', 'adds at the end', 'the new length'], ['`pop()`', 'removes at the end', 'the removed item'], ['`unshift(x)`', 'adds at the start', 'the new length'], ['`shift()`', 'removes at the start', 'the removed item'], ['`splice(1, 2)`', 'removes 2 items from position 1', 'a list of the removed items'], ['`slice(1, 3)`', 'removes **nothing**', 'a copy of the positions 1 and 2']] } },
          '**`splice` or `slice`?** `splice` cuts into the array itself. `slice` only copies a part of it. In `slice(1, 3)` the second number is the position where it stops, and that position is not included.',
          '`splice` can also put something in: `list.splice(1, 0, \'new\')` removes nothing at position 1 and inserts `\'new\'` there.',
          { play: { id: 'splice', title: 'Try it', task: 'Guess the four outputs. Which call changed the list?', js: "const list = ['a', 'b', 'c', 'd'];\n\nconsole.log(list.slice(1, 3));\nconsole.log(list);\nconsole.log(list.splice(1, 2));\nconsole.log(list);" } }
        ]
      },
      {
        title: 'Two variables, one object',
        body: [
          'This is the point where most beginners get surprised. Look at the code:',
          { lines: { lang: 'js', rows: [
            ["const a = { name: 'Asha' };", 'Creates **one** object. `a` points to it.'],
            ['const b = a;', 'Does **not** copy the object. Now `b` points to the same one.'],
            ["b.name = 'Ravi';", 'Changes the object.'],
            ['console.log(a.name);', 'Shows `Ravi`, because `a` and `b` are the same object.']
          ] } },
          { word: ['Reference', 'What is really in the variable: not the object itself, but the place where it is stored.'] },
          '**What does "place" mean here?** While a program runs, all its values are in the memory of the computer. An object can be large and can grow. So JavaScript stores it once, and the variable holds only something like its address. `const b = a` copies the address and not the object.',
          'This also happens with functions. If you pass an object to a function, the function gets the address. If it changes the object, the change is visible outside.',
          { word: ['Mutation', 'Changing an existing object or array. The opposite is to make a new one and leave the old one alone.'] },
          { figure: 'ref' },
          'With numbers and texts this does not happen. They are copied. Only objects and arrays (and functions) work with references.',
          { play: { id: 'same', title: 'Try it', task: 'Guess first: `true` or `false`?', js: 'const a = { x: 1 };\nconst b = a;\nconst c = { x: 1 };\n\nconsole.log(a === b);\nconsole.log(a === c);' } },
          { think: { q: '`a` and `c` have the same content. Why is `a === c` false?', a: '`===` asks: is it the same object? `a` and `c` are two separate objects that only look the same.' } }
        ]
      },
      {
        title: 'Making a real copy',
        body: [
          { word: ['Spread', 'The three dots `...`. They unpack all properties of an object, or all items of an array.'] },
          { lines: { lang: 'js', rows: [
            ['const copy = { ...user };', 'A new object with the same properties.'],
            ['const older = { ...user, age: 30 };', 'A copy in which `age` is different. The later value wins.'],
            ["const more = [...colours, 'blue'];", 'A new array with one more item. `colours` stays as it is.']
          ] } },
          '**But:** spread copies only the first level. If there is an object inside the object, the copy points to the same inner object. This is called a **shallow copy**.',
          { figure: 'shallow' },
          'If you need everything new, down to the last level, use `structuredClone(user)`. This is a **deep copy**.',
          { play: { id: 'copy', title: 'Try it', task: 'Guess which city `user` has at the end. Then replace the spread with `structuredClone(user)` and run it again.', js: "const user = { name: 'Asha', address: { city: 'Pune' } };\nconst copy = { ...user };\n\ncopy.name = 'Ravi';\ncopy.address.city = 'Delhi';\n\nconsole.log(user.name);\nconsole.log(user.address.city);", solution: "const user = { name: 'Asha', address: { city: 'Pune' } };\nconst copy = structuredClone(user);\n\ncopy.address.city = 'Delhi';\n\nconsole.log(user.address.city);" } },
          { think: { q: 'Why does `user.name` stay the same, but `user.address.city` changes?', a: '`name` is on the first level, so it was copied. `address` is an object. Only its reference was copied, so both point to the same address.' } }
        ]
      },
      {
        title: 'Working through a list',
        body: [
          'Arrays have methods that do the loop for you. You only say what to do with one item.',
          { word: ['Callback', 'The function that you give to such a method. The method calls it once for each item.'] },
          { lines: { lang: 'js', rows: [
            ['const nums = [1, 2, 3, 4];', 'Our list.'],
            ['nums.map(n => n * 2)', 'Changes every item. Gives a **new array** of the same length: `[2, 4, 6, 8]`.'],
            ['nums.filter(n => n > 2)', 'Keeps the items for which the callback gives true: `[3, 4]`.'],
            ['nums.find(n => n > 2)', 'Gives the **first** matching item, not an array: `3`.'],
            ['nums.reduce((sum, n) => sum + n, 0)', 'Makes **one** value out of all items: `10`. The `0` is the start value.']
          ] } },
          { demo: 0 },
          'None of these methods changes the original array.',
          'Some more methods answer a question about the whole list:',
          { table: { title: 'Questions to a list', head: ['Method', 'Question', 'For `[1, 2, 3, 4]`'], rows: [['`some(n => n > 3)`', 'Is there **at least one**?', '`true`'], ['`every(n => n > 3)`', 'Do **all** fit?', '`false`'], ['`includes(3)`', 'Is this value in the list?', '`true`'], ['`findIndex(n => n > 2)`', 'At which position is the first one?', '`2`, or `-1` if there is none'], ['`indexOf(4)`', 'At which position is this value?', '`3`, or `-1`']] } },
          '`some` and `every` stop as soon as the answer is clear. And one surprise: for an **empty** list, `every` gives `true`, because there is no item that does not fit.',
          'Sometimes you get lists inside a list. `flat()` removes one level: `[[1, 2], [3]].flat()` gives `[1, 2, 3]`. `flatMap` does `map` and `flat` in one step. Use it when each item can give several results.',
          { lines: { lang: 'js', rows: [
            ["const orders = [{ items: ['Pen', 'Bag'] }, { items: ['Book'] }];", 'Two orders, each with its own list.'],
            ['orders.map(o => o.items)', 'A list of lists: `[[\'Pen\', \'Bag\'], [\'Book\']]`.'],
            ['orders.flatMap(o => o.items)', 'One flat list: `[\'Pen\', \'Bag\', \'Book\']`.']
          ] } },
          '**How `reduce` works, round by round.** The callback gets two things: the result so far, and the next item. What it returns becomes the result so far for the next round:',
          { table: { title: '[1, 2, 3, 4].reduce((sum, n) => sum + n, 0)', head: ['Round', '`sum`', '`n`', 'Returned'], rows: [['1', '0', '1', '1'], ['2', '1', '2', '3'], ['3', '3', '3', '6'], ['4', '6', '4', '10']] } },
          'Always write the start value. Without it, `reduce` on an empty list is an error.',
          { play: { id: 'chain', title: 'Try it', task: 'This list has products. Show the names of all products under 100. Use `filter` first, then `map`.', js: "const products = [\n  { name: 'Pen', price: 20 },\n  { name: 'Bag', price: 900 },\n  { name: 'Book', price: 80 }\n];\n\nconst names = products.map(p => p.name);\nconsole.log(names);", solution: "const products = [\n  { name: 'Pen', price: 20 },\n  { name: 'Bag', price: 900 },\n  { name: 'Book', price: 80 }\n];\n\nconst cheap = products\n  .filter(p => p.price < 100)\n  .map(p => p.name);\nconsole.log(cheap);" } },
          { think: { q: 'You need the sum of all prices. Which method do you use?', a: '`reduce`, because one value comes out of many: `products.reduce((sum, p) => sum + p.price, 0)`.' } }
        ]
      },
      {
        title: 'Sorting',
        body: [
          'Sorting has two traps. Run this first:',
          { play: { id: 'sort', title: 'Try it', task: 'Look at the order. What is strange?', js: 'const nums = [9, 30, 4];\n\nconsole.log(nums.sort());\nconsole.log(nums);\nconsole.log(nums.sort((a, b) => a - b));' } },
          '**Trap 1:** without a function, `sort()` compares the values as **text**. "30" comes before "4", because the character 3 comes before 4. For numbers, always pass `(a, b) => a - b`.',
          '**Trap 2:** `sort()` changes the original array. If you want to keep it, use `toSorted()`. It gives you a new array.',
          { lines: { lang: 'js', rows: [
            ['(a, b) => a - b', 'Compares two items. A negative result means: `a` comes first.'],
            ['(a, b) => b - a', 'The other way round: the biggest number first.'],
            ['nums.toSorted((a, b) => a - b)', 'Sorts a copy. `nums` stays as it is.']
          ] } },
          { think: { q: 'How do you sort products by price, with the cheapest first?', a: '`products.toSorted((a, b) => a.price - b.price)`. You compare the property, not the whole object.' } },
          'For texts, the same trap has another form. The normal order puts all capital letters before all small ones, and letters such as "é" at the very end. Use `localeCompare`, which knows the order of real languages:',
          { lines: { lang: 'js', rows: [
            ['names.toSorted((a, b) => a.localeCompare(b))', 'The order that a reader expects.']
          ] } },
          '**Which methods change the array itself?** This is worth learning by heart, because many bugs come from it:',
          { table: { title: 'Change it, or make a new one?', head: ['Changes the array', 'Gives a new one instead'], rows: [['`push`, `unshift`', '`[...list, x]`, `[x, ...list]`'], ['`pop`, `shift`', '`slice(0, -1)`, `slice(1)`'], ['`splice`', '`toSpliced`, or `filter`'], ['`sort`', '`toSorted`'], ['`reverse`', '`toReversed`'], ['`list[1] = x`', '`list.with(1, x)`']] } },
          'Why does it matter? Other parts of your program may use the same array. If you sort it, it is sorted for them as well. And React notices a change only when it gets a **new** array.'
        ]
      },
      {
        title: 'Taking values out',
        body: [
          { word: ['Destructuring', 'You write the names on the left side, and JavaScript takes the matching values out.'] },
          { lines: { lang: 'js', rows: [
            ['const { name, age } = user;', 'Creates two variables, `name` and `age`, from the properties with the same names.'],
            ['const [first, second] = colours;', 'With arrays, the position counts and not the name.'],
            ["const { city = 'unknown' } = user;", 'If there is no `city`, the default value is used.']
          ] } },
          'Two more signs help you with values that may be missing:',
          { lines: { lang: 'js', rows: [
            ['user.address?.city', 'If `address` is missing, stop here and give `undefined`. Without the `?` there would be an error.'],
            ["user.city ?? 'unknown'", 'Uses the right side only when the left side is `null` or `undefined`.']
          ] } },
          { play: { id: 'dest', title: 'Try it', task: 'Run it. Then remove the `?` and read the error message.', js: "const user = { name: 'Asha', age: 0 };\nconst { name, age } = user;\n\nconsole.log(name, age);\nconsole.log(user.address?.city ?? 'no city');\nconsole.log(age ?? 'no age');\nconsole.log(age || 'no age');" } },
          { think: { q: 'The last two lines differ. Why?', a: 'The age is 0. For `??`, 0 is a normal value. For `||`, 0 counts as false, so you get the text on the right.' } },
          'Three dots on the left side do the opposite of spread. They **collect** what is left over. This is called **rest**:',
          { lines: { lang: 'js', rows: [
            ['const { name, ...others } = user;', '`name` is taken out. All other properties are in the new object `others`.'],
            ['const [first, ...more] = colours;', 'The first item, and a list of all the others.'],
            ['function add(...numbers) { … }', 'In a function: all arguments arrive as one array.'],
            ['const { name: userName } = user;', 'No rest, but useful: take `name` and call the variable `userName`.']
          ] } },
          'So the same dots have two jobs. On the **right** side of `=` and in a call, they unpack. On the **left** side and in the parameters, they collect.',
          { think: { q: 'How do you make a copy of `user` without the property `password`?', a: '`const { password, ...safe } = user;` The password goes into its own variable, and `safe` holds everything else.' } }
        ]
      },
      {
        title: 'JSON and modules',
        body: [
          { word: ['JSON', 'A text that looks like a JavaScript object. Programs use it to send data over the network.'] },
          { lines: { lang: 'js', rows: [
            ['const text = JSON.stringify(user);', 'Object to text. The result is a string.'],
            ['const data = JSON.parse(text);', 'Text to object. It is a new object, not the old one.']
          ] } },
          '**What if the text is broken?** Then `JSON.parse` throws an error, and your program stops there. That happens when a server sends an HTML error page, or when a saved text was cut off. So catch the error wherever the text comes from outside:',
          { lines: { lang: 'js', rows: [
            ['function readJson(text, fallback) {', 'A small helper with a replacement value.'],
            ['  try {', 'Try to run this block.'],
            ['    return JSON.parse(text);', 'It worked: give back the data.'],
            ['  } catch {', 'If there was an error, go on here.'],
            ['    return fallback;', 'Give back the replacement instead.'],
            ['  }', 'The error is dealt with, and the program goes on.'],
            ['}', 'Use it like this: `readJson(text, [])`.']
          ] } },
          'JSON knows only texts, numbers, booleans, `null`, arrays and objects. Properties that are `undefined` or a function disappear, and a date becomes a text.',
          { play: { id: 'json', title: 'Try it', task: 'Which property is missing in the result?', js: "const user = { name: 'Asha', age: 25, city: undefined, hello() {} };\n\nconst text = JSON.stringify(user);\nconsole.log(text);\nconsole.log(typeof text);\nconsole.log(JSON.parse(text).age + 1);" } },
          { word: ['Module', 'A file with its own variables. Other files see only what it exports.'] },
          { lines: { title: 'Two files', lang: 'js', rows: [
            ['export function add(a, b) { … }', 'In `math.js`: other files may use this function.'],
            ["import { add } from './math.js';", 'In `main.js`: get the function out of the other file.'],
            ['console.log(add(2, 3));', 'Now you can use it here.']
          ] } },
          'In the browser, you load such a file with `<script type="module" src="main.js"></script>`.',
          { think: { q: 'A server sends `{"age": 25}`. Can you use `.age` on it at once?', a: 'No. It arrives as text. First turn it into an object with `JSON.parse`, or with `response.json()` when you use `fetch`.' } },
          'There is a second way to export. A file may have one **default export**, for its main thing:',
          { table: { title: 'Two kinds of export', head: ['', 'Named', 'Default'], rows: [['In the file', '`export function add() { … }`', '`export default function add() { … }`'], ['How many?', 'as many as you like', 'only one'], ['Import', '`import { add } from …`', '`import add from …`'], ['The name', 'must be the same (or use `as`)', 'you choose it']] } },
          'Each module is loaded and run only **once**, even if ten files import it. All of them get the same module.'
        ]
      }
    ],
    deeper: [
      { title: 'Changing one item in a list, without changing the list', body: [
        'In React you must not change the old array. You make a new one, with a new object for the one item that changes:',
        { code: { label: 'one item changes', lang: 'js', src: 'const next = products.map(p =>\n  p.name === \'Pen\' ? { ...p, price: 25 } : p\n);' } },
        'All other objects are the same ones as before. That is fine as long as nobody changes them. It is also faster than a deep copy.'
      ] },
      { title: 'What structuredClone cannot copy', body: [
        'It copies plain data, dates, maps and sets. A **function** inside the object gives an error, and an object made from a class loses its class. For normal data from a server, that does not matter.'
      ] },
      { title: 'const and objects', body: [
        '`const user = { … }` means that `user` always points to the same object. You can still change the properties. If you want to forbid that too, use `Object.freeze(user)`. It works only on the first level.'
      ] },
      { title: 'Object or Map?', body: [
        'Use an object when you know the names while you write the code. Use a `Map` when the keys come from data, when you add and remove many of them, or when the keys are not texts.'
      ] }
    ],
    walk: [
      'This program gets a text from a server, turns it into data, and calculates a result.',
      { code: { label: 'cart.js', lang: 'js', src: "const text = '[{\"name\":\"Pen\",\"price\":20,\"count\":3},{\"name\":\"Book\",\"price\":80}]';\n\nconst items = JSON.parse(text);\n\nconst rows = items.map(({ name, price, count = 1 }) => ({\n  name,\n  total: price * count\n}));\n\nconst sum = rows.reduce((all, row) => all + row.total, 0);\n\nconsole.log(rows);\nconsole.log(sum);", notes: [
        '**`JSON.parse`** turns the text into an array with two objects.',
        '**`map`** makes a new object for each item. The destructuring is written directly in the brackets. The book has no `count`, so the default value 1 is used.',
        '**The round brackets** around `{ name, total }` are needed. Without them, JavaScript thinks that `{` starts a block of code.',
        '**`reduce`** adds up all totals. The output is 60 for the pens, 80 for the book, and the sum 140.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Show the names of all users who are 18 or older, sorted by age, youngest first. Do not change the array `users`.', js: "const users = [\n  { name: 'Asha', age: 25 },\n  { name: 'Ravi', age: 12 },\n  { name: 'Meena', age: 19 }\n];\n\nconsole.log(users);", solution: "const users = [\n  { name: 'Asha', age: 25 },\n  { name: 'Ravi', age: 12 },\n  { name: 'Meena', age: 19 }\n];\n\nconst adults = users\n  .filter(u => u.age >= 18)\n  .sort((a, b) => a.age - b.age) // sorts the new array from filter\n  .map(u => u.name);\n\nconsole.log(adults);" } }
    ],
    mistakes: [
      { wrong: '`const b = a` copies the object.', right: 'It copies only the reference. Both names point to the same object. Use `{ ...a }`.' },
      { wrong: 'Spread copies everything.', right: 'Only the first level. For inner objects, use `structuredClone`.' },
      { wrong: '`[9, 30, 4].sort()` sorts numbers.', right: 'It compares them as text. Pass `(a, b) => a - b`.' },
      { wrong: 'Forgetting `return` in a callback with `{ }`.', right: '`map(n => { n * 2 })` gives a list of `undefined`. Write `n => n * 2`, or use `return`.' },
      { wrong: 'Using `map` only to loop.', right: '`map` is for making a new array. If you only want to do something with each item, use `for…of` or `forEach`.' },
      { wrong: '`slice` and `splice` do the same.', right: '`slice` copies a part and changes nothing. `splice` cuts into the array itself.' },
      { wrong: '`JSON.parse(text)` without `try` for a text from outside.', right: 'A broken text throws an error and stops your code. Catch it and use a replacement value.' },
      { wrong: 'Checking an empty object with `obj.length === 0`.', right: 'Objects have no `length`. Use `Object.keys(obj).length === 0`.' }
    ],
    say: [
      'A variable does not hold an object itself but a reference to it. So assigning it does not make a copy. Spread makes a shallow copy, and structuredClone makes a deep one for plain data.',
      'For lists I use map to change every item, filter to select, find for the first match, and reduce for a single result. These return something new. The method sort changes the array itself and compares as text, so I pass a compare function or use toSorted.',
      'Destructuring takes values out. Optional chaining and the double question mark handle missing values. JSON carries only plain data, so functions and undefined are lost.'
    ],
    follow: [
      ['How do you change one object in an array without touching the original?', 'I use `map` and return a new object for that one item: `list.map(x => x.id === 2 ? { ...x, done: true } : x)`. The other objects are shared.'],
      ['What is the difference between `??` and `||`?', '`||` uses the right side for every value that counts as false, also 0 and the empty text. `??` does it only for `null` and `undefined`.'],
      ['How do you compare two objects by content?', '`===` compares references. For small objects I compare the properties that matter. For deep comparison I use a tested function from a library.'],
      ['What is the difference between a named and a default export?', 'A file can have many named exports, and you import them with their names in `{ }`. It has at most one default export, and the importing file chooses the name.'],
      ['Which array methods change the original array?', '`push`, `pop`, `shift`, `unshift`, `splice`, `sort` and `reverse`. The newer methods `toSorted`, `toReversed`, `toSpliced` and `with` give a new array instead.'],
      ['What is the difference between spread and rest?', 'They look the same. Spread unpacks an object or an array into single values. Rest collects the remaining values into one object or array. It appears on the left side of `=` or in the parameters.'],
      ['How do you loop over an object?', 'With `Object.entries(obj)`. It gives pairs of name and value, which I take out directly in the loop: `for (const [key, value] of Object.entries(obj))`.']
    ],
    quiz: [
      ['`const a = [1]; const b = a; b.push(2);` What is in `a`?', '`[1, 2]`. Both names point to the same array.'],
      ['What does `[1, 2, 3].filter(n => n > 5)` give?', 'An empty array, `[]`. `find` would give `undefined`.'],
      ['How do you read the last item of an array?', '`list.at(-1)`, or `list[list.length - 1]`.'],
      ['Which method changes the original array: `map`, `sort` or `filter`?', '`sort`. `push` changes it too.'],
      ['What happens to a date in JSON?', 'It becomes a text. After `JSON.parse` it stays a text, until you make a date from it again.'],
      ['What does `user?.name` do when `user` is `null`?', 'It gives `undefined`, and there is no error.'],
      ['`const a = [1, 2, 3, 4]; a.splice(0, 2);` What is in `a`?', '`[3, 4]`. Two items were removed from position 0.'],
      ['What is the difference between `find`, `some` and `every`?', '`find` gives the first matching item. `some` says whether at least one fits, and `every` whether all fit.'],
      ['What does `const { id, ...rest } = item` do?', 'It creates the variable `id`, and an object `rest` with all other properties.']
    ],
    takeaways: [
      'An object has named values. An array has values in an order, and counting starts at 0.',
      'A variable holds a reference. `=` does not copy an object.',
      'Spread copies one level, `structuredClone` copies all levels.',
      '`map` changes, `filter` selects, `find` gives one, `reduce` gives a single result.',
      'Pass a function to `sort`, and use `toSorted` to keep the original.',
      '`?.` and `??` are for missing values.',
      'JSON is text. It loses functions and `undefined`.',
      '`Object.entries` turns an object into a list, so that you can loop over it.',
      '`push`, `splice`, `sort` and `reverse` change the array. `toSorted`, `toSpliced` and `toReversed` do not.',
      'Spread unpacks, rest collects.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 160', title: 'Object and array',
        desc: 'Left an object with name Asha and age 25. Right an array with red, green and blue at the positions 0, 1 and 2.',
        caption: 'In an object, values have names. In an array, they have positions.',
        svg: `${T(88, 22, 'Object', 'd-bold d-mid')}${B(8, 34, 74, 48, 'f-grey', 'name')}${B(86, 34, 82, 48, 'f-blue', "'Asha'")}${B(8, 90, 74, 48, 'f-grey', 'age')}${B(86, 90, 82, 48, 'f-blue', '25')}${T(272, 22, 'Array', 'd-bold d-mid')}${[['0', "'red'"], ['1', "'green'"], ['2', "'blue'"]].map(([n, v], i) => B(196, 34 + i * 37, 40, 32, 'f-grey', n) + B(240, 34 + i * 37, 112, 32, 'f-green', v)).join('')}`
      },
      {
        id: 'index', viewBox: '0 0 360 110', title: 'Counting starts at 0',
        desc: 'Three boxes with red, green and blue. Below them the positions 0, 1 and 2.',
        caption: 'Three items, but the last position is 2.',
        svg: `${B(12, 14, 106, 48, 'f-green', "'red'")}${B(127, 14, 106, 48, 'f-green', "'green'")}${B(242, 14, 106, 48, 'f-green', "'blue'")}${T(65, 88, '0')}${T(180, 88, '1')}${T(295, 88, '2')}`
      },
      {
        id: 'ref', viewBox: '0 0 360 140', title: 'Two names point to one object',
        desc: 'The boxes a and b on the left. An arrow goes from each of them to the same object on the right, with name Ravi.',
        caption: 'If you change the object through b, you see the change through a too.',
        svg: `${B(16, 12, 64, 48, 'f-blue', 'a')}${B(16, 80, 64, 48, 'f-blue', 'b')}${B(190, 42, 154, 56, 'f-yellow', "name: 'Ravi'")}${A('M84 36 L184 62')}${A('M84 104 L184 80')}`
      },
      {
        id: 'shallow', viewBox: '0 0 360 200', title: 'A shallow copy shares the inner object',
        desc: 'Left user with its own name, right copy with its own name. Both have an arrow to the same address object below them.',
        caption: 'The names are separate. The address exists only once.',
        svg: `${B(10, 12, 158, 60, 'f-blue', 'user', "name: 'Asha'")}${B(192, 12, 158, 60, 'f-green', 'copy', "name: 'Ravi'")}${B(90, 128, 180, 60, 'f-yellow', 'address', "city: 'Delhi'")}${A('M90 74 L140 124')}${A('M270 74 L220 124')}`
      }
    ],
    demos: [
      {
        title: 'What comes out of each method?',
        intro: 'The list is always `[1, 2, 3, 4]`. Choose a method and look at the result.',
        markup: `<div class="demo-controls"><label>Method <select class="am-s"></select></label></div><div class="demo-stage"><p>In: <b>[1, 2, 3, 4]</b></p><p>Out: <b class="am-o"></b></p></div><p class="demo-readout am-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), L = [1, 2, 3, 4], show = v => Array.isArray(v) ? '[' + v.join(', ') + ']' : String(v);
          const M = [
            ['map(n => n * 2)', L.map(n => n * 2), 'Every item is changed. Four items go in, and four come out.'],
            ['filter(n => n > 2)', L.filter(n => n > 2), 'Only the matching items stay. It is an array, even when nothing matches.'],
            ['find(n => n > 2)', L.find(n => n > 2), 'The first matching item. It is a single value and not an array.'],
            ['some(n => n > 3)', L.some(n => n > 3), 'Does at least one item match? You get true or false.'],
            ['every(n => n > 3)', L.every(n => n > 3), 'Do all items match? You get true or false.'],
            ['reduce((s, n) => s + n, 0)', L.reduce((s, n) => s + n, 0), '0 + 1 = 1, 1 + 2 = 3, 3 + 3 = 6, 6 + 4 = 10. One value comes out.']
          ];
          M.forEach(([n], i) => { const o = document.createElement('option'); o.value = i; o.textContent = n; $('.am-s').append(o); });
          function draw() { const m = M[$('.am-s').value]; G.put($('.am-o'), show(m[1])); G.put($('.am-r'), m[2]); }
          $('.am-s').addEventListener('change', draw); $('.am-s').value = '0'; draw();
        },
        read: 'Ask yourself first what should come out: a list of the same length, a shorter list, one item, true or false, or one calculated value. Then the method is clear.'
      }
    ],
    prereqs: [['js-basics', 'variables, loops and functions']],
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
      ['Web Platform Status: change arrays by copy', 'https://webstatus.dev/features/array-by-copy'],
      ['MDN: Array', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array'],
      ['MDN: Object.entries()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries'],
      ['MDN: Destructuring', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring']
    ],
    portal: {
      good: ['Explain a reference against a copy, and a shallow copy against a deep one.', 'Pick `map`, `filter`, `reduce` and `toSorted` on purpose, and say what JSON loses.'],
      code: { lang: 'js', tags: ['javascript', 'arrays', 'objects'], src: "const copy = structuredClone(user);\nconst sum = items.filter(i => i.price < 100).reduce((s, i) => s + i.price, 0);\nconst sorted = items.toSorted((a, b) => a.price - b.price);" }
    }
  });
})();
