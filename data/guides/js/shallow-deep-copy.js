(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('shallow-deep-copy', {
    schema: 3,
    id: 'shallow-deep-copy',
    track: 'js',
    order: 6,
    level: 'Easy',
    title: 'Shallow vs deep copy: spread, Object.assign, JSON and structuredClone',
    concepts: ['javascript', 'immutability', 'copying', 'structuredclone'],
    verified: '2026-12-29',
    goal: 'After this guide you can say which parts two objects share, choose the right way to copy, and change nested data without breaking the original.',
    ask: ['What is the difference between a **reference**, a **shallow copy** and a **deep copy**?', 'Which level do **spread**, `Object.assign`, `slice` and `Array.from` share?', 'What does **`structuredClone`** keep, and what does it refuse or lose?', 'What exactly does the **JSON** round trip change, and when is **no copy** needed?'],
    plain: 'I copied an object and changed the copy. Why did the original change too?',
    start: {
      know: 'You know objects, arrays and the three dots of spread.',
      need: 'For each example, draw a small picture: which name points to which object? With the picture, this topic is easy.'
    },
    words: [
      ['Reference', 'The connection from a variable to an object.'], ['Shallow copy', 'A new object, but the objects inside it are shared.'], ['Deep copy', 'A new object in which everything inside is new too.'], ['Nested', 'An object inside an object.'], ['structuredClone', 'The built-in function for a deep copy.'], ['Mutate', 'To change an existing object.'], ['Immutable update', 'Making a new object with the change, and leaving the old one alone.'],
      ['Transfer', 'Handing large data over in place of copying it. The old owner loses it.'],
      ['Recursion', 'A function that calls itself for the inner parts.'],
      ['WeakMap', 'A Map whose keys do not keep their objects alive.']
    ],
    big: [
      'There are three answers to the question "are these two objects separate?"',
      { figure: 'three' },
      '**Assignment:** nothing is copied, there is only a second name. **Shallow copy:** the outside is new, the inside is shared. **Deep copy:** everything is new.',
      'Most mistakes happen because someone thinks that they have a deep copy, but it is a shallow one.'
    ],
    lesson: [
      {
        title: 'Assignment does not copy',
        body: [
          { word: ['Reference', 'A variable does not contain the object. It points to it.'] },
          { word: ['Mutate', 'Everybody who points to the object sees the change.'] },
          { play: { id: 'assign', title: 'Try it', task: 'Guess both outputs.', js: "const plan = { title: 'Trip', days: 3 };\nconst other = plan;\n\nother.days = 5;\n\nconsole.log(plan.days);\nconsole.log(plan === other);" } },
          'The same happens when you pass an object to a function. The function gets the reference. If it changes the object, your object changes.',
          { think: { q: 'A function sorts the list that it gets with `list.sort()`. What do you notice outside?', a: 'Your own list is sorted now, too. `sort` changes the array itself. The function should use `list.toSorted()`.' } }
        ]
      },
      {
        title: 'The shallow copy',
        body: [
          { word: ['Shallow copy', 'All values of the first level are copied. If a value is an object, only its reference is copied.'] },
          { lines: { title: 'All of these are shallow', lang: 'js', rows: [
            ['{ ...plan }', 'Spread, for objects.'],
            ['Object.assign({}, plan)', 'The older form.'],
            ['[...list]', 'Spread, for arrays.'],
            ['list.slice()', 'Also a new array.'],
            ['Array.from(list)', 'The same.'],
            ['list.map(…), list.filter(…), list.toSorted()', 'New arrays, but with the same objects in them.']
          ] } },
          { word: ['Nested', 'As long as nothing is nested, a shallow copy is a complete copy.'] },
          { play: { id: 'shallow', title: 'Try it', task: 'Guess: which of the two changes does the original see?', js: "const plan = { title: 'Trip', hotel: { name: 'Sea' } };\nconst copy = { ...plan };\n\ncopy.title = 'Holiday';\ncopy.hotel.name = 'Hill';\n\nconsole.log(plan.title);\nconsole.log(plan.hotel.name);\nconsole.log(plan.hotel === copy.hotel);" } },
          { think: { q: 'Is `[...[\'a\', \'b\']]` a complete copy?', a: 'Yes, in practice. Texts and numbers cannot be changed, so it does not matter that they are shared. The difference exists only with objects inside.' } }
        ]
      },
      {
        title: 'The deep copy',
        body: [
          { word: ['Deep copy', 'You can change anything in it, and the original never notices.'] },
          { word: ['structuredClone', 'It is built into all modern browsers and into Node.'] },
          { play: { id: 'deep', title: 'Try it', task: 'Compare with the box before. Which line is different?', js: "const plan = { title: 'Trip', hotel: { name: 'Sea' }, start: new Date(2027, 0, 5) };\nconst copy = structuredClone(plan);\n\ncopy.hotel.name = 'Hill';\n\nconsole.log(plan.hotel.name);\nconsole.log(plan.hotel === copy.hotel);\nconsole.log(copy.start instanceof Date);" } },
          { table: { title: 'What does structuredClone do with …?', head: ['Content', 'Result'], rows: [['Objects, arrays, texts, numbers', 'Copied'], ['`Date`, `Map`, `Set`', 'Copied, and the type stays'], ['Functions, DOM elements', '**Error:** `DataCloneError`'], ['An instance of your own class', 'Only the data. The class and its methods are lost.'], ['A circle (an object that contains itself)', 'Works']] } },
          { think: { q: 'Your object has a function `onClick` in it. Can you use `structuredClone`?', a: 'No, it gives an error. Keep data and functions apart, or copy only the part with the data.' } },
          '**What else is lost?** Three things surprise people, because there is no error:',
          { table: { title: 'Lost without a message', head: ['In the original', 'In the copy'], rows: [['A getter, `get total() { … }`', 'A normal property with the value of now'], ['A key that is a symbol', 'Missing'], ['A read-only or hidden setting of a property', 'Normal again: it can be changed'], ['The prototype of your class', 'A plain object, so `copy.method()` is an error']] } },
          { play: { id: 'lost', title: 'Try it', task: 'Guess each line. Which one would be the worst surprise in a real project?', js: "class Cart {\n  items = [10, 20];\n  sum() { return this.items[0] + this.items[1]; }\n}\n\nconst cart = new Cart();\nconst copy = structuredClone(cart);\n\nconsole.log(copy.items);\nconsole.log(typeof copy.sum);\nconsole.log(copy instanceof Cart);\n\nconst withGetter = { n: 2, get double() { return this.n * 2; } };\nconst second = structuredClone(withGetter);\nsecond.n = 10;\nconsole.log(second.double);" } },
          'The last line shows 4 and not 20. The getter was read once during the copying, and its result was stored as a number.',
          { word: ['Transfer', '`structuredClone(data, { transfer: [data.buffer] })` does not copy the memory. It moves it to the new object.'] },
          'Why would you want that? A picture or a sound can have 100 MB. Copying takes time and doubles the memory. After a transfer the old object is empty: its `byteLength` is 0. You need this mostly when you send data to a web worker. Only certain objects can be moved, such as an `ArrayBuffer`.'
        ]
      },
      {
        title: 'The old way with JSON',
        body: [
          'In older code you often see `JSON.parse(JSON.stringify(plan))`. The object becomes a text, and a new object is made from this text. It is a deep copy, but some things change on the way:',
          { play: { id: 'json', title: 'Try it', task: 'Compare each line with the original. What is lost?', js: "const plan = {\n  title: 'Trip',\n  start: new Date(Date.UTC(2027, 0, 5)),\n  note: undefined,\n  price: NaN,\n  tags: new Set(['sea']),\n  open() {}\n};\n\nconst copy = JSON.parse(JSON.stringify(plan));\nconsole.log(copy);" } },
          { table: { title: 'What JSON does', head: ['Before', 'After'], rows: [['A date', 'A text'], ['`undefined`, a function', 'The property is missing'], ['`NaN`, `Infinity`', '`null`'], ['`Map`, `Set`', 'An empty object `{}`'], ['A circle', 'An error']] } },
          'So use `structuredClone`. JSON is right when you really want to send or store a text.',
          { think: { q: 'After the JSON copy, `copy.start.getFullYear()` gives an error. Why?', a: '`start` is a text now and not a date. A text has no method `getFullYear`.' } }
        ]
      },
      {
        title: 'Writing a deep copy yourself',
        body: [
          'This is a frequent interview task. Do it in small steps. First the idea in one sentence: **copy the outside, and call the same function for everything inside.**',
          { word: ['Recursion', 'The function calls itself for each inner value. It stops at simple values, because there is nothing inside them.'] },
          { lines: { title: 'Version 1: arrays and objects', lang: 'js', rows: [
            ['function deepCopy(value) {', 'Gets anything.'],
            ["  if (value === null || typeof value !== 'object') return value;", 'Simple values and functions need no copy. `null` is checked, because its `typeof` is `object`.'],
            ['  if (Array.isArray(value)) return value.map(deepCopy);', 'A new array, and each item is copied too.'],
            ['  const copy = {};', 'A new, empty object.'],
            ['  for (const key of Object.keys(value)) copy[key] = deepCopy(value[key]);', 'Each property, copied in the same way.'],
            ['  return copy;', 'Finished.'],
            ['}', 'The end.']
          ] } },
          'The interviewer will now ask two questions. **What about a date?** `Object.keys(date)` is empty, so you would get `{}`. You need a special case for each such type: `if (value instanceof Date) return new Date(value)`.',
          '**What about a circle?** If `a.self = a`, the function calls itself for ever, until the error `Maximum call stack size exceeded` comes. So it must remember what it has copied already:',
          { word: ['WeakMap', 'A `Map` with objects as keys. If nobody else uses such an object any more, the entry may disappear. Here it connects each original with its copy.'] },
          { play: { id: 'circle', title: 'Try it', task: 'Run it. Then delete the line with `seen.set` and run it again. Why must this line come before the loop and not after it?', js: "function deepCopy(value, seen = new WeakMap()) {\n  if (value === null || typeof value !== 'object') return value;\n  if (seen.has(value)) return seen.get(value);\n  if (value instanceof Date) return new Date(value);\n\n  const copy = Array.isArray(value) ? [] : {};\n  seen.set(value, copy);\n  for (const key of Object.keys(value)) {\n    copy[key] = deepCopy(value[key], seen);\n  }\n  return copy;\n}\n\nconst trip = { title: 'Trip', start: new Date(Date.UTC(2027, 0, 5)) };\ntrip.self = trip;\n\nconst copy = deepCopy(trip);\nconsole.log(copy.start.toISOString());\nconsole.log(copy.self === copy);\nconsole.log(copy.self === trip);" } },
          'In a project you do not write this. `structuredClone` can do all of it. But anyone who can write it has understood references.',
          { think: { q: 'Why does this function not need a special case for texts?', a: '`typeof` of a text is `string`, so it is returned in the first line. Texts cannot be changed, so sharing them is safe.' } }
        ]
      },
      {
        title: 'Copy only what changes',
        body: [
          'You have a large object and want to change one value deep inside. A deep copy of everything would be more than you need. Copy only the **way** to the value:',
          { word: ['Immutable update', 'The old object stays as it is. You get a new one, and the unchanged parts are shared.'] },
          { lines: { title: 'Change the name of the hotel', lang: 'js', rows: [
            ['const next = {', 'A new outer object.'],
            ['  ...plan,', 'Take over everything as it is.'],
            ['  hotel: {', 'But a new `hotel`:'],
            ['    ...plan.hotel,', 'with everything from the old one,'],
            ["    name: 'Hill'", 'and a new name.'],
            ['  }', 'The end of the hotel.'],
            ['};', 'The end. `plan` has not changed.']
          ] } },
          { figure: 'path' },
          'React needs exactly this. It compares the references. `plan !== next` tells it: something has changed. And `plan.days === next.days` tells it: nothing to do here.',
          { play: { id: 'path', title: 'Try it', task: 'Add the item "Towel" to the second list, without changing `trip`. Tip: `map` with the index.', js: "const trip = {\n  lists: [\n    { name: 'Clothes', items: ['Shirt'] },\n    { name: 'Bath', items: ['Soap'] }\n  ]\n};\n\nconst next = trip;\n\nconsole.log(next.lists[1].items);\nconsole.log(trip.lists[1].items);", solution: "const trip = {\n  lists: [\n    { name: 'Clothes', items: ['Shirt'] },\n    { name: 'Bath', items: ['Soap'] }\n  ]\n};\n\nconst next = {\n  ...trip,\n  lists: trip.lists.map((list, i) =>\n    i === 1 ? { ...list, items: [...list.items, 'Towel'] } : list\n  )\n};\n\nconsole.log(next.lists[1].items);\nconsole.log(trip.lists[1].items);" } },
          { think: { q: 'Why not simply use `structuredClone` in React?', a: 'Then **everything** is new. React thinks that every part has changed and renders more than necessary. It also takes longer.' } }
        ]
      },
      {
        title: 'Which way do you choose?',
        body: [
          { ordered: ['Do you only read? Then you need **no copy**.', 'Do you change something on the first level? **Spread**.', 'Do you change one value deep inside? **Copy the way** to it.', 'Do you need a completely separate copy, for example a draft that the user edits? **`structuredClone`**.'] },
          { demo: 0 },
          { think: { q: 'You open a form for editing. The user can cancel. Which copy do you make?', a: 'A deep copy as a draft. If the user cancels, you throw it away, and the original has never changed.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Object.assign changes its first argument', body: [
        '`Object.assign(target, source)` writes into `target`. If you want a new object, the first argument must be `{}`. Spread always creates a new object, so it is safer.'
      ] },
      { title: 'freeze works only on the surface', body: [
        '`Object.freeze(plan)` forbids changes on the first level. `plan.hotel.name = …` still works. In strict mode you get an error for a forbidden change. Without strict mode nothing happens, and there is no message.'
      ] },
      { title: 'Comparing two copies', body: [
        '`===` says false for two copies, although the content is the same. For the content you need a function that compares each value. Test tools have one, such as `toEqual` in Vitest.'
      ] },
      { title: 'Libraries for this', body: [
        'With many nested levels, the spread form gets long. **Immer** helps: you write `draft.hotel.name = \'Hill\'` on a draft, and it makes the new object for you. Redux Toolkit has it built in.'
      ] }
    ],
    walk: [
      'A shopping cart. The function changes the number of one item, and must not change the old cart:',
      { code: { label: 'cart.js', lang: 'js', src: "// wrong: changes the old cart\nfunction setCount(cart, id, count) {\n  const copy = { ...cart };\n  copy.items.find(i => i.id === id).count = count;\n  return copy;\n}\n\n// right: copies the way to the item\nfunction setCount(cart, id, count) {\n  return {\n    ...cart,\n    items: cart.items.map(i => (i.id === id ? { ...i, count } : i))\n  };\n}", notes: [
        '**Wrong:** `copy` is new, but `copy.items` is still the old array with the old objects.',
        '**Right:** three things are new: the cart, the array `items` and the one item. All other items are shared.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `deepCopy(value)` for arrays and simple objects. Tip: if the value is an array, use `map`. If it is an object, copy each property. The function calls itself.', js: "function deepCopy(value) {\n  return value;\n}\n\nconst a = { x: 1, list: [{ y: 2 }] };\nconst b = deepCopy(a);\nb.list[0].y = 99;\n\nconsole.log(a.list[0].y);\nconsole.log(b.list[0].y);", solution: "function deepCopy(value) {\n  if (Array.isArray(value)) return value.map(deepCopy);\n  if (value !== null && typeof value === 'object') {\n    const copy = {};\n    for (const key of Object.keys(value)) copy[key] = deepCopy(value[key]);\n    return copy;\n  }\n  return value;\n}\n\nconst a = { x: 1, list: [{ y: 2 }] };\nconst b = deepCopy(a);\nb.list[0].y = 99;\n\nconsole.log(a.list[0].y);\nconsole.log(b.list[0].y);" } }
    ],
    mistakes: [
      { wrong: '`const copy = plan;`', right: 'This is only a second name. Use `{ ...plan }` for a copy.' },
      { wrong: 'Spread copies everything.', right: 'Only the first level. Nested objects are shared.' },
      { wrong: '`JSON.parse(JSON.stringify(x))` is a perfect copy.', right: 'It changes dates, `undefined`, `NaN`, `Map` and `Set`. Use `structuredClone`.' },
      { wrong: '`structuredClone` for every update in React.', right: 'Copy only the way to the change. The rest should stay the same object.' },
      { wrong: '`list.filter(…)` gives new objects.', right: 'The array is new. The objects in it are the same.' },
      { wrong: '`structuredClone` keeps the methods of my class.', right: 'It copies only the data. The copy is a plain object without your methods.' }
    ],
    say: [
      'Assignment only gives me a second name for the same object. A shallow copy, for example with spread, creates a new outer object, but nested objects are shared. A deep copy shares nothing.',
      'For a deep copy I use structuredClone. It keeps dates, maps and sets, but it fails with functions and loses the class of an instance. The JSON way turns dates into texts and drops undefined.',
      'For updates I usually copy only the way to the changed value. So the unchanged parts keep their reference, and React can see quickly what has changed.'
    ],
    follow: [
      ['How do you change one object in an array safely?', 'With `map`: a new object for the one item, and the same object for all others.'],
      ['Is a deep copy slow?', 'With small data you do not notice it. With large data or many calls you do, and then I copy only the way to the change.'],
      ['How do you copy an instance of your own class?', 'With a method of the class, for example `clone()`, which calls the constructor with the same values.'],
      ['What does `Object.assign` do that spread does not?', 'It writes into an existing object. Spread always creates a new one.'],
      ['How do you write a deep copy that can handle circles?', 'I keep a `WeakMap` from each original to its copy. Before I copy an object, I look there. The new copy is stored before I go into its properties.'],
      ['What does `transfer` do in `structuredClone`?', 'It moves the memory of for example an `ArrayBuffer` to the copy. That is quick for large data, but the original is empty afterwards.']
    ],
    quiz: [
      ['`const b = { ...a }; b.x = 1;` Does `a.x` change?', 'No. `x` is on the first level.'],
      ['`const b = { ...a }; b.inner.x = 1;` Does `a.inner.x` change?', 'Yes. `inner` is shared.'],
      ['What does `structuredClone` do with a function?', 'It gives an error.'],
      ['What does a date become in the JSON way?', 'A text.'],
      ['Is `list.slice()` shallow or deep?', 'Shallow.'],
      ['You only read an object. Which copy do you need?', 'None.'],
      ['What does a getter become with `structuredClone`?', 'A normal property with the value that the getter had at this moment.'],
      ['What happens in a simple recursive copy when an object contains itself?', 'It calls itself without end, until the call stack is full.']
    ],
    takeaways: [
      '`=` does not copy. There are only two names for one object.',
      'Spread, `slice`, `map` and `filter` copy one level.',
      '`structuredClone` copies all levels, but no functions.',
      'JSON changes dates, `undefined`, `Map` and `Set`.',
      'For updates, copy only the way to the change.',
      'Your own deep copy: simple values back, arrays and objects by recursion, a `WeakMap` against circles.',
      '`structuredClone` loses getters, symbol keys and the class without a message.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 250', title: 'Three kinds of "copy"',
        desc: 'Three rows. Assignment: a and b point to the same object. Shallow: a and b are separate, but share the inner object. Deep: both have their own inner object.',
        caption: 'Yellow is shared. Green is separate.',
        svg: `${T(4, 38, 'b = a', 'd-bold')}${B(112, 12, 44, 40, 'f-blue', 'a')}${B(300, 12, 44, 40, 'f-blue', 'b')}${B(182, 12, 92, 40, 'f-yellow', 'object')}${A('M158 32 H178')}${A('M298 32 H278')}${T(4, 122, 'shallow', 'd-bold')}${B(100, 74, 74, 36, 'f-green', 'a')}${B(276, 74, 74, 36, 'f-green', 'b')}${B(182, 126, 88, 36, 'f-yellow', 'inside')}${A('M137 112 L180 138')}${A('M313 112 L274 138')}${T(4, 212, 'deep', 'd-bold')}${B(100, 184, 116, 26, 'f-green', 'a')}${B(234, 184, 116, 26, 'f-green', 'b')}${B(114, 214, 88, 28, 'f-green', 'inside')}${B(248, 214, 88, 28, 'f-green', 'inside')}`
      },
      {
        id: 'path', viewBox: '0 0 360 200', title: 'Only the way to the change is new',
        desc: 'Left the old object plan with hotel and days. Right the new object next with a new hotel. Both point to the same days.',
        caption: 'New: next and its hotel. Shared: days.',
        svg: `${B(30, 10, 120, 40, 'f-blue', 'plan')}${B(210, 10, 120, 40, 'f-green', 'next')}${B(8, 136, 100, 52, 'f-blue', 'hotel', 'Sea')}${B(130, 136, 100, 52, 'f-yellow', 'days', 'shared')}${B(252, 136, 100, 52, 'f-green', 'hotel', 'Hill')}${A('M80 52 L60 132')}${A('M110 52 L166 132')}${A('M250 52 L194 132')}${A('M280 52 L300 132')}`
      }
    ],
    demos: [
      {
        title: 'Change the copy',
        intro: 'Choose how to copy, then change something in the copy. Watch the original.',
        markup: `<div class="demo-controls"><label>Copy with <select class="cp-m"><option value="0">b = a</option><option value="1">b = { ...a }</option><option value="2">b = structuredClone(a)</option></select></label><button type="button" class="cp-1">b.title = 'new'</button><button type="button" class="cp-2">b.hotel.name = 'new'</button></div><div class="demo-stage"><p>a: <b class="cp-a"></b></p><p>b: <b class="cp-b"></b></p></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: '.cp-a,.cp-b{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s); let a, b;
          const copy = [x => x, x => ({ ...x }), x => ({ ...x, hotel: { ...x.hotel } })], show = o => 'title: ' + o.title + ', hotel: { name: ' + o.hotel.name + ' }';
          function draw(t) { G.put($('.cp-a'), show(a)); G.put($('.cp-b'), show(b)); G.put($('.cp-r'), t); }
          function reset() { a = { title: 'Trip', hotel: { name: 'Sea' } }; b = copy[$('.cp-m').value](a); draw('Freshly copied. Now change b.'); }
          function change(f) { const before = show(a); f(); draw(show(a) === before ? 'a has not changed.' : 'a has changed too! This part is shared.'); }
          $('.cp-1').addEventListener('click', () => change(() => { b.title = 'new'; })); $('.cp-2').addEventListener('click', () => change(() => { b.hotel.name = 'new'; }));
          $('.cp-m').addEventListener('change', reset); reset();
        },
        read: 'With spread, the first button is safe, and the second one is not. This is the difference between shallow and deep.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects, spread and references'], ['prototypes-classes', 'instances of a class']],
    related: ['js-objects-arrays', 'prototypes-classes', 'deep-equal', 'var-let-const', 'usestate-vs-useref'],
    staff: [
      'Treat data that is shared as read-only, and say so in the types.',
      'Give class instances their own copy methods.',
      'Do not deep clone state that tools compare by reference.',
      'Time copying with your own data before optimising it.'
    ],
    sources: [
      ['MDN: structuredClone', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: The structured clone algorithm', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm'],
      ['MDN: JSON.stringify', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify'],
      ['MDN: Object.assign', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign'],
      ['MDN: Spread syntax', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax'],
      ['MDN: Object.freeze', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze']
    ],
    portal: {
      good: ['Assignment makes an alias; spread, Object.assign and slice copy one level; structuredClone copies deeply.', 'JSON round trips damage dates, maps, undefined and more. For updates, copy only the changed path.'],
      code: { lang: 'js', tags: ['javascript', 'copying'], src: "const next = {\n  ...cart,\n  items: cart.items.map(i => (i.id === id ? { ...i, count } : i))\n};" }
    }
  });
})();
