(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('json-stringify-polyfill', {
    schema: 3,
    id: 'json-stringify-polyfill',
    track: 'vanilla',
    order: 15,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Write JSON.stringify yourself',
    concepts: ['javascript', 'recursion', 'json', 'polyfill', 'coding round'],
    build: { time: '40 min', needs: ['Strings, numbers, booleans and `null`', 'Arrays and objects at any depth', '`undefined`, functions and symbols as the real one treats them', '`toJSON`, and an error for circular references'], hints: ['Write a recursive function with one branch per type. Primitives come first.', 'In an object, a key with `undefined` or a function is left out. In an array, it becomes `null`.', 'Keep the objects of the current path in an array or a `Set`. If an object is already in it, the reference is circular.'] },
    goal: 'After this guide you can write `JSON.stringify` with recursion, and say what happens to every type of value.',
    ask: ['What does **each type** become in JSON?', 'What is the difference between `undefined` in an **object** and in an **array**?', 'Which characters in a string must be **escaped**?', 'How do you notice a **circular** reference?'],
    plain: 'Turn a JavaScript value into a text that a server can read. The easy cases take five minutes. What about dates, `undefined`, quotation marks inside a text, and an object that contains itself?',
    start: {
      know: 'You know recursion, `typeof`, `Object.keys` and `join`.',
      need: 'The function has the same shape as the data. A value is either simple, or a list, or an object. For lists and objects, the function calls itself for each part and joins the results.'
    },
    words: [
      ['JSON', 'JavaScript Object Notation: a text format for data. It knows strings, numbers, booleans, `null`, arrays and objects.'], ['Serialise', 'Turn a value in memory into a text that can be sent or stored.'], ['Recursion', 'A function that calls itself for a smaller part of the problem.'], ['Base case', 'A case that is answered directly, without another call. It ends the recursion.'], ['Escape', 'Write a special character in another form, so that it does not end the string: `\\"`.'], ['toJSON', 'A method with which an object decides itself how it is serialised.'], ['Circular reference', 'An object that contains itself, directly or through other objects.'], ['Replacer', 'The second argument of `JSON.stringify`. It can change or drop values.'],
      ['Indentation', 'Spaces at the beginning of a line that show how deep something lies.']
    ],
    big: [
      { table: { title: 'What becomes what?', head: ['Value', 'Alone', 'In an object', 'In an array'], rows: [['`"a"`, `5`, `true`, `null`', 'as text', 'as text', 'as text'], ['`undefined`, function, symbol', '`undefined`', 'the key is left out', '`null`'], ['`NaN`, `Infinity`', '`"null"`', '`null`', '`null`'], ['`Date`', 'ISO text', 'ISO text', 'ISO text'], ['`Map`, `Set`', '`"{}"`', '`{}`', '`{}`'], ['`BigInt`', 'TypeError', 'TypeError', 'TypeError']] } },
      { figure: 'tree' }
    ],
    lesson: [
      {
        title: 'Simple values',
        body: [
        { word: ['JSON', 'A string always stands in **double** quotation marks. There are no comments, no trailing commas and no `undefined`.'] },
        { word: ['Serialise', 'The result is always one string, also for the number 5: it becomes "5".'] },
        { word: ['Base case', 'We begin with the values that need no further call.'] },
        { play: { id: 'simple', title: 'Try it: the simple types', task: 'What does the real `JSON.stringify` give for `undefined`? Compare the type, not only the output.', js: 'function stringify(value) {\n  if (value === null) return \'null\';\n  if (typeof value === \'number\') return Number.isFinite(value) ? String(value) : \'null\';\n  if (typeof value === \'boolean\') return String(value);\n  if (typeof value === \'string\') return \'"\' + value + \'"\';\n  return undefined;\n}\nconsole.log(stringify(\'Asha\'), stringify(5), stringify(true), stringify(null));\nconsole.log(stringify(NaN), stringify(undefined), stringify(() => 1));\nconsole.log(stringify(-0), JSON.stringify(-0));' } },
        { think: { q: 'Why is `null` checked before `typeof`?', a: '`typeof null` gives "object". Without the first line, `null` would later be treated as an object, and `Object.keys(null)` throws an error. This is the most frequent mistake in this task.' } }
        ]
      },
      {
        title: 'Strings must be escaped',
        body: [
        { word: ['Escape', 'If the text contains a quotation mark, it would end the JSON string too early. So a backslash is written before it.'] },
        { lines: { title: 'What must be escaped', lang: 'js', rows: [
          ['\'"\'', 'The quotation mark becomes `\\"`.'],
          ["'\\\\'", 'The backslash itself becomes two backslashes.'],
          ["'\\n', '\\t', '\\r', '\\b', '\\f'", 'Line break, tab and others have short forms.'],
          ['all other characters below code 32', 'They become `\\u` and four digits in base 16, for example `\\u0007`.']
        ] } },
        { play: { id: 'quote', title: 'Try it: quote', task: 'Remove the line with `replace`, and let `JSON.parse` read the result.', js: 'const short = { \'"\': \'\\\\"\', \'\\\\\': \'\\\\\\\\\', \'\\n\': \'\\\\n\', \'\\r\': \'\\\\r\', \'\\t\': \'\\\\t\', \'\\b\': \'\\\\b\', \'\\f\': \'\\\\f\' };\nfunction quote(text) {\n  const safe = text.replace(/["\\\\\\u0000-\\u001f]/g, c =>\n    short[c] ?? \'\\\\u\' + c.charCodeAt(0).toString(16).padStart(4, \'0\'));\n  return \'"\' + safe + \'"\';\n}\nconst text = \'She said "hi"\\nand left\';\nconsole.log(quote(text));\nconsole.log(JSON.parse(quote(text)) === text, quote(text) === JSON.stringify(text));' } },
        { think: { q: 'In an interview you have 30 minutes. Do you write this first?', a: 'No. Say that strings need escaping, write a function `quote` with a simple version, and go on with arrays and objects. Come back if there is time. The recursion shows more than the table of characters.' } }
        ]
      },
      {
        title: 'Arrays and objects',
        body: [
        { word: ['Recursion', 'Each element can be of any type again. So we call `stringify` for each one, and need not know how deep it goes.'] },
        { stepper: 'calls' },
        { lines: { title: 'The two recursive branches', lang: 'js', rows: [
          ['if (Array.isArray(value)) {', 'Before the objects, because an array is one as well.'],
          ["  return '[' + value.map(v => stringify(v) ?? 'null').join(',') + ']';", 'If the result is `undefined`, the position must not disappear. So `null` is written.'],
          ['const parts = [];', 'For an object, we collect the pairs.'],
          ['for (const key of Object.keys(value)) {', 'Own enumerable string keys. Symbols as keys are skipped.'],
          ['  const text = stringify(value[key]);', 'The recursive call.'],
          ["  if (text !== undefined) parts.push(quote(key) + ':' + text);", 'Without a text, the whole pair is left out.'],
          ["return '{' + parts.join(',') + '}';", '`join` puts commas only **between** the parts, so there is none too many.']
        ] } },
        { think: { q: 'Why is `undefined` treated differently in an array and in an object?', a: 'In an array, the position has a meaning. If the second of three elements disappeared, the third would become the second. In an object, the key names the value, so a missing key harms nobody.' } }
        ]
      },
      {
        title: 'From one object to one text: the trace',
        body: [
          "What does `stringify({ name: 'Asha', tags: ['a', undefined] })` do, step by step? If you can say this aloud, you have understood the recursion.",
          { play: { id: 'trace', title: 'Try it: each call and its answer', task: 'Add `age: NaN` and `greet() {}`. What does each call return?', js: "let depth = 0;\nfunction stringify(value) {\n  const pad = '  '.repeat(depth);\n  const say = result => { console.log(pad + '=>', result); return result; };\n  console.log(pad + 'stringify', typeof value === 'object' && value ? (Array.isArray(value) ? 'array' : 'object') : String(value));\n  if (value === null) return say('null');\n  if (typeof value === 'string') return say('\"' + value + '\"');\n  if (typeof value === 'number') return say(Number.isFinite(value) ? String(value) : 'null');\n  if (typeof value === 'boolean') return say(String(value));\n  if (typeof value !== 'object') return say(undefined);\n  depth++;\n  const result = Array.isArray(value)\n    ? '[' + value.map(v => stringify(v) ?? 'null').join(',') + ']'\n    : '{' + Object.keys(value).map(k => [k, stringify(value[k])]).filter(([, t]) => t !== undefined).map(([k, t]) => `\"${k}\":${t}`).join(',') + '}';\n  depth--;\n  return say(result);\n}\nstringify({ name: 'Asha', tags: ['a', undefined] });" } },
          'Every call returns a **finished text**, or `undefined` for "there is nothing". The outer call only joins these texts with commas. It does not need to know what is inside them.',
          "Why join with `join(',')` and not add a comma after each part? With adding, there is one comma too many at the end, and `JSON.parse` refuses this. `join` only puts commas **between** parts.",
          'How long does it take? Each value is visited once. Joining the texts copies them again on each level, so very deep data costs a bit more. Nobody notices this with normal data.',
          { think: { q: 'In an object, `undefined` is left out. How does the outer call know that it should leave it out?', a: 'The inner call returns the value `undefined` and not the text "undefined". The filter removes such pairs.' } }
        ]
      },
      {
        title: 'toJSON and dates',
        body: [
        { word: ['toJSON', 'If an object has this method, its result is serialised instead of the object. `Date` has one: it returns the ISO text.'] },
        { play: { id: 'tojson', title: 'Try it: toJSON', task: 'Let `toJSON` of the money return a string such as "5 INR".', js: 'const order = {\n  when: new Date(0),\n  price: { amount: 5, currency: \'INR\', toJSON() { return { amount: this.amount }; } }\n};\nconsole.log(JSON.stringify(order));\nconsole.log(typeof JSON.parse(JSON.stringify(order)).when);\nconsole.log(JSON.stringify({ m: new Map([[\'a\', 1]]), s: new Set([1]) }));' } },
        'So the call of `toJSON` must come first, before the type is checked. A `Map` has no own enumerable keys and no `toJSON`, so it becomes an empty object. Convert it before: `[...map]` or `Object.fromEntries(map)`.',
        { word: ['Replacer', 'As a function, it is called for every pair as `(key, value)`, and its result is serialised. Return `undefined` to drop the pair. As an array, it is a list of allowed keys.'] },
        { think: { q: 'You send a date to the server and read it back. Is it the same?', a: 'No. It comes back as a string. `JSON.parse` cannot know that this text was a date. Convert it at the border: `new Date(data.when)`, or let a schema such as Zod do it. Zod is a library that checks and converts data.' } }
        ]
      },
      {
        title: 'Circular references',
        body: [
        { word: ['Circular reference', 'For example a child that knows its parent, while the parent has a list of children. The recursion would never end, and the call stack would overflow.'] },
        { lines: { title: 'Remember the path', lang: 'js', rows: [
          ['if (path.includes(value)) {', '`path` holds all objects **around** the current one.'],
          ["  throw new TypeError('Converting circular structure to JSON');", 'The built-in one also throws a `TypeError`.'],
          ['path.push(value);', 'Before its parts are visited.'],
          ['// … the recursive calls', 'They see this object in the path.'],
          ['path.pop();', 'Afterwards it is no longer around anything.']
        ] } },
        { play: { id: 'circular', title: 'Try it: twice is not circular', task: 'What is the difference between the two objects?', js: 'const address = { city: \'Pune\' };\nconst twice = { home: address, work: address };\nconsole.log(JSON.stringify(twice));\n\nconst node = { id: 1 };\nnode.self = node;\ntry { JSON.stringify(node); } catch (error) { console.log(error.name); }' } },
        { think: { q: 'Why is a simple `Set` of all visited objects wrong?', a: 'It would report `twice` as circular, because `address` appears two times. The same object **side by side** is allowed. Only the same object **inside itself** is a circle. So an object must be removed again when we leave it.' } }
        ]
      },
      {
        title: 'Readable output: the third argument',
        body: [
          '`JSON.stringify(data, null, 2)` puts each entry on its own line. This is often the follow-up task, and it is a good exercise: what has to be **passed down** in the recursion?',
          { word: ['Indentation', 'Each level gets two spaces more than the one above. So each call has to know how deep it is.'] },
          { play: { id: 'pretty', title: 'Try it: with line breaks', task: "Hand in `'\\t'` instead of `'  '`. What do you have to change for this?", js: "function pretty(value, space = '  ', indent = '') {\n  if (value === null || typeof value !== 'object') return JSON.stringify(value);\n  const inner = indent + space;                                     // one level deeper\n  const isArray = Array.isArray(value);\n  const parts = isArray\n    ? value.map(v => pretty(v, space, inner) ?? 'null')\n    : Object.keys(value).filter(k => value[k] !== undefined).map(k => JSON.stringify(k) + ': ' + pretty(value[k], space, inner));\n  const [open, close] = isArray ? '[]' : '{}';\n  if (!parts.length) return open + close;                           // empty: no line break\n  return open + '\\n' + inner + parts.join(',\\n' + inner) + '\\n' + indent + close;\n}\nconst data = { name: 'Asha', tags: ['a', 'b'], empty: [], address: { city: 'Pune' } };\nconsole.log(pretty(data));\nconsole.log('same as the real one:', pretty(data) === JSON.stringify(data, null, 2));" } },
          'Look at the two different indentations. The parts stand one level deeper (`inner`), but the closing bracket stands at the old level (`indent`). Mixing up these two is the most common mistake here.',
          'The comparison in the last line is the best test there is: the real function is available, so let it check yours. Try it with ten different values, including empty ones.',
          'Another useful follow-up is `JSON.parse`. It is a larger task: you read the text character by character and build the values. Say that you know the idea, a function for each kind of value and one shared position in the text. You will rarely be asked to write all of it in 45 minutes.',
          { think: { q: 'Why compare with the real function and not with texts written by hand?', a: 'You save yourself the work of writing expected texts, and you cannot make a mistake in them. This works whenever you rebuild something that already exists.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The replacer', body: [
        'The order matters: `toJSON` runs first, then the replacer gets its result. So a date arrives in the replacer as a string already.',
        'A common use is to keep secrets out of a log: `JSON.stringify(user, (key, value) => key === "password" ? undefined : value)`.'
      ] },
      { title: 'The third argument', body: [
        '`JSON.stringify(data, null, 2)` indents with two spaces. To build it, hand the current depth down in the recursion. Before each part write a line break and `depth * 2` spaces. An empty array or object stays on one line.'
      ] },
      { title: 'Keys and their order', body: [
        'The order is that of `Object.keys`: whole numbers first, then the others as they were created. So `{a, b}` and `{b, a}` give different texts although they mean the same. That is why comparing two objects by their JSON text is unreliable, and why a cache key needs sorted keys.'
      ] },
      { title: 'Very deep data', body: [
        'Each level needs one frame on the call stack. With some ten thousand levels, it overflows: "Maximum call stack size exceeded". The built-in version has the same limit. Real data are almost never deeper than twenty levels, but a list that is linked with `next` can be.'
      ] }
    ],
    walk: [
      'The whole function. The order of the branches is important:',
      { code: { label: 'stringify.js', lang: 'js', src: 'const short = { \'"\': \'\\\\"\', \'\\\\\': \'\\\\\\\\\', \'\\n\': \'\\\\n\', \'\\r\': \'\\\\r\', \'\\t\': \'\\\\t\', \'\\b\': \'\\\\b\', \'\\f\': \'\\\\f\' };\nconst quote = text => \'"\' + text.replace(/["\\\\\\u0000-\\u001f]/g, c =>\n  short[c] ?? \'\\\\u\' + c.charCodeAt(0).toString(16).padStart(4, \'0\')) + \'"\';\n\nexport function stringify(value, path = [], key = \'\') {\n  if (value != null && typeof value.toJSON === \'function\') value = value.toJSON(key);\n\n  if (value === null) return \'null\';\n  switch (typeof value) {\n    case \'string\': return quote(value);\n    case \'number\': return Number.isFinite(value) ? String(value) : \'null\';\n    case \'boolean\': return String(value);\n    case \'bigint\': throw new TypeError(\'Do not know how to serialize a BigInt\');\n    case \'object\': break;\n    default: return undefined;\n  }\n  if (value instanceof String || value instanceof Number || value instanceof Boolean) return stringify(value.valueOf());\n\n  if (path.includes(value)) throw new TypeError(\'Converting circular structure to JSON\');\n  path.push(value);\n  let result;\n  if (Array.isArray(value)) {\n    result = \'[\' + value.map((v, i) => stringify(v, path, String(i)) ?? \'null\').join(\',\') + \']\';\n  } else {\n    const parts = [];\n    for (const k of Object.keys(value)) {\n      const text = stringify(value[k], path, k);\n      if (text !== undefined) parts.push(quote(k) + \':\' + text);\n    }\n    result = \'{\' + parts.join(\',\') + \'}\';\n  }\n  path.pop();\n  return result;\n}', notes: ['**`toJSON` comes first**, because it can turn an object into a string.', '**`default`** covers `undefined`, functions and symbols: there is no text for them.', '**`new String("a")`** and similar objects count as their primitive value. They are rare.', '**`path`** is shared by all calls. `push` and `pop` stand exactly around the recursive part.'] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write a version for all types without escaping. Each test compares with the built-in function.', js: 'function stringify(value) {\n\n}\n\nconst cases = [\n  \'text\', 5, true, null, NaN,\n  [1, \'a\', undefined, [2]],\n  { a: 1, b: undefined, c: () => 1, d: { e: null } },\n  { list: [{ id: 1 }, { id: 2 }], empty: {}, none: [] },\n  new Date(0)\n];\ncases.forEach((c, i) => { let ok; try { ok = stringify(c) === JSON.stringify(c); } catch { ok = false; } console.log(i + 1, ok ? \'ok\' : \'not yet\'); });', solution: 'function stringify(value) {\n  if (value != null && typeof value.toJSON === \'function\') value = value.toJSON();\n  if (value === null) return \'null\';\n  if (typeof value === \'string\') return \'"\' + value + \'"\';\n  if (typeof value === \'number\') return Number.isFinite(value) ? String(value) : \'null\';\n  if (typeof value === \'boolean\') return String(value);\n  if (typeof value !== \'object\') return undefined;\n  if (Array.isArray(value)) return \'[\' + value.map(v => stringify(v) ?? \'null\').join(\',\') + \']\';\n  const parts = [];\n  for (const key of Object.keys(value)) {\n    const text = stringify(value[key]);\n    if (text !== undefined) parts.push(\'"\' + key + \'":\' + text);\n  }\n  return \'{\' + parts.join(\',\') + \'}\';\n}\n\nconst cases = [\n  \'text\', 5, true, null, NaN,\n  [1, \'a\', undefined, [2]],\n  { a: 1, b: undefined, c: () => 1, d: { e: null } },\n  { list: [{ id: 1 }, { id: 2 }], empty: {}, none: [] },\n  new Date(0)\n];\ncases.forEach((c, i) => { let ok; try { ok = stringify(c) === JSON.stringify(c); } catch { ok = false; } console.log(i + 1, ok ? \'ok\' : \'not yet\'); });' } }
    ],
    mistakes: [
      { wrong: 'Checking `typeof value === "object"` before `null`.', right: '`null` first.' },
      { wrong: 'Adding a comma after each part and cutting off the last one.', right: 'Collect the parts in an array and use `join(",")`.' },
      { wrong: 'Leaving out `undefined` in an array.', right: 'Write `null`, so that the positions stay.' },
      { wrong: 'A `Set` of all objects that were ever visited.', right: 'Only the current path. Remove an object when you leave it.' },
      { wrong: 'Putting text into quotation marks without escaping.', right: 'Quotation marks, backslashes and control characters must be escaped.' },
      { wrong: 'Adding a comma after each part.', right: "One too many remains at the end. Collect the parts and use `join(',')`." }
    ],
    say: [
      'I write it recursively, with one branch per type. Null comes first because typeof null is object. Strings are escaped and quoted, numbers that are not finite become null.',
      'For arrays I map over the elements, and undefined becomes null so that positions are kept. For objects I skip keys whose value is undefined, a function or a symbol.',
      'Before all that I call toJSON if it exists, that is how dates work. For circular references I keep the current path and throw a TypeError if an object appears inside itself.',
      'The time is linear in the number of values, and the depth of the recursion equals the depth of the data.'
    ],
    follow: [
      ['What is lost when you copy an object with `JSON.parse(JSON.stringify(x))`?', 'Functions, symbols and `undefined` disappear, dates become strings, `Map` and `Set` become empty objects, `NaN` becomes `null`, and class instances lose their prototype. `structuredClone` keeps most of these.'],
      ['How do you send a `BigInt`?', 'As a string, for example with a replacer: `typeof v === "bigint" ? v.toString() : v`. Both sides must agree on it.'],
      ['Is it safe to put JSON into a `<script>` tag?', 'Not directly. A text with `</script>` would end the tag, and that is a way for XSS, foreign code on your page. Replace `<` by `\\u003c`. Frameworks do this for you.'],
      ['How would you write `JSON.parse`?', 'With a small parser: a position in the text and one function per type. `parseValue` looks at the next character and decides which one to call. Never use `eval`, because it would run code from the text.'],
      ['How do you add indentation?', 'Each call gets the present indentation and hands down one step more. The parts use the deeper one, the closing bracket the old one.'],
      ['How do you test your version?', 'I compare it with the real `JSON.stringify` for many values: empty ones, nested ones, `undefined`, `NaN`, dates, quotation marks.']
    ],
    quiz: [
      ['`JSON.stringify([undefined])` gives?', '"[null]".'],
      ['`JSON.stringify({ a: undefined })` gives?', '"{}".'],
      ['What does `JSON.stringify(undefined)` return?', 'The value `undefined`, not a string.'],
      ['Why does a `Date` become a text?', 'It has a `toJSON` method.'],
      ['What happens with a `Set`?', 'It becomes "{}", because it has no own enumerable keys.'],
      ['When is a reference circular?', 'When an object appears on the path inside itself.'],
      ['What does an inner call return for a function as a value?', '`undefined`. In an object the key is then left out, in an array it becomes `null`.']
    ],
    takeaways: [
      'One branch per type, `null` first.',
      'Object: leave out. Array: write `null`.',
      '`toJSON` before everything else.',
      'Escape strings.',
      'Path, not visited set, for circles.'
    ],
    figures: [
      { id: 'tree', viewBox: '0 0 360 170', title: 'The calls follow the data', desc: 'The object calls stringify for name and tags; tags calls it for each tag; results are joined upwards.', caption: 'Simple values answer at once. Lists and objects wait for their parts and join them.',
        svg: `${B(110, 4, 140, 36, 'f-blue', '{ name, tags }')}${A('M150 42 L88 62')}${A('M210 42 L262 62')}${B(20, 66, 120, 36, 'f-green', '"Asha"')}${B(204, 66, 130, 36, 'f-blue', '["a", 5]')}${A('M240 104 L214 124')}${A('M296 104 L318 124')}${B(170, 128, 76, 36, 'f-green', '"a"')}${B(276, 128, 76, 36, 'f-green', '5')}` }
    ],
    steppers: [
      { id: 'calls', viewBox: '0 0 360 120', title: 'stringify({ a: [1, 2] })', desc: 'The object waits for the array; the array waits for 1 and 2; then the texts are joined.',
        svg: frames([['{ a: ? }', '', '', 'The object is not simple. It calls stringify for the value of a.'], ['{ a: ? }', '[?, ?]', '', 'The array is not simple either. It calls stringify for each element.'], ['{ a: ? }', '[?, ?]', '1 and 2', 'Numbers are base cases and return their text at once.'], ['{ a: ? }', '[1,2]', '', 'The array joins the texts with a comma.'], ['{"a":[1,2]}', '', '', 'The object writes its key, a colon and the text of the array.']].map(([a, b, c, t]) => [t, `${B(4, 30, 116, 48, 'f-blue', a)}${b ? A('M122 54 H138') + B(140, 30, 100, 48, 'f-yellow', b) : ''}${c ? A('M242 54 H258') + B(260, 30, 96, 48, 'f-green', c) : ''}`])) }
    ],
    demos: [],
    prereqs: [['shallow-deep-copy', 'levels of an object'], ['deep-clone-full', 'recursion over data, and circles'], ['output-types-equality', '`typeof` and conversion']],
    related: ['deep-clone-full', 'deep-equal', 'flatten-object-omit', 'shallow-deep-copy', 'output-objects-arrays'],
    staff: ['Begin with the table of types, and let the interviewer choose what you build.', 'Name the cost: linear in size, and it blocks the main thread. 10 MB of JSON is a long task.', 'Sort keys if the text is used as a cache key.'],
    sources: [
      ['MDN: JSON.stringify()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify'],
      ['RFC 8259: The JSON data interchange format', 'https://www.rfc-editor.org/rfc/rfc8259'],
      ['ECMAScript: JSON.stringify', 'https://tc39.es/ecma262/#sec-json.stringify']
    ],
    portal: { good: ['Recursive, one branch per type: `null` first, escaped strings, non-finite numbers as `null`; `undefined`, functions and symbols are dropped in objects and become `null` in arrays.', '`toJSON` is called first (dates). Keep the current path to detect circular references and throw a `TypeError`.'], code: { lang: 'js', tags: ['json', 'recursion', 'polyfill'], src: 'function stringify(v) {\n  if (v != null && typeof v.toJSON === \'function\') v = v.toJSON();\n  if (v === null || (typeof v === \'number\' && !Number.isFinite(v))) return \'null\';\n  if (typeof v === \'string\') return quote(v);\n  if (typeof v === \'number\' || typeof v === \'boolean\') return String(v);\n  if (typeof v !== \'object\') return undefined;\n  if (Array.isArray(v)) return \'[\' + v.map(x => stringify(x) ?? \'null\').join(\',\') + \']\';\n  return \'{\' + Object.keys(v).map(k => [k, stringify(v[k])]).filter(([, t]) => t !== undefined)\n    .map(([k, t]) => quote(k) + \':\' + t).join(\',\') + \'}\';\n}' } }
  });
})();
