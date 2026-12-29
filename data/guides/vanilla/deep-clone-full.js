(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('deep-clone-full', {
    schema: 3,
    id: 'deep-clone-full',
    track: 'vanilla',
    order: 8,
    level: 'Hard',
    title: 'Deep Clone (circular refs, Date, RegExp, Map, Set, typed arrays)',
    concepts: ['js', 'memory', 'recursion', 'structures'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a function that copies any object completely, even if it points to itself, and you know when you had better not write it.',
    ask: ['May I use `structuredClone`, or shall I write it myself?', 'Which kinds occur: only plain objects, or also `Date`, `Map`, own classes?', 'Can an object point to itself?', 'What shall happen with functions: take over, leave out, or throw?'],
    plain: 'Write `deepClone(value)`. The copy must share nothing with the original: anyone who changes one must not change the other. This sounds like five lines. The difficulty comes with objects that point to themselves.',
    start: {
      know: 'You know that `const b = a` does not copy an object, and that `{ ...a }` copies only the top level.',
      need: 'Objects are not a tree but a **net**: two places can point to the same thing, and there can be circles. Anyone who copies a net needs a table: "I have copied this one already, here is the copy."'
    },
    words: [
      ['Reference', 'A variable does not hold the object but points to it.'], ['Shallow copy', 'Only the top level is new.'], ['Deep clone', 'Everything is new, down to the bottom.'], ['Cycle', 'An object leads back to itself.'], ['Shared object', 'Two places point to the same one.'], ['seen', 'The table: original to copy.'], ['Prototype', 'Where an object gets its methods from.'], ['Typed array', 'A view of raw bytes.'], ['Recursion', 'A function calls itself.'], ['structuredClone', 'The built-in deep copy.'],
      ['Circular reference', 'The usual name for a circle: an object that contains itself, directly or through others.']
    ],
    big: [
      { figure: 'net' },
      { ordered: ['Try the built-in one first.', 'The simple version, and where it breaks.', 'The table `seen`.', 'Special kinds: `Date`, `Map`, `Set`, …', 'Errors.', 'Very deep objects.', 'What you cannot copy.'] }
    ],
    lesson: [
      {
        title: 'First name the built-in one',
        body: [
          { word: ['Reference', '`const b = a` does not make a second object. Both names point to the same one.'] },
          { word: ['Shallow copy', '`{ ...a }` makes a new object, but what is inside is shared.'] },
          { word: ['Deep clone', 'Everything new, on all levels.'] },
          { word: ['structuredClone', 'Browser and Node can do this already. In a project you would nearly always take it:'] },
          { play: { id: 'built', title: 'Try it: what does it do, and what not?', js: "class Money { constructor(n) { this.n = n; } show() { return '₹' + this.n; } }\n\nconst a = { day: new Date(0), tags: new Set(['new']), price: new Money(5) };\na.self = a;\n\nconst b = structuredClone(a);\nconsole.log(b.self === b, b.day instanceof Date, b.tags.has('new'));\nconsole.log('still a Money?', b.price instanceof Money, b.price.n);\n\ntry { structuredClone({ onClick() {} }); } catch (e) { console.log(e.name); }", task: 'The class was lost without a message. Where would you notice this in an app?' } },
          { think: { q: 'And `JSON.parse(JSON.stringify(a))`?', a: 'Fails with circles, makes a text out of a `Date`, and loses `Map`, `Set` and `undefined`. All right for simple data, but not a deep copy.' } }
        ]
      },
      {
        title: 'The simple version, and its two mistakes',
        body: [
          { word: ['Recursion', 'The idea: copy each property, and if it is itself an object, call yourself for it:'] },
          { lines: { title: 'A first attempt', lang: 'js', rows: [
            ['function clone(v) {', '`v` can be any value.'],
            ["  if (v === null || typeof v !== 'object') return v;", 'Numbers, texts and so on are passed on. (`typeof null` is also `object`.)'],
            ['  const copy = Array.isArray(v) ? [] : {};', 'Empty, of the right kind.'],
            ['  for (const key of Object.keys(v)) copy[key] = clone(v[key]);', 'Fill. Calls itself.'],
            ['  return copy;', 'Finished, with everything below it.'],
            ['}', 'The end.']
          ] } },
          { word: ['Cycle', '**Mistake 1:** if `a.self = a`, it never ends: "Maximum call stack size exceeded".'] },
          { word: ['Shared object', '**Mistake 2**, less visible: if two orders point to the **same** customer, there are two customers afterwards. If you change one, the other does not change. In the original it did.'] },
          { play: { id: 'shared', title: 'Try it: the second mistake', js: "const clone = v => {\n  if (v === null || typeof v !== 'object') return v;\n  const copy = Array.isArray(v) ? [] : {};\n  for (const key of Object.keys(v)) copy[key] = clone(v[key]);\n  return copy;\n};\n\nconst asha = { name: 'Asha' };\nconst orders = [{ id: 1, by: asha }, { id: 2, by: asha }];\nconst copy = clone(orders);\n\nconsole.log('original, same person?', orders[0].by === orders[1].by);\nconsole.log('copy, same person?    ', copy[0].by === copy[1].by);", task: 'Would a comparison of all values have found this?' } },
          { think: { q: 'Both mistakes have the same cause. Which one?', a: 'The function does not remember what it has already copied.' } },
          { word: ['Circular reference', 'This is what a circle is called in interviews. A tree with `node.children` and `child.parent` is full of them. So this is no rare special case.'] }
        ]
      },
      {
        title: 'The table',
        body: [
          { word: ['seen', 'A `Map` from each original to its copy. Before copying, look in it. If it is already there, take that one.'] },
          'And now the most important point of the whole guide: enter the copy **while it is still empty**, before you fill it.',
          { stepper: 'cycle' },
          { play: { id: 'seen', title: 'Try it: with the table', js: "function clone(v, seen = new Map()) {\n  if (v === null || typeof v !== 'object') return v;\n  if (seen.has(v)) return seen.get(v);\n  const copy = Array.isArray(v) ? [] : {};\n  seen.set(v, copy);                                 // first enter …\n  for (const key of Object.keys(v)) copy[key] = clone(v[key], seen);   // … then fill\n  return copy;\n}\n\nconst a = { name: 'Asha' };\na.self = a;\na.friends = [a, a];\n\nconst b = clone(a);\nconsole.log(b !== a, b.self === b, b.friends[0] === b, b.friends[1] === b);", task: 'Move the line `seen.set` to the end, before `return`. What happens, and why?' } },
          { think: { q: 'Why does it help that the copy is entered although it is still empty?', a: 'Inside the circle we need only the **reference** to the copy, not its content. The content is filled in later, and everybody who points to it sees it.' } }
        ]
      },
      {
        title: 'The right kind of empty copy',
        body: [
          'A `Date` has no properties that you could copy. Its time is hidden inside. So each kind needs its own way:',
          { table: { title: 'Kind and copy', head: ['Kind', 'Empty copy', 'Then fill?'], rows: [
            ['array', '`new Array(length)`', 'yes'],
            ['object', '`Object.create(prototype)`', 'yes'],
            ['`Date`', '`new Date(+v)`', 'no'],
            ['`RegExp`', '`new RegExp(v.source, v.flags)`', 'no'],
            ['`Map`, `Set`', 'empty', 'yes, keys as well']
          ] } },
          { word: ['Prototype', 'With `Object.create(Object.getPrototypeOf(v))` the copy keeps its methods. So a `Money` remains a `Money`, unlike with `structuredClone`.'] },
          'And do not forget: a `Date` belongs in the table, too! If two places share the same date, they should also share it afterwards.',
          { word: ['Typed array', 'A `Uint8Array` is only a **view** of a block of bytes. Two views can show the same block. So copy the block once (it goes into the table as well) and build new views of it.'] },
          { demo: 0 },
          { think: { q: 'Can a `Map` contain itself as a key?', a: 'Yes. That is why keys are copied as well, and why the table is needed for `Map` and `Set`, too.' } }
        ]
      },
      {
        title: 'Errors are a kind of their own',
        body: [
          'An error looks like a plain object with a `message`. But if you copy it with `Object.create(prototype)` and take over the properties, two things are wrong.',
          { table: { title: 'What is special about an error?', head: ['Part', 'The difficulty'], rows: [
            ['`message`, `cause`', 'They are there, but not enumerable: `Object.keys(error)` is empty. That is why `{ ...error }` and `JSON.stringify(error)` give `{}`.'],
            ['`stack`', 'The engine calculates it. In Chrome and Node it is a pair of functions (getter and setter) that only works on a **real** error.'],
            ['The mark "I am an error"', 'It is invisible and only comes from `new Error`. Tools and the console look for it.']
          ] } },
          'So make a **real** error, and then give it the right prototype:',
          { play: { id: 'error', title: 'Try it: three ways to copy an error', task: 'Which of the three keeps the class **and** the status?', js: "class HttpError extends Error {\n  constructor(message, status) { super(message); this.name = 'HttpError'; this.status = status; }\n}\n\nfunction cloneError(e) {\n  const copy = new Error(e.message);                        // a real error, with the mark\n  Object.setPrototypeOf(copy, Object.getPrototypeOf(e));    // now of the right class\n  copy.stack = e.stack;                                     // where it really happened\n  for (const key of Object.keys(e)) copy[key] = e[key];     // name, status, …\n  if ('cause' in e) copy.cause = e.cause;\n  return copy;\n}\n\nconst error = new HttpError('order is gone', 410);\nconst show = (name, e) => console.log(name, e instanceof HttpError, e.message, e.status);\n\nconsole.log(JSON.stringify({ ...error }));\nshow('spread:         ', { ...error });\nshow('structuredClone:', structuredClone(error));\nshow('cloneError:     ', cloneError(error));" } },
          '`structuredClone` can do errors, but only the general part: message, and mostly the stack. A class of your own becomes a plain `Error`, and your own fields such as `status` are lost. The name is only kept for the built-in kinds, such as `TypeError`.',
          'In a complete `deepClone`, `cause` must of course also go through the table, because it can be an object. In the full version at the end you see this built in.',
          { think: { q: 'Where do errors get copied without you noticing it?', a: 'When you send them to a worker or with `postMessage`. The browser uses the same way as `structuredClone`. So your `HttpError` arrives as a plain `Error`. Better send a simple object: `{ message, status }`.' } }
        ]
      },
      {
        title: 'Very deep objects',
        body: [
          'Every call of a function needs a little space. With a chain of some thousand objects one inside the other it runs out, and the program throws "Maximum call stack size exceeded".',
          'The remedy without recursion is pretty: a `Map` can **grow while you walk through it**. So the table is at the same time the list of what is still to be done:',
          { lines: { title: 'A loop instead of recursion', lang: 'js', rows: [
            ['const copyOf = v => {', 'Gives the copy of a value, without filling it.'],
            ["  if (v === null || typeof v !== 'object') return v;", 'Simple values need no copy.'],
            ['  if (!seen.has(v)) seen.set(v, empty(v));', 'New? Make it empty and enter it.'],
            ['  return seen.get(v);', 'The copy, perhaps still empty.'],
            ['};', 'The end of the function.'],
            ['const result = copyOf(root);', 'The table now has one entry.'],
            ['for (const [v, copy] of seen) fill(copy, v, copyOf);', 'Filling enters new ones, and the loop goes on until nothing is added.']
          ] } },
          { think: { q: 'Why does this loop end at all?', a: 'Each object is entered only once. When all of them are in, nothing new is added, and the loop is finished.' } }
        ]
      },
      {
        title: 'What cannot be copied',
        body: [
          'Say clearly what your function does **not** do, instead of returning something half right:',
          { table: { title: 'Decide', head: ['Value', 'What you do'], rows: [
            ['function', 'take over as it is. You cannot copy its surroundings'],
            ['`WeakMap`, promise', 'throw: you cannot look inside'],
            ['element of the page', 'throw, or take over'],
            ['class with `#private` fields', 'let the class do it itself']
          ] } },
          'For the last one: private fields are only accessible inside the class. `Object.create` makes an object **without** them, and the first method then throws. So offer a door: if an object has a method `clone()`, use it.',
          { demo: 1 },
          { think: { q: 'Is a deep copy the right thing at all?', a: 'Often not. For React state one copies only the way to the changed place. That is quicker, and you can see what has changed.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which kind is it?', body: [
        '`instanceof Date` fails for objects from an iframe, because that one has its own `Date`. `Object.prototype.toString.call(v)` gives `[object Date]` for both.'
      ] },
      { title: 'Properties with a getter', body: [
        'If you want to copy exactly, take `Object.getOwnPropertyDescriptor`. It also contains getters and whether something may be changed. With `Reflect.ownKeys` you also get symbols.'
      ] },
      { title: '`Map` or `WeakMap` for seen?', body: [
        'A `Map` is enough. The table lives only during one call and is then cleared away. Besides, you cannot walk through a `WeakMap`.'
      ] },
      { title: 'Data from outside', body: [
        'A key named `__proto__` can change the prototype if one assigns it with `copy[key] = …`. With `Object.defineProperty` this cannot happen.'
      ] }
    ],
    walk: [
      'The complete version:',
      { play: { id: 'full', title: 'deepClone', js: "const kindOf = v => Object.prototype.toString.call(v).slice(8, -1);\n\nfunction deepClone(root) {\n  const seen = new Map();\n  const copyOf = v => {\n    if (v === null || typeof v !== 'object') return v;       // also functions\n    if (!seen.has(v)) seen.set(v, empty(v, copyOf));\n    return seen.get(v);\n  };\n  const result = copyOf(root);\n  for (const [v, copy] of seen) fill(copy, v, copyOf);       // grows while we walk\n  return result;\n}\n\nfunction empty(v, copyOf) {\n  switch (kindOf(v)) {\n    case 'Date': return new Date(+v);\n    case 'RegExp': return Object.assign(new RegExp(v.source, v.flags), { lastIndex: v.lastIndex });\n    case 'Map': return new Map();\n    case 'Set': return new Set();\n    case 'ArrayBuffer': return v.slice(0);\n    case 'Error': return Object.assign(Object.setPrototypeOf(new Error(v.message), Object.getPrototypeOf(v)), { stack: v.stack });\n    case 'WeakMap': case 'WeakSet': case 'Promise': throw new TypeError('Cannot copy ' + kindOf(v));\n  }\n  if (Array.isArray(v)) return new Array(v.length);\n  if (ArrayBuffer.isView(v)) return new v.constructor(copyOf(v.buffer), v.byteOffset, v.length ?? v.byteLength);\n  return Object.create(Object.getPrototypeOf(v));\n}\n\nfunction fill(copy, v, copyOf) {\n  if (ArrayBuffer.isView(v)) return;\n  if (v instanceof Map) for (const [key, value] of v) copy.set(copyOf(key), copyOf(value));\n  if (v instanceof Set) for (const value of v) copy.add(copyOf(value));\n  for (const key of Reflect.ownKeys(v)) {\n    if (key === 'length' && Array.isArray(v) || key === 'lastIndex' || key === 'stack') continue;\n    const d = Object.getOwnPropertyDescriptor(v, key);\n    if ('value' in d) d.value = copyOf(d.value);\n    Object.defineProperty(copy, key, d);\n  }\n}\n\nconst day = new Date(0), bytes = new Uint8Array([1, 2, 3, 4]);\nconst a = { day, again: day, tags: new Set(['new']), bytes, half: new Uint8Array(bytes.buffer, 2) };\na.self = a;\n\nconst b = deepClone(a);\nb.bytes[2] = 99;\nconsole.log('circle:', b.self === b, '| shared date:', b.day === b.again, '| new date:', b.day !== day);\nconsole.log('views share bytes:', b.half[0], '| original untouched:', a.half[0]);\n\nlet deep = {};\nfor (let i = 0; i < 50000; i++) deep = { deep };\nconsole.log('50,000 levels deep:', typeof deepClone(deep));", task: 'Add a kind of your own: objects with a method `clone()` should copy themselves.' } },
      { lines: { title: 'Four functions, four tasks', lang: 'js', rows: [
        ['copyOf', 'Looks in the table. The only way to a copy.'],
        ['empty', 'Knows the kinds.'],
        ['fill', 'Knows what is inside.'],
        ['deepClone', 'Walks until nothing is added.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Entering the copy in `seen` only when it is finished.', right: 'While it is still empty. In a circle it is never finished.' },
      { wrong: 'Returning a `Date` early, past the table.', right: 'Everything that is an object goes through the table.' },
      { wrong: 'Checking only whether all values are equal.', right: 'Also check whether shared things are still shared.' },
      { wrong: 'Forgetting `null`.', right: '`typeof null` is `\'object\'`.' },
      { wrong: 'A deep copy for each change of state.', right: 'Copy only the way to the changed place.' },
      { wrong: '`{ ...error }` as a copy of an error.', right: '`message` is not enumerable and is missing. Make a new error and set its prototype.' }
    ],
    say: [
      'In a project I would first take `structuredClone`. It handles circular references, `Map`, `Set` and `Date`. It loses classes and throws for functions.',
      'If I write it myself, the core is a table from the original to the copy. I enter the copy while it is still empty, and only then fill it. That is how circular references end, and shared references stay shared.',
      'Each kind gets its own empty copy. `Date` and buffers go through the table as well.',
      'I walk with a loop through the growing table instead of using recursion, so depth does not matter. What cannot be copied throws.'
    ],
    follow: [
      ['How long does it take?', 'Each object and each property once. So in proportion to the size, for time and memory.'],
      ['Why is the table not a plain object?', 'The keys are objects. In a plain object they would all become the text `[object Object]`.'],
      ['How do you test this?', 'With circles, shared dates, two views of the same bytes, and a comparison with `structuredClone` for random data.'],
      ['How would you leave some parts uncopied?', 'With a second argument: a function that is asked for each value and can say "take this one as it is". The answer goes into the table.'],
      ['How do you copy an error?', 'I make a real `Error` with the same message, set the prototype of the original, and take over `stack`, `cause` and my own fields. `structuredClone` would lose my class and my fields.']
    ],
    quiz: [
      ['What is the difference between a shallow and a deep copy?', 'With the shallow one the inner objects are shared.'],
      ['What is `seen` for?', 'It remembers the copy for each original.'],
      ['When is the copy entered?', 'Before it is filled.'],
      ['What does `structuredClone` do with a class?', 'It becomes a plain object, without methods.'],
      ['Why a loop and not recursion?', 'Very deep objects would overflow the stack.'],
      ['Why must a `Date` go into the table?', 'So that a shared date stays shared.'],
      ['What does `JSON.stringify(new Error(\'x\'))` give?', '`{}`. `message` and `stack` are not enumerable.']
    ],
    takeaways: [
      'Name `structuredClone` first.',
      'Objects form a net, not a tree.',
      'First enter, then fill.',
      'Every object goes through the table.',
      'Throw instead of copying half.'
    ],
    figures: [
      {
        id: 'net', viewBox: '0 0 360 190', title: 'Not a tree but a net',
        desc: 'Two orders point to the same Asha. Asha points back to order 1. Table: original to copy.',
        caption: 'Asha may be copied only once, although two arrows lead there.',
        svg: `${B(10, 14, 110, 48, 'f-blue', 'order 1')}${B(10, 118, 110, 48, 'f-blue', 'order 2')}${A('M120 42 L168 76')}${A('M120 138 L168 104')}${B(172, 64, 80, 52, 'f-yellow', 'Asha')}${A('M212 64 C212 14 180 24 124 26')}${T(306, 40, 'the table', 'd-dim d-small d-mid')}${B(268, 50, 82, 34, 'f-green', 'order 1')}${B(268, 90, 82, 34, 'f-green', 'Asha')}${B(268, 130, 82, 34, 'f-green', 'order 2')}`
      }
    ],
    steppers: [
      {
        id: 'cycle', viewBox: '0 0 360 170', title: 'A circle ends',
        desc: 'a.self = a. New empty copy is entered. Filling: self points to a, table has it, take the copy. Done.',
        svg: frames([[1, 'The original a points to itself.'], [2, 'An empty copy is made and entered in the table at once.'], [3, 'Now filling: self points to a. Is a in the table? Yes.'], [4, 'So take the copy that is already there. The circle is closed, and nothing runs for ever.']].map(([n, t]) => [t, `${B(20, 36, 120, 54, 'f-blue', 'a', 'self: a')}${n > 1 ? B(216, 36, 124, 54, n === 4 ? 'f-green' : 'f-yellow', 'copy', n === 4 ? 'self: copy' : n === 3 ? 'self: ?' : 'empty') + A('M140 63 H212') + T(176, 54, 'table', 'd-dim d-small d-mid') : ''}${n === 4 ? A('M300 90 C300 136 256 136 256 94') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'What comes out?',
        intro: 'Choose a value and a way of copying.',
        markup: `<div class="demo-controls"><label>Value <select class="wo-v"><option value="0">a Date</option><option value="1">an object that points to itself</option><option value="2">an instance of a class</option><option value="3">an object with a function</option><option value="4">a Map</option></select></label></div><div class="demo-stage"><p>spread {...v}: <b class="wo-0"></b></p><p>JSON: <b class="wo-1"></b></p><p>structuredClone: <b class="wo-2"></b></p><p>our deepClone: <b class="wo-3"></b></p></div><p class="demo-readout wo-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['empty object', 'a text', 'right', 'right'], ['still points to the original', 'error', 'right', 'right'], ['without methods', 'without methods', 'without methods', 'right'], ['function taken over', 'function is missing', 'error', 'function taken over'], ['empty object', 'empty object', 'right', 'right']]; const W = ['The time of a Date is hidden inside.', 'Only with a table does a circle end.', 'Only Object.create keeps the prototype.', 'A function cannot really be copied.', 'The entries of a Map are not properties.'];
          function draw() { const v = +$('.wo-v').value; R[v].forEach((t, i) => G.put($('.wo-' + i), t)); G.put($('.wo-r'), W[v]); }
          $('.wo-v').addEventListener('change', draw); draw();
        },
        read: 'Four of the five are right with the built-in one, or it tells you so. That is why one tries it first.'
      },
      {
        title: 'Which answer do you give?',
        intro: 'What should the clone function do with this value?',
        markup: `<div class="demo-stage"><b class="ga-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Copy</button><button type="button" data-a="1">Take over</button><button type="button" data-a="2">Throw</button><button type="button" class="ga-n">Next</button></div><p class="demo-readout ga-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Copy', 'Take over', 'Throw']; const Q = [['the number 5', 1, 'Simple values cannot be changed. Nothing needs to be copied.'], ['an array in an array', 0, 'It can be changed, so it must be new.'], ['a WeakMap', 2, 'Nobody can see what is in it. A half copy would be worse than an error.'], ['a function', 1, 'It is not changed, and its surroundings cannot be copied.'], ['a Date', 0, 'It has methods such as setHours, so it can be changed.']]; let at = 0;
          function draw() { G.put($('.ga-q'), Q[at][0]); G.put($('.ga-r'), 'Value ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ga-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.ga-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question behind it: could a change to it be noticed in the original?'
      }
    ],
    prereqs: [['shallow-deep-copy', 'references, shallow and deep copies'], ['deep-equal', 'walking through two objects'], ['js-objects-arrays', 'objects and arrays']],
    related: ['shallow-deep-copy', 'deep-equal', 'web-workers-offscreencanvas', 'lodash-style-helpers', 'custom-event-emitter', 'output-objects-arrays', 'json-stringify-polyfill'],
    staff: [
      'Test values, shape and independence, and use random graphs to find the cases you did not think of.',
      'Prefer data that is never changed over a clone at every border, and use types to say so.',
      'Remember the hidden copies in `postMessage`, `history.pushState` and IndexedDB, and transfer large buffers.',
      'Make the function refuse what it cannot copy, with the name of the kind in the message.'
    ],
    sources: [
      ['HTML Standard: Safe passing of structured data', 'https://html.spec.whatwg.org/multipage/structured-data.html'],
      ['MDN: structuredClone()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: The structured clone algorithm', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm'],
      ['MDN: Map.prototype.forEach() and iteration order', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: TypedArray and its buffer', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray'],
      ['MDN: Object.getOwnPropertyDescriptor()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptor'],
      ['MDN: Private elements', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements'],
      ['MDN: The structured clone algorithm', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm']
    ],
    portal: {
      good: ['Keep a table original to copy. Make an empty copy, enter it **before** filling, and send every object through the table, also `Date` and `ArrayBuffer`. So cycles end and shared objects stay shared.', 'Try `structuredClone` first: it throws for functions and silently loses prototypes, symbols and getters. Walk with a loop over the growing `Map`, then depth does not matter.'],
      code: { lang: 'js', tags: ['js', 'memory', 'recursion', 'structures'], src: "function deepClone(root) {\n  const seen = new Map();                                    // original -> copy\n  const copyOf = v => {\n    if (v === null || typeof v !== 'object') return v;\n    if (!seen.has(v)) seen.set(v, empty(v, copyOf));         // empty, but already known\n    return seen.get(v);\n  };\n  const result = copyOf(root);\n  for (const [v, copy] of seen) fill(copy, v, copyOf);       // the Map grows while we walk\n  return result;\n}\n// empty(): new Date(+v), new Map(), new Array(v.length), Object.create(Object.getPrototypeOf(v)) ..." }
    }
  });
})();
