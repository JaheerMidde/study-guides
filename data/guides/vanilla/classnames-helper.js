(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('classnames-helper', {
    schema: 3,
    id: 'classnames-helper',
    track: 'vanilla',
    order: 16,
    verified: '2026-12-29',
    level: 'Easy',
    title: 'Write the classnames helper',
    concepts: ['javascript', 'recursion', 'react', 'helper', 'coding round'],
    build: { time: '15 min', needs: ['Strings and numbers become class names', 'Falsy values are skipped', 'Objects: the key is used if the value is truthy', 'Arrays at any depth'], hints: ['Collect all class names in an array, and join them with a space at the end.', 'Go through the arguments, and decide by type: string or number, array, object.', 'For an array, call the function again with its elements.'] },
    goal: 'After this guide you can write the helper that nearly every React project uses to build a `className`, in ten lines and with all cases.',
    ask: ['Which **types** can an argument have?', 'Which values are **skipped**?', 'How do you handle arrays **within arrays**?', 'What should happen with the number **0**?'],
    plain: 'A button is sometimes active, sometimes disabled, sometimes large. Its `className` has to be put together from these conditions. How do you write a small function that does this without superfluous spaces and without the word "undefined"?',
    start: {
      know: 'You know `typeof`, `Object.keys` or `for...in`, and rest parameters.',
      need: 'It is a small exercise about types. Write down the table of inputs and outputs first. Then each row of the table becomes one line of code.'
    },
    words: [
      ['className', 'The prop in React that becomes the `class` attribute in HTML.'], ['Truthy and falsy', 'How a value counts in a condition. `false`, `0`, `""`, `null`, `undefined` and `NaN` are falsy.'], ['Rest parameter', '`...args` collects all arguments of a call in an array.'], ['Recursion', 'A function that calls itself, here for nested arrays.'], ['Utility class', 'A class with one small task, for example `p-4` in Tailwind CSS.'],
      ['Typeof', 'An operator that tells you the kind of a value as text, for example "string".']
    ],
    big: [
      { table: { title: 'Input and output', head: ['Call', 'Result'], rows: [['`cn("btn", "large")`', '"btn large"'], ['`cn("btn", { active: true, off: false })`', '"btn active"'], ['`cn("btn", null, undefined, false, "")`', '"btn"'], ['`cn(["a", ["b", { c: 1 }]])`', '"a b c"'], ['`cn()`', '""']] } },
      { figure: 'branches' }
    ],
    lesson: [
      {
        title: 'The problem without a helper',
        body: [
        { word: ['className', 'It is a single string, with a space between the names.'] },
        { play: { id: 'plain', title: 'Try it: with a template string', task: 'Look for the superfluous word and the double space. How would a third condition look?', js: 'const button = ({ active, size }) => `btn ${active && \'active\'} ${size}`;\nconsole.log(\'[\' + button({ active: true, size: \'large\' }) + \']\');\nconsole.log(\'[\' + button({ active: false }) + \']\');' } },
        { think: { q: 'Is a class called "undefined" dangerous?', a: 'It breaks nothing by itself. But it is a sign of careless work, and it appears in every snapshot test and in the DevTools. If somebody ever writes a rule for `.false`, it becomes a real mistake.' } }
        ]
      },
      {
        title: 'Strings, numbers and falsy values',
        body: [
        { word: ['Rest parameter', 'The number of arguments is open, so we collect them.'] },
        { word: ['Truthy and falsy', 'One check at the beginning removes everything that should not appear: `false`, `null`, `undefined`, `""`, `0`.'] },
        { lines: { title: 'The first version', lang: 'js', rows: [
          ['function cn(...args) {', 'Any number of arguments.'],
          ['  const names = [];', 'The result, first as a list.'],
          ['  for (const arg of args) {', 'One after the other, so the order stays.'],
          ['    if (!arg) continue;', 'Skip every falsy value.'],
          ["    if (typeof arg === 'string' || typeof arg === 'number') names.push(arg);", 'A name, or a number such as 5.'],
          ["  return names.join(' ');", '`join` puts a space only between two names. An empty list becomes "".']
        ] } },
        { think: { q: 'Why collect in an array and not add to a string?', a: 'With `result += " " + name`, there is a space at the beginning, and you have to trim it. `join` puts separators only between the elements. You use this pattern again and again: collect, then join.' } }
        ]
      },
      {
        title: 'Objects as conditions',
        body: [
        'With an object, the key is the class name, and the value is the condition.',
        { lines: { title: 'The object branch', lang: 'js', rows: [
          ["} else if (typeof arg === 'object') {", '`null` was already skipped by the falsy check above.'],
          ['  for (const key of Object.keys(arg)) {', 'All own keys, in their order.'],
          ['    if (arg[key]) names.push(key);', 'Truthy value: use the key. The value itself does not appear.']
        ] } },
        { play: { id: 'object', title: 'Try it: conditions', task: 'Set `disabled` to 0 and to "yes". Which one counts?', js: 'function cn(...args) {\n  const names = [];\n  for (const arg of args) {\n    if (!arg) continue;\n    if (typeof arg === \'string\' || typeof arg === \'number\') names.push(arg);\n    else if (typeof arg === \'object\') {\n      for (const key of Object.keys(arg)) if (arg[key]) names.push(key);\n    }\n  }\n  return names.join(\' \');\n}\nconst items = 3;\nconsole.log(cn(\'cart\', { full: items > 0, disabled: false, \'cart--large\': items }));' } },
        { think: { q: 'Why does "cart--large" stand in quotation marks?', a: 'A key without quotation marks must be a valid name, and a hyphen is not allowed in one. JavaScript would read it as a subtraction. For a variable as the key, use square brackets: `{ [styles.active]: isActive }`.' } }
        ]
      },
      {
        title: 'Arrays at any depth',
        body: [
        { word: ['Recursion', 'An array contains the same kinds of values as the arguments. So the function can simply call itself: `cn(...arg)`.'] },
        { stepper: 'nested' },
        { lines: { title: 'The array branch', lang: 'js', rows: [
          ['} else if (Array.isArray(arg)) {', 'Must stand **before** the object branch, because arrays are objects.'],
          ['  const inner = cn(...arg);', 'The result for the inner list, as a string.'],
          ['  if (inner) names.push(inner);', 'An empty list gives "", and this must not add a space.']
        ] } },
        { think: { q: 'What would happen if the object branch came first?', a: 'The keys of an array are "0", "1", "2". So `cn(["a", "b"])` would give "0 1". No error, just a wrong result. Such mistakes are found only by a test.' } }
        ]
      },
      {
        title: 'One call, step by step',
        body: [
          "Let us follow `cn('btn', { active: true, off: false }, ['a', null])` through the function. This is what you should be able to say aloud in the interview.",
          { play: { id: 'trace', title: 'Try it: watch it work', task: "Add `42` and `''` to the call. Which branch does each one take?", js: "function cn(...args) {\n  const names = [];\n  for (const arg of args) {\n    if (!arg) { console.log('skip  ', arg); continue; }\n    if (typeof arg === 'string' || typeof arg === 'number') { console.log('add   ', arg); names.push(arg); }\n    else if (Array.isArray(arg)) { console.log('array ', JSON.stringify(arg), '-> call cn again'); const inner = cn(...arg); if (inner) names.push(inner); }\n    else if (typeof arg === 'object') {\n      for (const key of Object.keys(arg)) { console.log('object', key, '=', arg[key], arg[key] ? '-> add' : '-> skip'); if (arg[key]) names.push(key); }\n    }\n  }\n  return names.join(' ');\n}\nconsole.log('result:', JSON.stringify(cn('btn', { active: true, off: false }, ['a', null])));" } },
          { word: ['Typeof', '`typeof x` gives one of a few fixed words: "string", "number", "boolean", "undefined", "object", "function" and two rarer ones.'] },
          'Two of its answers surprise beginners, and both matter here:',
          { table: { title: 'Two surprises', head: ['Value', '`typeof` says', 'So'], rows: [
            ['`null`', '"object"', 'the check `if (!arg)` must come first. Otherwise `Object.keys(null)` throws an error.'],
            ['`[]`', '"object"', 'the array branch must come before the object branch.']
          ] } },
          'So the order of the branches is not a matter of taste. First throw away everything falsy, then simple values, then arrays, then objects. If you can explain why, you have understood the function.',
          "What about `true`? `cn(true)` gives an empty text, because `true` fits no branch. That is what we want: in `cond && 'active'` the result can be `false`, and in `cond || 'x'` it can be `true`. Neither is a class name.",
          { think: { q: '`cn(0)` gives an empty text, but `cn(1)` gives "1". Is this a mistake?', a: 'It follows from "skip everything falsy". A class called "0" makes no sense, so nobody is bothered. The well-known libraries behave in the same way.' } }
        ]
      },
      {
        title: 'In a component',
        body: [
        { code: { label: 'Button.jsx', lang: 'jsx', src: 'function Button({ active, size = \'medium\', className, ...rest }) {\n  return (\n    <button\n      {...rest}\n      className={cn(\'btn\', \'btn--\' + size, { \'btn--active\': active }, className)}\n    />\n  );\n}', notes: ['**`className` last:** the user of the component can add a class. If it is missing, `undefined` is skipped.', '**`{...rest}` first**, so that it cannot overwrite our `className`.'] } },
        { word: ['Utility class', 'With Tailwind there is one more question: what if `p-2` and `p-4` are both in the list?'] },
        'The order in the `class` attribute has no meaning for the browser. The rule that comes later in the **CSS file** wins. So a second helper, `tailwind-merge`, removes the earlier of two conflicting classes. Many projects combine both and call the result `cn`.',
        { think: { q: 'Should `cn("a", "a")` give "a a" or "a"?', a: 'The usual library keeps both, because the browser ignores the repetition. Removing duplicates costs time in every render. Ask the interviewer. With a `Set` instead of an array it is one word more.' } }
        ]
      },
      {
        title: 'Tests: which cases do you name?',
        body: [
          'After writing it, the interviewer asks: "How do you test it?" Do not try random calls. Go through the **branches** and add the edges:',
          { play: { id: 'tests', title: 'Try it: a small table of tests', task: 'Break the function: remove the check `if (inner)`. Which test turns red?', js: "function cn(...args) {\n  const names = [];\n  for (const arg of args) {\n    if (!arg) continue;\n    if (typeof arg === 'string' || typeof arg === 'number') names.push(arg);\n    else if (Array.isArray(arg)) { const inner = cn(...arg); if (inner) names.push(inner); }\n    else if (typeof arg === 'object') for (const key of Object.keys(arg)) if (arg[key]) names.push(key);\n  }\n  return names.join(' ');\n}\nconst cases = [\n  ['nothing', [], ''],\n  ['falsy values', [null, undefined, false, 0, ''], ''],\n  ['object', [{ a: 1, b: 0 }], 'a'],\n  ['empty array in between', ['a', [], 'b'], 'a b'],\n  ['deep', [['a', ['b', [{ c: true }]]]], 'a b c'],\n  ['same name twice', ['a', 'a'], 'a a'],\n];\nfor (const [name, args, want] of cases) console.log(cn(...args) === want ? 'ok   ' : 'WRONG', name.padEnd(24), JSON.stringify(cn(...args)));" } },
          'The test "empty array in between" is the clever one. Without the check for an empty `inner`, two spaces appear in the middle. The browser does not mind, but every test that compares texts does.',
          'How long does the function take? It looks at each value once, however deep it lies. So the time grows with the number of values. This is called O(n), and it cannot be quicker, since every value has to be looked at.',
          { think: { q: 'The interviewer asks for a version without recursion. What do you do?', a: 'First flatten: `args.flat(Infinity)` makes one flat list out of all nested arrays. After that one loop is enough.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Does it have to be fast?', body: [
        'The function runs in every render of every component. The popular library `clsx` therefore builds the string directly and avoids arrays. For 1,000 calls the difference is well below a millisecond. So readable code is right here, and you may say why.'
      ] },
      { title: 'A typed version', body: [
        'In TypeScript, the argument type is recursive: `type ClassValue = string | number | boolean | null | undefined | ClassValue[] | Record<string, unknown>`. The type refers to itself, exactly as the function calls itself.'
      ] },
      { title: 'Objects with toString', body: [
        'The original `classnames` library has one more case: if an object has its own `toString` method, its result is used. It is needed for CSS-in-JS libraries whose styles are objects. You need not build it, but you can mention it.'
      ] },
      { title: 'Keys with several classes', body: [
        '`{ "p-4 bg-blue": active }` works by itself. The key is taken as it is, and it contains a space. So one condition can switch several classes.'
      ] }
    ],
    walk: [
      'The finished helper:',
      { code: { label: 'cn.js', lang: 'js', src: 'export function cn(...args) {\n  const names = [];\n  for (const arg of args) {\n    if (!arg) continue;\n    if (typeof arg === \'string\' || typeof arg === \'number\') {\n      names.push(arg);\n    } else if (Array.isArray(arg)) {\n      const inner = cn(...arg);\n      if (inner) names.push(inner);\n    } else if (typeof arg === \'object\') {\n      for (const key of Object.keys(arg)) {\n        if (arg[key]) names.push(key);\n      }\n    }\n  }\n  return names.join(\' \');\n}', notes: ['**One branch per row** of the table. A function or `true` matches no branch and is ignored.', '**`Array.isArray` before `typeof "object"`.**', '**Time:** each value is looked at once.'] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `cn` without looking. All seven tests should say ok.', js: 'function cn(...args) {\n  return \'\';\n}\n\nconst tests = [\n  [cn(\'a\', \'b\'), \'a b\'],\n  [cn(\'a\', { b: true, c: false }), \'a b\'],\n  [cn(\'a\', null, undefined, false, 0, \'\'), \'a\'],\n  [cn([\'a\', [\'b\', { c: 1 }]]), \'a b c\'],\n  [cn([], {}, \'a\'), \'a\'],\n  [cn(5, true), \'5\'],\n  [cn(), \'\']\n];\ntests.forEach(([got, want], i) => console.log(i + 1, got === want ? \'ok\' : \'got "\' + got + \'"\'));', solution: 'function cn(...args) {\n  const names = [];\n  for (const arg of args) {\n    if (!arg) continue;\n    if (typeof arg === \'string\' || typeof arg === \'number\') names.push(arg);\n    else if (Array.isArray(arg)) { const inner = cn(...arg); if (inner) names.push(inner); }\n    else if (typeof arg === \'object\') for (const key of Object.keys(arg)) if (arg[key]) names.push(key);\n  }\n  return names.join(\' \');\n}\n\nconst tests = [\n  [cn(\'a\', \'b\'), \'a b\'],\n  [cn(\'a\', { b: true, c: false }), \'a b\'],\n  [cn(\'a\', null, undefined, false, 0, \'\'), \'a\'],\n  [cn([\'a\', [\'b\', { c: 1 }]]), \'a b c\'],\n  [cn([], {}, \'a\'), \'a\'],\n  [cn(5, true), \'5\'],\n  [cn(), \'\']\n];\ntests.forEach(([got, want], i) => console.log(i + 1, got === want ? \'ok\' : \'got "\' + got + \'"\'));' } }
    ],
    mistakes: [
      { wrong: 'The object branch before the array branch.', right: 'Arrays first, or their positions become class names.' },
      { wrong: 'Pushing the result of an empty inner list.', right: 'Check it, or a double space appears.' },
      { wrong: '`arg.flat()` for nested arrays.', right: '`flat()` goes one level deep. Use recursion, or `flat(Infinity)`.' },
      { wrong: 'Hoping that the last class in the attribute wins.', right: 'The order in the CSS file decides, if the specificity is equal.' }
    ],
    say: [
      'I collect the names in an array and join them with a space, so I never have to trim. Falsy values are skipped first.',
      'Then one branch per type: strings and numbers are pushed, arrays go through the same function recursively, and for objects I push every key with a truthy value. The array check comes before the object check.',
      'It does not resolve conflicts between utility classes. For Tailwind I would combine it with tailwind-merge.'
    ],
    follow: [
      ['How would you avoid the recursion?', 'With `args.flat(Infinity)` at the beginning. Then only strings, numbers and objects are left. It is shorter, and it creates one more array.'],
      ['How do you test it?', 'With a table of inputs and expected outputs, as in the exercise. In Vitest that is `test.each`. Empty lists and falsy values are the rows that find mistakes.'],
      ['Why not write the conditions directly in the template string?', 'With one condition that is fine. With three, nobody can read it, and each condition needs its own empty alternative: `active ? "active" : ""`.'],
      ['What about CSS Modules?', 'The names come from an object: `cn(styles.btn, { [styles.active]: active })`. The square brackets make a computed key. The helper itself does not change.'],
      ['Why does the falsy check come first?', 'Because `typeof null` is "object". Without the check, `Object.keys(null)` would throw an error.'],
      ['Can you write it without recursion?', 'Yes: `args.flat(Infinity)` flattens all arrays, then a single loop handles strings and objects.']
    ],
    quiz: [
      ['`cn("a", 0, "b")` gives?', '"a b". Zero is falsy.'],
      ['`cn({ a: "no" })` gives?', '"a". A non-empty string is truthy.'],
      ['Why is `null` no problem in the object branch?', 'It was skipped by `if (!arg) continue`.'],
      ['What does `[].join(" ")` give?', 'The empty string.'],
      ['Which class wins if two have the same specificity?', 'The one that comes later in the CSS, not in the attribute.'],
      ['What does `typeof []` give, and why does it matter here?', '"object". So arrays have to be checked before objects.']
    ],
    takeaways: [
      'Write the table first.',
      'Collect in an array, then `join`.',
      'Falsy first, arrays before objects.',
      'The function calls itself for arrays.',
      'Conflicts are not its task.'
    ],
    figures: [
      { id: 'branches', viewBox: '0 0 360 210', title: 'One question after the other', desc: 'Falsy: skip. String or number: push. Array: call again. Object: push keys with truthy value.', caption: 'The order of the questions matters. An array would also answer yes to the last one.',
        svg: `${[['falsy?', 'skip it'], ['string or number?', 'use it'], ['array?', 'call cn again'], ['object?', 'use the true keys']].map(([a, b], i) => B(4, 6 + i * 50, 150, 40, 'f-yellow', a) + A(`M156 ${26 + i * 50} H176`) + B(180, 6 + i * 50, 176, 40, i ? 'f-green' : 'f-grey', b)).join('')}` }
    ],
    steppers: [
      { id: 'nested', viewBox: '0 0 360 120', title: 'cn("a", ["b", ["c"]])', desc: 'a is pushed; the array calls cn; the inner array calls cn; results are joined.',
        svg: frames([['a', '', '', 'The first argument is a string. It is pushed.'], ['a', '"b", ["c"]', '', 'The second one is an array. cn calls itself with its elements.'], ['a', '"b", ["c"]', '"c"', 'In it there is another array. One more call.'], ['a', 'b c', '', 'The inner call returns "c", and the middle one joins "b c".'], ['a b c', '', '', 'The outer call pushes "b c" and joins everything.']].map(([a, b, c, t]) => [t, `${B(4, 34, 100, 46, 'f-green', a)}${b ? A('M106 57 H122') + B(126, 34, 116, 46, 'f-yellow', b) : ''}${c ? A('M244 57 H260') + B(264, 34, 90, 46, 'f-blue', c) : ''}`])) }
    ],
    demos: [],
    prereqs: [['js-objects-arrays', 'objects and arrays'], ['array-flat-polyfill', 'nested arrays and recursion'], ['equality-coercion', 'truthy and falsy']],
    related: ['array-flat-polyfill', 'lodash-style-helpers', 'styling-approaches', 'json-stringify-polyfill'],
    staff: ['Agree on one helper in the design system, and not on three.', 'Decide who may add classes from outside: it is part of the API of a component.', 'If a component needs more than four conditions, use named variants.'],
    sources: [
      ['classnames on GitHub', 'https://github.com/JedWatson/classnames'],
      ['clsx on GitHub', 'https://github.com/lukeed/clsx'],
      ['MDN: class attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/class']
    ],
    portal: { good: ['Collect names in an array and `join(" ")`. Skip falsy values, push strings and numbers, recurse into arrays, push object keys with a truthy value.', 'Check arrays before objects. Conflicting utility classes need a merge helper, because the order in the attribute does not decide.'], code: { lang: 'js', tags: ['helper', 'recursion'], src: 'function cn(...args) {\n  const names = [];\n  for (const arg of args.flat(Infinity)) {\n    if (!arg) continue;\n    if (typeof arg === \'string\' || typeof arg === \'number\') names.push(arg);\n    else if (typeof arg === \'object\')\n      for (const key of Object.keys(arg)) if (arg[key]) names.push(key);\n  }\n  return names.join(\' \');\n}' } }
  });
})();
