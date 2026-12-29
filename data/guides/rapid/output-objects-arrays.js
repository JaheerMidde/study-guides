(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('output-objects-arrays', {
    schema: 3,
    id: 'output-objects-arrays',
    track: 'rapid',
    order: 9,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Output questions 4: objects, arrays and references (12 snippets)',
    concepts: ['javascript', 'references', 'arrays', 'objects', 'output questions'],
    goal: 'After this guide you can predict 12 snippets about copying, changing and walking through objects and arrays.',
    ask: ['Do two names point to **the same object**?', 'Does this method **change** the array, or return a new one?', 'How **deep** does a copy go?', 'In which **order** do keys come, and which ones are skipped?'],
    plain: 'You copy an object, change the copy, and the original changes too. Or you sort a list, and another part of the page is suddenly sorted as well. How do I see such a thing before I run the code?',
    start: {
      know: 'You know objects, arrays, spread, and that an object is handled through a reference.',
      need: 'Draw it. Put each object into a box, and draw an arrow from each variable to its box. After every line ask: did an **arrow** move, or did the **content** of a box change?'
    },
    words: [
      ['Reference', 'The address of an object in memory. A variable holds this address and not the object itself.'], ['Mutation', 'Changing the content of an existing object.'], ['Reassignment', 'Letting a variable point to something else. The old object stays as it was.'], ['Shallow copy', 'A new outer object. The objects inside are still shared.'], ['Deep copy', 'New objects on all levels.'], ['Sparse array', 'An array with holes: positions that do not exist.'], ['Enumerable', 'Whether a property appears in `Object.keys` and similar functions.']
    ],
    big: [
      { figure: 'boxes' },
      'Primitives (strings, numbers, booleans) are copied as values. For objects, arrays and functions, only the **reference** is copied. Passing an argument to a function works in the same way: the function gets a copy of the reference.',
      { table: { title: 'Does it change the array?', head: ['Changes the array', 'Returns a new array'], rows: [['`push`, `pop`, `shift`, `unshift`', '`concat`, `slice`, spread'], ['`splice`', '`toSpliced`'], ['`sort`, `reverse`', '`toSorted`, `toReversed`'], ['`fill`, `arr[i] = x`', '`map`, `filter`, `flat`, `with`']] } }
    ],
    lesson: [
      { title: 'Mutation or reassignment', body: [
        { word: ['Reference', '`const b = a` copies the address. Now two names point to one object.'] },
        { word: ['Mutation', '`a.x = 1` changes the box, and everybody who points to it sees the change.'] },
        { word: ['Reassignment', '`a = {}` moves only one arrow.'] },
        { play: { id: 'q1', title: 'Question 1', task: 'Draw the boxes and arrows after each line.', js: 'let a = { n: 1 };\nlet b = a;\nb.n = 2;\na = { n: 3 };\nconsole.log(a.n, b.n);' } },
        { think: { q: 'Why is `b.n` still 2 at the end?', a: '`b.n = 2` changed the shared object. Then `a = { n: 3 }` created a second object and moved the arrow of `a` to it. `b` still points to the first one.' } },
        { play: { id: 'q2', title: 'Question 2', task: 'The function does two things with its parameter. Which one is visible outside?', js: 'function change(user) {\n  user.age = 30;\n  user = { age: 99 };\n  user.age = 100;\n}\nconst asha = { age: 25 };\nchange(asha);\nconsole.log(asha.age);' } },
        { think: { q: 'Does JavaScript pass objects by reference?', a: 'It passes a **copy of the reference**. Through it, the function can change the object. But when the function assigns to its parameter, only its own arrow moves. The variable of the caller cannot be changed.' } }
      ] },
      { title: 'How deep is the copy?', body: [
        { word: ['Shallow copy', 'Spread, `Object.assign` and `slice` copy one level. If a value is an object, only its reference is copied.'] },
        { stepper: 'copy' },
        { play: { id: 'q3', title: 'Question 3', task: 'Which of the two changes reaches the original?', js: 'const one = { name: \'Pen\', tags: [\'blue\'] };\nconst two = { ...one };\ntwo.name = \'Bag\';\ntwo.tags.push(\'new\');\nconsole.log(one.name, one.tags);' } },
        { think: { q: 'How do you add the tag without changing `one`?', a: 'Copy every level that you change: `const two = { ...one, tags: [...one.tags, "new"] }`. This is exactly what you do for a state update in React.' } },
        { word: ['Deep copy', '`structuredClone(value)` copies all levels. The way over JSON loses some types.'] },
        { play: { id: 'q4', title: 'Question 4', task: 'What gets lost on the way through JSON?', js: 'const data = { when: new Date(0), no: undefined, nan: NaN, list: [undefined], f() {} };\nconst copy = JSON.parse(JSON.stringify(data));\nconsole.log(Object.keys(copy));\nconsole.log(typeof copy.when, copy.nan, copy.list);' } },
        { think: { q: 'What would `structuredClone(data)` do with this object?', a: 'It would throw a `DataCloneError`, because functions cannot be cloned. Without `f`, it keeps the `Date`, `undefined` and `NaN`. It also handles `Map`, `Set` and circular references.' } }
      ] },
      { title: 'Methods that change the array', body: [
        { play: { id: 'q5', title: 'Question 5', task: 'Three names, but how many arrays?', js: 'const list = [3, 1, 2];\nconst sorted = list.sort();\nconst copy = list.toSorted((a, b) => b - a);\nconsole.log(list, sorted === list);\nconsole.log(copy, list[0]);' } },
        { think: { q: 'Why does this matter in React?', a: '`sort` changes the array in the state and returns the same reference. React compares references with `Object.is`, sees no change, and may skip the render. Use `toSorted`, or copy first: `[...list].sort()`.' } },
        { play: { id: 'q6', title: 'Question 6', task: 'What does each method **return**?', js: 'const a = [1, 2, 3, 4];\nconsole.log(a.push(5), a.splice(1, 2), a);\nconsole.log(a.slice(1, 2), a.length);\nconsole.log([1, 2, 3].reverse().concat([0]));' } },
        { think: { q: 'How do `slice` and `splice` differ?', a: '`slice(from, to)` returns a part and changes nothing. `splice(from, count)` removes elements from the array itself and returns the removed ones. The second number is an end in one, and an amount in the other.' } }
      ] },
      { title: 'Holes, length and delete', body: [
        { word: ['Sparse array', 'A hole is not the same as `undefined`. `forEach`, `map` and `filter` skip holes. `for` with an index and `for...of` do not.'] },
        { play: { id: 'q7', title: 'Question 7', task: 'How often does the callback run?', js: 'const a = new Array(3);\nlet calls = 0;\na.map(() => calls++);\nconsole.log(a.length, calls);\nconsole.log([...a].map((_, i) => i));\nconsole.log(Array.from({ length: 3 }, (_, i) => i * 2));' } },
        { think: { q: 'Why does the spread version work?', a: '`new Array(3)` has a length but no positions, so `map` has nothing to call. Spread walks through the array with its iterator, which gives `undefined` for each hole. So the new array has three real positions.' } },
        { play: { id: 'q8', title: 'Question 8', task: '`length` can also be written.', js: 'const a = [1, 2, 3];\ndelete a[1];\nconsole.log(a.length, 1 in a, a[1]);\na.length = 1;\nconsole.log(a);\na[3] = \'x\';\nconsole.log(a.length, a.filter(() => true));' } },
        { think: { q: 'How do you remove an element properly?', a: '`delete` leaves a hole, and the length stays. Use `splice(index, 1)` to change the array, or `filter` or `toSpliced(index, 1)` to get a new one.' } }
      ] },
      { title: 'Keys: order and conversion', body: [
        { word: ['Enumerable', '`Object.keys` gives the own enumerable keys. `for...in` also gives inherited ones.'] },
        { play: { id: 'q9', title: 'Question 9', task: 'The keys come out in a different order than they were written.', js: 'const o = { b: 1, 2: \'two\', a: 2, 1: \'one\' };\nconsole.log(Object.keys(o));\no[\'1\'] = \'new\';\nconsole.log(o[1]);' } },
        { think: { q: 'What is the rule for the order?', a: 'Keys that look like whole numbers come first, in ascending order. Then the other strings, in the order in which they were created. So never use an object with number keys if the order matters. Use an array or a `Map`.' } },
        { play: { id: 'q10', title: 'Question 10', task: 'Two objects are used as keys. How many entries are there?', js: 'const x = { id: 1 }, y = { id: 2 };\nconst plain = {};\nplain[x] = \'first\';\nplain[y] = \'second\';\nconsole.log(Object.keys(plain), plain[x]);\nconst map = new Map([[x, \'first\'], [y, \'second\']]);\nconsole.log(map.size, map.get(x), map.get({ id: 1 }));' } },
        { think: { q: 'Why does `map.get({ id: 1 })` find nothing?', a: 'A `Map` compares objects by reference. The object in the call is a new one, so it is a different key. In the plain object, both keys were turned into the same string "[object Object]", and the second value replaced the first.' } }
      ] },
      { title: 'Two harder ones', body: [
        { play: { id: 'q11', title: 'Question 11', task: '`fill` gets one array. How many inner arrays are there?', js: 'const grid = Array(2).fill([]);\ngrid[0].push(\'x\');\nconsole.log(grid);\nconst right = Array.from({ length: 2 }, () => []);\nright[0].push(\'x\');\nconsole.log(right);' } },
        { think: { q: 'Where do you meet this in practice?', a: 'With a board or a table: `Array(3).fill(Array(3).fill(null))`. All rows are the same array, so one move changes a whole column. `Array.from` with a function creates a new row each time.' } },
        { play: { id: 'q12', title: 'Question 12', task: 'What does `const` protect, and what does `freeze` protect?', js: 'const config = Object.freeze({ mode: \'dark\', sizes: [1] });\nconfig.mode = \'light\';\nconfig.sizes.push(2);\nconsole.log(config.mode, config.sizes);\nconst { mode, ...rest } = config;\nrest.extra = true;\nconsole.log(Object.isFrozen(rest), rest.sizes === config.sizes);' } },
        { think: { q: 'Why is there no error for `config.mode = "light"`?', a: 'Outside strict mode, a write to a frozen object is ignored silently. In a module or a class it throws a `TypeError`. `const` protects only the arrow, `freeze` only the first level. The inner array is still changeable.' } }
      ] }
    ],
    deeper: [
      { title: 'Why spread is enough for state', body: [
        'A state update copies only the levels on the path to the change. All other objects keep their references. So a component with `memo` sees at once which parts did not change. A deep copy would create new references everywhere, and every row would render again.'
      ] },
      { title: 'Getters and prototypes in a copy', body: [
        'Spread reads the values. If a property is a getter, the copy gets the current result as an ordinary value. The prototype is not copied either, so a copy of a class instance with spread loses its methods.'
      ] },
      { title: 'Equal strings are equal, equal objects are not', body: [
        '`"a" === "a"` compares the content. `[] === []` compares two references and is always false. That is why an array or object literal in a dependency list of `useEffect` makes the effect run after every render.'
      ] },
      { title: 'Order of evaluation', body: [
        '`a.x = a = { n: 2 }` is a known trick question. JavaScript first decides **where** to write (`x` of the old object), then evaluates the right side, and only then writes. So the old object gets the new one as `x`, and the new object has no `x`.'
      ] }
    ],
    walk: [
      'A small shopping list with a hidden mistake:',
      { play: { id: 'mix', title: 'All together', task: 'Which line changes the first cart, although nobody wanted this?', js: 'const cart = { items: [{ id: 1, n: 1 }], total: 10 };\nconst next = { ...cart, items: cart.items.map(item => {\n  if (item.id === 1) item.n = 2;\n  return item;\n}) };\nconsole.log(cart.items[0].n, next.items[0].n);\nconsole.log(cart.items === next.items, cart.items[0] === next.items[0]);' } },
      { lines: { title: 'The repair', lang: 'js', rows: [
        ['cart.items.map(item =>', '`map` makes a new array. But it contains what the callback returns.'],
        ['  item.id === 1 ? { ...item, n: 2 } : item', 'The changed item is a new object. All others keep their reference.'],
        [')', 'Now `cart.items[0].n` stays 1, and a comparison with `===` shows which item has changed.']
      ] } }
    ],
    mistakes: [
      { wrong: '"Spread makes a complete copy."', right: 'It copies one level.' },
      { wrong: '"`const` makes an object unchangeable."', right: 'It only prevents a second assignment to the name.' },
      { wrong: '`Array(3).fill([])` for a grid.', right: '`Array.from({ length: 3 }, () => [])`.' },
      { wrong: '`state.list.sort()` before rendering.', right: '`state.list.toSorted()`, or copy first.' },
      { wrong: 'An object as a key of a plain object.', right: 'Use a `Map`.' }
    ],
    say: [
      'I separate mutation from reassignment. Assigning an object copies the reference, so two variables can point to the same object. A mutation is visible through both, a reassignment only moves one of them.',
      'Spread and slice make a shallow copy. Nested objects are still shared, so for an immutable update I copy every level on the path to the change.',
      'For arrays I know which methods mutate: push, pop, splice, sort and reverse. The newer toSorted, toSpliced and with return a new array.'
    ],
    follow: [
      ['When do you use `structuredClone`?', 'When I need a fully independent copy, for example before I hand data to code that I do not control. It fails for functions and DOM nodes, and loses the prototype of class instances. For state updates it is too much.'],
      ['How do you compare two arrays?', 'By length and element by element with `every`. For nested data I use a deep equal function. `===` only tells me whether it is the same array.'],
      ['`for...in` or `for...of` for an array?', '`for...of`, because it gives the values in order. `for...in` gives the keys as strings and includes inherited enumerable properties.'],
      ['How does `Object.assign` differ from spread?', '`Object.assign` changes its first argument and runs setters on it. Spread always creates a new object. For merging into a new object I use spread.']
    ],
    quiz: [
      ['`const b = a; b.push(1)`. Has `a` changed?', 'Yes. Both names point to the same array.'],
      ['What does `sort` return?', 'The same array, sorted in place.'],
      ['How many levels does `{ ...x }` copy?', 'One.'],
      ['What does `new Array(3).map(() => 1)` give?', 'Three holes. `map` skips them.'],
      ['In which order do number-like keys come?', 'First of all, ascending.'],
      ['What does `Object.freeze` not protect?', 'Nested objects.']
    ],
    takeaways: [
      'Boxes and arrows: did the box change, or did the arrow move?',
      'Spread copies one level.',
      '`sort`, `splice`, `push` change the array.',
      'Holes are skipped by `map` and `forEach`.',
      'Objects as keys: `Map`.'
    ],
    figures: [
      { id: 'boxes', viewBox: '0 0 360 170', title: 'Two names, one object', desc: 'Left: a and b point to one object with n 2. Right: after a new assignment, a points to a second object with n 3.', caption: 'Left: the box was changed, and both see it. Right: only the arrow of a has moved.',
        svg: `${B(4, 20, 44, 36, 'f-blue', 'a')}${B(4, 90, 44, 36, 'f-purple', 'b')}${A('M50 40 L84 60')}${A('M50 106 L84 86')}${B(88, 50, 72, 46, 'f-green', 'n: 2')}${B(190, 20, 44, 36, 'f-blue', 'a')}${B(190, 90, 44, 36, 'f-purple', 'b')}${A('M236 38 H278')}${A('M236 108 H278')}${B(282, 16, 72, 46, 'f-yellow', 'n: 3')}${B(282, 86, 72, 46, 'f-green', 'n: 2')}${T(82, 154, 'b.n = 2', 'd-bold d-mid')}${T(272, 154, 'a = { n: 3 }', 'd-bold d-mid')}` }
    ],
    steppers: [
      { id: 'copy', viewBox: '0 0 360 170', title: 'What spread copies', desc: 'one has name Pen and a reference to tags. two gets its own name and the same reference.',
        svg: frames([[0, 'Pen', 'Pen', 'one has a name and a reference to an array with tags.'], [1, 'Pen', 'Pen', 'Spread creates a new object. The name is copied, and so is the reference to the array.'], [1, 'Pen', 'Bag', 'two.name = "Bag" changes only the new object.'], [2, 'Pen', 'Bag', 'two.tags.push("new") changes the shared array. So one sees it too.']].map(([n, a, b, t]) => [t, `${B(4, 14, 120, 54, 'f-blue', 'one', 'name: ' + a)}${n ? B(4, 98, 120, 54, 'f-purple', 'two', 'name: ' + b) : ''}${A('M126 40 L206 72')}${n ? A('M126 126 L206 94') : ''}${B(210, 58, 146, 54, n > 1 ? 'f-yellow' : 'f-green', 'tags', n > 1 ? 'blue, new' : 'blue')}`])) }
    ],
    demos: [],
    prereqs: [['shallow-deep-copy', 'shallow and deep copies'], ['js-objects-arrays', 'objects and arrays'], ['output-types-equality', 'conversion of keys']],
    related: ['shallow-deep-copy', 'deep-clone-full', 'map-filter-reduce-spec', 'js-output-prediction', 'output-types-equality'],
    staff: ['Draw boxes and arrows on the whiteboard. It convinces more than a definition.', 'Connect it to React: a changed reference is how React and `memo` notice a change.', 'Mention `readonly` types and lint rules against changing parameters.'],
    sources: [
      ['MDN: Shallow copy', 'https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy'],
      ['MDN: structuredClone()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: Array, copying and mutating methods', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array'],
      ['MDN: Object.keys()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys']
    ],
    portal: { good: ['Assigning an object copies the reference. A mutation is visible through every name, a reassignment moves only one of them.', 'Spread is a shallow copy; `sort`, `splice` and `push` mutate; `map` skips holes; number-like keys come first.'], code: { lang: 'js', tags: ['references', 'copy', 'output'], src: 'const one = { name: \'Pen\', tags: [\'blue\'] };\nconst two = { ...one };          // one level\ntwo.name = \'Bag\';                // only two\ntwo.tags.push(\'new\');            // shared: one sees it too\nconst safe = { ...one, tags: [...one.tags, \'new\'] };' } }
  });
})();
