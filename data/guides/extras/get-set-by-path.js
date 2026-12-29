(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('get-set-by-path', {
    schema: 3,
    id: 'get-set-by-path',
    track: 'extras',
    order: 4,
    level: 'Medium',
    title: 'get and set by path: lodash-style access with arrays and defaults',
    concepts: ['javascript', 'objects', 'parsing', 'immutability', 'utility functions'],
    verified: '2026-12-29',
    goal: 'After this guide you can write two small helpers that read and change a value deep inside an object, by a path such as `user.address.city`.',
    ask: ['Write **`get(obj, \'a.b[0].c\', fallback)`**.', 'Write **`set(obj, \'a.b[0].c\', value)`**, which creates missing parts.', 'How do you write a version that **does not change** the object?', 'What is **prototype pollution**?'],
    plain: 'The path to a value is given as text: `"items[0].name"`. How do you get to the value, without an error if something is missing?',
    start: {
      know: 'You know objects, arrays and `obj[key]`.',
      need: 'The task has two halves: turn the **text into a list of keys**, and then **walk** along this list. Each half alone is easy.'
    },
    words: [
      ['Path', 'A text that describes the way to a value: `items[0].name`.'], ['Key', 'One step on the way: `items`, `0` or `name`.'], ['Fallback', 'The value that is returned if nothing is there.'], ['Mutate', 'Change an object itself.'], ['Immutable', 'Do not change, but make a changed copy.'], ['Own property', 'A field of the object itself, not inherited.'], ['Prototype', 'The object from which others inherit.'], ['Prototype pollution', 'Somebody changes the prototype, and suddenly all objects have a strange field.'],
      ['Quoted key', "A name in quotation marks in brackets: `['first name']`."]
    ],
    big: [
      { stepper: 'walk' },
      { lines: { title: 'The three functions', lang: 'js', rows: [
        ["toKeys('items[0].name')", "→ `['items', 0, 'name']`"],
        ['get(cart, path, fallback)', 'Walk and read.'],
        ['setIn(cart, path, value)', 'Walk, copy and write.']
      ] } }
    ],
    lesson: [
      {
        title: 'What is it good for?',
        body: [
          'If you know the way while writing, you do not need a helper: `cart?.items?.[0]?.name ?? \'none\'`.',
          { word: ['Path', 'A helper is needed if the path is only known **while the program is running**. For example a table in which each column says which value it shows: `{ title: \'City\', path: \'address.city\' }`. Or a form with nested fields.'] },
          'The library lodash has `_.get` and `_.set` for this. In interviews one is asked to build them.',
          { think: { q: 'Would you build a helper for `user.name`?', a: 'No. It would be harder to read, and TypeScript could no longer check the name.' } }
        ]
      },
      {
        title: 'From the text to the keys',
        body: [
          { word: ['Key', 'One step. After a dot stands a name, in square brackets a number.'] },
          { play: { id: 'keys', title: 'Try it: toKeys', js: "function toKeys(path) {\n  const keys = [];\n  for (const match of path.matchAll(/([^.[\\]]+)|\\[(\\d+)\\]/g)) {\n    if (match[2] !== undefined) keys.push(Number(match[2]));   // [0]\n    else keys.push(match[1]);                                  // name\n  }\n  return keys;\n}\n\nconsole.log(toKeys('name'));\nconsole.log(toKeys('address.city'));\nconsole.log(toKeys('items[0].name'));\nconsole.log(toKeys('rows[2][5]'));", task: 'What does `toKeys(\'items.0.name\')` return? What is different from `items[0].name`?' } },
          { lines: { title: 'Read the pattern', lang: 'js', rows: [
            ['[^.[\\]]+', 'One or more characters that are no dot and no bracket: a name.'],
            ['|', 'or'],
            ['\\[(\\d+)\\]', 'a number in square brackets.'],
            ['matchAll', 'Finds all places, one after the other.']
          ] } },
          { think: { q: 'Why do we turn `[0]` into a number, and leave `0` as text?', a: 'So we know later whether a missing part should become an array or an object.' } }
        ]
      },
      {
        title: 'Names with a dot or a space',
        body: [
          "Real data has names such as `first.name`, `Content-Type` or `price (INR)`. In JavaScript you write brackets with quotation marks for them: `user['first.name']`. Can our paths do this too?",
          { word: ['Quoted key', "In the path: `headers['Content-Type']`. Everything between the quotation marks is **one** name, also dots, spaces and brackets."] },
          "Our short pattern would cut `['first.name']` at the dot. So it needs a third possibility, and it must stand **before** the others:",
          { play: { id: 'quoted', title: 'Try it: three kinds of parts', task: "Let `toKeys(\"a['b']c\")` throw an error, because a dot is missing between them.", js: "function toKeys(path) {\n  const pattern = /\\[(\\d+)\\]|\\[([\"'])(.*?)\\2\\]|([^.[\\]]+)/g;\n  //              number      quoted name      ordinary name\n  return [...path.matchAll(pattern)].map(m => m[1] !== undefined ? Number(m[1]) : m[3] ?? m[4]);\n}\nconsole.log(toKeys(\"items[0].name\"));\nconsole.log(toKeys(\"headers['Content-Type']\"));\nconsole.log(toKeys(`user[\"first.name\"].length`));\nconsole.log(toKeys(\"rows[2]['price (INR)']\"));" } },
          { table: { title: "Read the middle part: `\\[([\"'])(.*?)\\2\\]`", head: ['Piece', 'Meaning'], rows: [
            ['`\\[`', 'a real opening bracket'],
            ["`([\"'])`", 'one quotation mark, single or double. The parentheses remember which one.'],
            ['`(.*?)`', 'everything in between, but **as little as possible**'],
            ['`\\2`', "the same mark again as remembered. So `'` is not closed by `\"`."],
            ['`\\]`', 'the closing bracket']
          ] } },
          "Why \"as little as possible\"? Take the path `['a']['b']`. Without the question mark, `.*` would run on to the **last** quotation mark and read `a']['b` as one name.",
          "Where does the short pattern end? Names that themselves contain a quotation mark, `['it\\'s']`, would need a rule for `\\'`. For this, one no longer writes a pattern but a small reader that goes from sign to sign.",
          { callout: { kind: 'warn', title: 'The best answer: accept a list', paras: ["A text path is comfortable for people. For programs, a list is always clear: `get(user, ['first.name', 'length'])`. One line does it: `const keys = Array.isArray(path) ? path : toKeys(path)`."] } },
          { think: { q: 'Why must the quoted part stand before the ordinary one in the pattern?', a: 'The pattern tries its parts from left to right at each place. An ordinary name may not contain brackets, so here it would also work the other way round. But with the special part first, you do not have to think about this when you change something later.' } }
        ]
      },
      {
        title: 'get: walk and read',
        body: [
          { word: ['Fallback', 'As soon as something is missing on the way, we return the fallback instead of an error.'] },
          { play: { id: 'get', title: 'Try it: get', js: "const toKeys = path => [...path.matchAll(/([^.[\\]]+)|\\[(\\d+)\\]/g)].map(m => m[2] !== undefined ? Number(m[2]) : m[1]);\n\nfunction get(object, path, fallback) {\n  let here = object;\n  for (const key of toKeys(path)) {\n    if (here === null || here === undefined) return fallback;\n    here = here[key];\n  }\n  return here === undefined ? fallback : here;\n}\n\nconst cart = { items: [{ name: 'Pen', quantity: 0, note: null }] };\nconsole.log(get(cart, 'items[0].name', 'none'));\nconsole.log(get(cart, 'items[5].name', 'none'));\nconsole.log(get(cart, 'items[0].quantity', 1));\nconsole.log(get(cart, 'items[0].note', 'empty'));", task: 'Replace the last line of the function by `return here || fallback`. Which result becomes wrong?' } },
          'Important: 0, an empty text, `false` and `null` are **real values**. The fallback is only for `undefined`, exactly as with default values of functions.',
          { demo: 0 },
          { think: { q: 'Why do we check `here` **before** each step?', a: '`undefined[key]` would be an error. The check comes exactly where it could happen.' } }
        ]
      },
      {
        title: 'set: create what is missing',
        body: [
          { word: ['Mutate', 'The simple version writes directly into the object.'] },
          'If a part is missing, we create it. An array or an object? The **next** key decides: a number means array.',
          { play: { id: 'set', title: 'Try it: set', js: "const toKeys = path => [...path.matchAll(/([^.[\\]]+)|\\[(\\d+)\\]/g)].map(m => m[2] !== undefined ? Number(m[2]) : m[1]);\n\nfunction set(object, path, value) {\n  const keys = toKeys(path);\n  let here = object;\n  for (let i = 0; i < keys.length - 1; i++) {\n    const key = keys[i];\n    if (here[key] === null || typeof here[key] !== 'object') {\n      here[key] = typeof keys[i + 1] === 'number' ? [] : {};\n    }\n    here = here[key];\n  }\n  here[keys.at(-1)] = value;\n  return object;\n}\n\nconsole.log(set({}, 'address.city', 'Pune'));\nconsole.log(set({}, 'items[0].name', 'Pen'));\nconsole.log(set({ a: { b: 1 } }, 'a.c', 2));", task: 'What happens with `set({ a: 5 }, \'a.b\', 1)`? The 5 is gone. Would an error be better?' } },
          { think: { q: 'Why does the loop only go up to the last but one key?', a: 'At the last key we do not walk any further. There we write.' } }
        ]
      },
      {
        title: 'setIn: without changing anything',
        body: [
          { word: ['Immutable', 'In React you must not change the state. So we need a version that makes copies. But only **along the way**: everything beside it is shared.'] },
          { figure: 'share' },
          { play: { id: 'setin', title: 'Try it: setIn', js: "const toKeys = path => [...path.matchAll(/([^.[\\]]+)|\\[(\\d+)\\]/g)].map(m => m[2] !== undefined ? Number(m[2]) : m[1]);\n\nfunction setIn(object, path, value) {\n  function write(here, keys) {\n    if (keys.length === 0) return value;                       // arrived\n    const [key, ...rest] = keys;\n    const copy = Array.isArray(here) ? [...here]\n      : here !== null && typeof here === 'object' ? { ...here }\n      : typeof key === 'number' ? [] : {};\n    copy[key] = write(copy[key], rest);                        // one level deeper\n    return copy;\n  }\n  return write(object, toKeys(path));\n}\n\nconst before = { user: { city: 'Pune' }, items: [{ name: 'Pen' }] };\nconst after = setIn(before, 'user.city', 'Delhi');\n\nconsole.log(before.user.city, '->', after.user.city);\nconsole.log('same items?', before.items === after.items);\nconsole.log('same user?', before.user === after.user);", task: 'Change `items[0].name`. Which objects are now new?' } },
          { think: { q: 'Why not simply `structuredClone` and then `set`?', a: 'The result is right, but **everything** is new. React components that compare would all render again.' } }
        ]
      },
      {
        title: 'What does each version cost?',
        body: [
          'Three ways give an unchanged original. They look the same from outside, but they do different amounts of work:',
          { play: { id: 'cost', title: 'Try it: how many objects are new?', task: 'Make the cart 100 times larger. Which number grows, and which does not?', js: "const cart = { user: { name: 'Asha' }, items: Array.from({ length: 1000 }, (_, i) => ({ id: i, qty: 1 })) };\n\nfunction setIn(here, [key, ...rest], value) {                 // recursion: one step per key\n  const copy = Array.isArray(here) ? [...here] : { ...here };\n  copy[key] = rest.length ? setIn(here[key], rest, value) : value;\n  return copy;\n}\nconst countNew = next => 1 + (next.user !== cart.user) + (next.items !== cart.items)\n  + next.items.filter((item, i) => item !== cart.items[i]).length;\n\nconst a = setIn(cart, ['items', 5, 'qty'], 2);\nconst b = structuredClone(cart); b.items[5].qty = 2;\nconsole.log('setIn:           new objects', countNew(a));\nconsole.log('structuredClone: new objects', countNew(b));" } },
          'With `setIn` only the way from the top to the changed place is new: the cart, the list, the item. Everything beside it is shared. This is called **structural sharing**.',
          'For React this is important. A row with `memo` compares its item with the last one. After `setIn`, 999 of 1,000 items are the same object, so only one row draws. After `structuredClone`, all 1,000 draw.',
          'In real projects, the library Immer does this. You write `draft.items[5].qty = 2`, and it makes exactly the copies on the way.',
          { think: { q: 'Is `[...here]` with 1,000 items not slow as well?', a: 'It copies 1,000 references, not the items. This takes some microseconds.' } }
        ]
      },
      {
        title: 'Danger: paths from outside',
        body: [
          { word: ['Prototype', 'All normal objects inherit from one common object. You reach it with `__proto__` or `constructor.prototype`.'] },
          { word: ['Prototype pollution', 'If somebody may choose the path, they can write there:'] },
          { code: { label: 'the attack', lang: 'js', src: "set({}, '__proto__.isAdmin', true);\n\nconst user = {};\nuser.isAdmin;            // true! For every object in the program" } },
          { word: ['Own property', 'So refuse these names, and walk only through fields that belong to the object itself (`Object.hasOwn`).'] },
          { code: { label: 'the protection', lang: 'js', src: "const forbidden = new Set(['__proto__', 'constructor', 'prototype']);\n\nif (keys.some(key => forbidden.has(String(key)))) {\n  throw new Error('This path is not allowed: ' + path);\n}" } },
          { demo: 1 },
          { think: { q: 'The path comes from a web form. What is even safer than a list of forbidden names?', a: 'A list of **allowed** paths. Everything else is refused.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Wrong paths', body: [
        'Our short pattern simply jumps over mistakes: `items[0` becomes `items`, `0`. For a real library, check that the whole text was understood, and throw an error otherwise.'
      ] },
      { title: 'Names with a dot', body: [
        'A field can be called `"first.name"`. A text path cannot express this. So accept an array as well: `get(obj, [\'first.name\'])`.'
      ] },
      { title: 'TypeScript', body: [
        'With template literal types, TypeScript can check such paths. For normal programs this is often too complicated. `obj?.a?.b` is checked for free.'
      ] },
      { title: 'Huge indexes', body: [
        '`items[999999999]` from outside creates an array with a giant length. Another reason for allowed paths.'
      ] }
    ],
    walk: [
      'Both helpers together, with protection:',
      { play: { id: 'full', title: 'The complete version', js: "const forbidden = new Set(['__proto__', 'constructor', 'prototype']);\n\nfunction toKeys(path) {\n  const keys = Array.isArray(path) ? path\n    : [...path.matchAll(/([^.[\\]]+)|\\[(\\d+)\\]/g)].map(m => m[2] !== undefined ? Number(m[2]) : m[1]);\n  if (keys.some(key => forbidden.has(String(key)))) throw new Error('Not allowed: ' + path);\n  return keys;\n}\n\nfunction get(object, path, fallback) {\n  let here = object;\n  for (const key of toKeys(path)) {\n    if (here === null || here === undefined || !Object.hasOwn(Object(here), key)) return fallback;\n    here = here[key];\n  }\n  return here === undefined ? fallback : here;\n}\n\nfunction setIn(object, path, value) {\n  function write(here, keys) {\n    if (keys.length === 0) return value;\n    const [key, ...rest] = keys;\n    const copy = Array.isArray(here) ? [...here]\n      : here !== null && typeof here === 'object' ? { ...here }\n      : typeof key === 'number' ? [] : {};\n    copy[key] = write(copy[key], rest);\n    return copy;\n  }\n  return write(object, toKeys(path));\n}\n\nconst state = { user: { name: 'Asha' }, items: [] };\nconst next = setIn(state, 'items[0].name', 'Pen');\nconsole.log(next);\nconsole.log(get(next, 'items[0].name', 'none'), '|', get(state, 'items[0].name', 'none'));\nconsole.log(get({}, 'toString', 'not own'));\ntry { setIn({}, '__proto__.isAdmin', true); } catch (error) { console.log(error.message); }\nconsole.log(({}).isAdmin);", task: 'Write `removeIn(object, path)`, which removes a field, also without changing the original.' } },
      { lines: { title: 'The four decisions', lang: 'js', rows: [
        ['here === undefined ? fallback : here', 'Only what is missing is replaced.'],
        ["typeof key === 'number' ? [] : {}", 'The key decides: array or object.'],
        ['{ ...here }', 'Copy only along the way.'],
        ['forbidden', 'No way to the prototype.']
      ] } }
    ],
    mistakes: [
      { wrong: '`get(obj, path) || 1`', right: '0 and an empty text would be replaced, too. Hand over the fallback.' },
      { wrong: 'Splitting only at the dot.', right: '`items[0].name` also needs the brackets.' },
      { wrong: 'Using `set` on the React state.', right: 'It changes the old object. Take `setIn`.' },
      { wrong: 'Copying everything deeply.', right: 'Only along the way, the rest is shared.' },
      { wrong: 'Accepting every path from outside.', right: '`__proto__` changes all objects. Forbid it, or allow only known paths.' },
      { wrong: "A path pattern that cuts `['first.name']` at the dot.", right: 'Recognise quoted names first, or accept the path as a list of keys.' }
    ],
    say: [
      'I divide it: first the text becomes a list of keys, then I walk. Brackets give numbers, dots give names.',
      'get stops as soon as something is missing, and returns the fallback. 0, null and an empty text are real values and remain. set creates missing parts, an array if the next key is a number.',
      'For React I write setIn: it copies only the objects along the way and shares the rest. And I refuse __proto__ and constructor, because otherwise a path from outside could change all objects.'
    ],
    follow: [
      ['When do you use `?.` instead?', 'Always, if the path is known while writing. It is shorter, and TypeScript checks it.'],
      ['What does lodash do with `null` in the way?', 'It returns the fallback, like our version.'],
      ['Which library does the same as `setIn`?', 'Immer. There you write as if you changed the object: `draft.user.city = \'Delhi\'`, and get a copy.'],
      ['How do you test `setIn`?', 'Freeze the original deeply with `Object.freeze`. If something tries to change it, there is an error. And compare which parts are the same objects.'],
      ['How do you deal with a key that contains a dot?', "Quoted in brackets, `['first.name']`, with a pattern that takes everything up to the same quotation mark. Or I accept an array of keys, which is always clear."]
    ],
    quiz: [
      ['What does `toKeys(\'items[0].name\')` return?', '`[\'items\', 0, \'name\']`'],
      ['When does `get` return the fallback?', 'If something is missing on the way, or the value is `undefined`.'],
      ['What does `get({ n: 0 }, \'n\', 5)` return?', '0'],
      ['How does `set` decide between array and object?', 'By the next key: a number means array.'],
      ['Which objects does `setIn` copy?', 'Only those along the path.'],
      ['Why is `__proto__` dangerous?', 'Whoever writes there changes all objects.'],
      ['What does the `?` in `.*?` do?', 'It takes as few signs as possible. So the name ends at the **first** closing quotation mark.']
    ],
    takeaways: [
      'First keys, then walk.',
      'The fallback only for what is missing.',
      'A number as the next key means array.',
      'Copy along the way, share the rest.',
      'Never trust paths from outside.'
    ],
    figures: [
      {
        id: 'share', viewBox: '0 0 360 200', title: 'What is new, what is shared?',
        desc: 'Before: root with user and items. After setIn on user.city: new root, new user, but the same items.',
        caption: 'Green is new. Blue is used by both.',
        svg: `${B(20, 8, 120, 40, 'f-grey', 'before')}${B(220, 8, 120, 40, 'f-green', 'after')}${A('M60 48 V92')}${A('M110 48 L150 92')}${A('M300 48 V92')}${A('M250 48 L210 92')}${B(6, 96, 104, 48, 'f-grey', 'user', 'Pune')}${B(126, 96, 108, 48, 'f-blue', 'items', 'shared')}${B(250, 96, 104, 48, 'f-green', 'user', 'Delhi')}${T(180, 178, "setIn(before, 'user.city', 'Delhi')", 'd-text d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'walk', viewBox: '0 0 360 190', title: "get(cart, 'items[0].name')",
        desc: 'Keys items, 0, name. Walk from cart to items, to the first element, to Pen.',
        svg: frames([[0, 'The text becomes three keys: items, 0, name.', 'cart', '{ items: [ … ] }'], [1, "First key: cart['items']. We stand on the array.", 'cart.items', '[ { … } ]'], [2, 'Second key: [0]. We stand on the first product.', 'cart.items[0]', "{ name: 'Pen' }"], [3, "Third key: 'name'. Arrived. The result is 'Pen'.", 'cart.items[0].name', "'Pen'"]].map(([k, t, where, val]) => [t, `${['items', '0', 'name'].map((x, i) => `${B(8 + i * 122, 10, 100, 40, i < k ? 'f-green' : i === k ? 'f-yellow' : 'f-grey', x)}${i < 2 ? A('M' + (108 + i * 122) + ' 30 H' + (126 + i * 122)) : ''}`).join('')}${T(8, 92, 'we are at', 'd-dim d-small')}${B(8, 104, 344, 60, k === 3 ? 'f-green' : 'f-blue', where, val)}`]))
      }
    ],
    demos: [
      {
        title: 'Read with a path',
        intro: 'Data: { user: { name: "Asha", age: 0, city: null }, items: [{ name: "Pen" }] }. Fallback: "none".',
        markup: `<div class="demo-controls"><label>Path <input type="text" class="gp-i" value="items[0].name" autocomplete="off"></label></div><div class="demo-stage"><p>Keys: <b class="gp-k"></b></p><p>Result: <b class="gp-v"></b></p></div><p class="demo-readout gp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), data = { user: { name: 'Asha', age: 0, city: null }, items: [{ name: 'Pen' }] };
          function draw() { const keys = [...$('.gp-i').value.matchAll(/([^.[\]]+)|\[(\d+)\]/g)].map(m => m[2] !== undefined ? Number(m[2]) : m[1]); G.put($('.gp-k'), JSON.stringify(keys)); let h = data, stop = ''; for (const k of keys) { if (h === null || h === undefined || !Object.hasOwn(Object(h), k)) { stop = String(k); break; } h = h[k]; } const miss = stop !== '' || h === undefined; G.put($('.gp-v'), miss ? '"none"' : JSON.stringify(h)); G.put($('.gp-r'), miss ? 'Nothing there at the key "' + stop + '". So the fallback.' : 'Found.'); }
          $('.gp-i').addEventListener('input', draw); draw();
        },
        read: 'Try user.age, user.city, user.phone and items[3].name.'
      },
      {
        title: 'Is this path allowed?',
        intro: 'Paths that somebody could send from outside.',
        markup: `<div class="demo-controls"><label>Path <select class="pp-s"><option>user.name</option><option>__proto__.isAdmin</option><option>constructor.prototype.isAdmin</option><option>items[0].constructor</option><option>items[0].price</option></select></label></div><div class="demo-stage"><b class="pp-o"></b></div><p class="demo-readout pp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const s = root.querySelector('.pp-s');
          function draw() { const bad = s.value.split(/[.[\]]+/).find(k => ['__proto__', 'constructor', 'prototype'].includes(k)); G.put(root.querySelector('.pp-o'), bad ? 'refused' : 'allowed'); G.put(root.querySelector('.pp-r'), bad ? 'The key "' + bad + '" leads to something that all objects share.' : 'Only own fields of the data.'); }
          s.addEventListener('change', draw); draw();
        },
        read: 'The best protection is a list of the few paths that you really need.'
      }
    ],
    prereqs: [['shallow-deep-copy', 'what a spread copies'], ['js-objects-arrays', 'objects and arrays'], ['prototypes-classes', 'what is inherited']],
    related: ['lodash-style-helpers', 'shallow-deep-copy', 'optional-chaining-edge-cases', 'deep-clone-full', 'security-basics', 'flatten-object-omit'],
    staff: [
      'Ask where a path comes from. If it was typed in the code, the helper is not needed.',
      'Prefer lists of keys between programs, and read a text only once.',
      'Use Immer when one action changes several places.',
      'Report refused paths: a wrong field name and an attack look the same at first.'
    ],
    sources: [
      ['Lodash documentation: _.get, _.set, _.setWith', 'https://lodash.com/docs/#get'],
      ['OWASP: Prototype Pollution Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html'],
      ['MDN: Object.hasOwn()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn'],
      ['MDN: RegExp.prototype.sticky', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/sticky'],
      ['MDN: Object.prototype.__proto__', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/proto'],
      ['React Docs: Updating objects in state', 'https://react.dev/learn/updating-objects-in-state'],
      ['Immer: Introduction', 'https://immerjs.github.io/immer/']
    ],
    portal: {
      good: ['Turn the path into keys (brackets give numbers, dots give names), then walk; `get` uses the fallback only for what is missing, so 0, `null` and an empty text stay.', '`setIn` copies only along the way and shares the rest; refuse `__proto__`, `constructor` and `prototype`, and allow only known paths from outside.'],
      code: { lang: 'js', tags: ['javascript', 'immutability', 'security'], src: "function setIn(object, keys, value) {          // keys: ['items', 0, 'name']\n  if (keys.length === 0) return value;\n  const [key, ...rest] = keys;\n  if (['__proto__', 'constructor', 'prototype'].includes(String(key))) throw new Error('Not allowed');\n  const copy = Array.isArray(object) ? [...object]\n    : object !== null && typeof object === 'object' ? { ...object }\n    : typeof key === 'number' ? [] : {};\n  copy[key] = setIn(copy[key], rest, value);\n  return copy;\n}" }
    }
  });
})();
