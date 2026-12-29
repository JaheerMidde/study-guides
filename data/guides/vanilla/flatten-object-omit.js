(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('flatten-object-omit', {
    schema: 3,
    id: 'flatten-object-omit',
    track: 'vanilla',
    order: 18,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Flatten and unflatten an object, and remove keys at every depth',
    concepts: ['javascript', 'recursion', 'objects', 'helper', 'coding round'],
    build: { time: '35 min', needs: ['`flatten({ a: { b: 1 } })` gives `{ "a.b": 1 }`', '`unflatten` is the way back', '`deepOmit(data, keys)` removes keys at every level', 'The input is never changed'], hints: ['Hand the path down in the recursion: `prefix ? prefix + "." + key : key`.', 'A value is a branch only if it is a plain object with keys, or a non-empty array. Everything else is a leaf.', 'For `unflatten`, split the path, walk down, and create what is missing. If the next part is a number, create an array.'] },
    goal: 'After this guide you can flatten a nested object, build it up again, and remove keys at every depth, without changing the original.',
    ask: ['Which values are **branches**, and which are **leaves**?', 'What happens with **empty** objects, dates and `null`?', 'How do you know on the way back whether you need an **array** or an **object**?', 'Which **keys** are dangerous?'],
    plain: 'The server sends an address deep inside an object. The form library wants keys such as "user.address.city". How do I translate between these two forms? And how do I remove "password" everywhere before I log something?',
    start: {
      know: 'You know recursion, `Object.entries` and shallow copies.',
      need: 'All three functions are the same walk over nested data. They differ only in what they do at a leaf and at a branch. Learn the walk once.'
    },
    words: [
      ['Leaf', 'A value that is not opened any further, for example a string or a date.'], ['Branch', 'A value with parts in it: an object or an array.'], ['Path', 'The keys from the outside to a value, for example `user.address.city`.'], ['Plain object', 'An object from `{}` or from JSON, and not a `Date`, a `Map` or an instance of a class.'], ['Accumulator', 'An object that is handed through all calls and collects the result.'], ['Prototype pollution', 'An attack in which a key such as `__proto__` changes the prototype of all objects.'],
      ['Call stack', 'The list of functions that are running at the moment, one inside the other.']
    ],
    big: [
      { figure: 'forms' },
      { table: { title: 'Where do you need this?', head: ['Function', 'Use'], rows: [['`flatten`', 'form fields, translation files, CSV tables, comparing two objects'], ['`unflatten`', 'form values back into the shape of the server'], ['`deepOmit`', 'removing passwords and tokens before logging, removing `__typename` from GraphQL data']] } }
    ],
    lesson: [
      {
        title: 'Leaf or branch?',
        body: [
        { word: ['Leaf', 'The recursion stops here.'] },
        { word: ['Branch', 'The recursion goes on into each part.'] },
        { word: ['Plain object', '`typeof` says "object" for a `Date` too. If we opened it, we would find no keys, and the date would be lost.'] },
        { lines: { title: 'A check for plain objects', lang: 'js', rows: [
          ['function isPlain(value) {', 'True for `{}` and for data from JSON.'],
          ["  if (value === null || typeof value !== 'object') return false;", 'Primitives and `null` are out.'],
          ['  const proto = Object.getPrototypeOf(value);', 'To which object is it linked?'],
          ['  return proto === Object.prototype || proto === null;', 'Directly to `Object.prototype`, or to nothing. A `Date` is linked to `Date.prototype`.']
        ] } },
        { think: { q: 'Is an empty object `{}` a leaf or a branch?', a: 'Treat it as a leaf. As a branch, it would have no parts, and nothing would appear in the result. Then the way back could not restore it. The same holds for `[]`.' } }
        ]
      },
      {
        title: 'flatten',
        body: [
        { word: ['Path', 'Each call knows how it got here. It adds its own key and hands the longer path down.'] },
        { word: ['Accumulator', 'All calls write into the same `out` object. So nothing has to be merged on the way back.'] },
        { play: { id: 'flat', title: 'Try it: flatten', task: 'Add `when: new Date(0)` and `none: {}` to the user. Do they survive?', js: 'const isPlain = v => v !== null && typeof v === \'object\' &&\n  [Object.prototype, null].includes(Object.getPrototypeOf(v));\n\nfunction flatten(value, prefix = \'\', out = {}) {\n  for (const [key, part] of Object.entries(value)) {\n    const path = prefix ? prefix + \'.\' + key : key;\n    const isBranch = (isPlain(part) || Array.isArray(part)) && Object.keys(part).length > 0;\n    if (isBranch) flatten(part, path, out);\n    else out[path] = part;\n  }\n  return out;\n}\nconsole.log(flatten({ user: { name: \'Asha\', tags: [\'a\', \'b\'] }, ok: true, x: null }));' } },
        { stepper: 'path' },
        { think: { q: 'Why does the same code work for arrays?', a: '`Object.entries(["a", "b"])` gives `["0", "a"]` and `["1", "b"]`. The positions are keys. So "user.tags.0" comes out by itself.' } }
        ]
      },
      {
        title: 'Follow the recursion',
        body: [
          'Recursion is easier if you do not try to keep all levels in your head. Read it as one sentence: "For each key: if the value is a branch, let **the same function** do it, otherwise write it down."',
          { play: { id: 'steps', title: 'Try it: see each call', task: 'Add another level under `city`. How many calls are there?', js: "const isPlain = v => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;\nlet calls = 0;\nfunction flatten(value, path = '', out = {}, depth = 0) {\n  calls++;\n  console.log('  '.repeat(depth) + 'flatten at \"' + path + '\"');\n  for (const key of Object.keys(value)) {\n    const next = path ? path + '.' + key : key;\n    if (isPlain(value[key]) && Object.keys(value[key]).length) flatten(value[key], next, out, depth + 1);\n    else { out[next] = value[key]; console.log('  '.repeat(depth + 1) + next, '=', value[key]); }\n  }\n  return out;\n}\nflatten({ name: 'Asha', address: { city: { name: 'Pune' }, zip: 411001 } });\nconsole.log('calls:', calls);" } },
          { word: ['Call stack', 'While the inner call runs, the outer one waits. It remembers its own `path` and its own `key`. When the inner one is finished, the outer one goes on exactly where it stopped.'] },
          'Why is `out` passed along? All calls write into **the same** object. The other way is that each call returns its own small object and the outer one joins them with `Object.assign`. This is also right, but copies the same entries again and again.',
          'How long does it take? Each key is visited once, so O(n). How much memory? As many waiting calls as the data is **deep**, usually five or six. At some ten thousand levels the call stack would be full.',
          { think: { q: "Someone writes `path + '.' + key` without the check. What does the first key look like?", a: '".name", with a dot in front. That is why there is the question `path ? … : key`.' } }
        ]
      },
      {
        title: 'unflatten',
        body: [
        'For each path, walk down from the root. Create every missing level, and write the value at the last key.',
        { lines: { title: 'One path', lang: 'js', rows: [
          ["const keys = path.split('.');", '`"user.tags.0"` becomes `["user", "tags", "0"]`.'],
          ['let at = root;', 'We stand at the root.'],
          ['keys.forEach((key, i) => {', 'One step for each key.'],
          ['  if (i === keys.length - 1) { at[key] = value; return; }', 'The last key: write the value.'],
          ['  at[key] ??= /^\\d+$/.test(keys[i + 1]) ? [] : {};', 'Is there no level yet? If the **next** key is a number, we need an array, otherwise an object.'],
          ['  at = at[key];', 'Go one level down.']
        ] } },
        { play: { id: 'unflat', title: 'Try it: there and back', task: 'Flatten `{ 2025: "a" }` inside another object, and go back. What goes wrong?', js: 'function unflatten(flat) {\n  const root = {};\n  for (const [path, value] of Object.entries(flat)) {\n    const keys = path.split(\'.\');\n    let at = root;\n    keys.forEach((key, i) => {\n      if (i === keys.length - 1) { at[key] = value; return; }\n      at[key] ??= /^\\d+$/.test(keys[i + 1]) ? [] : {};\n      at = at[key];\n    });\n  }\n  return root;\n}\nconsole.log(unflatten({ \'user.name\': \'Asha\', \'user.tags.0\': \'a\', \'user.tags.1\': \'b\' }));\nconsole.log(unflatten({ \'rows.0.id\': 1, \'rows.1.id\': 2 }));' } },
        { think: { q: 'When is the way back not possible?', a: 'If a key itself contains a dot: `{ "a.b": 1 }` and `{ a: { b: 1 } }` give the same flat object. And an object with only numbers as keys becomes an array. So agree on the format, or write arrays as `tags[0]`.' } }
        ]
      },
      {
        title: 'When a key contains a dot',
        body: [
          'Translation files have keys such as `"error.404"`, and data have keys such as `"v1.2"`. After flattening, nobody knows any more which dots were part of a key:',
          { play: { id: 'dots', title: 'Try it: the same path twice', task: 'Change `join` to use `/`. When does this break as well?', js: "const flat = (o, p = []) => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? flat(v, [...p, k]) : [[[...p, k], v]]);\nconst join = path => path.join('.');\nconst escape = path => path.map(k => k.replaceAll('\\\\', '\\\\\\\\').replaceAll('.', '\\\\.')).join('.');\nconst data = { 'a.b': 1, a: { b: 2 } };\nconsole.log('simple: ', flat(data).map(([p, v]) => join(p) + ' = ' + v));\nconsole.log('escaped:', flat(data).map(([p, v]) => escape(p) + ' = ' + v));" } },
          'Two different values, one path: with the simple version the second one overwrites the first. There are three ways out:',
          { table: { title: 'Three solutions', head: ['Way', 'Good', 'Price'], rows: [
            ['escape the dot: `a\\.b`', 'everything can be restored', 'the reader has to know the rule'],
            ["return the path as a list: `['a', 'b']`", 'no confusion possible', 'not usable as a key of an object'],
            ['forbid dots in keys', 'simple', 'throw a clear error, do not lose data silently']
          ] } },
          'In the interview, ask: "Can keys contain a dot?" The answer is usually no. But the question shows that you think about the way back.',
          "Arrays have a similar problem. `{ 0: 'a' }` and `['a']` both give the path `0`. Many libraries write arrays as `tags[0]` for this reason. Then `unflatten` knows what it has to build.",
          { think: { q: 'Which of the three do you choose for a translation file?', a: 'Forbid dots inside a key and check it when building. Translators see simple paths, and nobody needs to learn an escaping rule.' } }
        ]
      },
      {
        title: 'Dangerous keys',
        body: [
        { word: ['Prototype pollution', 'If the paths come from outside, somebody can send `__proto__.isAdmin`. Our loop would walk to `Object.prototype` and write there. Then **every** object has `isAdmin`.'] },
        { play: { id: 'pollute', title: 'Try it: the attack', task: 'Add a check that skips the three keys `__proto__`, `constructor` and `prototype`.', js: 'function set(root, path, value) {\n  const keys = path.split(\'.\');\n  let at = root;\n  for (const key of keys.slice(0, -1)) { at[key] ??= {}; at = at[key]; }\n  at[keys.at(-1)] = value;\n}\nset({}, \'__proto__.isAdmin\', true);\nconst visitor = { name: \'guest\' };\nconsole.log(visitor.isAdmin);\ndelete Object.prototype.isAdmin;' } },
        { think: { q: 'Which two defences are there?', a: 'Refuse the three keys, or build with objects that have no prototype: `Object.create(null)`. The first one is easier to explain. Several popular libraries had exactly this hole, so an interviewer likes to hear it.' } }
        ]
      },
      {
        title: 'deepOmit',
        body: [
        'The third function returns a **copy** without certain keys. At a leaf it returns the value, at a branch it builds a new object or array.',
        { play: { id: 'omit', title: 'Try it: deepOmit', task: 'Which objects of the result are new, and which are shared with the original?', js: 'function deepOmit(value, keys) {\n  const drop = new Set(keys);\n  const copy = v => {\n    if (Array.isArray(v)) return v.map(copy);\n    if (v === null || typeof v !== \'object\' || Object.getPrototypeOf(v) !== Object.prototype) return v;\n    return Object.fromEntries(\n      Object.entries(v).filter(([key]) => !drop.has(key)).map(([key, part]) => [key, copy(part)])\n    );\n  };\n  return copy(value);\n}\nconst data = { id: 1, password: \'x\', friends: [{ id: 2, password: \'y\', since: new Date(0) }] };\nconst safe = deepOmit(data, [\'password\']);\nconsole.log(safe);\nconsole.log(data.friends[0].password);' } },
        { think: { q: 'Why a `Set` for the keys?', a: '`set.has(key)` takes the same time for 3 and for 300 keys. `array.includes` looks at each entry, and this happens for every key of the data. With three keys nobody notices it. It is a cheap habit, and it shows that you think about cost.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Comparing with flatten', body: [
        'Two flat objects are easy to compare: go through the keys of both and note what differs. The result is a list such as "user.address.city: Pune became Delhi". Audit logs and "unsaved changes" messages in forms are often built this way.'
      ] },
      { title: 'Types for paths', body: [
        'TypeScript can calculate the allowed paths with template literal types: `type Path<T> = { [K in keyof T & string]: T[K] extends object ? K | \\`${K}.${Path<T[K]>}\\` : K }[keyof T & string]`. Form libraries do this, so that a wrong field name is an error while you type. For very large types it makes the compiler slow.'
      ] },
      { title: 'Structural sharing', body: [
        '`deepOmit` creates new objects everywhere, also where nothing was removed. For a log this is fine. For state in React it would cause superfluous renders. Then return the same object if nothing in it has changed.'
      ] },
      { title: 'An iterative version', body: [
        'As with every recursion, you can keep a stack of pairs `[path, value]` instead. It protects against very deep data. The order of the keys then needs care: push the entries in reverse.'
      ] }
    ],
    walk: [
      'All three functions with the protection against dangerous keys:',
      { code: { label: 'nested.js', lang: 'js', src: 'const isPlain = v => v !== null && typeof v === \'object\' &&\n  [Object.prototype, null].includes(Object.getPrototypeOf(v));\nconst isBranch = v => (isPlain(v) || Array.isArray(v)) && Object.keys(v).length > 0;\nconst UNSAFE = new Set([\'__proto__\', \'constructor\', \'prototype\']);\n\nexport function flatten(value, prefix = \'\', out = {}) {\n  for (const [key, part] of Object.entries(value)) {\n    const path = prefix ? prefix + \'.\' + key : key;\n    if (isBranch(part)) flatten(part, path, out);\n    else out[path] = part;\n  }\n  return out;\n}\n\nexport function unflatten(flat) {\n  const root = {};\n  for (const [path, value] of Object.entries(flat)) {\n    const keys = path.split(\'.\');\n    if (keys.some(key => UNSAFE.has(key))) throw new Error(\'Unsafe path: \' + path);\n    let at = root;\n    keys.forEach((key, i) => {\n      if (i === keys.length - 1) { at[key] = value; return; }\n      at[key] ??= /^\\d+$/.test(keys[i + 1]) ? [] : {};\n      at = at[key];\n    });\n  }\n  return root;\n}\n\nexport function deepOmit(value, keys) {\n  const drop = new Set(keys);\n  const copy = v => Array.isArray(v) ? v.map(copy)\n    : isPlain(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => !drop.has(k)).map(([k, p]) => [k, copy(p)]))\n    : v;\n  return copy(value);\n}', notes: ['**`isBranch`** is the only place that decides what is opened.', '**`throw`** for an unsafe path: silently skipping it would hide an attack.', '**`Object.fromEntries`** builds an object from pairs. It is the opposite of `Object.entries`.'] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `flatten`. Test 4 checks empty objects, test 5 a date.', js: 'function flatten(value) {\n  return {};\n}\n\nconst date = new Date(0);\nconst tests = [\n  [flatten({ a: 1 }), { a: 1 }],\n  [flatten({ a: { b: { c: 1 } } }), { \'a.b.c\': 1 }],\n  [flatten({ a: [1, { b: 2 }] }), { \'a.0\': 1, \'a.1.b\': 2 }],\n  [flatten({ a: {}, b: [], c: null }), { a: {}, b: [], c: null }],\n  [flatten({ a: { d: date } }), { \'a.d\': date }]\n];\ntests.forEach(([got, want], i) => console.log(i + 1, JSON.stringify(got) === JSON.stringify(want) ? \'ok\' : \'not yet\'));', solution: 'function flatten(value, prefix = \'\', out = {}) {\n  for (const [key, part] of Object.entries(value)) {\n    const path = prefix ? prefix + \'.\' + key : key;\n    const plain = part !== null && typeof part === \'object\' && Object.getPrototypeOf(part) === Object.prototype;\n    if ((plain || Array.isArray(part)) && Object.keys(part).length > 0) flatten(part, path, out);\n    else out[path] = part;\n  }\n  return out;\n}\n\nconst date = new Date(0);\nconst tests = [\n  [flatten({ a: 1 }), { a: 1 }],\n  [flatten({ a: { b: { c: 1 } } }), { \'a.b.c\': 1 }],\n  [flatten({ a: [1, { b: 2 }] }), { \'a.0\': 1, \'a.1.b\': 2 }],\n  [flatten({ a: {}, b: [], c: null }), { a: {}, b: [], c: null }],\n  [flatten({ a: { d: date } }), { \'a.d\': date }]\n];\ntests.forEach(([got, want], i) => console.log(i + 1, JSON.stringify(got) === JSON.stringify(want) ? \'ok\' : \'not yet\'));' } }
    ],
    mistakes: [
      { wrong: 'Opening everything with `typeof "object"`.', right: '`null` throws, and a `Date` disappears. Open only plain objects and arrays.' },
      { wrong: 'Losing empty objects.', right: 'Treat them as leaves.' },
      { wrong: '`delete` on the original data.', right: 'Build a copy. Somebody else may still use the original.' },
      { wrong: 'Writing to a path from outside without a check.', right: 'Refuse `__proto__`, `constructor` and `prototype`.' },
      { wrong: 'Ignoring that a key may contain a dot.', right: 'Two values can get the same path, and one is lost. Ask, then escape or throw an error.' }
    ],
    say: [
      'All three functions are a recursive walk over nested data. I first define what a branch is: a plain object or an array that is not empty. Everything else is a leaf, including null and dates.',
      'For flatten I pass the path and an accumulator down. For unflatten I split the path, create missing levels, and choose an array if the next key is a number.',
      'I mention two limits: keys that contain a dot are ambiguous, and paths from outside can lead to prototype pollution, so I reject the unsafe keys.',
      'Nothing is mutated, and the time is linear in the number of values.'
    ],
    follow: [
      ['How would you handle a different separator?', 'As an option with "." as the default. In `unflatten`, the same one must be used. If keys can contain the separator, it has to be escaped.'],
      ['How do you remove keys by a condition, for example all `null` values?', 'I take a function instead of a list: `(key, value) => boolean`. `deepOmit(keys)` is then a special case of it.'],
      ['What about circular data?', 'The recursion would not end. I keep the current path of objects and throw an error, as `JSON.stringify` does. For data from a server it cannot happen, because JSON has no circles.'],
      ['Why not use `JSON.stringify` with a replacer for `deepOmit`?', 'It works for pure JSON data and is very short. But dates become strings, and `undefined`, `Map` and `Set` are lost. For a log this is fine, for data that I go on using it is not.'],
      ['Why can `flatten` not always be reversed?', 'Empty objects, keys with dots, and the difference between an array and an object with numbers as keys can get lost, depending on how the path is written.'],
      ['What does your recursion cost?', 'Each value is visited once, so O(n) time. The memory for waiting calls grows with the depth.']
    ],
    quiz: [
      ['`flatten({ a: { b: [5] } })` gives?', '`{ "a.b.0": 5 }`.'],
      ['Why is `{}` a leaf?', 'Otherwise it would disappear from the result.'],
      ['How does `unflatten` recognise an array?', 'The next part of the path is a number.'],
      ['Which key is dangerous in a path from outside?', '`__proto__`, and also `constructor` and `prototype`.'],
      ['What does `Object.fromEntries` do?', 'It builds an object from pairs of key and value.'],
      ['How many waiting calls are there at most in `flatten`?', 'As many as the data is deep.']
    ],
    takeaways: [
      'First decide: leaf or branch.',
      'Hand the path and the collector down.',
      'Empty objects, `null` and dates are leaves.',
      'Next key a number: array.',
      'Refuse unsafe keys.'
    ],
    figures: [
      { id: 'forms', viewBox: '0 0 360 160', title: 'Two forms of the same data', desc: 'Nested object user with name and address city; flat object with user.name and user.address.city.', caption: 'Left: good for reading and for the server. Right: good for forms, tables and comparisons.',
        svg: `${B(4, 10, 130, 34, 'f-blue', 'user')}${A('M40 46 V60')}${A('M100 46 V60')}${B(4, 62, 60, 34, 'f-green', 'name')}${B(74, 62, 66, 34, 'f-blue', 'address')}${A('M106 98 V112')}${B(74, 114, 66, 34, 'f-green', 'city')}${T(180, 70, 'flatten', 'd-dim d-small d-mid')}${A('M150 80 H210')}${A('M210 96 H150')}${T(180, 118, 'unflatten', 'd-dim d-small d-mid')}${B(216, 42, 140, 34, 'f-green', 'user.name')}${B(216, 88, 140, 34, 'f-green', 'user.address.city')}` }
    ],
    steppers: [
      { id: 'path', viewBox: '0 0 360 110', title: 'The path grows on the way down', desc: 'prefix empty, then user, then user.address, then leaf user.address.city is written.',
        svg: frames([['""', 'user', 'branch', 'The first call has no prefix. It finds the key user, and its value is a branch.'], ['"user"', 'address', 'branch', 'The second call gets the prefix "user" and finds address.'], ['"user.address"', 'city', 'leaf', 'The third call finds a string. It writes user.address.city into the shared result.']].map(([p, k, w, t]) => [t, `${B(4, 26, 138, 50, 'f-blue', 'prefix', p)}${B(154, 26, 92, 50, 'f-yellow', 'key', k)}${B(258, 26, 98, 50, w === 'leaf' ? 'f-green' : 'f-purple', w, w === 'leaf' ? 'write it' : 'call again')}`])) }
    ],
    demos: [],
    prereqs: [['deep-clone-full', 'recursion over data'], ['get-set-by-path', 'reading and writing by path'], ['shallow-deep-copy', 'copies']],
    related: ['get-set-by-path', 'deep-clone-full', 'json-stringify-polyfill', 'deep-equal', 'array-flat-polyfill'],
    staff: ['Agree on the format of the paths with the backend and the form library.', 'Remove secrets with a list of **allowed** keys if you can. A list of forbidden ones misses new fields.', 'Test with a round trip: `unflatten(flatten(x))` equals `x`.'],
    sources: [
      ['MDN: Object.entries()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries'],
      ['MDN: Object.fromEntries()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries'],
      ['MDN: Prototype pollution', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution']
    ],
    portal: { good: ['One recursive walk: branches are non-empty plain objects and arrays, everything else (including `null`, dates, `{}`) is a leaf. Pass the path and an accumulator down.', '`unflatten` creates missing levels, an array if the next key is a number. Reject `__proto__`, `constructor` and `prototype`; never mutate the input.'], code: { lang: 'js', tags: ['recursion', 'objects'], src: 'function flatten(value, prefix = \'\', out = {}) {\n  for (const [key, part] of Object.entries(value)) {\n    const path = prefix ? prefix + \'.\' + key : key;\n    const branch = (isPlain(part) || Array.isArray(part)) && Object.keys(part).length > 0;\n    if (branch) flatten(part, path, out);\n    else out[path] = part;\n  }\n  return out;\n}' } }
  });
})();
