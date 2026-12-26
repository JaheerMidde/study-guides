(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the call, the chain between two empty nodes, the lookup table, a remark.
  const fr = (call, names, hot, gone, note) => `${T(12, 22, call, 'd-mono d-bold')}${T(12, 52, 'oldest', S)}${T(560, 52, 'newest', S + ' d-end')}
    ${B(12, 62, 40, 44, 'f-none d-dash')}${names.map((n, i) => `${L(`M${i ? 212 + (i - 1) * 152 : 52} 78 H${76 + i * 152}`)}${L(`M${i ? 212 + (i - 1) * 152 : 52} 90 H${76 + i * 152}`)}${B(76 + i * 152, 62, 136, 44, n === hot ? 'f-green' : 'f-blue', [n, 'd-bold'])}`).join('')}${L(`M${names.length ? 60 + names.length * 152 : 52} 84 H${520}`)}${B(520, 62, 40, 44, 'f-none d-dash')}
    ${gone ? B(590, 62, 118, 44, 'f-red', [gone, 'd-bold']) + T(649, 52, 'thrown out', 'd-bad d-small d-mid') : ''}${T(12, 144, note, 'd-dim')}`;

  registerGuide('lru-cache', {
    schema: 2,
    id: 'lru-cache', track: 'extras', order: 5, level: 'Medium',
    title: 'LRU cache: a Map-based and a linked-list version',
    concepts: ['algorithms', 'data-structures', 'caching', 'javascript'],
    verified: '2026-12-25',
    goal: 'Pell guides visitors through a cave with forty chambers. The tablet can hold three large 3D maps, and at the bottom of the cave there is no signal to load a fourth one. Which map has to go when a new one comes? By the end of this guide you will be able to build the usual answer, the cache that throws out what was not used for the longest time, in two ways: in 15 lines with a `Map`, and with a linked list as the classic question wants it. And you will know why the famous 15 lines get slow with 100,000 entries, and how one line repairs them.',
    question: ['LRU cache: a Map-based and a linked-list version.'],
    ask: [
      'Build a cache with a limited number of places. `get` and `set` must be **O(1)**.',
      "How can JavaScript's `Map` do this **without** a linked list?",
      'Build the version with a **linked list and a table**. What are the two empty nodes for?',
      'What about a key that is there already, the value `undefined`, and a limit of **0**?'
    ],
    plain: 'There is room for only a few things. If a new one comes, the one that nobody has touched for the longest time must go. Touching one makes it young again.',
    expects: [
      'That **reading** counts as use, and that `get` therefore changes the order.',
      'That you know: a `Map` keeps the order in which keys came in.',
      'That you can move a node in a linked list without searching for it.',
      'That you test for a key with `has`, so `undefined` can be a value.',
      'That "O(1)" is a claim that you can check, and not a word that ends the discussion.'
    ],
    words: [
      ['Cache', 'A small, quick store for things that are slow to get.'],
      ['LRU', '**Least recently used**: when it is full, the entry that was not used for the longest time goes.'],
      ['Hit and miss', 'A **hit**: it is in the cache. A **miss**: it must be loaded.'],
      ['Eviction', 'Throwing an entry out to make room.'],
      ['O(1)', 'The work for one step does not grow with the number of entries.'],
      ['Insertion order', 'The order in which keys were put into a `Map`. It gives them back in this order.'],
      ['Iterator', 'An object that hands out one entry after the other with `next()`.'],
      ['Node', 'One element of a linked list: a value with links to its neighbours.'],
      ['Doubly linked list', 'A chain in which each node knows the one before it and the one after it.'],
      ['Sentinel', 'An empty node at the end of a list, so that every real node has two neighbours.'],
      ['Hash table', 'The structure behind `Map`: it finds a key without searching.'],
      ['TTL', '**Time to live**: how long an entry may be used before it is too old.'],
      ['LFU', '**Least frequently used**: the entry that was used the fewest times goes.'],
      ['Reference model', 'A second, simple or well-known version that you compare your own one with.']
    ],
    prereqs: [
      ['memoize', 'a cache around a function, and the choice of the key'],
      ['big-o-basics', 'what O(1) and O(n) mean'],
      ['js-objects-arrays', 'objects that point to other objects']
    ],
    analogy: {
      title: 'three maps in the pocket',
      paras: [
        'Before the tablet there were paper maps, and Pell\'s pocket holds three. They lie in a pile. Whichever map Pell has just used goes **on top**. If a fourth one is needed, the one **at the bottom** goes back to the hut. Nobody has to write down when each map was used. The pile knows it.',
        'It is important that looking counts, too. The map of the gate is the first one that Pell took, and it is also used at the end of every tour. If each look puts it on top, it never reaches the bottom. If only **new** maps went on top, Pell would throw away the most useful one after an hour. That would be another rule, "first in, first out".'
      ]
    },
    figures: [
      {
        id: 'pile', viewBox: '0 0 720 226', title: 'Looking counts as use',
        desc: 'Two piles after the same tour gate, lake, organ, then gate again, then chapel. With the LRU rule the look at gate has put it at the end, so lake is thrown out. With the rule first in first out, gate is thrown out although it was just used.',
        caption: 'Tour: gate, lake, organ, **gate**, chapel. Only one rule remembers the second look at the gate.',
        svg: `${T(12, 24, 'LRU', 'd-bold')}${['organ', 'gate', 'chapel'].map((n, i) => B(200 + i * 130, 36, 118, 44, n === 'gate' ? 'f-green' : 'f-blue', [n, 'd-bold'])).join('')}${B(12, 36, 118, 44, 'f-red', ['lake', 'd-bold'])}${T(71, 100, 'goes', 'd-bad d-mid')}${A('M196 58 H136', '-bad')}${T(606, 63, 'gate stays', 'd-good')}
          ${T(12, 138, 'First in, first out', 'd-bold')}${['lake', 'organ', 'chapel'].map((n, i) => B(200 + i * 130, 150, 118, 44, 'f-blue', [n, 'd-bold'])).join('')}${B(12, 150, 118, 44, 'f-red', ['gate', 'd-bold'])}${T(71, 214, 'goes', 'd-bad d-mid')}${A('M196 172 H136', '-bad')}${T(606, 177, 'just used!', 'd-bad')}`
      },
      {
        id: 'map', viewBox: '0 0 720 200', title: 'A Map is already a pile',
        desc: 'A Map with three keys in the order gate, lake, organ. get of gate deletes the key and sets it again. Now the order is lake, organ, gate. The first key of the Map is always the oldest one.',
        caption: '`delete` and `set` again: the key moves to the **end**. The first key is the oldest.',
        svg: `${T(12, 40, 'before', 'd-dim')}${['gate', 'lake', 'organ'].map((n, i) => B(120 + i * 140, 16, 126, 42, i ? 'f-blue' : 'f-yellow', [`'${n}'`, M])).join('')}${A('M183 62 C190 120 600 120 610 150')}${T(396, 92, 'delete, then set', 'd-dim d-mid')}
          ${T(12, 174, 'after', 'd-dim')}${['lake', 'organ'].map((n, i) => B(260 + i * 140, 150, 126, 42, 'f-blue', [`'${n}'`, M])).join('')}${B(540, 150, 126, 42, 'f-green', ["'gate'", M])}${B(120, 150, 126, 42, 'f-none d-dash')}`
      },
      {
        id: 'holes', viewBox: '0 0 720 216', title: 'Why the famous line gets slow',
        desc: 'Inside the Map, deleted places stay as holes until the table is built anew. A new iterator for each eviction begins at the very beginning and walks over all holes to the first living key. An iterator that is kept stands already behind the holes and needs one step.',
        caption: '`keys().next()` starts at the **beginning** each time. A kept iterator goes on where it was.',
        svg: `${Array.from({ length: 16 }, (_, i) => B(12 + i * 44, 76, 38, 40, i < 11 ? 'f-none d-dash' : 'f-blue', [i < 11 ? '' : 'key', 'd-small'])).join('')}${T(12, 24, 'a new iterator each time: over all holes, again and again', 'd-bad')}${A('M20 60 C120 34 400 34 510 72', '-bad')}
          ${T(250, 142, 'places of deleted keys', 'd-dim d-mid')}${T(604, 142, 'living keys', 'd-dim d-mid')}${A('M474 176 C484 160 496 150 508 122', '-good')}${T(464, 196, 'one iterator, kept: one step', 'd-good d-mid')}`
      },
      {
        id: 'links', viewBox: '0 0 720 214', title: 'Taking a node out needs no search',
        desc: 'A chain of the empty first node, lake, gate, organ and the empty last node. To take gate out, lake is linked to organ and organ to lake. Four links are written in total when gate is put before the last node.',
        caption: 'Because gate knows **both** neighbours, two writes close the gap. The length of the list does not matter.',
        svg: `${B(12, 86, 70, 46, 'f-none d-dash', ['first', S])}${B(118, 86, 116, 46, 'f-blue', ['lake', 'd-bold'])}${B(302, 86, 116, 46, 'f-yellow', ['gate', 'd-bold'])}${B(486, 86, 116, 46, 'f-blue', ['organ', 'd-bold'])}${B(638, 86, 70, 46, 'f-none d-dash', ['last', S])}
          ${L('M82 109 H118')}${L('M602 109 H638')}${`<path class="d-line d-dash" d="M234 109 H302 M418 109 H486"/>`}
          ${A('M176 82 C230 30 480 30 540 82', '-good')}${T(360, 34, 'lake.newer = organ', 'd-mono d-good d-mid')}${A('M544 136 C480 190 230 190 180 136', '-good')}${T(360, 200, 'organ.older = lake', 'd-mono d-good d-mid')}`
      },
      {
        id: 'speed', viewBox: '0 0 720 246', title: 'Time for one step, measured',
        desc: 'Table-like picture with four versions and three sizes. With 100 entries all versions take about 170 to 190 nanoseconds. With 10,000 entries the simple Map version takes 3,400, the others about 300. With 100,000 entries the simple version takes 15,500, the others 520 to 670.',
        caption: 'Node 24, texts as keys, mixed hits and misses. The first bar is the **textbook** version.',
        svg: `${[['100 entries', [190, 170, 180]], ['10,000 entries', [3420, 280, 330]], ['100,000 entries', [15460, 540, 670]]].map(([t, v], g) => `${T(12, 34 + g * 80, t, 'd-bold')}${v.map((n, i) => `<rect class="${['f-red', 'f-green', 'f-blue'][i]}" x="170" y="${14 + g * 80 + i * 21}" width="${Math.max(4, n * 0.028)}" height="17" rx="3"/>${T(180 + Math.max(4, n * 0.028), 28 + g * 80 + i * 21, n.toLocaleString('en-GB') + ' ns', S)}`).join('')}`).join('')}
          ${B(470, 14, 16, 16, 'f-red')}${T(494, 28, 'Map, new iterator each time', 'd-small')}${B(470, 38, 16, 16, 'f-green')}${T(494, 52, 'Map, one kept iterator', 'd-small')}${B(470, 62, 16, 16, 'f-blue')}${T(494, 76, 'linked list', 'd-small')}`
      }
    ],
    steppers: [{
      id: 'tour', viewBox: '0 0 720 160', title: 'A tour through the cave, with room for three maps',
      desc: 'Seven frames with the list between two empty nodes. Gate, lake and organ are put in. A look at gate moves it to the end. Chapel comes, and lake is thrown out. Organ is set again with a better map and moves to the end. Lake comes back, and gate is thrown out.',
      svg: `<g class="step-frame" data-caption="Step 1: the empty cache. Only the two empty nodes exist, and they point at each other.">${fr('new LruList(3)', [], '', '', 'Two empty nodes, so that no real node is ever alone.')}</g>
        <g class="step-frame" data-caption="Step 2: two maps are loaded. Each new one goes in front of the last empty node.">${fr("set('gate', …), set('lake', …)", ['gate', 'lake'], 'lake', '', 'New entries always come in at the new end.')}</g>
        <g class="step-frame" data-caption="Step 3: with the organ chamber all three places are taken.">${fr("set('organ', …)", ['gate', 'lake', 'organ'], 'organ', '', 'Full, but nothing has to go yet.')}</g>
        <g class="step-frame" data-caption="Step 4: Pell looks at the map of the gate. The table finds the node at once, two links close the gap, and gate goes to the new end.">${fr("get('gate')", ['lake', 'organ', 'gate'], 'gate', '', 'Reading changes the order. Now lake is the oldest.')}</g>
        <g class="step-frame" data-caption="Step 5: a fourth map comes. The node after the first empty one is the oldest: lake goes.">${fr("set('chapel', …)", ['organ', 'gate', 'chapel'], 'chapel', 'lake', 'The oldest is always next to the first empty node.')}</g>
        <g class="step-frame" data-caption="Step 6: a better map for a known chamber. The value is changed, and the node moves. Nothing is thrown out, because nothing was added.">${fr("set('organ', better map)", ['gate', 'chapel', 'organ'], 'organ', '', 'A known key: new value, new age, same size.')}</g>
        <g class="step-frame" data-caption="Step 7: back at the lake. It must be loaded again, and this time the gate goes.">${fr("get('lake') is a miss, set('lake', …)", ['chapel', 'organ', 'lake'], 'lake', 'gate', 'A cache can be wrong about the future. That is normal.')}</g>`
    }],
    bigPicture: [
      'The guide on memoize puts a cache around a function and asks which key is right. Here we look at the cache itself: what happens when it is **full**?',
      'You need two abilities at the same time. Find an entry by its key at once: a hash table can do that. And know which entry was not used for the longest time: this needs an **order** that you can change at once. An array has an order, but to move an entry you must find it first, and all others move along. With 10,000 entries our array version needed about 53,000 nanoseconds for one step, and the good ones about 300.',
      { figure: 'pile' },
      'The classic answer connects a hash table with a doubly linked list. JavaScript has a shortcut, because its `Map` is both already. A good interview shows the shortcut first and the list second.'
    ],
    stepsIntro: [
      'First the `Map` version, then the surprise in it, then the list. Both have the same methods, so one set of tests checks both.'
    ],
    steps: [
      {
        title: 'say what counts as use',
        body: [
          'Agree on the rules before the code. `get` counts as use. `set` counts as use, also for a key that is there already. `has` only asks, so it does not count, and `peek` looks at a value without making it younger. The package `lru-cache` has the same rules.',
          'What does `get` return for a missing key? LeetCode wants -1. We return `undefined` like a `Map`. If `undefined` may also be a value, `has` tells the difference. So inside of our code we ask `has` and never compare with `undefined`.',
          'And the limit? A whole number from 0. Zero is useful: it switches the cache off without a change in the program. Everything else, such as -1, 1.5 or the text "3" from a settings file, is an error that should be loud.'
        ]
      },
      {
        title: 'let the Map keep the order',
        body: [
          'The language promises that a `Map` gives back its keys in the order in which they were **put in**. Setting a known key again changes the value, but not its place. So `get` does something that looks strange: it deletes the key and sets it again. Now it stands at the end.',
          { figure: 'map' },
          'If there is one entry too many, the first key must go. The well-known line is `map.delete(map.keys().next().value)`: make an iterator, take one key, throw the iterator away.',
          'In `set`, delete first and then set. Otherwise a known key keeps its old place. And check the size **after** adding. So a limit of 0 needs no special case: the entry comes in and goes out at once.'
        ]
      },
      {
        title: 'measure the famous line',
        body: [
          'In every collection of interview answers this version is called O(1). We measured it, because it is easy to do. In Node 24, one step with 100 entries took about 190 nanoseconds, with 10,000 entries 3,400, and with 100,000 about 15,500. This is not O(1).',
          { figure: 'speed' },
          'The reason is inside the `Map`. When a key is deleted, V8 leaves a **hole** in the table. The holes go away only when the table is built anew, from time to time. In an LRU cache nearly all deleted keys are at the beginning, because the oldest entries stand there. And `keys()` begins at the beginning. So it walks over all holes, for each single eviction.',
          { figure: 'holes' },
          'The repair is one line: do not make a new iterator each time, **keep one**. A `Map` iterator is alive. It skips deleted keys, and it also reaches keys that were added later. Everything behind it has been thrown out already, so its next key is always the oldest one that is left.',
          'After this change the `Map` version needs about 540 nanoseconds with 100,000 entries, as quick as the package `lru-cache` with about 520. For the three maps of Pell it makes no difference. Say that as well: for small caches the famous line is fine.'
        ]
      },
      {
        title: 'build the chain by hand',
        body: [
          'Now the classic version. Each entry is a **node** with a key, a value, and two links: `older` and `newer`. A table finds the node by its key. The chain knows the order.',
          { figure: 'links' },
          'Why links in both directions? To take a node out, you must change the one **before** it. With links in one direction only, you would have to walk from the beginning to find it.',
          'Why does the node keep its own key? When the oldest one goes, you come from the chain and must also delete it from the table. Without the key you would have to search the table.',
          'I call the links `older` and `newer`, and not `prev` and `next`. In an interview, half of all mistakes in this task come from asking "next in which direction?"'
        ]
      },
      {
        title: 'put an empty node at each end',
        body: [
          { stepper: 'tour' },
          'Without them you need questions everywhere: is this the first node? Is it the last one? Is the list empty? Is it the only one? With an empty node at each end, every real node always has two neighbours. `takeOut` is two lines, `putLast` is four lines, and there is no `if` in them.',
          'The empty nodes never leave, are not in the table and are not counted. The oldest entry is `first.newer`. If the list is empty, this is the other empty node, but we only ask when there is at least one entry too many.',
          'If you write it on a whiteboard, draw the four links first and then write the code. The order of the lines matters: first the new node learns its neighbours, then the neighbours learn the new node.'
        ]
      },
      {
        title: 'compare with something that you trust',
        body: [
          'A cache is easy to test by hand for ten steps and hard for ten thousand. So let the computer play. The test makes 50,000 random steps with 40 keys and 20 places, does the same with the package `lru-cache`, and compares each answer and, from time to time, the whole order.',
          'This is called a test against a **reference model**. If you have no package, take a slow, simple version of your own: an array in which you search and move. Slow is fine, as long as it is obviously right.',
          'The other tests are for the cases that random numbers miss: a limit of 0, `undefined` as a value, deleting the oldest entry by hand. The last one matters for the kept iterator. The key that it would hand out next is suddenly gone, and it must go on to the next one.'
        ]
      },
      {
        title: 'use it for the maps',
        body: [
          'Loading takes time, so the store keeps the **promise** and not the finished map. If two parts of the page ask for the same chamber at the same moment, the second one gets the same promise. If loading fails, the promise must leave the cache, or the tablet repeats "no signal" even when there is signal again.',
          'Look at the condition before the `delete`: `maps.peek(chamber) === coming`. Between the start and the failure, the entry may have been thrown out and loaded again. Then a **new** promise is there, and the old failure must not delete it. And it is `peek`, not `get`, because cleaning up is not use.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which one do you write?' },
      { table: { title: 'Four ways', head: ['Version', 'Lines', 'Speed with many entries', 'When'], rows: [['array with `indexOf`', 'about 12', 'bad: each step moves the array', 'as a slow model for tests'], ['`Map`, new iterator', 'about 15', 'fine up to some hundred, then worse and worse', 'in an interview, with this remark'], ['`Map`, kept iterator', 'one more', 'good', 'in your project'], ['table and linked list', 'about 50', 'good', 'when asked, and in languages without an ordered map']], note: 'For a cache that many people depend on, take the package `lru-cache`. It also has time limits, sizes and clean-up.' } }
    ],
    staffIntro: 'A senior answer adds four things: the right limit, entries that get old, clean-up of what is thrown out, and other rules than LRU.',
    staffPoints: [
      { title: 'How many places?', body: [
        'Count hits and misses. In a small test, play one real day through the cache with 10, 100 and 1,000 places, and look at the share of hits. Usually it rises quickly and then hardly at all. The right limit is at the bend.',
        { callout: { kind: 'staff', paras: ['A number of entries is a poor limit if the entries differ in size. Three maps of 2 MB are something else than three maps of 200 MB. Then give each entry a weight, and throw out old ones until the **sum** fits. One new entry can then push out several old ones.'] } }
      ] },
      { title: 'Full is not the same as old', body: [
        'LRU says who goes when there is no room. It says nothing about truth. An entry that is used every minute stays for ever, even if it has been wrong since yesterday. For data that changes, store the time with the value and check it in `get`. An expired entry is a miss, and you delete it at that moment. A timer for each entry is not needed.'
      ] },
      { title: 'Something must be closed', body: [
        'Some values hold more than memory: a connection, a worker, a picture on the graphics card, an address from `URL.createObjectURL`. When they are thrown out, somebody must close them. So let the cache call a function `onOut(key, value)` for each entry that leaves. Think about the case that the page is still using this value at the moment.'
      ] },
      { title: 'When LRU is the wrong rule', body: [
        'One long walk through all chambers, for example by a search, fills the cache with maps that nobody needs again. All useful ones are gone. Rules that also count **how often** something was used are stronger here, and databases use mixtures of both.',
        'In the browser, ask first whether you need a cache of your own at all. The HTTP cache throws out old files by itself, and libraries for server data have a time after which unused answers are deleted.'
      ] }
    ],
    walks: [
      { label: 'lru-map.js: the short version, with the kept iterator', lang: 'js',
        code: `// lru-map.js: a Map remembers the order in which its keys came in
export class LruMap {
  #entries = new Map();                           // oldest first, newest last
  #oldest = this.#entries.keys();                 // walks slowly from old to new, once

  constructor(max) {
    if (!Number.isInteger(max) || max < 0) throw new RangeError('max must be 0 or a whole number above it');
    this.max = max;
  }

  get size() { return this.#entries.size; }
  has(key) { return this.#entries.has(key); }     // has and peek only look,
  peek(key) { return this.#entries.get(key); }    // they do not count as use
  keys() { return [...this.#entries.keys()]; }

  get(key) {
    if (!this.#entries.has(key)) return undefined;
    const value = this.#entries.get(key);
    this.#entries.delete(key);                    // out …
    this.#entries.set(key, value);                // … and in again, at the end
    return value;
  }

  set(key, value) {
    this.#entries.delete(key);
    this.#entries.set(key, value);
    if (this.#entries.size > this.max) {
      this.#entries.delete(this.#oldest.next().value);   // the next one that is still there
    }
    return this;
  }

  delete(key) { return this.#entries.delete(key); }
}`,
        notes: [
          'The textbook version has no `#oldest`. There the last line of `set` is `this.#entries.delete(this.#entries.keys().next().value)`.',
          'The kept iterator can never be at its end when we ask: there is at least one entry too many, so there is at least one key that it has not handed out.',
          '`set` returns `this`, so calls can be written in a chain, as with a `Map`.'
        ] },
      { label: 'lru-list.js: table and chain', lang: 'js',
        code: `// lru-list.js: the order is kept by hand, in a list with links in both directions
export class LruList {
  #nodes = new Map();                             // key -> node, to find a node at once
  #first = {};                                    // two empty nodes at the ends,
  #last = {};                                     // so every real node has two neighbours

  constructor(max) {
    if (!Number.isInteger(max) || max < 0) throw new RangeError('max must be 0 or a whole number above it');
    this.max = max;
    this.#first.newer = this.#last;
    this.#last.older = this.#first;
  }

  get size() { return this.#nodes.size; }
  has(key) { return this.#nodes.has(key); }
  peek(key) { return this.#nodes.get(key)?.value; }
  keys() {
    const keys = [];
    for (let node = this.#first.newer; node !== this.#last; node = node.newer) keys.push(node.key);
    return keys;
  }

  #takeOut(node) {
    node.older.newer = node.newer;
    node.newer.older = node.older;
  }
  #putLast(node) {
    node.older = this.#last.older;
    node.newer = this.#last;
    node.older.newer = node;
    node.newer.older = node;
  }

  get(key) {
    const node = this.#nodes.get(key);
    if (!node) return undefined;
    this.#takeOut(node);
    this.#putLast(node);
    return node.value;
  }

  set(key, value) {
    const known = this.#nodes.get(key);
    if (known) this.#takeOut(known);
    const node = known ?? { key };
    node.value = value;
    this.#nodes.set(key, node);
    this.#putLast(node);
    if (this.#nodes.size > this.max) this.delete(this.#first.newer.key);   // the oldest one
    return this;
  }

  delete(key) {
    const node = this.#nodes.get(key);
    if (!node) return false;
    this.#takeOut(node);
    return this.#nodes.delete(key);
  }
}`,
        notes: [
          '`set` uses the old node again if there is one. So a known key never makes the table larger.',
          'The oldest entry leaves through the normal `delete`. One way out means one place where something can be forgotten.',
          '`#` makes the fields private. From outside, nobody can put a node into the chain without the table.'
        ] },
      { label: 'cave-maps.js: promises in the cache', lang: 'js',
        code: `// cave-maps.js: the tablet keeps the maps of the last few chambers
import { LruMap } from './lru-map.js';

export function mapStore(load, max = 3) {
  const maps = new LruMap(max);
  return function mapOf(chamber) {
    if (maps.has(chamber)) return maps.get(chamber);
    const coming = load(chamber);                 // a promise, stored at once:
    maps.set(chamber, coming);                    // a second question does not load again
    coming.catch(() => {                          // a failure must not be remembered
      if (maps.peek(chamber) === coming) maps.delete(chamber);
    });
    return coming;
  };
}`,
        notes: [
          'The caller gets `coming` itself, so the error reaches them as well. The `catch` here only cleans up.',
          '`has` first and then `get`: this order is right also for a value that is `undefined`.'
        ] },
      { label: 'lru.test.js: one set of tests, two versions', lang: 'js',
        code: `// lru.test.js: one set of tests for both versions
import { LRUCache } from 'lru-cache';
import { describe, expect, test, vi } from 'vitest';
import { mapStore } from './cave-maps.js';
import { LruList } from './lru-list.js';
import { LruMap } from './lru-map.js';

describe.each([['Map', LruMap], ['list', LruList]])('LRU with a %s', (_, Lru) => {
  const three = () => new Lru(3).set('gate', 1).set('lake', 2).set('organ', 3);

  test('the oldest goes when there is no room', () => {
    const maps = three().set('chapel', 4);
    expect(maps.keys()).toEqual(['lake', 'organ', 'chapel']);
    expect(maps.get('gate')).toBe(undefined);
  });

  test('get makes an entry young again', () => {
    const maps = three();
    expect(maps.get('gate')).toBe(1);
    maps.set('chapel', 4);
    expect(maps.keys()).toEqual(['organ', 'gate', 'chapel']);
  });

  test('set on a known key changes the value and the age, and throws nothing out', () => {
    const maps = three().set('gate', 10);
    expect(maps.keys()).toEqual(['lake', 'organ', 'gate']);
    expect([maps.get('gate'), maps.size]).toEqual([10, 3]);
  });

  test('has and peek do not count as use', () => {
    const maps = three();
    expect([maps.has('gate'), maps.peek('gate')]).toEqual([true, 1]);
    expect(maps.set('chapel', 4).has('gate')).toBe(false);
  });

  test('undefined, 0 and null are values', () => {
    const maps = new Lru(3).set('a', undefined).set('b', 0).set('c', null);
    maps.get('a');
    maps.set('d', 1);
    expect(maps.keys()).toEqual(['c', 'a', 'd']);
  });

  test('delete, also of the oldest, and then new ones', () => {
    const maps = three();
    expect([maps.delete('gate'), maps.delete('gate')]).toEqual([true, false]);
    maps.set('chapel', 4).set('well', 5);
    expect(maps.keys()).toEqual(['organ', 'chapel', 'well']);
  });

  test('room for one, for none, and nonsense', () => {
    expect(new Lru(1).set('a', 1).set('b', 2).keys()).toEqual(['b']);
    expect(new Lru(0).set('a', 1).size).toBe(0);
    for (const bad of [-1, 1.5, NaN, undefined, '3']) expect(() => new Lru(bad)).toThrow(RangeError);
  });

  test('50,000 random steps give the same as the package lru-cache', () => {
    const ours = new Lru(20);
    const theirs = new LRUCache({ max: 20 });
    for (let step = 0; step < 50_000; step++) {
      const key = Math.floor(Math.random() * 40);
      const action = Math.random();
      if (action < 0.5) expect(ours.get(key)).toBe(theirs.get(key));
      else if (action < 0.95) { ours.set(key, step); theirs.set(key, step); }
      else expect(ours.delete(key)).toBe(theirs.delete(key));
      if (step % 100 === 0) expect(ours.keys()).toEqual([...theirs.rkeys()]);
    }
  });
});

test('the store loads once, also for two questions at the same time', async () => {
  const load = vi.fn(async chamber => \`map of \${chamber}\`);
  const mapOf = mapStore(load, 2);
  expect(await Promise.all([mapOf('gate'), mapOf('gate')])).toEqual(['map of gate', 'map of gate']);
  await mapOf('lake');
  await mapOf('gate');
  await mapOf('organ');                           // lake has to go
  await mapOf('gate');
  expect(load.mock.calls.flat()).toEqual(['gate', 'lake', 'organ']);
});

test('a failed load is tried again', async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error('no signal')).mockResolvedValueOnce('map');
  const mapOf = mapStore(load);
  await expect(mapOf('lake')).rejects.toThrow('no signal');
  expect(await mapOf('lake')).toBe('map');
});`,
        notes: [
          'These 18 tests passed with Vitest 5.1.2, `lru-cache` 11.6.6 and Node 24.',
          '`describe.each` runs eight tests with each class. A third version needs one more word in the list.',
          '`rkeys()` of the package gives the keys from the oldest to the newest, like our `keys()`.'
        ] }
    ],
    demos: [
      {
        title: 'Three maps on the tablet',
        intro: 'Press a chamber to open its map. A green place was just used, and the oldest one is on the left. Switch the rule and walk the same tour again.',
        markup: `<div class="demo-controls ca-rooms"></div><div class="demo-controls"><label>Places <input type="range" class="ca-max" min="0" max="5" value="3"></label><label>Rule <select class="ca-rule"><option value="lru">LRU: looking counts</option><option value="fifo">first in, first out</option></select></label><button type="button" class="ca-play">Walk Pell's tour</button></div>
          <div class="demo-stage"><ol class="ca-pile" aria-label="Maps on the tablet, the oldest first"></ol><p class="ca-note"></p></div><p class="demo-readout ca-read" aria-live="polite"></p>`,
        css: '.ca-pile{display:flex;flex-wrap:wrap;gap:10px;list-style:none;margin:0;padding:0;min-height:58px}.ca-pile li{min-width:92px;padding:14px 12px;border:2px solid #60a5fa;border-radius:8px;text-align:center;font-weight:600}.ca-pile .is-hot{border-color:#4ade80}.ca-pile .is-free{border-style:dashed;border-color:#64748b;font-weight:400}:root[data-theme="light"] .ca-pile li{border-color:#1d4ed8}:root[data-theme="light"] .ca-pile .is-hot{border-color:#15803d}:root[data-theme="light"] .ca-pile .is-free{border-color:#64748b}',
        js(root, G) {
          const $ = s => root.querySelector(s), rooms = ['gate', 'lake', 'organ', 'chapel', 'well', 'crystal'], tour = ['gate', 'lake', 'gate', 'organ', 'gate', 'chapel', 'gate', 'well', 'lake', 'gate'];
          let map = new Map(), hits = 0, misses = 0, hot = '', note = 'The tablet is empty.';
          function open(room) {
            const max = +$('.ca-max').value; hot = room;
            if (map.has(room)) { hits++; note = room + ': a hit.'; if ($('.ca-rule').value === 'lru') { map.delete(room); map.set(room, 1); } }
            else { misses++; map.set(room, 1); let gone = []; while (map.size > max) { const k = map.keys().next().value; map.delete(k); gone.push(k); } note = room + ': a miss, it was loaded.' + (gone.length ? ' Out: ' + gone.join(', ') + '.' : ''); }
          }
          function draw() {
            const max = +$('.ca-max').value;
            G.put($('.ca-pile'), [...map.keys()].map(k => G.el('li', { class: k === hot ? 'is-hot' : null }, k)), Array.from({ length: Math.max(0, max - map.size) }, () => G.el('li', { class: 'is-free' }, 'free')));
            G.put($('.ca-note'), note); G.put($('.ca-read'), hits + ' hits, ' + misses + ' misses' + (map.size ? '. The next one to go: ' + map.keys().next().value + '.' : '.'));
          }
          function reset() { map = new Map(); hits = misses = 0; hot = ''; note = 'The tablet is empty.'; }
          rooms.forEach(r => $('.ca-rooms').append(G.el('button', { type: 'button', onclick: () => { open(r); draw(); } }, r)));
          $('.ca-max').addEventListener('input', () => { reset(); draw(); }); $('.ca-rule').addEventListener('change', () => { reset(); draw(); });
          $('.ca-play').addEventListener('click', () => { reset(); tour.forEach(open); note = 'The tour: ' + tour.join(', ') + '. ' + note; draw(); }); draw();
        },
        read: 'Pell goes back to the gate again and again. With three places, LRU loads six maps on this tour, and "first in, first out" loads seven. With five places both rules load five. The rule matters only when there is not enough room.'
      },
      {
        title: 'Does it stay O(1) on your device?',
        intro: 'The page runs two versions of the Map cache for a short time each, with random keys. It may take a second or two.',
        markup: `<div class="demo-controls"><label>Entries <select class="sp-n"><option>100</option><option>1000</option><option selected>10000</option><option>50000</option></select></label><button type="button" class="sp-go">Measure</button></div>
          <div class="demo-stage"><div class="sp-bars" aria-hidden="true"></div></div><p class="demo-readout sp-read" aria-live="polite">Not measured yet.</p>`,
        css: '.sp-bars{display:grid;gap:10px}.sp-bars div{min-height:30px;padding:4px 10px;border-radius:6px;background:#334155;color:#f8fafc;white-space:nowrap;box-sizing:border-box}.sp-bars .is-slow{background:#7f1d1d}:root[data-theme="light"] .sp-bars div{background:#cbd5e1;color:#0f172a}:root[data-theme="light"] .sp-bars .is-slow{background:#fecaca}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run(max, keep, ms) {
            const m = new Map(), oldest = m.keys(); let steps = 0;
            const put = k => { m.delete(k); m.set(k, 1); if (m.size > max) m.delete((keep ? oldest : m.keys()).next().value); };
            for (let i = 0; i < max; i++) put(i);
            const t0 = performance.now(); while (performance.now() - t0 < ms) for (let i = 0; i < 100; i++) { put(Math.floor(Math.random() ** 2 * max * 3)); steps++; }
            return (performance.now() - t0) * 1e6 / steps;
          }
          $('.sp-go').addEventListener('click', () => {
            const max = +$('.sp-n').value; $('.sp-go').disabled = true; G.put($('.sp-read'), 'Measuring…');
            setTimeout(() => {
              if (!root.isConnected) return; const a = run(max, false, 500), b = run(max, true, 500), top = Math.max(a, b);
              G.put($('.sp-bars'), [['new iterator', a], ['kept iterator', b]].map(([n, v]) => { const d = G.el('div', { class: v > 3 * Math.min(a, b) ? 'is-slow' : null }, n + ': ' + Math.round(v) + ' ns'); d.style.width = Math.max(34, v / top * 100) + '%'; return d; }));
              G.put($('.sp-read'), max + ' entries: ' + Math.round(a) + ' ns with a new iterator each time, ' + Math.round(b) + ' ns with a kept one (' + (a / b).toFixed(1) + ' times).'); $('.sp-go').disabled = false; $('.sp-go').focus();
            }, 50);
          });
        },
        read: 'The numbers depend on your device and on the engine of your browser, so look only at how they grow. If both stay the same up to 50,000 entries, your engine handles the holes in another way than V8 in Node 24.'
      }
    ],
    mistakes: [
      { wrong: '`get` only reads the value.', right: 'Then it is "first in, first out". In an LRU cache reading makes an entry young.' },
      { wrong: '`if (map.get(key))` decides whether it is a hit.', right: '0, an empty text and `false` look like a miss. Ask `has`.' },
      { wrong: '`map.set(key, value)` moves a known key to the end.', right: 'It changes only the value. Delete it first.' },
      { wrong: 'When the cache is full, I throw one out and then set.', right: 'If the key was there already, you have thrown one out for nothing. Set first, then look at the size.' },
      { wrong: 'It is O(1), because every line is O(1).', right: '`keys().next()` can walk over many holes. Measure with the size that you will really have.' },
      { wrong: 'The nodes of my list hold only the value.', right: 'Then you cannot delete the oldest one from the table. Keep the key in the node.' },
      { wrong: 'I store the time of each use and search for the smallest.', right: 'The search looks at all entries. The order itself is the information; no clock is needed.' }
    ],
    say: [
      'An LRU cache needs two things at once: find by key, and know the order of use. In JavaScript a `Map` has both, because it keeps the insertion order. `get` deletes and sets again, so the key moves to the end, and the first key is the oldest.',
      'One remark: `keys().next()` for each eviction gets slow with many entries, because V8 walks over the places of deleted keys. I keep one iterator and always ask the same one. That was thirty times quicker with 100,000 entries.',
      'The classic version is a table from key to node and a doubly linked list. Two empty nodes at the ends take all special cases away. A node knows its key, so that the oldest one can also be deleted from the table.',
      'I test both with the same tests and with random steps against a known package. In real use I would add a time limit for data that changes, and a function that closes what is thrown out.'
    ],
    follow: [
      ['How do you add a time limit?', 'I store `{ value, until }` and check `until` in `get`. If it is over, I delete the entry and it is a miss. The order stays as it is. Old entries that nobody asks for take a place until they reach the end, and that is fine because the number is limited. For the clock I pass in a function, so that tests do not have to wait.'],
      ['Can you do it with an array of fixed size?', 'Yes, and the quick packages do it. All nodes live in arrays of numbers: `older[i]`, `newer[i]`, and the values in a third array. No objects are made and thrown away, so the garbage collector has little to do. I would not write it in an interview, but I would mention it as the reason why a package wins at a million entries.'],
      ['And LFU?', 'There each entry has a count, and for each count I keep one LRU list. When an entry is used, it moves from the list for 3 to the list for 4. I also remember the smallest count, so I know where to throw out. It is O(1) as well, but it has a weakness: an entry that was popular yesterday stays for a long time.'],
      ['Several tabs are open. Do they share the cache?', 'No, each tab has its own memory. To share, I would put the data into IndexedDB or the Cache API, with the time of the last use, and delete old ones from time to time. This is slower and not exactly LRU, but it survives a reload.'],
      ['Is it safe if two requests come at the same time?', 'In one JavaScript thread, each method runs to its end, so the chain can never be half changed. The danger is between an `await` and the next line. That is why the store puts the promise into the cache at once, and compares before it deletes.']
    ],
    quiz: [
      ['Room for two. `set a`, `set b`, `get a`, `set c`. What is in the cache?', 'a and c. The look at a made it younger than b.'],
      ['The same steps, but `has a` instead of `get a`. And now?', 'b and c. `has` does not count as use, so a was the oldest.'],
      ['The cache is full, and `set` is called for a key that is in it. What is thrown out?', 'Nothing. The number of entries stays the same.'],
      ['Why does the node in the list keep its key, although the table has it?', 'When the oldest node goes, you come from the list. You need its key to delete it from the table.'],
      ['What does a kept `Map` iterator do when the key that comes next was deleted?', 'It skips it and gives the next key that is still there.'],
      ['A cache with a limit of 0 gets `set a`. What happens?', 'The entry comes in, the size is above the limit, and it goes out at once. The cache stays empty.'],
      ['An entry is used every minute, but its data has been wrong for a day. Does LRU help?', 'No. It is always young. You need a time limit, or somebody who deletes it when the data changes.']
    ],
    takeaways: [
      'Reading and writing both make an entry young.',
      'A `Map` keeps insertion order: delete and set again moves a key to the end.',
      'Keep one iterator for the oldest key, or it gets slow with many entries.',
      'Table plus doubly linked list: find at once, move at once.',
      'Two empty nodes remove all special cases, and each node knows its key.',
      'Ask `has`, so that `undefined` and 0 can be values.',
      'Test with random steps against a version that you trust.',
      'LRU decides about room. For truth you need a time limit.'
    ],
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
      good: [
        '`Map` version: `get` is delete plus set, the first key is the oldest; keep one live `keys()` iterator, because a new one per eviction walks over V8\'s deleted slots (15,500 ns against 540 ns at 100,000 entries, Node 24).',
        'List version: table key to node, doubly linked, two sentinels, node keeps its key; `has` for hits; limit 0 works; random test against `lru-cache`.'
      ],
      code: { lang: 'js', tags: ['algorithms', 'caching', 'map'], src: "class Lru {\n  #entries = new Map();\n  #oldest = this.#entries.keys();       // kept: it skips deleted keys\n  constructor(max) { this.max = max; }\n\n  get(key) {\n    if (!this.#entries.has(key)) return undefined;\n    const value = this.#entries.get(key);\n    this.#entries.delete(key);          // move to the end\n    this.#entries.set(key, value);\n    return value;\n  }\n  set(key, value) {\n    this.#entries.delete(key);\n    this.#entries.set(key, value);\n    if (this.#entries.size > this.max)\n      this.#entries.delete(this.#oldest.next().value);\n    return this;\n  }\n}" }
    }
  });
})();
