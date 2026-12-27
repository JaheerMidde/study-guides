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
    verified: '2026-12-24',
    goal: 'After this guide you can store data in objects and arrays, copy it safely, and work through a list with `map`, `filter` and `reduce`.',
    ask: ['What is the difference between a **reference** and a **copy**?', 'When do you use `map`, `filter`, `find`, `reduce` and `sort`?', 'What do **spread**, **destructuring**, `?.` and `??` do?', 'What does **JSON** lose, and how do **modules** share code between files?'],
    plain: 'How do I keep many values together, and how do I work with them without breaking something?',
    start: {
      know: 'You know variables, `if`, loops and functions. If not, read JavaScript basics first.',
      need: 'Run every box. Change one value and run it again. Most mistakes with objects become clear when you see the output.'
    },
    words: [
      ['Object', 'Several values in one variable. Each value has a name.'], ['Property', 'One named value in an object.'], ['Array', 'A list of values in a fixed order.'], ['Reference', 'A pointer to the place in memory where an object is stored.'], ['Spread', 'Three dots that unpack an object or an array.'], ['Callback', 'A function that you give to another function.'], ['Destructuring', 'A short way to take values out of an object or an array.'], ['JSON', 'A text format for data.'], ['Module', 'A file that shares some of its code with other files.']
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
          { think: { q: 'Why does `user.phone` show `undefined` and not an error?', a: 'The object has no property `phone`. JavaScript answers a missing property with `undefined`. The program goes on.' } }
        ]
      },
      {
        title: 'Arrays',
        body: [
          { word: ['Array', 'A list of values in a fixed order. You write it with `[ ]`.'] },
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
          { think: { q: 'The array has three items. Why is `colours[3]` undefined?', a: 'The items have the positions 0, 1 and 2. There is nothing at position 3. The last position is always `length - 1`.' } }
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
          { think: { q: 'How do you sort products by price, with the cheapest first?', a: '`products.toSorted((a, b) => a.price - b.price)`. You compare the property, not the whole object.' } }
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
          { think: { q: 'The last two lines differ. Why?', a: 'The age is 0. For `??`, 0 is a normal value. For `||`, 0 counts as false, so you get the text on the right.' } }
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
          'JSON knows only texts, numbers, booleans, `null`, arrays and objects. Properties that are `undefined` or a function disappear, and a date becomes a text.',
          { play: { id: 'json', title: 'Try it', task: 'Which property is missing in the result?', js: "const user = { name: 'Asha', age: 25, city: undefined, hello() {} };\n\nconst text = JSON.stringify(user);\nconsole.log(text);\nconsole.log(typeof text);\nconsole.log(JSON.parse(text).age + 1);" } },
          { word: ['Module', 'A file with its own variables. Other files see only what it exports.'] },
          { lines: { title: 'Two files', lang: 'js', rows: [
            ['export function add(a, b) { … }', 'In `math.js`: other files may use this function.'],
            ["import { add } from './math.js';", 'In `main.js`: get the function out of the other file.'],
            ['console.log(add(2, 3));', 'Now you can use it here.']
          ] } },
          'In the browser, you load such a file with `<script type="module" src="main.js"></script>`.',
          { think: { q: 'A server sends `{"age": 25}`. Can you use `.age` on it at once?', a: 'No. It arrives as text. First turn it into an object with `JSON.parse`, or with `response.json()` when you use `fetch`.' } }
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
        '**`map`** makes a new object for each item. The destructuring stands directly in the brackets. The book has no `count`, so the default value 1 is used.',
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
      { wrong: 'Using `map` only to loop.', right: '`map` is for making a new array. If you only want to do something with each item, use `for…of` or `forEach`.' }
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
      ['What is the difference between a named and a default export?', 'A file can have many named exports, and you import them with their names in `{ }`. It has at most one default export, and the importing file chooses the name.']
    ],
    quiz: [
      ['`const a = [1]; const b = a; b.push(2);` What is in `a`?', '`[1, 2]`. Both names point to the same array.'],
      ['What does `[1, 2, 3].filter(n => n > 5)` give?', 'An empty array, `[]`. `find` would give `undefined`.'],
      ['How do you read the last item of an array?', '`list.at(-1)`, or `list[list.length - 1]`.'],
      ['Which method changes the original array: `map`, `sort` or `filter`?', '`sort`. `push` changes it too.'],
      ['What happens to a date in JSON?', 'It becomes a text. After `JSON.parse` it stays a text, until you make a date from it again.'],
      ['What does `user?.name` do when `user` is `null`?', 'It gives `undefined`, and there is no error.']
    ],
    takeaways: [
      'An object has named values. An array has values in an order, and counting starts at 0.',
      'A variable holds a reference. `=` does not copy an object.',
      'Spread copies one level, `structuredClone` copies all levels.',
      '`map` changes, `filter` selects, `find` gives one, `reduce` gives a single result.',
      'Pass a function to `sort`, and use `toSorted` to keep the original.',
      '`?.` and `??` are for missing values.',
      'JSON is text. It loses functions and `undefined`.'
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
      ['Web Platform Status: change arrays by copy', 'https://webstatus.dev/features/array-by-copy']
    ],
    portal: {
      good: ['Explain a reference against a copy, and a shallow copy against a deep one.', 'Pick `map`, `filter`, `reduce` and `toSorted` on purpose, and say what JSON loses.'],
      code: { lang: 'js', tags: ['javascript', 'arrays', 'objects'], src: "const copy = structuredClone(user);\nconst sum = items.filter(i => i.price < 100).reduce((s, i) => s + i.price, 0);\nconst sorted = items.toSorted((a, b) => a.price - b.price);" }
    }
  });
})();
