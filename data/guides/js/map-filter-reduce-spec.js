(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('map-filter-reduce-spec', {
    schema: 3,
    id: 'map-filter-reduce-spec',
    track: 'js',
    order: 14,
    level: 'Medium',
    title: 'Implement Array.prototype.map, filter and reduce the way the spec does',
    concepts: ['javascript', 'arrays', 'polyfills', 'spec'],
    verified: '2026-12-29',
    goal: 'After this guide you can write `map`, `filter` and `reduce` yourself, and you know the special cases that interviewers ask about.',
    ask: ['Write `map`, `filter` and `reduce` **without the built-in ones**.', 'What do they do with **holes**, as in `[1, , 3]`?', 'What happens if the callback **changes the list** during the loop?', 'How does `reduce` know whether there was a **start value**, and what if the list is empty?'],
    plain: 'You use `map` every day. Could you write it if it did not exist?',
    start: {
      know: 'You use `map`, `filter` and `reduce`, and you can write a `for` loop.',
      need: 'The simple version is written in two minutes. The interview is about the **special cases**. "The way the spec does" means: exactly like the official description of JavaScript.'
    },
    words: [
      ['Specification', 'The official text that describes exactly how JavaScript works.'], ['Callback', 'The function that you pass in.'], ['Hole', 'A place in an array in which nothing was ever stored.'], ['Accumulator', 'The intermediate result in `reduce`.'], ['Start value', 'The second argument of `reduce`.'], ['thisArg', 'What `this` should be in the callback.'], ['Polyfill', 'Your own version for browsers in which something is missing.'],
      ['Array-like', 'Something with a length and numbered keys that is not a real array.']
    ],
    big: [
      { figure: 'three' },
      { table: { title: 'Three functions, three promises', head: ['Function', 'Gives', 'Length'], rows: [['`map`', 'a new array with changed values', 'the same'], ['`filter`', 'a new array with some of the values', 'the same or shorter'], ['`reduce`', 'one single value', 'no array at all']] } },
      'All three have the same frame: a loop that calls your function for each entry. They differ only in what they do with the answer.'
    ],
    lesson: [
      {
        title: 'map, the simple version',
        body: [
          { word: ['Callback', 'It always gets three things: the value, the place, and the whole list.'] },
          { play: { id: 'map1', title: 'Try it: a first map', wait: 100, js: "function map(list, fn) {\n  const result = [];\n  for (let i = 0; i < list.length; i++) {\n    result.push(fn(list[i], i, list));\n  }\n  return result;\n}\n\nconsole.log(map([1, 2, 3], x => x * 2).join(' '));\nconsole.log(map(['a', 'b'], (x, i) => i + x).join(' '));", task: 'Leave out `i, list` in the call of `fn`. Which line becomes wrong?' } },
          { word: ['Polyfill', 'It would put your version into `Array.prototype`, but only if the built-in one is missing.'] },
          'We write a function that takes the list as the first argument, and not `Array.prototype.myMap`. Changing the built-in types can break other code.',
          { think: { q: 'Why does `[\'1\', \'2\', \'3\'].map(parseInt)` give `[1, NaN, NaN]`?', a: 'Because `map` passes the place as the second argument, and `parseInt` takes this as the number system. So write `map(x => parseInt(x, 10))` or `map(Number)`.' } }
        ]
      },
      {
        title: 'Holes',
        body: [
          { word: ['Hole', 'In `[1, , 3]`, place 1 does not exist. This is something different from `undefined`.'] },
          { play: { id: 'hole', title: 'Try it: hole or undefined?', wait: 100, js: "const hole = [1, , 3];\nconst undef = [1, undefined, 3];\n\nconsole.log(1 in hole, 1 in undef);\n\nlet calls = 0;\nhole.map(() => calls++);\nconsole.log('calls with a hole:', calls);\n\ncalls = 0;\nundef.map(() => calls++);\nconsole.log('calls with undefined:', calls);", task: 'Print `hole[1]` and `undef[1]`. You see no difference. So how do you find the hole?' } },
          'The question is `i in list`: does place `i` exist? The built-in functions skip holes.',
          { figure: 'hole' },
          { lines: { title: 'What does each one do with a hole?', lang: 'text', rows: [
            ['map', 'Does not call your function, but **keeps** the hole in the result.'],
            ['filter', 'Leaves it out. The result has no holes.'],
            ['reduce', 'Steps over it.']
          ] } },
          { think: { q: 'Why does `map` keep the hole?', a: '`map` promises that place 5 in the result belongs to place 5 in the list. If it closed the gap, everything after it would be shifted.' } }
        ]
      },
      {
        title: 'If the list changes during the loop',
        body: [
          'What if your function appends something to the list while the loop is running? With `i < list.length` the loop would never end:',
          { play: { id: 'len', title: 'Try it: the length is read once', wait: 100, js: "const list = [1, 2, 3];\nconst result = list.map(x => {\n  list.push(x * 10);\n  return x;\n});\n\nconsole.log('result:', result.join(' '));\nconsole.log('list:  ', list.join(' '));", task: 'What would happen with our first version from step 1? (Do not try it: it would never stop.)' } },
          'So the specification reads the length **once**, before the loop. New entries are not visited. Entries that are deleted in the meantime become holes, and are skipped by `i in list`.',
          { word: ['Specification', 'It is free to read. For `map` it is only about eight steps long.'] },
          { think: { q: 'What about an entry that is **changed** before the loop gets there?', a: 'The new value is used. Only the length is remembered, not the content.' } }
        ]
      },
      {
        title: 'Reading the specification',
        body: [
          'You can look up all these rules yourself. The text looks difficult at first, but it is only a numbered list of steps. Here are the steps of `map`, in plain words:',
          { lines: { title: 'Array.prototype.map ( callback, thisArg )', lang: 'text', rows: [
            ['1. Let O be ToObject(this).', 'Turn the thing before the dot into an object. With `null` there is an error.'],
            ['2. Let len be LengthOfArrayLike(O).', 'Read `length` once. This is why new entries are not visited.'],
            ['3. If IsCallable(callback) is false, throw a TypeError.', 'Before the loop. So there is an error even with an empty list.'],
            ['4. Let A be ArraySpeciesCreate(O, len).', 'Create the result with the right length.'],
            ['5. Let k be 0. Repeat while k < len:', 'A normal loop.'],
            ['   If HasProperty(O, k) is true:', 'This is `k in list`. Holes are skipped here.'],
            ['      Call the callback with value, k, O.', 'The three arguments that you know.'],
            ['      Store the answer in A at place k.', 'At the same place, so holes stay holes.'],
            ['6. Return A.', 'Finished.']
          ] } },
          'Look at step 1 and 2 again. Nowhere does it say that `this` must be an array.',
          { word: ['Array-like', 'It is enough to have a `length` and the keys 0, 1, 2. A text has them, and a list of elements from the page too.'] },
          { play: { id: 'like', title: 'Try it', wait: 100, task: 'Run it. Then write the last line with `Array.from(like, x => x * 2)`. Which form do you find easier to read?', js: "const map = Array.prototype.map;\n\nconsole.log(map.call('abc', c => c.toUpperCase()));\n\nconst like = { length: 3, 0: 1, 2: 3 };\nconst result = map.call(like, x => x * 2);\nconsole.log(result.length, 1 in result);" } },
          'So the built-in functions can be **borrowed**. In older code you often see `[].slice.call(arguments)`. Today you use the spread or `Array.from`.',
          { think: { q: 'Which step explains why `[].map(null)` gives an error, although there is nothing to do?', a: 'Step 3. The check stands before the loop, so it does not matter how long the list is.' } }
        ]
      },
      {
        title: 'map and filter, finished',
        body: [
          { word: ['thisArg', 'The last argument: `map(fn, thisArg)`. Rarely needed, but it belongs to it. With `fn.call(thisArg, …)` it is quickly done.'] },
          { play: { id: 'fin', title: 'map and filter like the built-in ones', wait: 100, js: "function check(fn) {\n  if (typeof fn !== 'function') throw new TypeError(String(fn) + ' is not a function');\n}\n\nfunction map(list, fn, thisArg) {\n  check(fn);\n  const length = list.length;\n  const result = new Array(length);\n  for (let i = 0; i < length; i++) {\n    if (i in list) result[i] = fn.call(thisArg, list[i], i, list);\n  }\n  return result;\n}\n\nfunction filter(list, fn, thisArg) {\n  check(fn);\n  const length = list.length;\n  const result = [];\n  for (let i = 0; i < length; i++) {\n    if (i in list && fn.call(thisArg, list[i], i, list)) result.push(list[i]);\n  }\n  return result;\n}\n\nconst m = map([1, , 3], x => x * 2);\nconsole.log(m.length, 1 in m);\nconsole.log(filter([1, , 3, 4], x => x > 1).join(' '));\ntry { map([], 'oops'); } catch (e) { console.log(e.message); }", task: 'Check for yourself: compare `map([1, , 3], …)` with `[1, , 3].map(…)`.' } },
          { lines: { title: 'The three small decisions', lang: 'js', rows: [
            ['new Array(length)', 'An array with only holes. So the places that we skip remain holes.'],
            ['result.push(list[i])', '`filter` keeps the **original** value, not the answer of the function.'],
            ['check(fn)', 'Before the loop. So there is an error even for an empty list.']
          ] } },
          { think: { q: 'Must the callback of `filter` return `true` or `false`?', a: 'No, anything "truthy" is enough. That is why `filter(Boolean)` removes `0`, `\'\'` and `null`.' } }
        ]
      },
      {
        title: 'reduce and its beginning',
        body: [
          { word: ['Accumulator', 'It is handed on from round to round. What your function returns is the new intermediate result.'] },
          { stepper: 'sum' },
          { word: ['Start value', 'If it is missing, `reduce` takes the **first entry** as the beginning, and starts with the second.'] },
          'And if the list is empty **and** there is no start value? Then there is nothing with which it could begin: `TypeError`. So always give a start value.',
          { play: { id: 'red', title: 'Your own reduce', wait: 100, js: "function reduce(list, fn, ...rest) {\n  if (typeof fn !== 'function') throw new TypeError(String(fn) + ' is not a function');\n  const length = list.length;\n  let i = 0;\n  let total;\n\n  if (rest.length > 0) {\n    total = rest[0];\n  } else {\n    while (i < length && !(i in list)) i++;\n    if (i === length) throw new TypeError('Reduce of empty array with no initial value');\n    total = list[i++];\n  }\n\n  for (; i < length; i++) {\n    if (i in list) total = fn(total, list[i], i, list);\n  }\n  return total;\n}\n\nconst add = (a, b) => a + b;\nconsole.log(reduce([1, 2, 3], add));\nconsole.log(reduce([1, 2, 3], add, 10));\nconsole.log(reduce([], add, 0));\ntry { reduce([], add); } catch (e) { console.log(e.message); }", task: 'What gives `reduce([5], add)`? How often is `add` called?' } },
          { think: { q: 'Why `...rest` and `rest.length`, and not simply `start === undefined`?', a: 'Somebody can pass `undefined` on purpose as the start value. Then it counts. So you must count the arguments.' } }
        ]
      },
      {
        title: 'What they do not do',
        body: [
          'Three traps from everyday life:',
          { ordered: ['**They do not wait.** `filter(async x => …)` keeps everything, because a promise is always truthy. First `Promise.all(list.map(…))`, then `filter`.', '**They do not stop early.** If you want to stop at the first hit: `find`, `some`, `every` or `for…of`.', '**Copying in reduce is slow.** `{ ...total, [key]: x }` copies everything at every round.'] },
          { demo: 0 },
          { play: { id: 'group', title: 'Try it: build one object', wait: 100, js: "const products = [\n  { name: 'Pen', kind: 'office' },\n  { name: 'Bag', kind: 'travel' },\n  { name: 'Book', kind: 'office' }\n];\n\nconst byKind = products.reduce((groups, p) => {\n  (groups[p.kind] ??= []).push(p.name);\n  return groups;\n}, {});\n\nconsole.log(JSON.stringify(byKind));", task: 'Forget `return groups`. What does the error message say, and why?' } },
          { think: { q: 'May you change `groups` in `reduce`? Is that not forbidden?', a: 'You may. The object was made just now with `{}`, and nobody else knows it. You must not change what **others** can see.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Things that look like an array', body: [
        'The built-in functions also work with array-like things: `Array.prototype.map.call(\'abc\', …)`. With our version, `\'abc\'` causes an error, because `in` does not work with a string. `Array.from` or `Object(list)` solves this.'
      ] },
      { title: 'Subclasses', body: [
        'If you call `map` on a class of your own that extends `Array`, the result is of this class again. The rule for this is called `Symbol.species`. Mention it, but do not build it.'
      ] },
      { title: 'reduceRight', body: [
        'The same from right to left. You need it, for example, for `compose`, which applies functions from back to front.'
      ] },
      { title: 'Types in TypeScript', body: [
        '`function map<T, U>(list: readonly T[], fn: (value: T, index: number, list: readonly T[]) => U): U[]`. Two types, because the result can be something different from the input.'
      ] }
    ],
    walk: [
      'How do you prove that your version is right? Compare it with the built-in one, also in the strange cases:',
      { play: { id: 'prove', title: 'Compare with the original', wait: 100, js: "function map(list, fn, thisArg) {\n  const length = list.length;\n  const result = new Array(length);\n  for (let i = 0; i < length; i++) {\n    if (i in list) result[i] = fn.call(thisArg, list[i], i, list);\n  }\n  return result;\n}\n\nconst show = a => '[' + Array.from({ length: a.length }, (_, i) => i in a ? String(a[i]) : 'hole').join(', ') + ']';\n\nconst cases = {\n  normal: [[1, 2, 3], x => x + 1],\n  empty: [[], x => x],\n  hole: [[1, , 3], x => x],\n  undefined: [[undefined], x => typeof x],\n  position: [['a', 'b'], (x, i) => i]\n};\n\nfor (const [name, [list, fn]] of Object.entries(cases)) {\n  const mine = show(map(list, fn));\n  const real = show(list.map(fn));\n  console.log(mine === real ? 'ok   ' : 'WRONG', name, mine);\n}", task: 'Remove `i in list` and run it. Which case finds the mistake?' } },
      'In the interview, name your test cases: the empty list, one entry, a hole, `undefined`, and a wrong callback. This shows more than perfect code.',
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'A hole is the same as `undefined`.', right: 'A hole does not exist (`i in list` is false). `undefined` is a value.' },
      { wrong: '`i < list.length` in the loop.', right: 'Read the length once. Otherwise the loop may never end.' },
      { wrong: '`if (start === undefined)` in `reduce`.', right: 'Count the arguments.' },
      { wrong: '`reduce` without a start value.', right: 'With an empty list it throws an error. Always give one.' },
      { wrong: '`filter(async …)`', right: 'A promise is always truthy. First wait, then filter.' }
    ],
    say: [
      'All three have the same frame: check the callback, read the length once, and call the function for each place that exists, with value, place and list.',
      'Map starts with an array of the same length, so holes remain. Filter keeps the original values and has no holes. Reduce hands an intermediate result on from round to round.',
      'For reduce the beginning is interesting: I count the arguments. Without a start value, the first entry is the beginning, and with an empty list there is a TypeError.'
    ],
    follow: [
      ['Is a `for` loop faster than `map`?', 'Hardly noticeably. Choose what is easier to read. Only with really large amounts of data do you measure.'],
      ['How do you write `map` with `reduce`?', '`list.reduce((result, x, i) => { result.push(fn(x, i, list)); return result; }, [])`. It works, but loses the holes.'],
      ['Why should you not extend `Array.prototype`?', 'It affects all code on the page. If JavaScript later gets a function with the same name, something breaks.'],
      ['What is the difference between `map` and `forEach`?', '`map` returns a new array. `forEach` returns nothing. If you do not use the result, do not take `map`.'],
      ['Does `map` work only with arrays?', 'No. The specification only needs `length` and numbered keys. With `call` it works for a text or a list of elements too. Usually I write `Array.from`, because it is easier to read.']
    ],
    quiz: [
      ['Which three arguments does the callback get in `map`?', 'Value, place, list.'],
      ['How do you check for a hole?', '`i in list`.'],
      ['Does the result of `filter` contain holes?', 'No.'],
      ['When does `reduce` throw a `TypeError`?', 'With an empty list and no start value.'],
      ['`map` appends something to the list in each round. Is there an endless loop?', 'No, the length is read once.'],
      ['How often is the function called in `[5].reduce(add)`?', 'Not at all. The result is 5.'],
      ['Which check comes first: the type of the callback, or the loop?', 'The type of the callback. So `[].map(null)` is an error.']
    ],
    takeaways: [
      'Read the length once, ask `i in list`, pass three arguments.',
      '`map` keeps holes, `filter` closes them.',
      '`filter` keeps the value, not the answer.',
      '`reduce`: count the arguments, and always give a start value.',
      'Name the test cases: empty, hole, `undefined`, wrong callback.',
      'The specification is a numbered list. Length once, check the callback, then `k in list` for each place.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 200', title: 'One list, three results',
        desc: 'List 1 2 3 4. map times 2 gives 2 4 6 8. filter even gives 2 4. reduce sum gives 10.',
        caption: 'The same loop. Only the answer is used differently.',
        svg: `${T(8, 30, 'list', 'd-bold')}${[1, 2, 3, 4].map((n, i) => B(110 + i * 50, 8, 44, 34, 'f-grey', '' + n)).join('')}${T(8, 80, 'map ×2', 'd-bold')}${[2, 4, 6, 8].map((n, i) => B(110 + i * 50, 58, 44, 34, 'f-blue', '' + n)).join('')}${T(8, 130, 'filter even', 'd-bold')}${[2, 4].map((n, i) => B(110 + i * 50, 108, 44, 34, 'f-yellow', '' + n)).join('')}${T(8, 180, 'reduce +', 'd-bold')}${B(110, 158, 94, 34, 'f-green', '10')}`
      },
      {
        id: 'hole', viewBox: '0 0 360 180', title: 'What becomes of the hole',
        desc: 'List 1, hole, 3. map keeps the hole. filter puts 1 and 3 next to each other.',
        caption: 'The dashed box is a place that does not exist.',
        svg: `${T(8, 32, 'list', 'd-bold')}${B(110, 10, 60, 36, 'f-grey', '1')}${B(176, 10, 60, 36, 'f-grey d-dash', '')}${B(242, 10, 60, 36, 'f-grey', '3')}${T(8, 92, 'map', 'd-bold')}${B(110, 70, 60, 36, 'f-blue', '2')}${B(176, 70, 60, 36, 'f-blue d-dash', '')}${B(242, 70, 60, 36, 'f-blue', '6')}${T(8, 152, 'filter', 'd-bold')}${B(110, 130, 60, 36, 'f-yellow', '1')}${B(176, 130, 60, 36, 'f-yellow', '3')}`
      }
    ],
    steppers: [
      {
        id: 'sum', viewBox: '0 0 360 120', title: 'reduce adds 5, 3 and 2, beginning with 0',
        desc: 'Total 0. Plus 5 is 5. Plus 3 is 8. Plus 2 is 10.',
        svg: frames([
          ['The start value is 0. This is the first intermediate result.', `${[5, 3, 2].map((n, i) => B(8 + i * 56, 34, 50, 44, 'f-grey', '' + n)).join('')}${B(250, 34, 100, 44, 'f-yellow', '0', 'total')}`],
          ['fn(0, 5) gives 5.', `${[5, 3, 2].map((n, i) => B(8 + i * 56, 34, 50, 44, i === 0 ? 'f-green' : 'f-grey', '' + n)).join('')}${A('M182 56 H246')}${B(250, 34, 100, 44, 'f-yellow', '5', 'total')}`],
          ['fn(5, 3) gives 8.', `${[5, 3, 2].map((n, i) => B(8 + i * 56, 34, 50, 44, i === 1 ? 'f-green' : 'f-grey', '' + n)).join('')}${A('M182 56 H246')}${B(250, 34, 100, 44, 'f-yellow', '8', 'total')}`],
          ['fn(8, 2) gives 10. The list is at its end, so 10 is the result.', `${[5, 3, 2].map((n, i) => B(8 + i * 56, 34, 50, 44, i === 2 ? 'f-green' : 'f-grey', '' + n)).join('')}${A('M182 56 H246')}${B(250, 34, 100, 44, 'f-green', '10', 'result')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Which function fits?',
        intro: 'Choose for each task.',
        markup: `<div class="demo-stage"><b class="mf-q"></b></div><div class="demo-controls"><button type="button" data-a="map">map</button><button type="button" data-a="filter">filter</button><button type="button" data-a="reduce">reduce</button><button type="button" data-a="another">another one</button><button type="button" class="mf-n">Next</button></div><p class="demo-readout mf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['From products, make a list of their names', 'map', 'The same number, changed values.'], ['Only the products that are in stock', 'filter', 'Some of them, unchanged.'], ['The total price of the cart', 'reduce', 'One value out of many.'], ['The first product under 100', 'another', 'find stops at the first hit.'], ['Is there at least one sold-out product?', 'another', 'some gives true or false and stops early.'], ['How many products are there of each kind?', 'reduce', 'One object out of many entries. Object.groupBy helps too.']];
          let at = 0;
          function draw() { G.put($('.mf-q'), Q[at][0]); G.put($('.mf-r'), 'Task ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.mf-r'), (b.dataset.a === a ? 'Right. ' : 'Better: ' + (a === 'another' ? 'another one' : a) + '. ') + w); });
          $('.mf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: same number, fewer, or one value?'
      },
      {
        title: 'Copying in each round',
        intro: 'How many entries are copied altogether if `reduce` uses `{ ...total }`?',
        markup: `<div class="demo-controls"><label>Entries <input type="range" class="cp-n" min="10" max="5000" step="10" value="100"> <span class="cp-v"></span></label></div><div class="demo-stage"><p>With a spread: <b class="cp-a"></b> copies</p><p>With one object: <b class="cp-b"></b> entries written</p></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.cp-n').value, c = n * (n - 1) / 2; $('.cp-v').textContent = n.toLocaleString('en'); G.put($('.cp-a'), c.toLocaleString('en')); G.put($('.cp-b'), n.toLocaleString('en')); G.put($('.cp-r'), n < 300 ? 'With few entries nobody notices it.' : 'Ten times as many entries mean a hundred times as much copying.'); }
          $('.cp-n').addEventListener('input', draw); draw();
        },
        read: 'This is O(n²). It is one of the most frequent performance mistakes in reviews.'
      }
    ],
    prereqs: [['js-objects-arrays', 'what the three do'], ['js-basics', 'loops and functions'], ['array-flat-polyfill', 'another function to write yourself']],
    related: ['array-flat-polyfill', 'curry-compose-pipe', 'js-objects-arrays', 'big-o-basics', 'this-rules'],
    staff: [
      'Test a polyfill against Test262, and write down what does not pass and why.',
      'Leave out species when you promise a plain array, as the newer built-in methods do.',
      'Do not extend built-in prototypes in a product, and use a tested polyfill for what is missing.',
      'Ask in reviews what the total means after each round. If nobody can say it, write a loop.'
    ],
    sources: [
      ['ECMAScript specification: indexed collections (map, filter, reduce)', 'https://tc39.es/ecma262/multipage/indexed-collections.html'],
      ['Test262, the tests of the specification', 'https://github.com/tc39/test262'],
      ['MDN: Array.prototype.reduce()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce'],
      ['MDN: Array, empty slots and copying methods', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array'],
      ['MDN: Symbol.species', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/species'],
      ['TC39 proposal: restricting subclassing support', 'https://github.com/tc39/proposal-rm-builtin-subclassing']
    ],
    portal: { good: ['Check the callback, read the length once, skip holes with `i in list`, pass value, index, list and `thisArg`. `map` keeps holes, `filter` closes them.', '`reduce` counts its arguments: without a start value the first entry becomes the total, and an empty or hole-only list throws a `TypeError`.'], code: { lang: 'js', tags: ['javascript', 'arrays', 'polyfills'], src: 'function map(list, fn, thisArg) {\n  const length = list.length, out = new Array(length);\n  for (let i = 0; i < length; i++) {\n    if (i in list) out[i] = fn.call(thisArg, list[i], i, list);\n  }\n  return out;\n}' } },
  });
})();
