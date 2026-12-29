(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('lru-cache', {
    schema: 3,
    id: 'lru-cache',
    track: 'extras',
    order: 5,
    level: 'Medium',
    title: 'LRU cache: a Map-based and a linked-list version',
    concepts: ['algorithms', 'data-structures', 'caching', 'javascript'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a cache with a limited size that throws out what has not been used for the longest time.',
    ask: ['Build a cache with a limited number of places. `get` and `set` must be **O(1)**.', 'How can JavaScript\'s **`Map`** do this so easily?', 'Build it with a **linked list** as well.', 'What about a key that is there already, and the value `undefined`?'],
    plain: 'You want to remember results so that you do not have to calculate them again. But the memory must not grow without end. What do you throw away?',
    start: {
      know: 'You know objects, `Map` and classes.',
      need: 'A cache with 3 places is full, and a fourth value arrives. The idea of LRU: throw out what has **not been used for the longest time**. Probably nobody needs it any more.'
    },
    words: [
      ['Cache', 'A memory for results that would be expensive to get again.'], ['LRU', 'Least recently used: not used for the longest time.'], ['Hit', 'The value is in the cache.'], ['Miss', 'It is not in it.'], ['Evict', 'Throw out, to make space.'], ['O(1)', 'Always the same amount of work, no matter how much is stored.'], ['Insertion order', 'The order in which something was put in.'], ['Linked list', 'Each entry knows its neighbours.'], ['Sentinel', 'An empty entry at the end that saves special cases.']
    ],
    big: [
      { stepper: 'use' },
      'Two rules are enough: **anyone who is used moves to the end**. And: **if it is too full, the first one goes**.'
    ],
    lesson: [
      {
        title: 'What counts as "used"?',
        body: [
          { word: ['Cache', 'Imagine the answers of a server. Asking takes 300 milliseconds, looking into the cache less than one.'] },
          { word: ['LRU', 'Everything that touches an entry makes it "fresh": **reading and writing**. This is the point that many forget. If only writing counted, it would be a simple queue.'] },
          { word: ['Hit', 'The key is there.'] },
          { word: ['Miss', 'It is not. Then you fetch the value and put it in.'] },
          { think: { q: 'The cache contains a, b, c (a is the oldest). You read a. Then d arrives. Who has to go?', a: 'b. By reading, a has become fresh, and b is now the oldest.' } }
        ]
      },
      {
        title: 'What does O(1) demand?',
        body: [
          { word: ['O(1)', 'With 10 or with 100,000 entries: one access takes equally long.'] },
          'We need two things at once: find a key quickly, **and** know the oldest entry quickly.',
          { table: { title: 'Which structure can do what?', head: ['Structure', 'Find a key', 'Know the order'], rows: [['array', 'slow, search through everything', 'yes'], ['object', 'quick', 'not reliable'], ['`Map`', 'quick', '**yes**']] } },
          { word: ['Insertion order', 'A `Map` remembers in which order the keys were put in. The first one is the oldest.'] },
          { play: { id: 'order', title: 'Try it: the order in a Map', js: "const map = new Map([['a', 1], ['b', 2], ['c', 3]]);\nconsole.log([...map.keys()]);\n\nmap.set('a', 10);                 // only changes the value\nconsole.log([...map.keys()]);\n\nmap.delete('a');                  // take it out ...\nmap.set('a', 10);                 // ... and put it in again\nconsole.log([...map.keys()]);", task: 'What is the shortest way to get the first key? Try `map.keys().next().value`.' } },
          { think: { q: 'Why is `map.set(\'a\', 10)` alone not enough to make a fresh?', a: 'An existing key keeps its place. Only removing and putting in again moves it to the end.' } }
        ]
      },
      {
        title: 'Follow one example on paper',
        body: [
          'Before the code, go through a small example by hand. In the interview, draw exactly this on the board. The cache has room for 2 entries. On the left stands the oldest:',
          { table: { title: 'Step by step', head: ['Call', 'Afterwards (oldest … newest)', 'What happened?'], rows: [
            ["`set('a', 1)`", 'a', 'first entry'],
            ["`set('b', 2)`", 'a, b', 'room for it'],
            ["`get('a')`", 'b, a', 'hit. a moves to the end.'],
            ["`set('c', 3)`", 'a, c', 'too full. **b** goes, because it is at the front.'],
            ["`get('b')`", 'a, c', 'miss, `undefined`'],
            ["`set('a', 9)`", 'c, a', 'a new value counts as "used" too']
          ] } },
          "Many people get the fourth line wrong and throw out a, because it was put in first. But `get('a')` made it fresh.",
          { play: { id: 'trace', title: 'Try it: check the table', task: 'Write down the result for `max = 3` first, and then run it.', js: "class LruCache {\n  constructor(max) { this.max = max; this.map = new Map(); }\n  get(key) {\n    if (!this.map.has(key)) return undefined;\n    const value = this.map.get(key);\n    this.map.delete(key); this.map.set(key, value);           // out and in again: now it is the newest\n    return value;\n  }\n  set(key, value) {\n    this.map.delete(key); this.map.set(key, value);\n    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value);   // the oldest\n  }\n}\nconst c = new LruCache(2);\nconst show = (what, result) => console.log(what.padEnd(12), '[' + [...c.map.keys()].join(', ') + ']', result === undefined ? '' : '-> ' + result);\nc.set('a', 1); show(\"set a\");\nc.set('b', 2); show(\"set b\");\nshow(\"get a\", c.get('a'));\nc.set('c', 3); show(\"set c\");\nc.get('b'); show(\"get b (miss)\");\nc.set('a', 9); show(\"set a = 9\");" } },
          "Look closely at `show(\"get a\", c.get('a'))`: the call comes first, then the list is shown. So a already stands at the end.",
          { think: { q: 'Does `has(key)` make an entry fresh?', a: 'That is a decision. In most libraries it does not, because you only ask and does not use the value. Say what you choose.' } }
        ]
      },
      {
        title: 'The version with Map',
        body: [
          { word: ['Evict', 'If there are too many entries after putting in, the first one is thrown out.'] },
          { play: { id: 'map', title: 'The complete LRU cache', js: "class LruCache {\n  #map = new Map();\n  constructor(max) { this.max = max; }\n\n  get(key) {\n    if (!this.#map.has(key)) return undefined;\n    const value = this.#map.get(key);\n    this.#map.delete(key);              // used: move to the end\n    this.#map.set(key, value);\n    return value;\n  }\n\n  set(key, value) {\n    this.#map.delete(key);\n    this.#map.set(key, value);\n    if (this.#map.size > this.max) {\n      this.#map.delete(this.#map.keys().next().value);   // the oldest goes\n    }\n  }\n\n  keys() { return [...this.#map.keys()].join(' '); }\n}\n\nconst cache = new LruCache(3);\ncache.set('a', 1); cache.set('b', 2); cache.set('c', 3);\nconsole.log(cache.keys());\ncache.get('a');\nconsole.log('a was read:', cache.keys());\ncache.set('d', 4);\nconsole.log('d is new:  ', cache.keys());", task: 'Read `b` now. What do you get, and why?' } },
          { lines: { title: 'Three details', lang: 'js', rows: [
            ['has(key)', 'Asks whether the key is there. The value itself could be 0 or `undefined`.'],
            ['delete before set', 'Also for a key that is already there.'],
            ['first put in, then check the size', 'So nobody is thrown out when only a value is changed.']
          ] } },
          { think: { q: 'What happens with `max = 0`?', a: 'Putting in, too large, throwing out again. The cache stays empty, without an error.' } }
        ]
      },
      {
        title: 'The version with a linked list',
        body: [
          'In many interviews it is said: "Without the order of the Map, please." Then you need two parts:',
          { ordered: ['A table (`Map` or object): key → entry. For finding.', 'A list in which each entry knows its neighbours. For the order.'] },
          { word: ['Linked list', 'Each entry has `prev` and `next`. To take one out, you only connect its two neighbours. Nothing has to be moved.'] },
          { figure: 'list' },
          { word: ['Sentinel', 'At the beginning and at the end stands an empty entry. So every real entry **always** has two neighbours, and you need no `if` for the edges.'] },
          { lines: { title: 'the two small steps', lang: 'js', rows: [
            ['function unlink(node) {', 'Takes a node out of the list.'],
            ['  node.prev.next = node.next;', 'The neighbour before it now points to the neighbour after it.'],
            ['  node.next.prev = node.prev;', 'And the one after it points back to the one before it. Nobody points to our node any more.'],
            ['}', ''],
            ['function pushToEnd(node, end) {', 'Puts a node in just before the end marker. This is the place of the "most recently used".'],
            ['  node.prev = end.prev;', 'First the new node gets its two neighbours: on the left the one that was last until now.'],
            ['  node.next = end;', 'On the right the end marker.'],
            ['  end.prev.next = node;', 'Now the old last one has to point to the new node.'],
            ['  end.prev = node;', 'And the end marker as well. This has to come last, because the line above still needs the old value of `end.prev`.'],
            ['}', '']
          ] } },
          { think: { q: 'Why must an entry also know its own **key**?', a: 'When the oldest is thrown out, it must also be deleted from the table. For this you need its key.' } }
        ]
      },
      {
        title: 'Where do you use it?',
        body: [
          { ordered: ['Answers of a server: the last 50 searches.', 'Pictures that have been decoded.', 'Results of an expensive function (memoize with a limit).'] },
          { lines: { title: 'around a function', lang: 'js', rows: [
            ['const cache = new LruCache(50);', 'Room for 50 results.'],
            ['async function search(text) {', 'A search that remembers its results.'],
            ['  const known = cache.get(text);', 'Look into the cache first. This also marks the entry as recently used.'],
            ['  if (known !== undefined) return known;', 'A hit: no request is needed.'],
            ['  const result = await fetchResults(text);', 'A miss: we have to ask the server.'],
            ['  cache.set(text, result);', 'Remember it for the next time. If the cache is full, the oldest entry is thrown out.'],
            ['  return result;', 'Give back the new result.'],
            ['}', '']
          ] } },
          'LRU says nothing about **age**. A price that is an hour old remains in the cache if it is read often. For data that changes, add a time limit.',
          { demo: 0 },
          { think: { q: 'When is LRU a bad choice?', a: 'If you go through more entries than there is space, always in the same order. Then each one is thrown out just before it is needed again.' } }
        ]
      },
      {
        title: 'Which size is right?',
        body: [
          '"How large do you make it?" is a good question to ask yourself. A cache of size 10 that is asked for 1,000 different things nearly never hits. One of size 100,000 fills the memory of a phone.',
          'The number that decides is the **hit rate**: hits divided by all questions. Do not guess it, try it with real or similar data:',
          { play: { id: 'rate', title: 'Try it: try sizes', task: 'Make all things equally popular: `Math.floor(random() * 1000)`. Does a cache still help?', js: "let seed = 42;\nconst random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // always the same \"random\" numbers\nconst popular = () => Math.floor(1000 * random() ** 12);                   // small numbers come much more often\n\nfor (const max of [10, 50, 100, 300, 600, 1000]) {\n  seed = 42;\n  const map = new Map(); let hits = 0;\n  for (let i = 0; i < 20_000; i++) {\n    const key = popular();\n    if (map.has(key)) { hits++; map.delete(key); }\n    map.set(key, true);\n    if (map.size > max) map.delete(map.keys().next().value);\n  }\n  console.log('size', String(max).padStart(4), '-> hits', (hits / 200).toFixed(1) + ' %');\n}" } },
          'You see a typical picture: at the beginning each step helps a lot, later hardly at all. The good size lies where the numbers flatten out. Above it you pay memory for very little.',
          'Behind this is an experience: a few things are asked for all the time, and most things rarely. The newest news, the best-selling products. Exactly then LRU is good.',
          { think: { q: 'The hit rate is 3 %. What do you do?', a: 'Ask whether a cache makes sense here at all. With 3 % one has all the disadvantages, memory and old data, and nearly no gain.' } }
        ]
      }
    ],
    deeper: [
      { title: 'With a time limit', body: [
        'Store `{ value, until: Date.now() + 60_000 }`. When reading, check whether it is over. If yes: delete it and return `undefined`. Such a limit is called TTL (time to live).'
      ] },
      { title: 'LFU', body: [
        'Least **frequently** used: throw out what was used most rarely. It keeps favourites better, but it is more complicated, and old favourites stay for ever.'
      ] },
      { title: 'How fast is it really?', body: [
        '`map.keys().next()` can become slower with very many entries, because the engine jumps over deleted places. With some thousand entries you do not notice it. Measure if it matters.'
      ] },
      { title: 'In real projects', body: [
        'The package `lru-cache` can also limit by size in bytes and by time. For answers of a server in React, TanStack Query already does the work.'
      ] }
    ],
    walk: [
      'The complete version with the linked list, compared with the `Map` version. Thousands of random steps must give the same result:',
      { play: { id: 'list', title: 'Linked list, and a test', js: "class LruList {\n  constructor(max) {\n    this.max = max;\n    this.table = new Map();\n    this.start = {};                       // two empty entries\n    this.end = { prev: this.start };\n    this.start.next = this.end;\n  }\n  #unlink(node) { node.prev.next = node.next; node.next.prev = node.prev; }\n  #push(node) {\n    node.prev = this.end.prev; node.next = this.end;\n    this.end.prev.next = node; this.end.prev = node;\n  }\n  get(key) {\n    const node = this.table.get(key);\n    if (!node) return undefined;\n    this.#unlink(node); this.#push(node);\n    return node.value;\n  }\n  set(key, value) {\n    const old = this.table.get(key);\n    if (old) this.#unlink(old);\n    const node = { key, value };\n    this.table.set(key, node); this.#push(node);\n    if (this.table.size > this.max) {\n      const oldest = this.start.next;\n      this.#unlink(oldest); this.table.delete(oldest.key);\n    }\n  }\n}\n\nclass LruMap {\n  #m = new Map(); constructor(max) { this.max = max; }\n  get(k) { if (!this.#m.has(k)) return undefined; const v = this.#m.get(k); this.#m.delete(k); this.#m.set(k, v); return v; }\n  set(k, v) { this.#m.delete(k); this.#m.set(k, v); if (this.#m.size > this.max) this.#m.delete(this.#m.keys().next().value); }\n}\n\nconst a = new LruList(5), b = new LruMap(5);\nlet different = 0;\nfor (let i = 0; i < 20000; i++) {\n  const key = Math.floor(Math.random() * 9);\n  if (Math.random() < 0.5) { a.set(key, i); b.set(key, i); }\n  else if (a.get(key) !== b.get(key)) different++;\n}\nconsole.log('20000 steps,', different, 'differences');", task: 'Remove the line `this.table.delete(oldest.key)`. What happens to the test?' } },
      { lines: { title: 'What you should be able to explain', lang: 'js', rows: [
        ['this.start.next', 'The oldest entry stands directly after the start.'],
        ['this.end.prev', 'The freshest one stands directly before the end.'],
        ['{ key, value }', 'The entry knows its key, so that the table can be cleaned.']
      ] } }
    ],
    mistakes: [
      { wrong: '`get` only reads.', right: 'Reading makes an entry fresh. It must move to the end.' },
      { wrong: '`if (map.get(key))` as a check.', right: '0 and an empty text would count as a miss. Use `has`.' },
      { wrong: '`map.set` moves a known key to the end.', right: 'It keeps its place. Delete it first.' },
      { wrong: 'First throw out, then put in.', right: 'If the key was already there, you have thrown one out for nothing.' },
      { wrong: 'Storing the time and searching for the smallest.', right: 'Searching is O(n). The order itself is the information.' }
    ],
    say: [
      'An LRU cache must find a key quickly and know the order of use. A Map can do both, because it keeps the insertion order.',
      'With get and set I delete the key and put it in again, so that it stands at the end. If there are too many, I remove the first key.',
      'The classic version has a table from key to entry and a doubly linked list with two empty entries at the ends. Taking out and putting in only change a few pointers, so everything is O(1).'
    ],
    follow: [
      ['How do you test it?', 'With the example a, b, c, read a, put in d: b must be gone. And with random steps against a second version.'],
      ['Why doubly linked?', 'To take out an entry, you need the one **before** it. With only `next` you would have to search from the front.'],
      ['Do two tabs share the cache?', 'No. Each tab has its own memory. For sharing there are IndexedDB or a service worker.'],
      ['How do you choose the size?', 'Measure the share of hits. If more places hardly improve it, it is large enough.'],
      ['How do you find the right size?', 'I measure the hit rate with real data for some sizes, and take the point after which more memory hardly brings anything.']
    ],
    quiz: [
      ['What does LRU mean?', 'Least recently used: not used for the longest time.'],
      ['a, b, c are in it. You read b, then a. Who is the oldest?', 'c'],
      ['How do you move a key to the end of a `Map`?', '`delete`, then `set`.'],
      ['How do you get the oldest key?', '`map.keys().next().value`'],
      ['What are the two empty entries for?', 'Every real entry then always has two neighbours: no special cases.'],
      ['Why does the entry store its key?', 'So that it can also be deleted from the table.'],
      ['Room for 2: set a, set b, get a, set c. What is left?', 'a and c. By `get`, a became newer than b.']
    ],
    takeaways: [
      'Used means: to the end.',
      'Too full means: the first one goes.',
      '`Map` keeps the order.',
      'List plus table: the classic answer.',
      'For old data you also need a time limit.'
    ],
    figures: [
      {
        id: 'list', viewBox: '0 0 360 190', title: 'Table and list',
        desc: 'Above the table with the keys a, b, c. Each points to its entry in the list. The list begins with an empty start and ends with an empty end.',
        caption: 'The table finds, the list knows the order. Each arrow also exists in the other direction (`prev`).',
        svg: `${T(8, 24, 'table', 'd-dim d-small')}${['a', 'b', 'c'].map((k, i) => `${B(88 + i * 68, 6, 48, 32, 'f-yellow', k)}${A('M' + (112 + i * 68) + ' 38 V76')}`).join('')}${B(6, 80, 60, 44, 'f-grey d-dash', 'start')}${['a', 'b', 'c'].map((k, i) => B(88 + i * 68, 80, 48, 44, 'f-blue', k)).join('')}${B(294, 80, 60, 44, 'f-grey d-dash', 'end')}${[66, 136, 204, 272].map(x => `${A('M' + x + ' 94 H' + (x + 18))}`).join('')}${T(112, 152, 'oldest', 'd-dim d-small d-mid')}${T(248, 152, 'freshest', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'use', viewBox: '0 0 360 140', title: 'A cache with three places',
        desc: 'a b c. Read a: b c a. Put in d: too full. b goes: c a d.',
        svg: frames([[['a', 'b', 'c'], '', 'Three entries. a was used the longest time ago, c just now.', ''], [['b', 'c', 'a'], 'a', 'a is read. So it moves to the end: now it is the freshest.', 'f-green'], [['b', 'c', 'a', 'd'], 'b', 'd is put in. Four are too many: the first one, b, has to go.', 'f-red'], [['c', 'a', 'd'], 'd', 'b is gone. c is now the oldest.', 'f-green']].map(([r, hi, t, c]) => [t, `${T(8, 18, 'oldest', 'd-dim d-small')}${T(300, 18, 'freshest', 'd-dim d-small')}${r.map((k, i) => B(20 + i * 84, 34, 68, 56, k === hi ? c : 'f-blue', k)).join('')}${T(180, 122, r.length + ' of 3 places', 'd-text d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Play the cache',
        intro: 'Three places. Press a key: if it is there, it is a hit, otherwise it is put in.',
        markup: `<div class="demo-controls">${['a', 'b', 'c', 'd', 'e'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" class="lr-x">Empty</button></div><div class="demo-stage"><p>oldest <b class="lr-o"></b> freshest</p><p>Hits: <b class="lr-h">0</b>, misses: <b class="lr-m">0</b></p></div><p class="demo-readout lr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let m = new Map(), h = 0, x = 0;
          function draw(t) { $('.lr-o').textContent = [...m.keys()].join(' ') || '(empty)'; $('.lr-h').textContent = h; $('.lr-m').textContent = x; G.put($('.lr-r'), t); }
          for (const b of root.querySelectorAll('[data-k]')) b.addEventListener('click', () => { const k = b.dataset.k; if (m.has(k)) { h++; m.delete(k); m.set(k, 1); draw(k + ' is a hit and moves to the end.'); } else { x++; m.set(k, 1); let t = k + ' was not there and is put in.'; if (m.size > 3) { const o = m.keys().next().value; m.delete(o); t += ' ' + o + ' has to go.'; } draw(t); } });
          $('.lr-x').addEventListener('click', () => { m = new Map(); h = x = 0; draw('Empty.'); }); draw('Press a, b, c, a, d. Who goes?');
        },
        read: 'Then try a, b, c, d, a, b, c, d several times: with three places there is never a hit.'
      }
    ],
    prereqs: [['memoize', 'a cache around a function'], ['big-o-basics', 'what O(1) means'], ['js-objects-arrays', 'objects that point to others']],
    related: ['memoize', 'big-o-basics', 'http-caching-etag', 'lodash-style-helpers', 'js-objects-arrays'],
    staff: [
      'Choose the limit by the share of hits, and by weight if entries differ in size.',
      'Close what is thrown out: connections, workers, object URLs.',
      'A single walk through all data empties an LRU cache; rules that count use are stronger there.',
      'Measure claims about O(1) with your own numbers.'
    ],
    sources: [
      ['MDN: Map, insertion order', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: Map.prototype.keys()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/keys'],
      ['ECMAScript: Map objects and Map iterators', 'https://tc39.es/ecma262/multipage/keyed-collections.html#sec-map-objects'],
      ['V8 blog: hash tables and hidden hash codes', 'https://v8.dev/blog/hash-code'],
      ['lru-cache on GitHub', 'https://github.com/isaacs/node-lru-cache'],
      ['LeetCode 146: LRU Cache', 'https://leetcode.com/problems/lru-cache/']
    ],
    portal: {
      good: ['`Map` version: `get` and `set` are delete plus set, so the key moves to the end; the first key is the oldest and is evicted.', 'List version: table key to node, doubly linked list, two sentinels, the node keeps its key; `has` for hits; compare both versions with random steps.'],
      code: { lang: 'js', tags: ['algorithms', 'caching', 'map'], src: "class LruCache {\n  #map = new Map();\n  constructor(max) { this.max = max; }\n\n  get(key) {\n    if (!this.#map.has(key)) return undefined;\n    const value = this.#map.get(key);\n    this.#map.delete(key);          // move to the end\n    this.#map.set(key, value);\n    return value;\n  }\n  set(key, value) {\n    this.#map.delete(key);\n    this.#map.set(key, value);\n    if (this.#map.size > this.max) this.#map.delete(this.#map.keys().next().value);\n  }\n}" }
    }
  });
})();
