(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('deep-equal', {
    schema: 3,
    id: 'deep-equal',
    track: 'js',
    order: 16,
    level: 'Medium',
    title: 'Implement deepEqual: objects, arrays, Dates, Maps, Sets, NaN and cycles',
    concepts: ['javascript', 'algorithms', 'recursion', 'equality'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a function that compares two objects by their content, and you know its traps: NaN, dates, sets and circles.',
    ask: ['Write `deepEqual(a, b)` for objects, arrays, `Date`, `RegExp`, `Map`, `Set`, `NaN` and **cycles**.', 'Why is comparing the output of `JSON.stringify` **not** a test for equality?', 'How do you stop an endless loop if an object contains itself?', 'What does it cost, and what would you use **in practice**?'],
    plain: 'Two objects look the same. Why does `===` say no, and how do you compare them properly?',
    start: {
      know: 'You know that `===` compares objects by **identity**: is it the very same object?',
      need: 'We build the function in small steps. Each step repairs one case in which the version before it was wrong.'
    },
    words: [
      ['Identity', 'It is the same object, not only one that looks the same.'], ['Deep equality', 'The contents are the same, on all levels.'], ['Recursion', 'A function calls itself, for the smaller parts.'], ['Own key', 'A key that is stored in the object itself.'], ['Prototype', 'The object from which another one takes its methods.'], ['Cycle', 'An object that leads back to itself.'], ['Matcher', 'The comparing function of a test tool, such as `toEqual`.'],
      ['Shallow equality', 'Compares only the first level, each value with ===.'],
      ['Typed array', 'An array for numbers of one fixed kind, such as Uint8Array.'],
      ['ArrayBuffer', 'A piece of memory. You read it through a typed array.']
    ],
    big: [
      { figure: 'tree' },
      'The idea is simple: compare the outside, then go inside and compare each part **with the same function**.',
      { ordered: ['Is it the same thing? Then we are done: yes.', 'Are they of different kinds? Then we are done: no.', 'Compare all parts, one after the other. At the first difference: no.'] }
    ],
    lesson: [
      {
        title: 'Why not JSON.stringify?',
        body: [
          { word: ['Identity', '`{ a: 1 } === { a: 1 }` is false: two objects at two places in the memory.'] },
          'Many people compare the texts instead. This works at first, and then it goes wrong in both directions:',
          { play: { id: 'json', title: 'Try it: where the text lies', wait: 100, js: "const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);\n\nconsole.log(same({ a: 1, b: 2 }, { b: 2, a: 1 }));\nconsole.log(same({ x: NaN }, { x: null }));\nconsole.log(same({ x: undefined }, {}));\nconsole.log(same(new Set([1]), new Set([2])));", task: 'Which answers are wrong? Print `JSON.stringify(new Set([1]))`.' } },
          'All four are wrong. The order of keys should not count, `NaN` becomes `null`, `undefined` disappears, and a set becomes `{}`.',
          { think: { q: 'Which mistake is worse: a wrong "no" or a wrong "yes"?', a: 'Mostly the wrong "yes". A test is green although the result is wrong, or a change is not saved.' } }
        ]
      },
      {
        title: 'Simple values first',
        body: [
          { word: ['Deep equality', 'We must decide what "equal" means. `NaN` with `NaN`: yes. `0` with `-0`: here yes too.'] },
          { lines: { title: 'The cheap questions', lang: 'js', rows: [
            ['if (a === b) return true;', 'The same value or the same object. Done.'],
            ['if (a !== a && b !== b) return true;', 'Only `NaN` is not equal to itself. So both are `NaN`.'],
            ["if (typeof a !== 'object' || typeof b !== 'object') return false;", 'At least one is a simple value, and they are not equal.'],
            ['if (a === null || b === null) return false;', '`typeof null` is unfortunately `\'object\'`.']
          ] } },
          'After these four lines you know: both are real objects. They are cheap, so they come first.',
          { think: { q: 'What happens with two functions that contain the same code?', a: '`typeof` is `\'function\'`, so the answer is false unless it is the same function. That is right: you cannot compare what functions do.' } }
        ]
      },
      {
        title: 'Objects and arrays',
        body: [
          { word: ['Own key', '`Object.keys(a)` gives the own keys. An array has keys too: `0`, `1`, `2`.'] },
          { word: ['Recursion', 'For each value, the function calls itself. In this way it reaches every level.'] },
          { play: { id: 'obj', title: 'Your deepEqual, first version', wait: 100, js: "function deepEqual(a, b) {\n  if (a === b) return true;\n  if (a !== a && b !== b) return true;\n  if (typeof a !== 'object' || typeof b !== 'object') return false;\n  if (a === null || b === null) return false;\n  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;\n  if (Array.isArray(a) && a.length !== b.length) return false;\n\n  const keys = Object.keys(a);\n  if (keys.length !== Object.keys(b).length) return false;\n  return keys.every(key => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));\n}\n\nconsole.log(deepEqual({ a: 1, b: [2, 3] }, { b: [2, 3], a: 1 }));\nconsole.log(deepEqual({ a: { b: 1 } }, { a: { b: 2 } }));\nconsole.log(deepEqual({ x: undefined }, { y: undefined }));\nconsole.log(deepEqual([1], { 0: 1 }));\nconsole.log(deepEqual({ x: NaN }, { x: NaN }));", task: 'Remove `Object.hasOwn(b, key) &&`. Which line becomes wrong?' } },
          { word: ['Prototype', 'If it differs, they are different kinds: an array and an object, or two different classes.'] },
          { think: { q: 'Why do you compare the **number** of keys?', a: 'We only walk through the keys of `a`. If `b` had one more, we would not notice it.' } }
        ]
      },
      {
        title: 'The small sister: shallow equality',
        body: [
          'Often you do not need all levels. React asks only: are the props the same as before? For that, one level is enough:',
          { word: ['Shallow equality', 'Same number of keys, and each value is the same with `Object.is`. Inner objects are compared by identity.'] },
          { play: { id: 'shallow', title: 'Try it', wait: 100, task: 'Guess the three results. Which one is different from `deepEqual`, and why?', js: "function shallowEqual(a, b) {\n  if (Object.is(a, b)) return true;\n  if (typeof a !== 'object' || typeof b !== 'object') return false;\n  if (a === null || b === null) return false;\n\n  const keys = Object.keys(a);\n  if (keys.length !== Object.keys(b).length) return false;\n  return keys.every(key => Object.hasOwn(b, key) && Object.is(a[key], b[key]));\n}\n\nconst address = { city: 'Pune' };\n\nconsole.log(shallowEqual({ id: 1, name: 'Asha' }, { id: 1, name: 'Asha' }));\nconsole.log(shallowEqual({ id: 1, address }, { id: 1, address }));\nconsole.log(shallowEqual({ address: { city: 'Pune' } }, { address: { city: 'Pune' } }));" } },
          'The function looks nearly the same as `deepEqual`. There is one difference: in the last line stands `Object.is` and not a call of the function itself. No recursion, so no cycles and no deep data to worry about.',
          { table: { title: 'Which one, when?', head: ['', 'Shallow', 'Deep'], rows: [['Work', 'One round over the keys', 'Everything, on all levels'], ['An equal inner object that is new', 'different', 'equal'], ['Used by', '`React.memo`, many stores', 'Tests, comparing two versions of data']] } },
          'Shallow equality can say "different" too often, but never "equal" by mistake, as long as nobody changes objects in place. For React, a wrong "different" costs one render more. A wrong "equal" would show old data.',
          { think: { q: 'A component with `React.memo` gets `style={{ color: \'red\' }}`. Why does `memo` not help?', a: 'At every render of the parent, a new object is created. The shallow comparison sees another identity and says "different". Create the object once, outside.' } }
        ]
      },
      {
        title: 'Dates, maps and sets',
        body: [
          'With our version, **all dates are equal**. A `Date` keeps its value inside, and `Object.keys(date)` is empty. So such types need their own question:',
          { lines: { title: 'Look inside', lang: 'js', rows: [
            ['if (a instanceof Date)', ''],
            ['  return deepEqual(a.getTime(), b.getTime());', 'Compare the time as a number. An invalid date gives `NaN`, so `deepEqual` helps here too.'],
            ['if (a instanceof RegExp)', ''],
            ['  return String(a) === String(b);', 'Pattern and flags, as in `/a/i`.'],
            ['if (a instanceof Map)', ''],
            ['  return a.size === b.size && [...a].every(', ''],
            ['    ([k, v]) => b.has(k) && deepEqual(v, b.get(k)));', 'Each key must exist, and its value must be equal.']
          ] } },
          'A `Set` with **objects** is harder. `has` compares by identity, so you must look for a partner for each entry. And each partner may be used only once:',
          { figure: 'partner' },
          { demo: 0 },
          { think: { q: 'What do you do with a kind that you do not know, for example a `WeakMap`?', a: 'Answer `false`. You cannot look inside, and a wrong "no" is less bad than a wrong "yes".' } },
          '**Binary data.** For pictures, sound and files there are special arrays:',
          { word: ['Typed array', '`Uint8Array`, `Float32Array` and others. Each holds only numbers of one kind. `Object.keys` works, so our version is right, but slow for millions of numbers.'] },
          { word: ['ArrayBuffer', 'The memory itself. It has no keys. So without a special case, **all** buffers of any content would be equal.'] },
          { code: { label: 'comparing binary data', lang: 'js', src: "function sameBytes(a, b) {\n  const x = new Uint8Array(a);\n  const y = new Uint8Array(b);\n  return x.length === y.length && x.every((byte, i) => byte === y[i]);\n}\n\nif (a instanceof ArrayBuffer) return sameBytes(a, b);\nif (ArrayBuffer.isView(a)) {\n  return a.length === b.length && a.every((n, i) => Object.is(n, b[i]));\n}", notes: ['**`new Uint8Array(buffer)`** does not copy. It is a window through which you read the memory byte by byte.', '**`ArrayBuffer.isView`** is true for every typed array. It is also true for a `DataView`, which has no `length` and would need its own line.', '**`Object.is`** because a `Float32Array` can contain `NaN`.'] } }
        ]
      },
      {
        title: 'Cycles',
        body: [
          { word: ['Cycle', '`user.team = team; team.leader = user;` From the user you come to the team and back again, without an end.'] },
          'Our function would run until the browser says: `Maximum call stack size exceeded`.',
          'The solution: remember which **pairs** you are comparing at the moment. If the same pair comes again, answer `true`: the first comparison is still running and will find a difference if there is one.',
          { stepper: 'cycle' },
          { lines: { title: 'Remember the pair', lang: 'js', rows: [
            ['if (seen.get(a)?.has(b)) return true;', 'We are already comparing this pair.'],
            ['if (!seen.has(a)) seen.set(a, new Set());', 'A set with all partners of `a`.'],
            ['seen.get(a).add(b);', '**Before** going inside.']
          ] } },
          { think: { q: 'Why is it not enough to remember only `a`?', a: 'The same `a` can stand at two places and be compared with two different things. The second comparison would be skipped, and that would be a wrong "yes".' } }
        ]
      },
      {
        title: 'In practice',
        body: [
          { table: { title: 'What you really use', head: ['Where', 'What'], rows: [['Node', "`isDeepStrictEqual` from `node:util`"], ['Tests', '`toStrictEqual`, or `toEqual`, which is less strict'], ['Browser', 'a small, well-tested package'], ['React', 'compare references, not contents']] } },
          { word: ['Matcher', '`toEqual` treats `{ x: undefined }` and `{}` as equal, `toStrictEqual` does not.'] },
          'Why not in React? If you always make **new** objects when something changes, then `===` is enough. A deep comparison at each render walks through all the data, often longer than the render itself would take.',
          { think: { q: 'A component renders too often, because it gets a new, but equal object each time. What do you do?', a: 'Repair the place where the object is created: keep it outside, or use `useMemo`. Do not compare deeply at the end.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What does it cost?', body: [
        'For objects and arrays O(n): each part is visited once. For sets with objects up to O(n²), because each one looks for a partner. If the entries have an `id`, use a `Map` with the id as the key.'
      ] },
      { title: 'Very deep data', body: [
        'Each level needs a place on the call stack. From several thousand levels on, there is an error. This hardly ever occurs in practice, but you can name it.'
      ] },
      { title: '0 and -0', body: [
        '`===` says equal, `Object.is` says different. `isDeepStrictEqual` and `toEqual` use `Object.is`, so for them `0` and `-0` are different. Say which rule you choose.'
      ] },
      { title: 'Symbols and hidden keys', body: [
        '`Object.keys` does not show keys that are symbols or not enumerable. Our function ignores them. For complete accuracy you would need `Reflect.ownKeys`.'
      ] }
    ],
    walk: [
      'The complete function. Read it from top to bottom: cheap questions, cycles, special kinds, keys.',
      { play: { id: 'full', title: 'The complete deepEqual', wait: 200, js: "function deepEqual(a, b, seen = new Map()) {\n  if (a === b) return true;\n  if (a !== a && b !== b) return true;\n  if (typeof a !== 'object' || typeof b !== 'object') return false;\n  if (a === null || b === null) return false;\n  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;\n\n  if (seen.get(a)?.has(b)) return true;\n  if (!seen.has(a)) seen.set(a, new Set());\n  seen.get(a).add(b);\n\n  if (a instanceof Date) return deepEqual(a.getTime(), b.getTime());\n  if (a instanceof RegExp) return String(a) === String(b);\n  if (a instanceof WeakMap || a instanceof WeakSet || a instanceof Promise) return false;\n\n  if (a instanceof Map) {\n    return a.size === b.size &&\n      [...a].every(([k, v]) => b.has(k) && deepEqual(v, b.get(k), seen));\n  }\n  if (a instanceof Set) {\n    if (a.size !== b.size) return false;\n    const free = [...b];\n    return [...a].every(x => {\n      const i = free.findIndex(y => deepEqual(x, y));\n      if (i < 0) return false;\n      free.splice(i, 1);\n      return true;\n    });\n  }\n\n  if (Array.isArray(a) && a.length !== b.length) return false;\n  const keys = Object.keys(a);\n  return keys.length === Object.keys(b).length &&\n    keys.every(key => Object.hasOwn(b, key) && deepEqual(a[key], b[key], seen));\n}\n\nconst day = d => new Date(2026, 0, d);\nconsole.log('dates  ', deepEqual(day(1), day(1)), deepEqual(day(1), day(2)));\nconsole.log('maps   ', deepEqual(new Map([['a', [1]]]), new Map([['a', [1]]])));\nconsole.log('sets   ', deepEqual(new Set([{ id: 1 }, { id: 2 }]), new Set([{ id: 2 }, { id: 1 }])));\n\nconst u1 = { name: 'Asha' }; u1.self = u1;\nconst u2 = { name: 'Asha' }; u2.self = u2;\nconst u3 = { name: 'Ravi' }; u3.self = u3;\nconsole.log('cycles ', deepEqual(u1, u2), deepEqual(u1, u3));", task: 'Add your own case: two arrays with `undefined` and a hole, `[undefined]` and `[,]`. What comes out, and why?' } },
      'Two simplifications to mention: map keys that are objects are compared by identity. And in sets a new memory is started for each attempt, so a cycle that goes **through a set** is not caught.',
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Comparing with `JSON.stringify`.', right: 'Wrong for key order, `NaN`, `undefined`, maps and sets, and an error for cycles.' },
      { wrong: 'Not checking whether the key exists.', right: 'A missing key also gives `undefined`. So ask `Object.hasOwn`.' },
      { wrong: 'Comparing dates by their keys.', right: 'They have none. Compare `getTime()`.' },
      { wrong: 'Remembering only visited objects.', right: 'Remember **pairs**. Otherwise differences are overlooked.' },
      { wrong: 'Deep comparison at each render in React.', right: 'Make new objects at changes, and compare with `===`.' },
      { wrong: 'Two `ArrayBuffer` objects without keys are equal.', right: 'Look inside with a `Uint8Array` and compare the bytes.' }
    ],
    say: [
      'First I ask what "equal" should mean: which types, whether there can be cycles, and whether 0 and -0 are equal. Then I begin with the cheap questions: identity, NaN, null, prototype.',
      'For objects I compare the number of keys, whether each key exists on the other side, and the values with recursion. Dates, maps and sets hide their contents, so they get their own branches.',
      'Against cycles I remember pairs before I go inside. In practice I would take `isDeepStrictEqual` or the matcher of my test tool. In React I compare references.'
    ],
    follow: [
      ['How would you show **where** the difference is?', 'Pass the path along, for example `user.address.city`, and return it together with both values.'],
      ['Why not compare hashes?', 'To calculate one, you must walk through everything as well. It is worth it only if the server already sends one, such as an `ETag`.'],
      ['`toEqual` or `toStrictEqual`?', 'I prefer the strict one. It notices a key with `undefined` and a wrong class.'],
      ['Can a deep comparison be faster than rendering?', 'Yes, if the data is small and the drawing is expensive. But measure it.'],
      ['What is the difference between shallow and deep equality?', 'Shallow compares one level with `Object.is`, so inner objects must be the same object. Deep goes into every level. React uses shallow, because it is quick and enough when changes always create new objects.']
    ],
    quiz: [
      ['Why is `{} === {}` false?', 'They are two different objects.'],
      ['Which value is not equal to itself?', '`NaN`.'],
      ['Which keys does a `Date` have?', 'None. So compare `getTime()`.'],
      ['When do you remember the pair: before or after going inside?', 'Before. Otherwise the cycle does not stop.'],
      ['What does a set of objects cost in the worst case?', 'O(n²).'],
      ['What do you use in Node?', '`isDeepStrictEqual` from `node:util`.'],
      ['Is `{ a: [] }` shallowly equal to `{ a: [] }`?', 'No. The two inner arrays are different objects.'],
      ['How do you read the content of an `ArrayBuffer`?', 'Through a typed array such as `new Uint8Array(buffer)`.']
    ],
    takeaways: [
      'First decide what equal means.',
      'Cheap questions first: identity, `NaN`, `null`, prototype.',
      'Number of keys, existence of the key, then the value.',
      'Dates, maps and sets need their own branches.',
      'Against cycles: remember pairs.',
      'Shallow equality compares one level. It is what React uses for props.',
      'Binary data has no keys: compare byte by byte.'
    ],
    figures: [
      {
        id: 'tree', viewBox: '0 0 360 230', title: 'Compare part by part',
        desc: 'Two objects with name and address. The name is equal. In the address the city differs, so the whole comparison is false.',
        caption: 'One difference deep inside is enough for "no".',
        svg: `${B(20, 8, 130, 36, 'f-blue', 'user A')}${B(210, 8, 130, 36, 'f-blue', 'user B')}${T(180, 31, '?', 'd-bold d-mid')}${L('M85 44 V66')}${L('M275 44 V66')}${B(20, 66, 130, 36, 'f-green', 'name: Asha')}${B(210, 66, 130, 36, 'f-green', 'name: Asha')}${T(180, 89, '=', 'd-bold d-mid')}${L('M85 102 V122')}${L('M275 102 V122')}${B(20, 122, 130, 36, 'f-grey', 'address')}${B(210, 122, 130, 36, 'f-grey', 'address')}${L('M85 158 V182')}${L('M275 158 V182')}${B(20, 182, 130, 36, 'f-red', 'city: Pune')}${B(210, 182, 130, 36, 'f-red', 'city: Delhi')}${T(180, 205, '≠', 'd-bold d-mid')}`
      },
      {
        id: 'partner', viewBox: '0 0 360 160', title: 'Each entry looks for a partner',
        desc: 'Set A has id 1 and id 2, set B has id 2 and id 1. Each entry finds its partner at a different place.',
        caption: 'Anyone who has found a partner is taken and no longer free.',
        svg: `${T(70, 20, 'Set A', 'd-bold d-mid')}${T(290, 20, 'Set B', 'd-bold d-mid')}${A('M120 54 L236 116')}${A('M120 118 L236 56')}${B(20, 34, 100, 40, 'f-blue', '{ id: 1 }')}${B(20, 98, 100, 40, 'f-yellow', '{ id: 2 }')}${B(240, 34, 100, 40, 'f-yellow', '{ id: 2 }')}${B(240, 98, 100, 40, 'f-blue', '{ id: 1 }')}`
      }
    ],
    steppers: [
      {
        id: 'cycle', viewBox: '0 0 360 160', title: 'A cycle comes to an end',
        desc: 'Compare u1 and u2, remember the pair. The names are equal. self leads to the same pair, so true. The result is true.',
        svg: frames([
          ['Compare u1 with u2. Remember the pair.', `${B(10, 10, 110, 44, 'f-blue', 'u1')}${B(240, 10, 110, 44, 'f-blue', 'u2')}${T(180, 37, '?', 'd-bold d-mid')}${T(10, 90, 'remembered:', 'd-bold')}${B(10, 104, 130, 40, 'f-yellow', 'u1 + u2')}`],
          ['First key: name. Both are "Asha". Equal.', `${B(10, 10, 110, 44, 'f-green', 'name', 'Asha')}${B(240, 10, 110, 44, 'f-green', 'name', 'Asha')}${T(180, 37, '=', 'd-bold d-mid')}${T(10, 90, 'remembered:', 'd-bold')}${B(10, 104, 130, 40, 'f-yellow', 'u1 + u2')}`],
          ['Second key: self. It leads to u1 and u2 again.', `${B(10, 10, 110, 44, 'f-blue', 'self', 'u1')}${B(240, 10, 110, 44, 'f-blue', 'self', 'u2')}${T(180, 37, '?', 'd-bold d-mid')}${T(10, 90, 'remembered:', 'd-bold')}${B(10, 104, 130, 40, 'f-yellow', 'u1 + u2')}`],
          ['This pair is already remembered: true. No other difference was found, so the whole answer is true.', `${B(10, 10, 110, 44, 'f-green', 'self', 'u1')}${B(240, 10, 110, 44, 'f-green', 'self', 'u2')}${T(180, 37, '=', 'd-bold d-mid')}${T(10, 90, 'remembered:', 'd-bold')}${B(10, 104, 130, 40, 'f-green', 'u1 + u2', 'known')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Three ways of comparing',
        intro: 'Choose two values. What do the three methods say?',
        markup: `<div class="demo-controls"><label>Pair <select class="tw-s"></select></label></div><div class="demo-stage"><p>===: <b class="tw-a"></b></p><p>JSON text: <b class="tw-b"></b></p><p>deepEqual: <b class="tw-c"></b></p></div><p class="demo-readout tw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const P = [['{ a: 1, b: 2 } and { b: 2, a: 1 }', 'false', 'false', 'true', 'The order of keys does not matter.'], ['{ x: NaN } and { x: NaN }', 'false', 'true', 'true', 'The text says yes only because both become null.'], ['{ x: NaN } and { x: null }', 'false', 'true', 'false', 'A wrong yes from the text.'], ['{ x: undefined } and { }', 'false', 'true', 'false', 'The key disappears from the text.'], ['Two dates: 1 January and 2 January', 'false', 'false', 'false', 'All three are right here.'], ['new Set([1]) and new Set([2])', 'false', 'true', 'false', 'Every set becomes {} in the text.'], ['The same object twice', 'true', 'true', 'true', 'Identity is the fastest answer.']];
          P.forEach((p, i) => $('.tw-s').append(new Option(p[0], i)));
          function draw() { const p = P[$('.tw-s').value || 0]; G.put($('.tw-a'), p[1]); G.put($('.tw-b'), p[2]); G.put($('.tw-c'), p[3]); G.put($('.tw-r'), p[4]); }
          $('.tw-s').addEventListener('change', draw); draw();
        },
        read: 'Look for the pairs in which the text wrongly says true.'
      },
      {
        title: 'How many comparisons?',
        intro: 'Two sets with n objects each, in exactly reversed order.',
        markup: `<div class="demo-controls"><label>n <input type="range" class="hm-n" min="1" max="1000" value="10"> <span class="hm-v"></span></label></div><div class="demo-stage"><p>Looking for a partner: <b class="hm-a"></b></p><p>With an id as the key of a Map: <b class="hm-b"></b></p></div><p class="demo-readout hm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.hm-n').value, c = n * (n + 1) / 2; $('.hm-v').textContent = n; G.put($('.hm-a'), c.toLocaleString('en')); G.put($('.hm-b'), n.toLocaleString('en')); G.put($('.hm-r'), n > 200 ? 'Here an id is really worth it.' : 'With few entries both are fast.'); }
          $('.hm-n').addEventListener('input', draw); draw();
        },
        read: 'Ten times as many entries mean about a hundred times as much work on the left.'
      }
    ],
    prereqs: [['equality-coercion', 'what `===` compares'], ['shallow-deep-copy', 'nested and shared objects'], ['big-o-basics', 'why a loop in a loop is slow']],
    related: ['equality-coercion', 'shallow-deep-copy', 'deep-clone-full', 'prototypes-classes', 'test-what'],
    staff: [
      'Compare references in the interface, and repair the place that makes equal objects again.',
      'Test deep data and shared data separately: one fills the stack, the other multiplies the work.',
      'Prefer a ready-made function, and write down the rules in which yours differs.',
      'Give data a version or an id, so that no tree has to be compared.'
    ],
    sources: [
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['ECMAScript specification: SameValueZero', 'https://tc39.es/ecma262/multipage/abstract-operations.html#sec-samevaluezero'],
      ['Node.js: util.isDeepStrictEqual', 'https://nodejs.org/api/util.html#utilisdeepstrictequalval1-val2-options'],
      ['Node.js: assert.deepStrictEqual and its comparison details', 'https://nodejs.org/api/assert.html#assertdeepstrictequalactual-expected-message'],
      ['Vitest: toEqual and toStrictEqual', 'https://vitest.dev/api/expect.html#tostrictequal'],
      ['React: memo, with the warning about deep comparisons', 'https://react.dev/reference/react/memo']
    ],
    portal: {
      good: ['Ask cheap questions first (identity, `NaN`, `null`, prototypes), then compare inside (time, entries, members) and own keys, with "does the key exist?" as a question of its own.', 'Remember **pairs** of objects against cycles. One `Set` of visited objects overlooks differences. In React, compare references instead.'],
      code: { lang: 'js', tags: ['javascript', 'algorithms', 'recursion', 'equality'], src: "import { isDeepStrictEqual } from 'node:util';\n\nisDeepStrictEqual({ a: 1, b: 2 }, { b: 2, a: 1 }); // true\nisDeepStrictEqual({ x: undefined }, {});           // false\nisDeepStrictEqual(0, -0);                          // false" }
    }
  });
})();
