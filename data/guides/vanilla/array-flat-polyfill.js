(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('array-flat-polyfill', {
    schema: 3,
    id: 'array-flat-polyfill',
    track: 'vanilla',
    order: 3,
    level: 'Easy',
    title: 'Array.prototype.flat polyfill',
    concepts: ['js', 'arrays', 'recursion', 'polyfills'],
    verified: '2026-12-29',
    goal: 'After this guide you can write your own `flat`, first with recursion and then with a loop, and explain what a polyfill is.',
    ask: ['What does `flat` do with its **depth**, and with **holes** and things that are not arrays?', 'Write it with **recursion**, and then with a **loop** and your own stack.', 'What happens with **very deep**, **circular** and **huge** arrays?', 'How do you turn it into a **polyfill** that does no harm?'],
    plain: 'I have arrays inside an array. How do I get one simple list?',
    start: {
      know: 'You know arrays, loops and functions.',
      need: 'The new idea in this guide is recursion: a function that calls itself. Go through step 2 slowly, with a pencil. Then it is easy.'
    },
    words: [
      ['Nested', 'An array inside an array.'], ['Flatten', 'Taking the items out of the inner arrays.'], ['Depth', 'How many levels are opened.'], ['Recursion', 'A function that calls itself.'], ['Base case', 'The case in which the function does not call itself again.'], ['Call stack', 'The list of functions that are not finished yet.'], ['Hole', 'A position in an array that was never filled.'], ['Polyfill', 'Code that adds a missing function to old browsers.'],
      ['Array-like', 'An object with a length and numbered keys that is not a real array.'],
      ['Generator', 'A function that hands out values one by one and pauses in between.']
    ],
    big: [
      'JavaScript has a method that takes items out of inner arrays:',
      { figure: 'flat' },
      '`list.flat()` opens **one** level. With `list.flat(2)` it opens two, and with `list.flat(Infinity)` all of them. The original array does not change.',
      'In the interview you are asked to write this method yourself. The interviewer wants to see whether you can handle recursion, and whether you think of the special cases.'
    ],
    lesson: [
      {
        title: 'First say what it does',
        body: [
          { word: ['Nested', 'For example `[1, [2, [3]]]`. The 1 is on the first level, the 2 on the second, the 3 on the third.'] },
          { word: ['Flatten', 'The order of the items stays the same.'] },
          { word: ['Depth', 'The default is 1.'] },
          { play: { id: 'known', title: 'Try it', task: 'Use the built-in method first. Guess each result.', js: "const list = [1, [2, [3, [4]]]];\n\nconsole.log(list.flat());\nconsole.log(list.flat(2));\nconsole.log(list.flat(Infinity));\nconsole.log(list.flat(0));\nconsole.log(['ab', { length: 1 }].flat());" } },
          'The last line shows: only real arrays are opened. Texts and objects stay as they are.',
          { think: { q: 'What does `flat(0)` do?', a: 'It opens nothing. You get a copy of the array.' } }
        ]
      },
      {
        title: 'Recursion',
        body: [
          { word: ['Recursion', 'To solve a problem, the function solves a smaller problem of the same kind, by calling itself.'] },
          'How do you flatten an array? Look at each item. If it is **not** an array, put it into the result. If it **is** an array, flatten it (this is the same problem, only smaller) and put its items into the result.',
          { lines: { lang: 'js', rows: [
            ['function flatten(list, depth = 1) {', 'The default value is 1, as in the original.'],
            ['  const result = [];', 'A new array for the result.'],
            ['  for (const item of list) {', 'Look at each item.'],
            ['    if (Array.isArray(item) && depth > 0) {', 'An array, and we may still open one level?'],
            ['      result.push(...flatten(item, depth - 1));', 'Flatten it, with one level less. Put its items into the result.'],
            ['    } else {', 'Otherwise:'],
            ['      result.push(item);', 'take the item as it is.'],
            ['    }', 'The end of the decision.'],
            ['  }', 'The end of the loop.'],
            ['  return result;', 'Give back the result.'],
            ['}', 'The end.']
          ] } },
          { word: ['Base case', 'Here: the item is not an array, or `depth` is 0. Without a base case, the function would call itself for ever.'] },
          { figure: 'calls' },
          { demo: 0 },
          { play: { id: 'rec', title: 'Try it', task: 'Add `console.log(\'open\', list, \'depth\', depth);` as the first line of the function. So you see each call.', js: "function flatten(list, depth = 1) {\n  const result = [];\n  for (const item of list) {\n    if (Array.isArray(item) && depth > 0) {\n      result.push(...flatten(item, depth - 1));\n    } else {\n      result.push(item);\n    }\n  }\n  return result;\n}\n\nconsole.log(flatten([1, [2, [3]]]));\nconsole.log(flatten([1, [2, [3]]], 2));", solution: "function flatten(list, depth = 1) {\n  console.log('open', list, 'depth', depth);\n  const result = [];\n  for (const item of list) {\n    if (Array.isArray(item) && depth > 0) {\n      result.push(...flatten(item, depth - 1));\n    } else {\n      result.push(item);\n    }\n  }\n  return result;\n}\n\nconsole.log(flatten([1, [2, [3]]], 2));" } },
          { think: { q: 'What would happen with `depth` in place of `depth - 1`?', a: 'The depth would never get smaller. The function would always open all levels, no matter which depth you ask for.' } }
        ]
      },
      {
        title: 'The special cases',
        body: [
          { table: { title: 'Name these in the interview', head: ['Input', 'Result'], rows: [['`flat()` without a number', 'Depth 1'], ['`flat(Infinity)`', 'All levels. `Infinity - 1` is still `Infinity`.'], ['`flat(-1)`', 'Opens nothing'], ['`[1, , 3].flat()`', '`[1, 3]`. The hole disappears.'], ['`[undefined].flat()`', '`[undefined]`. This is not a hole.']] } },
          { word: ['Hole', '`[1, , 3]` has the length 3, but there is nothing at position 1. It is different from `undefined`, which is a value.'] },
          '`for…of` visits holes too and gives you `undefined`. `forEach` skips them. So with `forEach`, your function works exactly like the original:',
          { play: { id: 'holes', title: 'Try it', task: 'Compare the two loops. Which one behaves like `flat`?', js: "const list = [1, , 3];\n\nconst a = [];\nfor (const item of list) a.push(item);\nconsole.log(a);\n\nconst b = [];\nlist.forEach(item => b.push(item));\nconsole.log(b);\n\nconsole.log(list.flat());" } },
          { think: { q: 'Why `Array.isArray(item)` and not `item instanceof Array`?', a: '`instanceof` says false for an array from another frame. `Array.isArray` recognises every real array.' } },
          { word: ['Array-like', 'It has a `length` and the keys 0, 1, 2, but it is not an array. Examples: a text, `arguments`, a list of elements from `querySelectorAll`.'] },
          'As an **inner** value, such a thing is not opened. `flat` asks `Array.isArray`, and the answer is false. This is good: otherwise every text would fall apart into letters.',
          'As the **outer** value it works, because the method only needs `length` and the numbers:',
          { play: { id: 'like', title: 'Try it', task: 'Guess the three results. Then use `Array.from(like).flat()` for the second one. What stays the same?', js: "const like = { length: 2, 0: 'a', 1: ['b'] };\n\nconsole.log([like].flat().length);\nconsole.log(Array.prototype.flat.call(like));\nconsole.log([['ab', 'c'], 'de'].flat());" } },
          'So if a list of elements should be flattened too, turn it into an array first: `[...document.querySelectorAll(\'li\')]`.'
        ]
      },
      {
        title: 'Without recursion',
        body: [
          { word: ['Call stack', 'Each call that is not finished needs a place there. With about 10,000 calls inside each other it is full, and you get "Maximum call stack size exceeded".'] },
          'You can avoid this with a loop and a list of your own. In it you write down what still has to be done:',
          { lines: { title: 'All levels, with a stack', lang: 'js', rows: [
            ['function flattenAll(list) {', 'This version opens everything.'],
            ['  const todo = [...list];', 'A copy, so that the original stays as it is.'],
            ['  const result = [];', 'The result.'],
            ['  while (todo.length > 0) {', 'As long as there is something to do:'],
            ['    const item = todo.pop();', 'Take the **last** one. `pop` is fast.'],
            ['    if (Array.isArray(item)) todo.push(...item);', 'An array: put its items on the list.'],
            ['    else result.push(item);', 'Otherwise it is finished.'],
            ['  }', 'The end of the loop.'],
            ['  return result.reverse();', 'We worked from back to front. So turn it round at the end.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'loop', title: 'Try it', task: 'Run it. Then remove `.reverse()` and look at the order.', js: "function flattenAll(list) {\n  const todo = [...list];\n  const result = [];\n  while (todo.length > 0) {\n    const item = todo.pop();\n    if (Array.isArray(item)) todo.push(...item);\n    else result.push(item);\n  }\n  return result.reverse();\n}\n\nconsole.log(flattenAll([1, [2, [3, [4]]], 5]));" } },
          { think: { q: 'Why not take the first item with `shift()`? Then you would not have to turn it round.', a: '`shift` has to move all other items one place forward each time. With a long list this is slow. `pop` and one `reverse` at the end are faster.' } }
        ]
      },
      {
        title: 'One value at a time: a generator',
        body: [
          'Both versions build the complete result. What if you only want the first three values of a very large list? Then most of the work is for nothing.',
          { word: ['Generator', 'A function with a star, `function*`. At each `yield` it hands out a value and pauses, until somebody asks for the next one.'] },
          { lines: { lang: 'js', rows: [
            ['function* flatValues(list, depth = 1) {', 'The star makes it a generator.'],
            ['  for (const item of list) {', 'The same loop as before.'],
            ['    if (Array.isArray(item) && depth > 0) {', 'The same question.'],
            ['      yield* flatValues(item, depth - 1);', '`yield*` hands out everything that the inner generator hands out.'],
            ['    } else {', 'Otherwise:'],
            ['      yield item;', 'Hand out this one value and pause.'],
            ['    }', 'The end of the decision.'],
            ['  }', 'The end of the loop.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'gen', title: 'Try it', task: 'How many items are looked at before the loop stops? Remove the `break` and compare.', js: "function* flatValues(list, depth = 1) {\n  for (const item of list) {\n    console.log('look at', JSON.stringify(item));\n    if (Array.isArray(item) && depth > 0) yield* flatValues(item, depth - 1);\n    else yield item;\n  }\n}\n\nconst list = [1, [2, [3, 4]], 5, 6];\nlet n = 0;\n\nfor (const value of flatValues(list, Infinity)) {\n  console.log('value', value);\n  if (++n === 2) break;\n}\n\nconsole.log([...flatValues([1, [2, [3]]])].length);" } },
          'With `[...flatValues(list)]` you get a normal array again. The generator needs no memory for the result, but it is still recursive, so very deep data stays a problem.',
          { think: { q: 'This version uses `for…of`. What happens with a hole such as `[1, , 3]`?', a: 'It hands out `undefined` for the hole. The original leaves holes out. If that matters, check with `i in list`.' } }
        ]
      },
      {
        title: 'Making a polyfill',
        body: [
          { word: ['Polyfill', 'It is installed at `Array.prototype`, so that every array has the method.'] },
          { lines: { lang: 'js', rows: [
            ['if (!Array.prototype.flat) {', 'Only if the browser does not have it. Never replace the original.'],
            ["  Object.defineProperty(Array.prototype, 'flat', {", 'Creates the method on the prototype.'],
            ['    value(depth = 1) { return flatten(this, depth); },', '`this` is the array before the dot.'],
            ['    configurable: true, writable: true', 'Like the original. It does not appear in a `for…in` loop.'],
            ['  });', 'The end.'],
            ['}', 'The end.']
          ] } },
          'Why not simply `Array.prototype.flat = …`? Then the method would appear in every `for…in` loop over an array. With `defineProperty` it is hidden.',
          'Today all browsers have `flat`. So you do not need this polyfill any more. In projects, tools such as core-js add the missing ones.',
          { think: { q: 'Is it a good idea to add your own methods to `Array.prototype`, such as `list.last()`?', a: 'No. If the language later gets a method with the same name but another behaviour, websites break. Write a normal function.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How much work is it?', body: [
        'Every item is looked at once. So the work is O(n), where n is the number of all items and arrays together. If you use `result = result.concat(…)` in the loop, the result is copied again and again, and that gets slow.'
      ] },
      { title: 'push(...large) can fail', body: [
        'The spread passes every item as an argument of its own. With more than about 100,000 items, some browsers give an error. For large lists, use a loop that adds the items one by one.'
      ] },
      { title: 'An array that contains itself', body: [
        '`const a = []; a.push(a);` is allowed. With `flat(Infinity)`, the function never ends, and you get an error. If you expect such data, remember the arrays that are open at the moment in a `Set`.'
      ] },
      { title: 'flatMap', body: [
        '`list.flatMap(f)` is like `list.map(f).flat()`. It opens exactly one level. It is useful when your callback returns several items or none: return an empty array, and the item disappears.'
      ] }
    ],
    walk: [
      'This is the version that you should be able to write in an interview. It handles the depth and the holes:',
      { code: { label: 'flatten.js', lang: 'js', src: "function flatten(list, depth = 1) {\n  const result = [];\n  list.forEach(item => {\n    if (Array.isArray(item) && depth > 0) {\n      for (const x of flatten(item, depth - 1)) result.push(x);\n    } else {\n      result.push(item);\n    }\n  });\n  return result;\n}", notes: [
        '**`forEach`** skips holes, as `flat` does.',
        '**The inner loop** adds the items one by one. So it also works with very large inner arrays.',
        '**The original** is only read and never changed.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `depthOf(list)`: how many levels does an array have? `[1]` has 1, `[1, [2]]` has 2. Tip: 1 plus the largest depth of the inner arrays.', js: "function depthOf(list) {\n  \n}\n\nconsole.log(depthOf([1, 2]));\nconsole.log(depthOf([1, [2, [3]]]));\nconsole.log(depthOf([]));", solution: "function depthOf(list) {\n  let deepest = 0;\n  for (const item of list) {\n    if (Array.isArray(item)) deepest = Math.max(deepest, depthOf(item));\n  }\n  return 1 + deepest;\n}\n\nconsole.log(depthOf([1, 2]));\nconsole.log(depthOf([1, [2, [3]]]));\nconsole.log(depthOf([]));" } }
    ],
    mistakes: [
      { wrong: '`result.push(flatten(item, depth - 1))`', right: 'This adds the whole array as one item. Use the spread or a loop.' },
      { wrong: 'Forgetting `depth - 1`.', right: 'Then the function opens all levels every time.' },
      { wrong: 'Changing the original with `list.shift()`.', right: 'Work with a copy, or only read.' },
      { wrong: 'Replacing the method also in browsers that have it.', right: 'Check first: `if (!Array.prototype.flat)`.' },
      { wrong: '`list.toString().split(\',\')` as a quick trick.', right: 'All numbers become texts, and texts with a comma are divided.' },
      { wrong: 'Expecting that `flat` opens a list of elements inside an array.', right: 'It opens only real arrays. Convert it first with the spread or `Array.from`.' }
    ],
    say: [
      'flat opens inner arrays to a certain depth, by default 1, and returns a new array. It skips holes, and it opens only real arrays.',
      'I solve it with recursion. If an item is an array and the depth is larger than 0, I call the function again with depth minus 1 and add the results. Otherwise I add the item. That is the base case.',
      'For very deep data I use a loop with my own stack, because recursion can overflow the call stack. As a polyfill I add it only if it is missing, with defineProperty, so that it does not appear in loops.'
    ],
    follow: [
      ['What is the cost of your function?', 'Each item is visited once, so the time is linear. The result needs memory for all items.'],
      ['Could you use a generator?', 'Yes, with `yield*`. It gives the items one by one, so I can stop early. It is still recursive.'],
      ['How would you flatten an object?', 'That is another task. First I would ask how the keys should look, for example `user.name`, and what should happen with arrays.'],
      ['What about `reduce`?', '`list.reduce((all, x) => all.concat(x), [])` opens one level and is short. But it copies the result in every round, so it is slow with long lists.']
    ],
    quiz: [
      ['What does `[1, [2, [3]]].flat()` give?', '`[1, 2, [3]]`. Only one level is opened.'],
      ['How do you open all levels?', '`list.flat(Infinity)`.'],
      ['What is the base case in `flatten`?', 'The item is not an array, or the depth is 0.'],
      ['Which loop skips holes: `for…of` or `forEach`?', '`forEach`.'],
      ['When does recursion become a problem?', 'With very deep nesting. Then the call stack overflows.'],
      ['What does a good polyfill check first?', 'Whether the browser already has the method.'],
      ["What does `['ab', ['c']].flat()` give?", "`['ab', 'c']`. The text is array-like but not an array, so it stays whole."],
      ['What does `yield*` do?', 'It hands out all values of another generator, one after the other.']
    ],
    takeaways: [
      '`flat` opens one level by default and gives a new array.',
      'Recursion: solve the same problem for the smaller array.',
      'Every recursion needs a base case.',
      'Use `depth - 1` for the inner call.',
      'For very deep data, use a loop with your own list.',
      'A polyfill never replaces something that exists.',
      'Only real arrays are opened. Texts and other array-like things stay whole.',
      'A generator gives the values one by one, so you can stop early.'
    ],
    figures: [
      {
        id: 'flat', viewBox: '0 0 360 190', title: 'One level is opened',
        desc: 'Above the array with 1, an inner array with 2 and another inner array with 3. Below the result of flat: 1, 2 and the inner array with 3.',
        caption: 'flat() opens the green box. The yellow one inside stays closed.',
        svg: `<rect class="f-grey" x="6" y="8" width="348" height="72" rx="10"/>${B(16, 20, 48, 48, 'f-blue', '1')}<rect class="f-green" x="76" y="16" width="268" height="56" rx="8"/>${B(88, 24, 48, 40, 'f-blue', '2')}<rect class="f-yellow" x="150" y="22" width="180" height="44" rx="8"/>${B(216, 27, 48, 34, 'f-blue', '3')}${A('M180 84 V106')}${T(200, 101, 'flat()', 'd-text')}<rect class="f-grey" x="6" y="112" width="348" height="70" rx="10"/>${B(16, 123, 48, 48, 'f-blue', '1')}${B(88, 123, 48, 48, 'f-blue', '2')}<rect class="f-yellow" x="150" y="123" width="180" height="48" rx="8"/>${B(216, 130, 48, 34, 'f-blue', '3')}`
      },
      {
        id: 'calls', viewBox: '0 0 360 190', title: 'The function calls itself',
        desc: 'Three calls inside each other for the list 1, 2, 3 with depth 2. The outer one waits for the middle one, the middle one waits for the inner one.',
        caption: 'Each call waits for the one inside. Then the results go back up.',
        svg: `${B(8, 8, 220, 46, 'f-blue', '[1, [2, [3]]]', 'depth 2')}${B(48, 70, 220, 46, 'f-green', '[2, [3]]', 'depth 1')}${B(88, 132, 220, 46, 'f-yellow', '[3]', 'depth 0')}${A('M28 56 V93 H44')}${A('M68 118 V155 H84')}${T(288, 98, '[2, 3]', 'd-bold')}${T(248, 36, '[1, 2, 3]', 'd-bold')}`
      }
    ],
    demos: [
      {
        title: 'Follow the recursion',
        intro: 'The call is `flatten([1, [2, [3]], 4], 2)`. Go through it step by step.',
        markup: `<div class="demo-controls"><button type="button" class="fr-n">Next step</button><button type="button" class="fr-r">Start again</button></div><div class="demo-stage"><p>Open calls: <b class="fr-c"></b></p><p>Finished items: <b class="fr-o"></b></p></div><p class="demo-readout fr-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const S = [['depth 2', '', 'The first call begins with the whole array.'], ['depth 2', '1', '1 is not an array. Take it.'], ['depth 2, depth 1', '1', '[2, [3]] is an array, and the depth is 2. The function calls itself with depth 1.'], ['depth 2, depth 1', '1, 2', '2 is not an array. Take it.'], ['depth 2, depth 1, depth 0', '1, 2', '[3] is an array, and the depth is 1. One more call, with depth 0.'], ['depth 2, depth 1, depth 0', '1, 2, 3', '3 is not an array. Take it. This call is finished.'], ['depth 2', '1, 2, 3', 'The call with depth 1 is finished too. We are back in the first one.'], ['depth 2', '1, 2, 3, 4', '4 is not an array. Take it.'], ['none', '1, 2, 3, 4', 'Finished. The result is [1, 2, 3, 4].']];
          let at = 0;
          function draw() { const [c, o, t] = S[at]; G.put($('.fr-c'), c); G.put($('.fr-o'), o || 'none'); G.put($('.fr-t'), t); $('.fr-n').disabled = at === S.length - 1; }
          $('.fr-n').addEventListener('click', () => { at++; draw(); }); $('.fr-r').addEventListener('click', () => { at = 0; draw(); }); draw();
        },
        read: 'At most three calls are open at the same time, because there are three levels. That is what fills the call stack with very deep data.'
      }
    ],
    prereqs: [['js-basics', 'functions and loops'], ['js-objects-arrays', 'arrays and spread'], ['big-o-basics', 'why `shift` is slow'], ['prototypes-classes', 'what `Array.prototype` is']],
    related: ['deep-clone-full', 'promise-all-allsettled-polyfills', 'custom-event-emitter', 'prototypes-classes', 'big-o-basics'],
    staff: [
      'Name the differences from the specification: subclass results, `push` in place of defining a property.',
      'Put a limit on depth and size for data you do not control.',
      'Use the built-in method as the test oracle.',
      'Libraries export functions. Only applications install polyfills, once, at the start.'
    ],
    sources: [
      ['ECMAScript specification: Array.prototype.flat', 'https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.flat'],
      ['MDN: Array.prototype.flat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat'],
      ['MDN: Array.prototype.flatMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap'],
      ['Chrome for Developers: SmooshGate FAQ', 'https://developer.chrome.com/blog/smooshgate'],
      ['MDN: Generator functions', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*']
    ],
    portal: { good: ['For each existing position: if it is an array and depth is above 0, recurse with depth minus 1, else push. Default depth is 1.', 'For deep or unknown input use your own stack. As a polyfill, test first and add it non-enumerable.'], code: { lang: 'js', tags: ['js-core', 'recursion', 'polyfills'], src: 'function flatten(input, depth = 1) {\n  const result = [];\n  input.forEach(item => {\n    if (Array.isArray(item) && depth > 0) {\n      for (const x of flatten(item, depth - 1)) result.push(x);\n    } else result.push(item);\n  });\n  return result;\n}' } },
  });
})();
