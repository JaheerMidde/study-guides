(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  registerGuide('map-set-weakmap', {
    schema: 3,
    id: 'map-set-weakmap',
    track: 'js',
    order: 37,
    level: 'Easy',
    title: 'Map, Set, WeakMap and WeakSet: when a plain object or array is the wrong tool',
    concepts: ['javascript', 'data-structures', 'memory'],
    verified: '2026-12-29',
    goal: 'After this guide you can choose between an object, a Map, a Set and a WeakMap, and explain why a WeakMap does not keep its keys alive.',
    ask: ['How is a **Map** different from a plain object?', 'What is a **Set** for, and how do you remove duplicates with it?', 'What does the "weak" in **WeakMap** mean?', 'When would you pick each one in real code?'],
    plain: 'I can store things in an object or an array. Why does JavaScript have four more containers, and when should I use them?',
    start: {
      know: 'You know objects, arrays and `for...of`.',
      need: 'Keep one question for each container: **what are the keys, and who decides when an entry goes away?** The answer picks the container for you.'
    },
    words: [
      ['Map', 'A list of key and value pairs, where a key can be any value, even an object.'],
      ['Set', 'A collection of values where each value appears at most once.'],
      ['SameValueZero', 'The rule that Map and Set use to decide whether two keys are the same. It is like ===, except that NaN equals NaN.'],
      ['WeakMap', 'A Map whose keys must be objects, and which does not stop those objects from being freed.'],
      ['WeakSet', 'A Set of objects that does not stop them from being freed.'],
      ['Garbage collection', 'The engine frees memory for values that no code can reach any more.']
    ],
    big: [
      { table: { title: 'Pick a container', head: ['You need', 'Use'], rows: [['a record with known field names', 'object'], ['an ordered list', 'array'], ['a lookup with any kind of key, often changed', '**Map**'], ['unique values, fast "is it there?"', '**Set**'], ['extra data about objects you do not own', '**WeakMap**'], ['a mark on objects, such as "already seen"', '**WeakSet**']] } },
      { figure: 'weak' }
    ],
    lesson: [
      {
        title: 'Map: a lookup with any key',
        body: [
          { word: ['Map', 'Create it with `new Map()`. Write with `set(key, value)`, read with `get(key)`, ask with `has(key)`, remove with `delete(key)`. `size` tells you how many entries there are.'] },
          'An object turns every key into a string. A Map keeps the key as it is:',
          { play: { id: 'keys', title: 'Try it: object keys versus Map keys', task: 'Add `m.set(user, \'online\')` and read it back with `m.get(user)`.', js: "const obj = {};\nobj[1] = 'number one';\nobj['1'] = 'text one';\nconsole.log(Object.keys(obj));      // only one key\n\nconst m = new Map();\nm.set(1, 'number one');\nm.set('1', 'text one');\nconsole.log(m.size, m.get(1), m.get('1'));\n\nconst user = { name: 'Asha' };" } },
          { table: { title: 'Object or Map?', head: ['', 'Object', 'Map'], rows: [['Key types', 'strings and symbols', 'any value'], ['Order', 'mostly insertion, numbers first', 'always insertion order'], ['Count', '`Object.keys(o).length`', '`m.size`'], ['Loop', '`Object.entries(o)`', '`for (const [k, v] of m)`'], ['Becomes JSON', 'directly', 'convert first']] } },
          { think: { q: 'You count how often each word appears in a long text, and add words all the time. Object or Map?', a: 'A Map. Keys are added often, and a word like "constructor" cannot clash with something the object already has.' } }
        ]
      },
      {
        title: 'Set: each value once',
        body: [
          { word: ['Set', 'Create it with `new Set()`. `add(value)` does nothing if the value is already there. `has(value)` is fast, even for many values.'] },
          { word: ['SameValueZero', 'Two values count as the same key when they are `===`, with one exception: `NaN` matches `NaN`. Two different objects are never the same, even if they look alike.'] },
          { figure: 'set' },
          { play: { id: 'unique', title: 'Try it: remove duplicates', task: 'Add two objects `{ id: 1 }` to the list. Are both kept? Why?', js: "const tags = ['js', 'css', 'js', 'html', 'css'];\nconst unique = [...new Set(tags)];\nconsole.log(unique);\n\nconst seen = new Set(['a', 'b']);\nconsole.log(seen.has('a'), seen.has('z'));" } },
          '`[...new Set(list)]` is the shortest way to remove duplicates, and it keeps the first order.',
          { think: { q: 'Why is `seen.has(x)` better than `list.includes(x)` inside a loop over 10,000 items?', a: '`includes` walks the whole array each time. `has` looks the value up directly, so the loop stays fast as the data grows.' } }
        ]
      },
      {
        title: 'Garbage collection in one minute',
        body: [
          { word: ['Garbage collection', 'You never free memory yourself. The engine finds values that no variable, object or closure can reach any more, and frees them.'] },
          'A normal Map holds its keys **strongly**. As long as the Map lives, every key in it can still be reached, so it is never freed.',
          'That is a problem when the keys are DOM elements or objects from someone else. You remove the element from the page, but your Map still holds it, so it stays in memory.',
          { think: { q: 'A cache Map stores data for each DOM element that was ever shown. The page runs for hours. What happens?', a: 'Memory keeps growing. Every removed element is still a key in the Map, so none of them can be freed.' } }
        ]
      },
      {
        title: 'WeakMap and WeakSet: let go when nobody else holds on',
        body: [
          { word: ['WeakMap', 'Keys must be objects (or symbols that were not registered with `Symbol.for`). If nothing else holds a key, the engine may free it, and its entry disappears.'] },
          { word: ['WeakSet', 'The same idea for marks: "I have seen this object". It does not keep the object alive.'] },
          'Because entries can vanish at any time, a WeakMap has **no** `size`, no `keys()` and no loop. You can only ask about a key you already hold.',
          { code: { label: 'extra data for elements you do not own', lang: 'js', src: "const clicks = new WeakMap();\n\nfunction track(button) {\n  clicks.set(button, (clicks.get(button) ?? 0) + 1);\n}\n\n// When the button is removed and nothing else holds it,\n// its entry can be freed too. No cleanup code needed.", notes: ['The data lives beside the element, not on it, so you do not add strange fields to DOM nodes.', 'You cannot list all tracked buttons. That is the price for not keeping them alive.'] } },
          { think: { q: 'Why can a WeakMap not have a `size`?', a: 'The engine may free keys whenever it likes. A count would change at random moments, so the language does not offer one.' } }
        ]
      },
      {
        title: 'Choosing in real code',
        body: [
          { list: ['**Map** for caches with string or id keys, counters, and lookups that change often.', '**Set** for selected ids in a table, tags, and "seen" checks in a loop.', '**WeakMap** for data about DOM nodes or objects from a library, and for caching results per object.', '**WeakSet** for "already handled" marks, such as cycle checks in deep clone.'] },
          { play: { id: 'select', title: 'Try it: selected rows with a Set', task: 'Write `toggle(2)` twice more. What is in the set at the end?', js: "const selected = new Set();\nfunction toggle(id) {\n  if (selected.has(id)) selected.delete(id);\n  else selected.add(id);\n}\n\ntoggle(1); toggle(2); toggle(3); toggle(2);\nconsole.log([...selected]);\nconsole.log('rows chosen:', selected.size);" } },
          { think: { q: 'You store a Set in React state and call `selected.add(id)`. The screen does not update. Why?', a: 'You changed the same Set, so React sees the same object. Make a new one: `setSelected(prev => new Set(prev).add(id))`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Set operations', body: [
        'Newer engines give Sets methods such as `union()`, `intersection()` and `difference()`. Before that, people wrote them with a loop and `has()`.'
      ] },
      { title: 'Maps and JSON', body: [
        '`JSON.stringify(new Map())` gives `{}`. Convert first: `Object.fromEntries(map)` for string keys, or `[...map]` for a list of pairs.'
      ] },
      { title: 'WeakRef', body: [
        'A `WeakRef` holds one object weakly, and `FinalizationRegistry` tells you after it was freed. Both are rarely needed and their timing is not predictable.'
      ] }
    ],
    walk: [
      'A small cache that remembers a slow result for each object, without keeping the objects alive:',
      { code: { label: 'cache-per-object.js', lang: 'js', src: "const cache = new WeakMap();\n\nfunction totalPrice(cart) {\n  if (cache.has(cart)) return cache.get(cart);\n  const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);\n  cache.set(cart, total);\n  return total;\n}", notes: ['When a cart object is no longer used anywhere, its cached total can be freed with it.', 'This works only if a cart is never changed in place. A changed cart is a new object, so it gets a new entry.'] } },
      { lines: { title: 'The same with a normal Map, and why it leaks', lang: 'js', rows: [
        ['const cache = new Map();', 'The Map holds every cart strongly.'],
        ['cache.set(cart, total);', 'This cart can now never be freed while the cache lives.'],
        ['// after 8 hours', 'Thousands of old carts are still in memory.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Using an object as a dictionary with keys from users.', right: 'Use a Map. Keys like `__proto__` or `constructor` cannot break it.' },
      { wrong: 'Expecting two objects that look the same to be one key.', right: 'Map and Set compare objects by identity. Use an id string as the key instead.' },
      { wrong: 'Looping over a WeakMap.', right: 'It cannot be listed. Use a Map if you need to see all entries.' },
      { wrong: 'Keeping DOM elements as keys in a Map forever.', right: 'Use a WeakMap, so removed elements can be freed.' },
      { wrong: 'Changing a Set in React state in place.', right: 'Create a new Set, so React sees a new value.' }
    ],
    say: [
      'A Map is a key value store where keys can be any value, it keeps insertion order and has size. A Set keeps each value once and answers has quickly, so I use it to remove duplicates and for selected ids.',
      'Both compare keys with SameValueZero, so two objects that look alike are still two keys.',
      'A WeakMap only takes objects as keys and holds them weakly: if nothing else references the key, it can be garbage collected and the entry goes with it. That is why it has no size and cannot be iterated. I use it for data about DOM nodes or for a cache per object.'
    ],
    follow: [
      ['Why not always use a Map instead of an object?', 'An object is simpler for records with fixed fields and turns into JSON directly.'],
      ['Is `map.get` faster than `obj[key]`?', 'Both are fast. A Map is usually better when keys are added and removed often.'],
      ['How do you turn a Map into an object?', '`Object.fromEntries(map)`, when the keys are strings.'],
      ['Can a WeakMap key be a string?', 'No. Keys must be objects or non-registered symbols.'],
      ['Where does a WeakSet help in an interview task?', 'In deep clone or deep equal, to remember objects already visited without keeping them alive.']
    ],
    quiz: [
      ['Which container keeps each value only once?', 'A Set.'],
      ['How do you remove duplicates from an array?', '`[...new Set(list)]`.'],
      ['What kind of keys does a WeakMap accept?', 'Objects, and symbols that were not registered.'],
      ['Why does a WeakMap have no size?', 'Entries can be freed at any time, so a count would not be reliable.'],
      ['Are `{ id: 1 }` and `{ id: 1 }` the same Map key?', 'No. They are two different objects.'],
      ['Which keeps insertion order for all keys?', 'A Map.']
    ],
    takeaways: [
      'Object for records, Map for lookups that change, any key type.',
      'Set for unique values and fast has checks.',
      'Map and Set compare objects by identity.',
      'A WeakMap lets keys be freed, so it cannot be listed or counted.',
      'Use WeakMap or WeakSet for data about objects you do not own.'
    ],
    figures: [
      {
        id: 'weak', viewBox: '0 0 360 190', title: 'Strong and weak keys',
        desc: 'Left: a Map holds an element that was removed from the page, so it stays in memory. Right: a WeakMap does not hold it, so it can be freed.',
        caption: 'A Map keeps its keys alive. A WeakMap does not.',
        svg: `${T(90, 18, 'Map', 'd-bold d-mid')}${B(20, 30, 140, 44, 'f-blue', 'cache Map')}${A('M90 78 V104')}${B(20, 108, 140, 50, 'f-red', 'removed button', 'still in memory')}${T(270, 18, 'WeakMap', 'd-bold d-mid')}${B(200, 30, 140, 44, 'f-blue', 'cache WeakMap')}${B(200, 108, 140, 50, 'f-green', 'removed button', 'can be freed')}${T(270, 92, 'weak: does not hold', 'd-dim d-small d-mid')}${T(180, 182, 'nothing else points to the button', 'd-dim d-small d-mid')}`
      },
      {
        id: 'set', viewBox: '0 0 360 120', title: 'A Set drops repeats',
        desc: 'A list with js, css, js, html, css goes into a Set, which keeps js, css and html.',
        caption: 'Repeats are dropped, and the first order stays.',
        svg: `${B(10, 30, 150, 56, 'f-grey', 'js css js', 'html css')}${A('M164 58 H196')}${B(200, 30, 150, 56, 'f-green', 'js css html', 'new Set(list)')}`
      }
    ],
    steppers: [],
    demos: [],
    prereqs: [['js-objects-arrays', 'objects, arrays and spread'], ['equality-coercion', 'what === compares']],
    related: ['find-memory-leak', 'deep-clone-full', 'lru-cache', 'memoize', 'iterators-generators'],
    staff: [
      'Ask for a Map where user input becomes keys.',
      'Look for long-lived Maps keyed by DOM nodes in memory reviews.',
      'Convert Maps and Sets explicitly before they go into JSON.'
    ],
    sources: [
      ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: Set', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set'],
      ['MDN: WeakMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management']
    ],
    portal: {
      good: ['Map: any key type, insertion order, size; Set: unique values with fast has. Both compare with SameValueZero, so objects are keys by identity.', 'WeakMap and WeakSet hold object keys weakly, so they can be garbage collected; that is why they have no size and cannot be iterated.'],
      code: { lang: 'js', tags: ['javascript', 'map', 'set', 'weakmap'], src: "const unique = [...new Set(tags)];\nconst meta = new WeakMap();\nmeta.set(element, { clicks: 1 });" }
    }
  });
})();
