(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('lodash-style-helpers', {
    schema: 3,
    id: 'lodash-style-helpers',
    track: 'extras',
    order: 2,
    level: 'Easy',
    title: 'groupBy, chunk, uniq, zip and other lodash-style helpers',
    concepts: ['javascript', 'arrays', 'utility functions', 'reduce', 'Map'],
    verified: '2026-12-29',
    goal: 'After this guide you can write five small list helpers from memory, and you know which special cases an interviewer asks for.',
    ask: ['Write **`groupBy`**, **`chunk`**, **`uniq`** and **`uniqBy`**, and **`zip`**.', 'What should each do with an **empty** list, a size of **0**, or two lists of **different lengths**?', 'Which keys break a result that is a **plain object**?', 'Which of these does **JavaScript itself** now offer, and when would you add a **library**?'],
    plain: 'Some small functions for lists are needed in every project. How do I write them myself?',
    start: {
      know: 'You know loops, arrays, objects and arrow functions.',
      need: 'Each function has only about five lines. Do not learn them by heart. For each one, first write down **input and output**, and then the code nearly writes itself.'
    },
    words: [
      ['Helper', 'A small function for a task that comes again and again.'], ['groupBy', 'Sorts a list into groups.'], ['chunk', 'Cuts a list into pieces of equal size.'], ['uniq', 'Removes duplicates.'], ['zip', 'Joins two lists like a zip fastener.'], ['Key function', 'Says for each item which key belongs to it.'], ['Set', 'A collection without duplicates.'], ['Prototype', 'From here an object gets properties that you have not written.'],
      ['keyBy', 'Makes a directory out of a list: one entry per key.'],
      ['partition', 'Divides a list into two: those that fit, and the rest.'],
      ['countBy', 'Counts how many there are of each kind.'],
      ['pick, omit', 'A new object with only some fields, or without some fields.']
    ],
    big: [
      'The helpers at a glance (`uniqBy` works like `uniq`). If you know these pictures, you can write the code:',
      { figure: 'five' },
      { table: { title: 'Input and output', head: ['Function', 'Example', 'Result'], rows: [['`chunk`', '`[1,2,3,4,5]`, 2', '`[[1,2],[3,4],[5]]`'], ['`uniq`', '`[1,2,1]`', '`[1,2]`'], ['`groupBy`', '`[1,2,3]`, odd or even', '`{ odd: [1,3], even: [2] }`'], ['`uniqBy`', 'Items with an id', 'Each id only once'], ['`zip`', "`['a','b']`, `[1,2]`", "`[['a',1],['b',2]]`"]] } }
    ],
    lesson: [
      {
        title: 'groupBy',
        body: [
          { word: ['Helper', 'We write it once and use it everywhere.'] },
          { word: ['groupBy', 'The most important of the five. For example: all orders by city.'] },
          { word: ['Key function', '`item => item.city`: you say how to find the group. So the helper works for every list.'] },
          { lines: { lang: 'js', rows: [
            ['function groupBy(items, keyOf) {', 'A list, and the key function.'],
            ['  const groups = {};', 'Empty at the beginning.'],
            ['  for (const item of items) {', 'Each item once:'],
            ['    const key = keyOf(item);', 'Which group?'],
            ['    if (!groups[key]) groups[key] = [];', 'First one in this group: create an empty list.'],
            ['    groups[key].push(item);', 'Put it in.'],
            ['  }', 'The end of the loop. Every item is in its group.'],
            ['  return groups;', 'All groups.'],
            ['}', 'The end.']
          ] } },
          { figure: 'loop' },
          { play: { id: 'group', title: 'Try it', task: 'Group by city. Then group by whether the price is above 50.', js: "function groupBy(items, keyOf) {\n  const groups = {};\n  for (const item of items) {\n    const key = keyOf(item);\n    if (!groups[key]) groups[key] = [];\n    groups[key].push(item);\n  }\n  return groups;\n}\n\nconst orders = [\n  { name: 'Asha', city: 'Pune', price: 20 },\n  { name: 'Ravi', city: 'Delhi', price: 90 },\n  { name: 'Meena', city: 'Pune', price: 70 }\n];\n\nconst byCity = groupBy(orders, o => o.city);\nconsole.log(Object.keys(byCity));\nconsole.log(byCity.Pune.map(o => o.name));", solution: "function groupBy(items, keyOf) {\n  const groups = {};\n  for (const item of items) {\n    const key = keyOf(item);\n    if (!groups[key]) groups[key] = [];\n    groups[key].push(item);\n  }\n  return groups;\n}\n\nconst orders = [\n  { name: 'Asha', city: 'Pune', price: 20 },\n  { name: 'Ravi', city: 'Delhi', price: 90 },\n  { name: 'Meena', city: 'Pune', price: 70 }\n];\n\nconst byPrice = groupBy(orders, o => o.price > 50 ? 'high' : 'low');\nconsole.log(Object.keys(byPrice));\nconsole.log(byPrice.high.map(o => o.name));" } },
          { think: { q: 'How often does it go through the list?', a: 'Once. So `O(n)`. A solution with `filter` for each city would go through it once for every city.' } }
        ]
      },
      {
        title: 'The relatives: keyBy, countBy, partition',
        body: [
          'Three more helpers have the same loop. They only differ in what they do with each item. So if you can write `groupBy`, you can write all four.',
          { word: ['keyBy', 'A **directory**: from a list with ids to an object in which you find each entry by its id.'] },
          { word: ['countBy', 'Not the entries but only how many there are.'] },
          { word: ['partition', 'Exactly two lists: those for which the question is true, and the others.'] },
          { play: { id: 'family', title: 'Try it: one loop, four helpers', task: 'Write `sumBy(items, keyOf, valueOf)`: the sum of all prices per city.', js: "function keyBy(items, keyOf) {\n  const out = Object.create(null);\n  for (const item of items) out[keyOf(item)] = item;             // a second one with the same key overwrites the first\n  return out;\n}\nfunction countBy(items, keyOf) {\n  const out = Object.create(null);\n  for (const item of items) { const k = keyOf(item); out[k] = (out[k] ?? 0) + 1; }   // begin with 0, then add 1\n  return out;\n}\nfunction partition(items, test) {\n  const yes = [], no = [];\n  for (const item of items) (test(item) ? yes : no).push(item);  // choose the list, then add to it\n  return [yes, no];\n}\nconst orders = [{ id: 7, city: 'Pune', price: 40 }, { id: 8, city: 'Delhi', price: 90 }, { id: 9, city: 'Pune', price: 70 }];\n\nconsole.log(keyBy(orders, o => o.id)[8].city);\nconsole.log(JSON.stringify(countBy(orders, o => o.city)));\nconst [cheap, rest] = partition(orders, o => o.price < 50);\nconsole.log('cheap:', cheap.map(o => o.id), 'rest:', rest.map(o => o.id));" } },
          { table: { title: 'Which one do you need?', head: ['You want to …', 'Helper', 'Result'], rows: [
            ['look up by id, again and again', '`keyBy`', '`{ 7: order, 8: order }`'],
            ['show lists with headings', '`groupBy`', '`{ Pune: [ … ], Delhi: [ … ] }`'],
            ['show "Pune (2)"', '`countBy`', '`{ Pune: 2, Delhi: 1 }`'],
            ['separate finished from open', '`partition`', '`[ [ … ], [ … ] ]`']
          ] } },
          '`keyBy` is the most useful one in daily work. Imagine 500 orders and 500 customers. For each order you search the customer with `find`: up to 500 × 500 = 250,000 steps. With `keyBy` first, it is 500 + 500.',
          'And why `partition` and not twice `filter`? With `filter` you go through the list twice, and you write the condition twice, once with `!`. One of them is easily changed and the other forgotten.',
          { think: { q: 'What happens in `keyBy` if two entries have the same id?', a: 'The later one wins, silently. If this must not happen, check it and throw an error. For "all with this key" take `groupBy`.' } }
        ]
      },
      {
        title: 'The trap with the plain object',
        body: [
          { word: ['Prototype', 'An empty `{}` is not really empty. It knows names such as `constructor` and `toString`.'] },
          'So `groups[\'constructor\']` is already there, and it is a function. The code thinks that the group exists, and `push` fails:',
          { play: { id: 'proto', title: 'Try it: a dangerous word', task: 'We group words by themselves. It crashes with "constructor". Replace `{}` with `Object.create(null)`.', js: "function groupBy(items, keyOf) {\n  const groups = {};\n  for (const item of items) {\n    const key = keyOf(item);\n    if (!groups[key]) groups[key] = [];\n    groups[key].push(item);\n  }\n  return groups;\n}\n\ntry {\n  const g = groupBy(['pen', 'constructor'], w => w);\n  console.log(Object.keys(g));\n} catch (err) {\n  console.log(err.name);\n}", solution: "function groupBy(items, keyOf) {\n  const groups = Object.create(null);\n  for (const item of items) {\n    const key = keyOf(item);\n    if (!groups[key]) groups[key] = [];\n    groups[key].push(item);\n  }\n  return groups;\n}\n\ntry {\n  const g = groupBy(['pen', 'constructor'], w => w);\n  console.log(Object.keys(g));\n} catch (err) {\n  console.log(err.name);\n}" } },
          { table: { title: 'Which container?', head: ['Container', 'When'], rows: [['`{}`', 'Only if you know all the keys yourself'], ['`Object.create(null)`', 'Keys come from users. Really empty.'], ['`new Map()`', 'Keys are numbers or objects, or the order matters']] } },
          { think: { q: 'With an object as the container, are the groups for `1` and `"1"` different?', a: 'No. An object turns every key into text. With a `Map` they are two groups.' } }
        ]
      },
      {
        title: 'chunk',
        body: [
          { word: ['chunk', 'For example to show products in rows of three, or to send 1000 entries in packets of 100.'] },
          { lines: { lang: 'js', rows: [
            ['function chunk(items, size) {', 'A list and the size of a piece.'],
            ["  if (size < 1) throw new RangeError('size must be 1 or more');", 'With 0, the loop below would never end!'],
            ['  const result = [];', 'The pieces.'],
            ['  for (let i = 0; i < items.length; i += size) {', 'Go on by one piece each time.'],
            ['    result.push(items.slice(i, i + size));', 'Cut out a piece. `slice` stops at the end by itself.'],
            ['  }', 'The end of the loop.'],
            ['  return result;', 'The list of all pieces.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'chunk', title: 'Try it', task: 'Guess the results. What comes out with an empty list?', js: "function chunk(items, size) {\n  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be 1 or more');\n  const result = [];\n  for (let i = 0; i < items.length; i += size) {\n    result.push(items.slice(i, i + size));\n  }\n  return result;\n}\n\nconsole.log(chunk([1, 2, 3, 4, 5], 2));\nconsole.log(chunk([1, 2], 5));\nconsole.log(chunk([], 3));\ntry { chunk([1], 0); } catch (err) { console.log(err.message); }" } },
          { think: { q: 'What happens with `size = 0` without the check?', a: '`i += 0` never moves on. The loop runs for ever, fills the memory, and the tab freezes.' } }
        ]
      },
      {
        title: 'uniq and uniqBy',
        body: [
          { word: ['Set', 'Stores every value only once. That is the whole solution for simple values:'] },
          { word: ['uniq', '`const uniq = items => [...new Set(items)];` The order stays.'] },
          'With objects this does not help, because two objects with the same content are still two. So say **what** should be unique:',
          { lines: { lang: 'js', rows: [
            ['function uniqBy(items, keyOf) {', 'Again with a key function.'],
            ['  const seen = new Set();', 'Which keys were already there?'],
            ['  return items.filter(item => {', 'Which items stay?'],
            ['    const key = keyOf(item);', 'What should be unique about it? For example its id.'],
            ['    if (seen.has(key)) return false;', 'Already there: out.'],
            ['    seen.add(key);', 'New: remember it,'],
            ['    return true;', 'and keep the item.'],
            ['  });', 'The end of `filter`. It gives a new list with everything that said `true`.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'uniq', title: 'Try it', task: 'Which entry of Asha stays? Change it so that the **last** one stays.', js: "const uniq = items => [...new Set(items)];\n\nfunction uniqBy(items, keyOf) {\n  const seen = new Set();\n  return items.filter(item => {\n    const key = keyOf(item);\n    if (seen.has(key)) return false;\n    seen.add(key);\n    return true;\n  });\n}\n\nconsole.log(uniq([3, 1, 3, 2, 1]));\n\nconst users = [\n  { id: 1, name: 'Asha', city: 'Pune' },\n  { id: 2, name: 'Ravi', city: 'Delhi' },\n  { id: 1, name: 'Asha', city: 'Goa' }\n];\nconsole.log(uniqBy(users, u => u.id).map(u => u.name + ' ' + u.city));", solution: "const uniq = items => [...new Set(items)];\n\nfunction lastBy(items, keyOf) {\n  const byKey = new Map();\n  for (const item of items) byKey.set(keyOf(item), item);\n  return [...byKey.values()];\n}\n\nconsole.log(uniq([3, 1, 3, 2, 1]));\n\nconst users = [\n  { id: 1, name: 'Asha', city: 'Pune' },\n  { id: 2, name: 'Ravi', city: 'Delhi' },\n  { id: 1, name: 'Asha', city: 'Goa' }\n];\nconsole.log(lastBy(users, u => u.id).map(u => u.name + ' ' + u.city));" } },
          { think: { q: 'Why is it important to ask which one should stay?', a: 'The entries can be different. If the newer address is in the second one, `uniqBy` throws exactly this one away.' } }
        ]
      },
      {
        title: 'pick and omit: only some fields',
        body: [
          'Now it is about **one object** and not about a list. A user has 20 fields, and you want to send only three:',
          { word: ['pick, omit', '`pick` keeps the named fields, `omit` leaves the named ones out. Both give a **new** object.'] },
          { play: { id: 'pick', title: 'Try it: keep or leave out', task: "What does `pick(user, ['name', 'age'])` give? There is no `age`. Is this what you want?", js: "const pick = (object, keys) =>\n  Object.fromEntries(keys.filter(k => Object.hasOwn(object, k)).map(k => [k, object[k]]));\nconst omit = (object, keys) =>\n  Object.fromEntries(Object.entries(object).filter(([k]) => !keys.includes(k)));\n\nconst user = { id: 7, name: 'Asha', city: 'Pune', passwordHash: 'x9…' };\nconsole.log(pick(user, ['id', 'name']));\nconsole.log(omit(user, ['passwordHash']));\nconsole.log('unchanged:', Object.keys(user).length, 'fields');" } },
          "Read `pick` from the inside to the outside: keep the keys that really exist. Make a pair out of each, `['id', 7]`. And `Object.fromEntries` builds an object from the pairs.",
          'If you know the names while writing, you need no helper. JavaScript can do it:',
          { lines: { title: 'without a helper', lang: 'js', rows: [
            ['const { id, name } = user;', 'Take out two fields.'],
            ['const small = { id, name };', 'A new object with exactly these two.'],
            ['const { passwordHash, ...safe } = user;', 'Take one out, and put **all others** into `safe`.']
          ] } },
          { callout: { kind: 'warn', title: 'For safety always `pick`', paras: ['You want to hide secret fields. With `omit` you must think of each one. If somebody adds `resetToken` next month, it goes out to everybody. With `pick`, a new field stays inside until somebody allows it.'] } },
          { think: { q: 'Is the copy of `pick` a deep one?', a: 'No. If a field contains an object, both point to the same one. For a deep copy take `structuredClone`.' } }
        ]
      },
      {
        title: 'zip',
        body: [
          { word: ['zip', 'The first with the first, the second with the second. For example names and prices from two lists.'] },
          { lines: { lang: 'js', rows: [
            ['function zip(a, b) {', 'Two lists.'],
            ['  const length = Math.max(a.length, b.length);', 'As long as the longer one. The shorter one gives `undefined`.'],
            ['  return Array.from({ length }, (_, i) => [a[i], b[i]]);', 'Make a list of this length, with a pair at each position.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'zip', title: 'Try it', task: 'What comes for "Book"? Then use `Math.min` in place of `Math.max`.', js: "function zip(a, b) {\n  const length = Math.max(a.length, b.length);\n  return Array.from({ length }, (_, i) => [a[i], b[i]]);\n}\n\nconst names = ['Pen', 'Bag', 'Book'];\nconst prices = [10, 90];\n\nconsole.log(zip(names, prices));\nconsole.log(Object.fromEntries(zip(names, prices)));" } },
          'Both are possible: fill up (like lodash) or stop at the shorter one (like Python). There is no right or wrong. You must only **decide and say it**.',
          { demo: 0 },
          { think: { q: 'What does `Array.from({ length: 3 }, (_, i) => i)` give?', a: '`[0, 1, 2]`. It is a short way to make a list with a certain length.' } }
        ]
      },
      {
        title: 'Built in, a library, or your own?',
        body: [
          { table: { title: 'What JavaScript can do by itself today', head: ['You want', 'Built in'], rows: [['`groupBy`', '`Object.groupBy(items, keyOf)`, and `Map.groupBy`'], ['`uniq`', '`[...new Set(items)]`'], ['`flatten`', '`items.flat()`'], ['`last`', '`items.at(-1)`'], ['Sorted copy', '`items.toSorted()`'], ['Deep copy', '`structuredClone(x)`'], ['`chunk`, `uniqBy`, `zip`', 'Not built in']] } },
          'The order for a real project:',
          { ordered: ['Is it built in? Then use it.', 'Is it five lines? Write it yourself, with a test.', 'Do you need many, or difficult ones such as a deep comparison? Then take a library, for example `lodash-es` or `es-toolkit`.'] },
          'Be careful with `import { chunk } from \'lodash\'`: this can bring the whole library into your bundle. `lodash-es` or `lodash/chunk` brings only what you need.',
          { think: { q: 'In the interview they ask for `groupBy`. Can you answer with `Object.groupBy`?', a: 'Name it, because it shows that you are up to date. Then write it yourself, because that is what they want to see.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The short way for groupBy', body: [
        '`(groups[key] ??= []).push(item)`: "If there is nothing, put an empty list there, and then push." It is the same in one line. Use it only if you can explain it.'
      ] },
      { title: 'groupBy with reduce', body: [
        'Many people write it with `reduce`. It works, but the loop is easier to read. The version with `{ ...acc, [key]: … }` copies everything at each step and is slow with long lists.'
      ] },
      { title: 'NaN and Set', body: [
        'A `Set` treats `NaN` as equal to `NaN`. So `uniq([NaN, NaN])` gives one. With `indexOf`, both would stay.'
      ] },
      { title: 'Types', body: [
        'In TypeScript: `function chunk<T>(items: readonly T[], size: number): T[][]`. `readonly` promises that the function does not change your list.'
      ] }
    ],
    walk: [
      'All five together. This is what you should be able to write after some practice:',
      { code: { label: 'helpers.js', lang: 'js', src: "export function groupBy(items, keyOf) {\n  const groups = Object.create(null);\n  for (const item of items) (groups[keyOf(item)] ??= []).push(item);\n  return groups;\n}\n\nexport function chunk(items, size) {\n  if (!Number.isInteger(size) || size < 1) {\n    throw new RangeError('size must be 1 or more');\n  }\n  const result = [];\n  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));\n  return result;\n}\n\nexport const uniq = items => [...new Set(items)];\n\nexport function uniqBy(items, keyOf) {\n  const seen = new Set();\n  return items.filter(item => {\n    const key = keyOf(item);\n    return !seen.has(key) && seen.add(key);\n  });\n}\n\nexport function zip(a, b) {\n  const length = Math.max(a.length, b.length);\n  return Array.from({ length }, (_, i) => [a[i], b[i]]);\n}", notes: [
        '**None of them changes the input.** They all give back something new.',
        '**`Object.create(null)`** protects against special words as keys.',
        '**In `uniqBy`**, `seen.add(key)` returns the Set, and this counts as true. Short, but explain it.',
        '**Each goes through the list once.**'
      ] } }
    ],
    mistakes: [
      { wrong: '`{}` as the container for keys from users.', right: '`Object.create(null)` or a `Map`.' },
      { wrong: '`chunk` without checking the size.', right: 'With 0 it never ends.' },
      { wrong: '`new Set(objects)` for duplicates.', right: 'Two objects are never the same. Use `uniqBy` with a key.' },
      { wrong: '`items.filter((x, i) => items.indexOf(x) === i)` for long lists.', right: 'It searches from the beginning each time: `O(n²)`. A `Set` needs one pass.' },
      { wrong: 'Changing the input list, for example with `splice`.', right: 'Use `slice`, and give back something new.' },
      { wrong: 'Removing secret fields with `omit`.', right: 'Name the allowed fields with `pick`. New fields then stay inside by themselves.' },
      { wrong: 'Looking up with `find` in a loop.', right: 'Build a directory with `keyBy` first. Then each look-up is one step.' }
    ],
    say: [
      'For each helper I first clear up the input, the output and the special cases. groupBy, chunk, uniqBy and zip are each one loop, and uniq is just a Set.',
      'For groupBy I use an object without a prototype or a Map, because words such as constructor would otherwise already be there. For chunk I check the size, because 0 would be an endless loop. For zip I say what happens with different lengths.',
      'In a project I first look whether it is built in, such as Object.groupBy or Set. Small things I write myself, and for many or difficult ones I take a library that brings only what I use.'
    ],
    follow: [
      ['How would you test `chunk`?', 'An empty list, a list that fits exactly, one with a rest, a size larger than the list, and 0. And that the input is unchanged.'],
      ['What is the difference between your `chunk` and that of lodash with 0?', 'lodash gives an empty list. Mine throws an error, because 0 is nearly always a mistake in the program.'],
      ['How do you sort by two properties?', "`items.toSorted((a, b) => a.city.localeCompare(b.city) || a.price - b.price)`. If the cities are equal, 0 comes out, and the second part counts."],
      ['When do you use a `Map` for `groupBy`?', 'When the keys are numbers or objects, or when the order in which they appear matters. An object puts number-like keys first.'],
      ['What is the difference between `keyBy` and `groupBy`?', '`keyBy` has one entry per key, the last one wins. `groupBy` has a list per key.'],
      ['Why is `pick` safer than `omit` for answers of a server?', 'With `pick` a new field is not sent until somebody names it. With `omit` it goes out by itself.']
    ],
    quiz: [
      ['`chunk([1,2,3], 2)`', '`[[1,2],[3]]`'],
      ['How do you remove duplicates from a list of numbers?', '`[...new Set(items)]`'],
      ['Why `Object.create(null)`?', 'It has no inherited names such as `constructor`.'],
      ['Which entry does `uniqBy` keep?', 'The first one with this key.'],
      ['`zip([1,2], [3])` with `Math.max`', '`[[1,3],[2,undefined]]`'],
      ['Which built-in function groups a list?', '`Object.groupBy` or `Map.groupBy`.'],
      ['How do you leave out one field without a helper?', '`const { passwordHash, ...safe } = user`. All other fields are in `safe`.']
    ],
    takeaways: [
      'First input and output, then special cases, then code.',
      'One loop, one container: object, `Map` or `Set`.',
      'A key function makes a helper useful for every list.',
      'Never change the input.',
      'Built in, then your own, then a library.'
    ],
    figures: [
      {
        id: 'five', viewBox: '0 0 360 230', title: 'The helpers as pictures',
        desc: 'chunk cuts a row into pieces. uniq removes a duplicate. groupBy sorts into two boxes. zip joins two rows.',
        caption: 'Learn the pictures and not the code.',
        svg: `${T(8, 34, 'chunk', 'd-bold')}${[0, 1, 2, 3, 4].map(i => B(96 + i * 46 + Math.floor(i / 2) * 18, 12, 40, 36, ['f-blue', 'f-blue', 'f-green', 'f-green', 'f-yellow'][i], String(i + 1))).join('')}${T(8, 88, 'uniq', 'd-bold')}${[['a', 'f-blue'], ['b', 'f-green'], ['a', 'f-grey']].map(([s, c], i) => B(96 + i * 46, 66, 40, 36, c, s)).join('')}${A('M238 84 H262')}${B(268, 66, 40, 36, 'f-blue', 'a')}${B(314, 66, 40, 36, 'f-green', 'b')}${T(8, 142, 'groupBy', 'd-bold')}${B(96, 120, 116, 40, 'f-blue', 'odd: 1, 3')}${B(224, 120, 116, 40, 'f-green', 'even: 2, 4')}${T(8, 202, 'zip', 'd-bold')}${B(96, 180, 74, 40, 'f-blue', 'a, 1')}${B(180, 180, 74, 40, 'f-green', 'b, 2')}${B(264, 180, 74, 40, 'f-yellow', 'c, 3')}`
      },
      {
        id: 'loop', viewBox: '0 0 360 150', title: 'How groupBy works',
        desc: 'An item goes to the key function. It gives the name of the box. The item is put into this box.',
        caption: 'The key function chooses the box. The helper only puts things in.',
        svg: `${B(6, 46, 90, 50, 'f-blue', 'item')}${A('M100 71 H122')}${B(126, 46, 104, 50, 'f-yellow', 'keyOf', "gives 'Pune'")}${A('M234 60 L254 40')}${B(258, 10, 96, 46, 'f-green', 'Pune', '+ item')}${B(258, 86, 96, 46, 'f-grey', 'Delhi')}`
      }
    ],
    demos: [
      {
        title: 'Try the helpers',
        intro: 'Change the list and choose a helper.',
        markup: `<div class="demo-controls"><label>List (with commas) <input class="lh-i" value="1, 2, 3, 2, 5, 1"></label><label>Helper <select class="lh-f"><option value="chunk">chunk by 2</option><option value="uniq">uniq</option><option value="group">groupBy odd or even</option><option value="zip">zip with a, b, c</option></select></label></div><div class="demo-stage"><p>Result: <code class="lh-o"></code></p></div><p class="demo-readout lh-r" aria-live="polite"></p>`,
        css: '.lh-o{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const l = $('.lh-i').value.split(',').map(s => s.trim()).filter(Boolean).map(Number).filter(Number.isFinite), f = $('.lh-f').value; let out, t;
            if (f === 'chunk') { out = []; for (let i = 0; i < l.length; i += 2) out.push(l.slice(i, i + 2)); t = out.length + ' pieces. The last one can be shorter.'; }
            else if (f === 'uniq') { out = [...new Set(l)]; t = l.length - out.length + ' duplicates were removed. The first one of each stays.'; }
            else if (f === 'group') { out = {}; for (const n of l) { const k = n % 2 ? 'odd' : 'even'; (out[k] = out[k] || []).push(n); } t = 'Two groups at most, because the key function gives only two different keys.'; }
            else { const b = ['a', 'b', 'c']; out = Array.from({ length: Math.max(l.length, 3) }, (_, i) => [l[i], b[i]]); t = 'Where a list is too short, undefined stands (shown as null here).'; }
            $('.lh-o').textContent = JSON.stringify(out); G.put($('.lh-r'), t);
          }
          for (const s of ['.lh-i', '.lh-f']) $(s).addEventListener('input', draw); draw();
        },
        read: 'Empty the list completely. A good helper gives an empty result then, and no error.'
      }
    ],
    prereqs: [['js-basics', 'functions and loops'], ['js-objects-arrays', 'arrays, objects and copies'], ['big-o-basics', 'why one pass is better']],
    related: ['js-objects-arrays', 'big-o-basics', 'two-sum', 'deep-equal', 'get-set-by-path'],
    staff: [
      'Write down every intended difference from the library it replaces.',
      'Test keys and values that an attacker could send.',
      'Keep one source of each helper in a code base.',
      'Move to built-ins when support allows.'
    ],
    sources: [
      ['lodash documentation', 'https://lodash.com/docs/'],
      ['lodash: per method packages', 'https://lodash.com/per-method-packages'],
      ['lodash 4.18.0 release notes', 'https://github.com/lodash/lodash/releases/tag/4.18.0'],
      ['es-toolkit: compatibility with lodash', 'https://es-toolkit.dev/compatibility.html'],
      ['MDN: Object.groupBy()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy'],
      ['MDN: Map.groupBy()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy'],
      ['MDN: Iterator.zip()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator/zip'],
      ['TC39 proposal: Iterator chunking', 'https://github.com/tc39/proposal-iterator-chunking'],
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['webstatus.dev: Iterator.zip', 'https://webstatus.dev/features/iterator-zip-zipkeyed'],
      ['webstatus.dev: array grouping', 'https://webstatus.dev/features/array-group'],
      ['webstatus.dev: iterator methods', 'https://webstatus.dev/features/iterator-methods'],
      ['webstatus.dev: array by copy', 'https://webstatus.dev/features/array-by-copy'],
      ['webstatus.dev: structuredClone', 'https://webstatus.dev/features/structured-clone'],
      ['webstatus.dev: Set methods', 'https://webstatus.dev/features/set-methods']
    ],
    portal: { good: ['One loop each: `groupBy` into `Object.create(null)` or a `Map`, `chunk` with `slice` after checking the size, `uniqBy` with a `Set` of keys, `zip` with a stated length rule.', 'Know `Object.groupBy` and `Set`, the differences from lodash, and that a named import from `lodash` brings the whole library.'], code: { lang: 'js', tags: ['javascript', 'arrays'], src: 'const groups = Object.create(null);\nfor (const item of items) (groups[keyOf(item)] ??= []).push(item);' } },
  });
})();
