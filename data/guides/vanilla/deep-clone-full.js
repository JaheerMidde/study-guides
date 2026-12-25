(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the originals, the copies, and the table "original -> copy".
  const N = (x, y, on, c, ...t) => B(x, y, 110, 46, on ? c : 'f-none', ...(on ? t : [['', M]]));
  const fr = (copies, links, table, now, note) => `${T(120, 20, 'original', 'd-dim d-small d-mid')}${T(380, 20, 'copy', 'd-dim d-small d-mid')}${T(606, 20, 'seen: original, copy', 'd-dim d-small d-mid')}
    ${N(12, 34, 1, now === 'door' ? 'f-blue' : 'f-grey', ['door', 'd-bold d-small'])}${N(140, 34, 1, now === 'key' ? 'f-blue' : 'f-grey', ['key', 'd-bold d-small'])}${N(76, 122, 1, now === 'date' ? 'f-blue' : 'f-grey', ['date', 'd-bold d-small'])}
    ${A('M122 48 H136')}${A('M140 68 H126')}${A('M66 80 L112 118')}${A('M196 80 L150 118')}
    ${N(272, 34, copies.includes('door'), 'f-green', ['door copy', 'd-bold d-small'])}${N(400, 34, copies.includes('key'), 'f-green', ['key copy', 'd-bold d-small'])}${N(336, 122, copies.includes('date'), 'f-green', ['date copy', 'd-bold d-small'])}
    ${links.includes('dk') ? A('M382 48 H396') : ''}${links.includes('kd') ? A('M400 68 H386', '-good') : ''}${links.includes('dd') ? A('M326 80 L372 118') : ''}${links.includes('kt') ? A('M456 80 L410 118', '-good') : ''}
    ${['door', 'key', 'date'].map((n, i) => `<rect class="${table.includes(n) ? 'f-yellow' : 'f-none'}" x="530" y="${34 + i * 46}" width="178" height="40" rx="6"/>${table.includes(n) ? T(619, 59 + i * 46, n + ', its copy', 'd-small d-mid') : ''}`).join('')}
    ${T(360, 198, note, 'd-dim d-mid')}`;

  registerGuide('deep-clone-full', {
    schema: 2,
    id: 'deep-clone-full', track: 'vanilla', order: 8, level: 'Hard',
    title: 'Deep Clone (circular refs, Date, RegExp, Map, Set, typed arrays)',
    concepts: ['js', 'memory', 'recursion', 'structures'],
    verified: '2026-12-25',
    goal: 'An escape room editor has an Undo button. After an undo everything looks right, but the lamps in the cellar no longer react. The copy that Undo restored had all the correct values and the wrong connections. By the end of this guide you will be able to write a deep clone that keeps values and connections, explain why each object is remembered before it is filled, say what `structuredClone` does better and what it loses, and name the three places where the usual interview solution is quietly wrong.',
    question: ['Deep Clone (circular refs, Date, RegExp, Map, Set, typed arrays).'],
    ask: [
      'Write `deepClone(value)`. It has to survive an object that **points to itself**.',
      'Why do you store the copy in `seen` **before** you copy the contents?',
      'What do you do with a `Date`, a `Map`, and two **views** on the same bytes?',
      'When would you **not** write this, and use `structuredClone`?'
    ],
    plain: 'Write a function that copies a whole tangle of objects, so that nothing in the copy is shared with the original, and everything that belonged together in the original belongs together in the copy.',
    expects: [
      'That you say **graph** and not tree: objects can be reached in two ways, or in a circle.',
      'That each object is remembered **first** and filled **afterwards**, for every kind of object.',
      'That you know which kinds have hidden contents that no loop over the keys can see.',
      'That you offer `structuredClone` before you write anything, and know what it **drops** without a word.',
      'That you say what cannot be copied, and that your function **refuses** it loudly.'
    ],
    words: [
      ['Shallow copy', 'A new outer object whose values are the same inner objects as before.'],
      ['Deep clone', 'A copy in which all inner objects are new as well.'],
      ['Reference', 'What a variable or a property holds when the value is an object: a way to it, not the object itself.'],
      ['Graph', 'Objects and the references between them. A tree is the simple case, in which each object is reached in one way only.'],
      ['Cycle', 'A path of references that comes back to where it began: the door knows its key, and the key knows its door.'],
      ['Shared object', 'One object that two others point to.'],
      ['`seen`', 'The table in this guide that says for each original which copy belongs to it.'],
      ['Internal slot', 'Data that belongs to a built-in object but is not a property, for example the time inside a `Date`.'],
      ['Typed array, view', '`Uint8Array` and its relatives. They hold no numbers themselves. They look at a piece of an `ArrayBuffer`.'],
      ['`ArrayBuffer`', 'A block of raw bytes.'],
      ['Property descriptor', 'Everything about one property: its value or getter, and whether it is writable, enumerable and configurable.'],
      ['Prototype', 'The object from which another one inherits its methods. For an instance it says which class it belongs to.'],
      ['Realm', 'A separate set of built-in objects. Each iframe has its own `Date`, its own `Map` and so on.'],
      ['`structuredClone`', 'A deep copy built into browsers and Node.']
    ],
    prereqs: [['shallow-deep-copy', 'references, shallow and deep copies'], ['deep-equal', 'walking through two graphs'], ['js-objects-arrays', 'objects and arrays']],
    analogy: {
      title: 'a second set of the room',
      paras: [
        'Fernside Escape Rooms wants to build the same room in a second town. Bram walks through the first room with a list. For every object he finds, he orders a new one and writes it down at once: "brass key, new brass key number 14". Then he writes what is attached to it. When a note on the cellar door says "opened by the brass key", he looks at his list, sees number 14, and writes that. He does not order a second key.',
        'If he wrote a line only after an object was completely finished, he would never finish: the door needs the key, and the key needs the door. And if he did not use the list for "small things" such as the clock, the new room would have two clocks where the old one had a single clock that you can see from two sides.'
      ]
    },
    figures: [
      {
        id: 'room', viewBox: '0 0 720 300', title: 'One room, and why it is not a tree',
        desc: 'The room object in the middle points to several things. The props map holds the door and the key as keys. Door and key point to each other. The solved set points to the same key. Opened and lastChange point to one Date. Lamps, left and right are three views on one block of 8 bytes.',
        caption: 'Four connections that a copy can lose: the **circle** of door and key, the key that is in **two** collections, one `Date` under two names, and three views on **one** block of bytes.',
        svg: `${B(290, 120, 130, 56, 'f-blue', ['room', 'd-bold'], ['The Lighthouse', S])}
          ${B(12, 14, 110, 44, 'f-orange', ['door', 'd-bold d-small'])}${B(190, 14, 110, 44, 'f-orange', ['key', 'd-bold d-small'])}${A('M122 28 H186', '-bad')}${A('M190 46 H126', '-bad')}${T(156, 76, 'a circle', 'd-bad d-small d-mid')}
          ${B(12, 120, 120, 44, 'f-purple', ['props: Map', M])}${B(12, 216, 120, 44, 'f-purple', ['solved: Set', M])}${A('M290 142 H136')}${A('M290 166 C210 166 200 238 136 238')}${A('M60 120 V62')}${A('M100 120 C130 96 200 96 236 62')}${A('M132 226 C250 226 262 110 256 62')}
          ${B(560, 14, 148, 44, 'f-green', ['one Date', 'd-bold d-small'])}${A('M400 120 C420 50 500 24 556 24')}${A('M416 126 C450 80 500 48 556 48')}${T(440, 38, 'opened', R)}${T(500, 84, 'lastChange', R)}
          ${['lamps', 'left', 'right'].map((n, i) => `${B(520, 104 + i * 44, 80, 36, 'f-yellow', [n, M])}${A(`M420 148 C470 148 470 ${122 + i * 44} 516 ${122 + i * 44}`)}`).join('')}
          ${B(640, 104, 68, 124, 'f-grey', ['8', 'd-bold'], ['bytes', S])}${[122, 166, 210].map(y => A(`M600 ${y} H636`)).join('')}${T(610, 262, 'three views, one block', 'd-dim d-small d-mid')}`
      },
      {
        id: 'late', viewBox: '0 0 720 220', title: 'Remember first, or remember last',
        desc: 'Top: remember last. Copy the door, for that copy the key, for that copy the door, and so on until the stack overflows. Bottom: remember first. The door copy is noted, the key copy is noted, the key needs the door, the table already has it, done.',
        caption: 'In both versions the table exists. Only the **moment** of writing into it is different.',
        svg: `${T(14, 24, 'remember when the copy is finished', 'd-bold d-small')}${['door', 'key', 'door', 'key', 'door'].map((n, i) => `${B(14 + i * 122, 38, 96, 40, 'f-red', [n, R])}${i < 5 ? A(`M${110 + i * 122} 58 H${132 + i * 122}`, '-bad') : ''}`).join('')}${T(668, 54, 'Range', 'd-bad d-small d-mid')}${T(668, 72, 'Error', 'd-bad d-small d-mid')}
          ${T(14, 122, 'remember while it is still empty', 'd-bold d-small')}${B(14, 136, 170, 48, 'f-green', ['door: note it, fill it', R])}${A('M184 160 H206')}${B(210, 136, 170, 48, 'f-green', ['key: note it, fill it', R])}${A('M380 160 H402')}${B(406, 136, 300, 48, 'f-green', ['needs door: already in the table, done', R])}`
      },
      {
        id: 'bytes', viewBox: '0 0 720 262', title: 'Three views, and what became of them',
        desc: 'Top: the original room and a correct copy. Lamps and left look at the same block of 8 bytes, and writing 9 through left can be seen through lamps. Bottom: the usual solution. Lamps got a block of 8 bytes, left got its own block of 4 bytes. Writing 9 through left is not seen through lamps.',
        caption: 'After the undo the editor wrote into `left`, and the show sent `lamps`. All values were equal at the moment of the copy, so a test with **deepEqual was green**.',
        svg: `${T(14, 26, 'connection kept', 'd-bold d-small')}${B(14, 40, 110, 34, 'f-yellow', ['left', M])}${B(14, 82, 110, 34, 'f-yellow', ['lamps', M])}
          ${[9, 0, 0, 0, 0, 0, 0, 0].map((n, i) => `<rect class="${i ? 'f-green' : 'f-orange'}" x="${240 + i * 46}" y="50" width="42" height="42" rx="6"/>${T(261 + i * 46, 77, n, 'd-mono d-mid')}`).join('')}${A('M124 57 H234')}${A('M124 99 C180 99 190 80 234 80')}${T(660, 66, 'sends', 'd-good d-small d-mid')}${T(660, 84, '9 0 0 0 ...', 'd-good d-small d-mid')}
          ${T(14, 156, 'connection lost', 'd-bold d-small')}${B(14, 170, 110, 34, 'f-yellow', ['left', M])}${B(14, 214, 110, 34, 'f-yellow', ['lamps', M])}
          ${[9, 0, 0, 0].map((n, i) => `<rect class="${i ? 'f-red' : 'f-orange'}" x="${240 + i * 46}" y="168" width="42" height="38" rx="6"/>${T(261 + i * 46, 193, n, 'd-mono d-mid')}`).join('')}${[0, 0, 0, 0, 0, 0, 0, 0].map((n, i) => `<rect class="f-red" x="${240 + i * 46}" y="212" width="42" height="38" rx="6"/>${T(261 + i * 46, 237, n, 'd-mono d-mid')}`).join('')}${A('M124 187 H234')}${A('M124 231 H234')}${T(660, 226, 'sends', 'd-bad d-small d-mid')}${T(660, 244, '0 0 0 0 ...', 'd-bad d-small d-mid')}`
      },
      {
        id: 'depth', viewBox: '0 0 720 190', title: 'How long may a chain of objects be?',
        desc: 'The longest chain of nested objects that each function copied in the test. structuredClone about 1,600. The recursive solution about 2,900. deepClone with a loop: about two million, the largest chain tried. The last bar is cut because it does not fit.',
        caption: 'A linked list, a deep comment tree or a long undo history can be a chain. The two recursive versions end with a **RangeError**. The loop does not use the call stack for this.',
        svg: `${[['structuredClone', 1587, 'about 1,600', 'f-red'], ['recursive version', 2899, 'about 2,900', 'f-red'], ['loop over seen', 9000, 'two million were fine', 'f-green']].map(([n, v, t, c], i) => `${T(14, 42 + i * 48, n, R)}<rect class="${c}" x="180" y="${22 + i * 48}" width="${v * 0.038}" height="30" rx="4"/>${T(190 + v * 0.038, 42 + i * 48, t, R)}`).join('')}${L('M500 114 L512 154', ' d-dash')}
          ${T(360, 180, 'Node 24.24.0 with its normal stack size; other programs have other limits', 'd-dim d-small d-mid')}`
      },
      {
        id: 'kinds', viewBox: '0 0 720 262', title: 'Hidden contents: what a loop over the keys does not find',
        desc: 'For five kinds of objects, the keys that a loop finds and where the contents really are. Date: no keys, the time is in an internal slot. Map and Set: no keys, the entries are in an internal slot. RegExp: only lastIndex, the pattern is in a slot. Uint8Array: the numbers appear as keys, but they live in the buffer. Class with a private field: the field is not a key and nobody outside can read it.',
        caption: 'For the first four, JavaScript offers a way to read the contents. For the last one it does not, and that is on purpose.',
        svg: `${T(14, 24, 'object', 'd-bold d-small')}${T(200, 24, 'its own keys', 'd-bold d-small')}${T(420, 24, 'how to get the contents', 'd-bold d-small')}
          ${[['Date', 'none', 'getTime()', 'f-green'], ['Map, Set', 'none', 'for (const entry of map)', 'f-green'], ['RegExp', 'lastIndex', 'source, flags', 'f-green'], ['Uint8Array', '0, 1, 2 ...', 'buffer, byteOffset, length', 'f-green'], ['class with #code', 'none', 'only the class itself can', 'f-red']].map(([a, b, c, k], i) => `${T(14, 62 + i * 44, a, 'd-mono d-small')}${T(200, 62 + i * 44, b, S)}${B(416, 40 + i * 44, 292, 34, k, [c, M])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 212', title: 'Copying a door, a key and one shared date',
      desc: 'Seven frames with the originals on the left, the copies in the middle and the table seen on the right. The door is noted with an empty copy. While it is filled, the key is met and noted, then the date. Then the key is filled: it needs the door, which is in the table, and the date, which is in the table too. The date has no properties. The copy has the same shape as the original.',
      svg: `<g class="step-frame" data-caption="Step 1: deepClone starts with the door. It makes an empty object for it and writes the pair into the table at once. The copy is still empty, but it can already be used as an address.">${fr(['door'], [], ['door'], 'door', 'noted, still empty')}</g>
        <g class="step-frame" data-caption="Step 2: now the door is filled. Its property key holds an object that is not in the table yet. So the key gets an empty copy too, and a line in the table. The door copy can already point to it.">${fr(['door', 'key'], ['dk'], ['door', 'key'], 'door', 'met for the first time: note it')}</g>
        <g class="step-frame" data-caption="Step 3: the door also has a property made, with a Date. A Date gets its contents when it is created: a new Date with the same time. It goes into the table like everything else. That is the step that many solutions leave out.">${fr(['door', 'key', 'date'], ['dk', 'dd'], ['door', 'key', 'date'], 'door', 'a Date is noted as well')}</g>
        <g class="step-frame" data-caption="Step 4: the door is complete. The loop takes the next line of the table, the key. Nothing was called inside something else, so there is no deep stack, only a list that gets longer.">${fr(['door', 'key', 'date'], ['dk', 'dd'], ['door', 'key', 'date'], 'key', 'next line of the table')}</g>
        <g class="step-frame" data-caption="Step 5: the key has a property opens that holds the original door. The table knows the door already. So the key copy gets the door copy. The circle is closed, and it is a circle of copies.">${fr(['door', 'key', 'date'], ['dk', 'dd', 'kd'], ['door', 'key', 'date'], 'key', 'known: use the copy from the table')}</g>
        <g class="step-frame" data-caption="Step 6: the key has the same Date in made. The table knows it, so both copies share one new Date, just as the originals share one. If the Date were not in the table, there would be two now.">${fr(['door', 'key', 'date'], ['dk', 'dd', 'kd', 'kt'], ['door', 'key', 'date'], 'key', 'shared before, shared again')}</g>
        <g class="step-frame" data-caption="Step 7: the last line of the table is the Date. It has no properties of its own, so nothing happens. The table has no more lines, and the copy is ready: three objects, four arrows, and none of them leads back to an original.">${fr(['door', 'key', 'date'], ['dk', 'dd', 'kd', 'kt'], ['door', 'key', 'date'], 'date', 'same shape, all new')}</g>`
    }],
    bigPicture: [
      'Most explanations of a deep clone talk about values: is the date a date, is the map a map? That is the easier half. The harder half is about **connections**. If two places in the original hold the same object, two places in the copy must hold the same new object. If a path leads back to its start, the path in the copy must do so too.',
      { figure: 'room' },
      'One small table solves both. For every original object it knows the copy. The rule is short: **look into the table; if the object is not there, make an empty copy, write it down, and fill it later**. Everything else in this guide is about the word "empty": what does an empty `Date`, an empty `Map` or an empty view on some bytes look like?'
    ],
    stepsIntro: ['Fernside Escape Rooms builds its rooms in an editor on `escape.example`. Before each change the editor saves a copy of the room, and Undo puts the last copy back. Bram wrote the editor, and Noor uses it to plan the lamps. All code in this guide was run in Node 24.24.0. The clone was also compared with the original on 20,000 random graphs, by numbering all objects in the order in which they are met.'],
    steps: [
      {
        title: 'offer structuredClone first',
        body: [
          'The first sentence of a good answer is: "In a project I would call `structuredClone(room)`." It is built in, it knows circles and shared objects, dates, maps, sets, typed arrays and errors, and somebody else keeps it working. It copied 60,001 small objects in about 25 ms in the test.',
          'The second sentence names its limits. Some things it **refuses**, with a `DataCloneError`: functions, symbols as values, `WeakMap`, promises and proxies. That is unpleasant but honest. Other things it **drops without a word**, and those are the dangerous ones. An instance of a class comes back as a plain object without its methods. Keys that are symbols and properties that are not enumerable are missing. A getter becomes a fixed value. `lastIndex` of a regular expression is 0 again.',
          { table: { title: 'What came back in the test', head: ['In the original', '`JSON` there and back', '`structuredClone`', '`deepClone` from this guide'], rows: [
            ['a circle', 'throws', 'kept', 'kept'],
            ['one object in two places', 'two objects', 'kept', 'kept'],
            ['`Date`, `Map`', 'text, `{}`', 'kept', 'kept'],
            ['two views on one buffer', 'plain objects', 'kept', 'kept'],
            ['class with methods', 'plain object', 'plain object', 'kept'],
            ['class with a `#private` field', 'field lost', 'field lost', 'copy throws when it is used'],
            ['function as a value', 'missing', 'throws', 'the same function']
          ], note: 'JSON was the fastest, 11 ms. For plain data without any of the kinds above it is still a fair choice.' } }
        ]
      },
      {
        title: 'remember first, fill afterwards',
        body: [
          { figure: 'late' },
          'A door has a key, and the key has a door. A copy that is written into the table only when it is finished is never written, because it can never be finished. With the wrong order the test ended in "Maximum call stack size exceeded", although a table was there.',
          { stepper: 'walk' },
          'The same table does a second job that has nothing to do with circles: it keeps shared objects shared. That is why it must hold **every** object, including the ones that cannot contain others, such as a `Date`.'
        ]
      },
      {
        title: 'use a loop, not recursion',
        body: [
          { figure: 'depth' },
          'The usual solution calls itself for each child. Each call takes space on the stack, and a chain of about 2,900 objects used it up. `structuredClone` gave up even earlier, at about 1,600. Real data can be that deep: a linked list, an undo history in which each step points to the one before, a long chain of replies.',
          'There is a neat way out. A `Map` remembers the order of its entries, and a `for...of` loop over it also visits entries that are added during the loop. So the table is the list of work at the same time: take the next pair, fill the copy, and note the new objects you meet at the end of the same table. A chain of almost two million objects was no problem.',
          'Many solutions use a `WeakMap` for the table, with the reason that it avoids a memory leak. For a table that lives only during one call this makes no difference: when the function returns, a normal `Map` is gone too. And a `WeakMap` cannot be walked through, so this loop would not work with it.'
        ]
      },
      {
        title: 'make the right kind of empty copy',
        body: [
          { figure: 'kinds' },
          'A loop over the keys finds nothing in a `Date`, because the time is not a property. The same is true for the entries of a `Map` and the pattern of a `RegExp`. So for each built-in kind you need to know how to read its contents and how to make a new one.',
          'But how do you find out the kind? `value instanceof Date` is false for a date that comes from an iframe, because each frame has its own `Date`. `Object.prototype.toString.call(value)` gives "[object Date]" in both cases. An object can lie about this name with `Symbol.toStringTag`. In that case the function in the walk fails with an error, because the object has no `getTime`. A loud error is better than a wrong copy.',
          'This was not theory. A first version of the clone in this guide used the name to create the map and `instanceof Map` to fill it. A `Map` from another realm came back as a real `Map`, **with nothing in it**. Use the same test in both places.'
        ]
      },
      {
        title: 'copy the bytes once, and the views on them',
        body: [
          { figure: 'bytes' },
          'The lamps of the cellar are 8 bytes. `room.lamps` is a view on all of them, `room.left` on the first four, `room.right` on the last four. The usual solution calls `slice()` on each view, and each gets its own bytes. The values are right, and the connection is gone. This was the bug behind the Undo button.',
          'The repair is to treat the buffer as an object of its own. A view asks for the copy of its **buffer**, through the table like everybody else, and then creates a new view at the same place with the same length. The first view causes the bytes to be copied, and the next ones find them in the table.',
          'There is a price. If a small view looks at a huge buffer, the whole buffer is copied. `structuredClone` does the same: a view on 10 numbers in a buffer of 10 MB came back with 10 MB. In Node, a short `Buffer` is often a view on a shared block of 64 KB, and came back with all 65,536 bytes. If you want only the part, call `slice()` yourself before you clone.'
        ]
      },
      {
        title: 'copy properties, not just values',
        body: [
          '`Object.keys` leaves out symbols and hidden properties, and `copy[key] = value[key]` calls a getter and stores its result. `Reflect.ownKeys` and property descriptors avoid both. The getter itself is copied, a property that was read-only stays read-only, and `lastIndex` of a regular expression comes along for free, because it is an ordinary property.',
          'Is that always what you want? For a saved state, a fixed value may be better than a getter that calculates something new. Say which one you chose, and why. Here the copy replaces the room, so it should behave like the room.',
          'An object that was frozen is not frozen in the copy. Its properties are still read-only, but new ones can be added. If that matters, call `Object.freeze` at the end, after all objects have been filled.'
        ]
      },
      {
        title: 'decide what you refuse',
        body: [
          'Some objects have no meaningful copy. Nobody can list the contents of a `WeakMap`. A promise belongs to work that is under way. An element of the page has a place in the page. For the first two, the function throws and names the kind. The naive solution returns `{}` here, and the error appears much later, somewhere else.',
          'Classes with private fields are the difficult case. From outside you can neither read `#code` nor see that it exists. A copy with the right prototype looks perfect until a method touches the field: "Cannot read private member #code from an object whose class did not declare it". So let the class help. In the walk, a method with the name `CLONE` says how to make the copy. The class knows its fields, and nobody else has to.',
          { callout: { kind: 'staff', paras: ['For Undo there is a better design than a perfect clone: never change the room, always make a new one and reuse the parts that stayed the same. Then "save a copy" means keeping one reference. The clone is the right tool when you do not control the code that changes the data.'] } }
        ]
      }
    ],
    stepsAfter: ['Bram replaced his function by `structuredClone`, because the room holds only data. The lamps worked, and the only thing he had to add was a line that restores `lastIndex`. He kept the test that had found the problem: write through one view, read through the other.'],
    staffIntro: 'A staff-level answer adds four points: how to test a clone, what a copy costs, where copies cross a border, and why a clone in the code is a question about the design.',
    staffPoints: [
      { title: 'Test the shape, not only the values', body: [
        'A test that compares values with `deepEqual` cannot see a lost connection. Test three things: the copy has the same values, it has the same **shape**, and it shares **no** object with the original. For the shape, walk through both graphs, give each object a number when you first meet it, and compare the two lists of numbers.',
        'On 20,000 small random graphs with dates, sets, maps and views, the usual solution had a different shape in 17,561 cases. The version in the walk and `structuredClone` had none.'
      ] },
      { title: 'A copy costs time and memory', body: [
        'The function in the walk needed about 75 ms for 60,001 objects, about three times as long as `structuredClone`. Reading descriptors one by one is slow. At 60 pictures a second there are 16 ms for everything, so do not clone a large state for every key press.',
        'An undo history of 100 full copies also holds the room 100 times. Save only the changes, or share the unchanged parts.'
      ] },
      { title: 'Know when you clone without asking for it', body: [
        '`postMessage`, `history.pushState` and IndexedDB all copy your data with the same algorithm as `structuredClone`. So a class instance that is sent to a worker arrives without methods, and a function in it causes an error at the call.',
        'For large buffers there is something faster than a copy: hand them over with the `transfer` option. The bytes move, and the sender cannot use them any more.'
      ] },
      { title: 'Ask why the clone is there', body: [
        { callout: { kind: 'staff', paras: ['Many calls of a clone function mean "I do not trust the next function not to change my data". That is a missing agreement between two pieces of code. It is often cheaper to agree that arguments are not changed, and to let the types say so with `readonly`, than to copy at every border.'] } }
      ] }
    ],
    walks: [
      { label: 'the usual solution, and what it loses', lang: 'js',
        code: `// the usual interview version
export function firstClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value);
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (ArrayBuffer.isView(value)) return value.slice();
  const copy = value instanceof Map ? new Map() : value instanceof Set ? new Set() : Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  if (value instanceof Map) for (const [k, v] of value) copy.set(firstClone(k, seen), firstClone(v, seen));
  if (value instanceof Set) for (const v of value) copy.add(firstClone(v, seen));
  for (const key of Object.keys(value)) copy[key] = firstClone(value[key], seen);
  return copy;
}

// the room of the story, each line is a check on the copy
//                                       firstClone   structuredClone   deepClone (next walk)
// door.key.opens === door               true         true              true
// solved holds the key that is in props true         true              true
// opened and lastChange are one Date    false        true              true
// writing to left[0] changes lamps[0]   false        true              true
// code.lastIndex is the same            false        false             true`,
        notes: [
          'It is a fair answer for the first ten minutes: the circle works, because containers are written into `seen` before they are filled.',
          'The three lines for `Date`, `RegExp` and views return **before** `seen.set`. That is where the connections get lost. They look harmless because such objects cannot be part of a circle.',
          'It also loses classes, symbols, getters and hidden properties, and it turns a `WeakMap` into `{}`.'
        ] },
      { label: 'deep-clone.mjs: every object goes through the table', lang: 'js',
        code: `// deep-clone.mjs
export const CLONE = Symbol.for('deepClone');                  // a class can say how it wants to be copied

const kindOf = value => Object.prototype.toString.call(value).slice(8, -1);  // 'Date', 'Map', 'Uint8Array' ...
const NEVER = new Set(['WeakMap', 'WeakSet', 'WeakRef', 'Promise', 'Generator', 'AsyncGenerator']);

// an empty copy of the right kind; the contents come later
function shell(value, copyOf) {
  if (typeof value[CLONE] === 'function') return value[CLONE](copyOf);
  const kind = kindOf(value);
  if (NEVER.has(kind)) throw new TypeError(\`deepClone cannot copy a \${kind}\`);
  if (ArrayBuffer.isView(value))
    return new value.constructor(copyOf(value.buffer), value.byteOffset, value.length ?? value.byteLength);
  const copy =
    Array.isArray(value) ? new Array(value.length) :
    kind === 'Date' ? new Date(value.getTime()) :
    kind === 'RegExp' ? new RegExp(value.source, value.flags) :
    kind === 'Map' ? new Map() :
    kind === 'Set' ? new Set() :
    kind === 'ArrayBuffer' ? value.slice(0) :
    kind === 'Error' ? new Error() : {};
  return Object.setPrototypeOf(copy, Object.getPrototypeOf(value));          // keeps classes, also from another frame
}

export function deepClone(root) {
  const seen = new Map();                                      // original -> copy, in the order in which they were met

  const copyOf = value => {
    if (value === null || typeof value !== 'object') return value;
    if (!seen.has(value)) seen.set(value, shell(value, copyOf));
    return seen.get(value);
  };

  const result = copyOf(root);
  for (const [value, copy] of seen) {                          // grows while we walk: no recursion, no deep stack
    if (typeof value[CLONE] === 'function') continue;
    if (kindOf(value) === 'Map') for (const [k, v] of value) copy.set(copyOf(k), copyOf(v));
    if (kindOf(value) === 'Set') for (const v of value) copy.add(copyOf(v));
    const bytes = ArrayBuffer.isView(value);                   // its numbers were copied with the buffer
    for (const key of Reflect.ownKeys(value)) {
      if (bytes && typeof key === 'string' && /^\\d+$/.test(key)) continue;
      const property = Object.getOwnPropertyDescriptor(value, key);
      if ('value' in property) property.value = copyOf(property.value);
      Object.defineProperty(copy, key, property);
    }
  }
  return result;
}`,
        notes: [
          '`copyOf` is the only place that makes a copy, and it always writes into the table. Properties, map entries and buffers of views all go through it.',
          '`Object.setPrototypeOf` changes nothing when the prototype is already right. It matters for classes, for `class Stack extends Array`, and for objects from another frame.',
          '`new Array(length)` keeps gaps: `[1, , 3]` still has no index 1 in the copy.',
          'A copied error keeps its class, message, cause and own fields. Its `stack` is new and shows where the copy was made.'
        ] },
      { label: 'a class that helps', lang: 'js',
        code: `import { deepClone, CLONE } from './deep-clone.mjs';

class Lock {
  #code;
  constructor(code) { this.#code = code; }
  opensWith(code) { return code === this.#code; }
  [CLONE](copyOf) { return new Lock(copyOf(this.#code)); }        // only the class can read #code
}

const room = { lock: new Lock('721') };

deepClone(room).lock.opensWith('721');           // true
structuredClone(room).lock.opensWith;            // undefined: a plain, empty object

// the same class without [CLONE]:
// deepClone(room).lock.opensWith('721')
//   TypeError: Cannot read private member #code from an object whose class did not declare it`,
        notes: [
          '`Symbol.for` gives the same symbol everywhere, so a class can support the clone without importing the module.',
          'The class gets `copyOf` so that its own objects also go through the table. One limit remains: while the method runs, the lock itself is not in the table yet. If something inside points back to the lock, this leads to endless calls. A class with such circles needs two steps, create and fill, like the function itself.'
        ] },
      { label: 'a test that sees lost connections', lang: 'js',
        code: `// numbers each object when it is first met; equal lists mean equal shape
export function shape(root) {
  const id = new Map(), out = [];
  const name = v => {
    if (v === null || typeof v !== 'object') return typeof v + ' ' + String(v);
    if (!id.has(v)) id.set(v, id.size);
    return '#' + id.get(v);
  };
  name(root);
  for (const [v] of id) {
    const parts = v instanceof Map ? [...v].map(([k, x]) => name(k) + ' > ' + name(x))
      : v instanceof Set ? [...v].map(name)
      : v instanceof Date ? [v.getTime()]
      : ArrayBuffer.isView(v) ? [name(v.buffer), v.byteOffset, ...v]
      : Object.keys(v).map(k => k + ': ' + name(v[k]));
    out.push(v.constructor.name + '(' + parts.join(', ') + ')');
  }
  return out;
}

const day = new Date(0);
const plan = { opened: day, lastChange: day };

shape(plan);                    // ['Object(opened: #1, lastChange: #1)', 'Date(0)']
shape(firstClone(plan));        // ['Object(opened: #1, lastChange: #2)', 'Date(0)', 'Date(0)']`,
        notes: [
          'Two times #1 means "the same object". In the second list there are two dates, and the test fails.',
          'It uses the trick from the clone again: a loop over a `Map` that grows. So it also works for circles and for deep chains.'
        ] }
    ],
    demos: [
      {
        title: 'Press Undo, then use the lamps',
        intro: 'The editor saved a copy of the room and has now restored it. Choose how the copy was made, then switch lamps through the view of the left side.',
        markup: `<div class="demo-controls"><label>The copy was made with <select class="un-how"><option value="slice">slice() for each view</option><option value="table">the buffer in the table</option></select></label></div>
          <div class="demo-stage"><p>Switch through <code>room.left</code>: <span class="un-buttons"></span></p><p><code>room.left</code> <span class="un-row un-left"></span></p><p><code>room.lamps</code>, sent to the cellar <span class="un-row un-all"></span></p></div><p class="demo-readout un-read" aria-live="polite"></p>`,
        css: '.un-row span{display:inline-block;min-width:1.7em;text-align:center;margin:.12em;padding:.2em 0;border-radius:6px;border:1px solid #64748b;font-variant-numeric:tabular-nums}.un-row .is-on{background:#facc15;color:#1f2937;border-color:#ca8a04;font-weight:700}.un-buttons button{margin:.15em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let room;
          function undo() {
            const lamps = new Uint8Array(8), left = lamps.subarray(0, 4);
            if ($('.un-how').value === 'slice') room = { lamps: lamps.slice(), left: left.slice() };
            else { const buffer = lamps.buffer.slice(0); room = { lamps: new Uint8Array(buffer, 0, 8), left: new Uint8Array(buffer, left.byteOffset, left.length) }; }
            show('The room is restored. All lamps are off in both views, so a comparison of the values finds nothing wrong.');
          }
          function show(text) {
            for (const [sel, view] of [['.un-left', room.left], ['.un-all', room.lamps]])
              G.put($(sel), [...view].map(v => G.el('span', { class: v ? 'is-on' : '' }, String(v))));
            G.put($('.un-read'), text);
          }
          G.put($('.un-buttons'), [0, 1, 2, 3].map(i => {
            const b = G.el('button', { type: 'button' }, 'lamp ' + (i + 1));
            b.addEventListener('click', () => {
              room.left[i] = room.left[i] ? 0 : 9;
              const same = room.lamps.subarray(0, 4).every((v, k) => v === room.left[k]);
              show(same ? `Lamp ${i + 1} is ${room.left[i] ? 'on' : 'off'} in the cellar. Both views look at the same bytes.` : `The editor shows lamp ${i + 1} ${room.left[i] ? 'on' : 'off'}, but nothing is sent. The two views no longer share their bytes.`);
            });
            return b;
          }));
          $('.un-how').addEventListener('change', undo);
          undo();
        },
        read: 'The demo uses real typed arrays. With slice(), the numbers of the two rows drift apart as soon as you press a button.'
      },
      {
        title: 'What comes back?',
        intro: 'Pick something from the room and a way to copy it. The copy is made in your browser, and the answer is what your browser really returned.',
        markup: `<div class="demo-controls"><label>Copy <select class="wb-what"></select></label><label>with <select class="wb-how"><option value="json">JSON there and back</option><option value="sc">structuredClone</option><option value="first">the usual solution</option></select></label></div>
          <div class="demo-stage"><p>Check: <span class="wb-check"></span></p><p>Result: <strong class="wb-out"></strong></p></div><p class="demo-readout wb-read" aria-live="polite"></p>`,
        css: '.demo-stage .wb-check{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88rem;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const first = (v, seen = new Map()) => {
            if (v === null || typeof v !== 'object') return v;
            if (seen.has(v)) return seen.get(v);
            if (v instanceof Date) return new Date(v);
            if (v instanceof RegExp) return new RegExp(v.source, v.flags);
            const c = v instanceof Map ? new Map() : Array.isArray(v) ? [] : {};
            seen.set(v, c);
            if (v instanceof Map) for (const [k, x] of v) c.set(first(k, seen), first(x, seen));
            for (const k of Object.keys(v)) c[k] = first(v[k], seen);
            return c;
          };
          const how = { json: v => JSON.parse(JSON.stringify(v)), sc: v => structuredClone(v), first };
          class Lamp { constructor() { this.on = false; } toggle() { this.on = !this.on; } }
          const things = {
            circle: ['a door and its key', 'copy.key.opens === copy', () => { const d = { key: {} }; d.key.opens = d; return d; }, c => c.key.opens === c],
            shared: ['one Date under two names', 'copy.opened is a Date, and copy.opened === copy.lastChange', () => { const d = new Date(0); return { opened: d, lastChange: d }; }, c => typeof c.opened.getTime === 'function' && c.opened === c.lastChange],
            map: ['a Map of props', 'copy.props.size === 1', () => ({ props: new Map([['key', 'clock']]) }), c => c.props.size === 1],
            cls: ['an instance of class Lamp', 'typeof copy.lamp.toggle === "function"', () => ({ lamp: new Lamp() }), c => typeof c.lamp.toggle === 'function'],
            re: ['a regular expression in use', 'copy.code.lastIndex === 3', () => { const r = /7(\d)1/g; r.exec('7217'); return { code: r }; }, c => c.code.lastIndex === 3],
            none: ['a property that is undefined', '"hint" in copy', () => ({ hint: undefined }), c => 'hint' in c],
            fn: ['a function as a value', 'typeof copy.onOpen === "function"', () => ({ onOpen() {} }), c => typeof c.onOpen === 'function']
          };
          G.put($('.wb-what'), Object.entries(things).map(([k, [name]]) => G.el('option', { value: k }, name)));
          function run() {
            const [, check, make, test] = things[$('.wb-what').value];
            G.put($('.wb-check'), check);
            let ok, text;
            try { ok = test(how[$('.wb-how').value](make())); text = ok ? 'The copy kept it.' : 'No error, and the copy is not the same. You would find out later.'; }
            catch (e) { text = `It refused: ${e.name}. You find out at once.`; }
            G.put($('.wb-out'), ok === undefined ? 'an error' : String(ok));
            G.put($('.wb-read'), text);
          }
          for (const s of ['.wb-what', '.wb-how']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Compare the two kinds of failure. An error tells you at the right moment. The quiet "false" is the one that reaches your visitors.'
      }
    ],
    mistakes: [
      { wrong: 'Write the copy into `seen` when it is finished.', right: 'In a circle it is never finished. Note it while it is empty.' },
      { wrong: 'Dates and typed arrays cannot be in a circle, so they need no entry in `seen`.', right: 'They can be shared. Without an entry, one date becomes two, and two views lose their common bytes.' },
      { wrong: '`seen` must be a `WeakMap`, or it leaks.', right: 'It lives for one call only. A `Map` is fine, and it can be walked through, so the recursion can go.' },
      { wrong: '`instanceof` tells me the kind.', right: 'Not for objects from an iframe. Ask `Object.prototype.toString`, and use the same test for creating and for filling.' },
      { wrong: 'The copy is `deepEqual` to the original, so it is right.', right: 'Equal values do not prove equal connections. Compare the shape as well.' },
      { wrong: '`Object.create(proto)` copies any class instance.', right: 'Private fields are missing, and methods throw later. Let the class provide its own copy method.' },
      { wrong: '`structuredClone` either works or throws.', right: 'It throws for functions, but drops methods, symbols, getters and `lastIndex` without a word.' }
    ],
    say: [
      'In a project I would first try structuredClone. It handles circles, shared objects, dates, maps and typed arrays. I would write my own only if I need class instances, symbol keys or getters, because it drops those silently, and it throws for functions.',
      'The core is a table from each original object to its copy. When I meet an object, I look into the table. If it is new, I create an empty copy of the right kind, write it down at once, and fill it later. Writing first is what makes circles end, and it also keeps shared objects shared.',
      'So every object goes through the table, also a Date or a buffer. A common bug is to return a new Date early. Then one shared date becomes two, or two views on the same bytes become independent. The values are equal, so a simple test does not notice.',
      'I would use a loop over the table and not recursion, because a Map can grow while I walk through it. The recursive version failed at a few thousand nested objects. And I would throw for things that cannot be copied, such as a WeakMap, and let classes with private fields provide their own method.'
    ],
    follow: [
      ['Why not simply return the same Date, since nobody changes dates?', 'Dates can be changed, with `setHours` for example. If the copy shared the date with the original, a change in one would appear in the other. That is exactly what a deep clone promises to prevent. With the newer Temporal types it would be fine, because they cannot be changed.'],
      ['Should functions be copied?', 'You cannot copy a function in a useful way, because the variables it remembers are not reachable from outside. I return the same function, and I say so. The danger is a function that belongs to the old object, for example one that was bound to it. If that matters, throwing is the safer choice.'],
      ['How does this change for a clone that keeps some parts by reference?', 'I would add an option: a function that gets each value and may answer "use this one". The answer goes into the table like any copy. That is useful for DOM elements or for a large catalogue that never changes. The price is that the promise "nothing is shared" is no longer true.'],
      ['How would you make it faster?', 'First I would measure, because the time is usually in one place. Here it is the property descriptors. For a plain object without getters, `Object.keys` and a simple assignment are much faster, so I would take that path when the prototype is `Object.prototype` and nothing is unusual. But the check costs time as well.'],
      ['Is there a security risk in copying objects from outside?', 'A key named `__proto__` from parsed JSON is the classic one. With `copy[key] = value`, it would change the prototype of the copy. With `Object.defineProperty`, as in the walk, it is an ordinary property. I would also limit the size of what I accept, because a clone does as much work as the sender wants.']
    ],
    quiz: [
      ['When exactly is a copy written into `seen`?', 'Right after the empty copy was made, before any of its contents are copied.'],
      ['`a = { x: d, y: d }` with one Date `d`. What should `copy.x === copy.y` be?', 'True. The original shares one date, so the copy shares one new date.'],
      ['Why does a `for...of` loop over the table finish all the work?', 'A `Map` also visits entries that are added during the loop. New objects are added at the end.'],
      ['`room.left` is a view on the first half of `room.lamps`. How do you copy both?', 'Copy the buffer once, through the table, and create both views on the new buffer at the same places.'],
      ['What does `structuredClone(new Lamp())` return?', 'A plain object with the own fields. The methods are gone, because the prototype is not kept.'],
      ['Why is `instanceof Map` risky in a clone?', 'A `Map` from another frame gives false. Its contents would be skipped, and the copy would be empty.'],
      ['Which is worse, a `DataCloneError` or a missing symbol key?', 'The missing key. The error is seen at once, the loss is seen much later.']
    ],
    takeaways: [
      'Objects form a graph: a clone must keep the connections, not only the values.',
      'Look into the table, make an empty copy, write it down, fill it later.',
      'Every object belongs into the table, also dates and buffers.',
      'A loop over a growing `Map` replaces the recursion and survives very deep data.',
      'Copy a buffer once and rebuild its views on the copy.',
      '`structuredClone` is the first choice; it throws for functions and quietly drops methods, symbols and getters.',
      'Private fields can be copied only by the class itself.',
      'Test the shape: the same object in two places must stay the same object.'
    ],
    related: ['shallow-deep-copy', 'deep-equal', 'web-workers-offscreencanvas', 'lodash-style-helpers', 'custom-event-emitter'],
    staff: [
      'Test values, shape and independence, and use random graphs to find the cases you did not think of.',
      'Prefer data that is never changed over a clone at every border, and use types to say so.',
      'Remember the hidden copies in `postMessage`, `history.pushState` and IndexedDB, and transfer large buffers.',
      'Make the function refuse what it cannot copy, with the name of the kind in the message.'
    ],
    sources: [
      ['HTML Standard: Safe passing of structured data', 'https://html.spec.whatwg.org/multipage/structured-data.html'],
      ['MDN: structuredClone()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: The structured clone algorithm', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm'],
      ['MDN: Map.prototype.forEach() and iteration order', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: TypedArray and its buffer', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray'],
      ['MDN: Object.getOwnPropertyDescriptor()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/getOwnPropertyDescriptor'],
      ['MDN: Private elements', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements']
    ],
    portal: {
      good: [
        'Keep a table original -> copy. Make an empty copy, store it **before** filling it, and send every object through it, also `Date` and `ArrayBuffer`, so cycles end and shared objects stay shared.',
        'Try `structuredClone` first: it throws for functions and silently drops prototypes, symbols, getters and `lastIndex`. Loop over a growing `Map` to avoid stack overflow.'
      ],
      code: { lang: 'js', tags: ['js', 'memory', 'recursion', 'structures'], src: "const seen = new Map();\nconst copyOf = v => {\n  if (v === null || typeof v !== 'object') return v;\n  if (!seen.has(v)) seen.set(v, shell(v));   // empty, but already known\n  return seen.get(v);\n};\nconst result = copyOf(root);\nfor (const [v, copy] of seen) fill(copy, v, copyOf);   // grows while we walk" }
    }
  });
})();
