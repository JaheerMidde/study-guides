(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', MS = 'd-mono d-small', S = 'd-dim d-small';
  // The tree of the production. f: colour of each box (root, acts, dancers, Ada, Bo, sizes).
  const tree = (f, bo) => `${L('M360 72 L230 96')}${L('M360 72 L560 96')}${L('M230 130 V152')}${L('M230 186 L130 208')}${L('M230 186 L330 208')}
    ${B(290, 38, 140, 34, f[0], ['production', 'd-bold'])}${B(150, 96, 160, 34, f[1], ['acts[0]', M])}${B(480, 96, 160, 34, f[5], ['sizes', M])}${B(150, 152, 160, 34, f[2], ['dancers', M])}${B(50, 208, 160, 34, f[3], ['0: Ada', M])}${B(250, 208, 160, 34, f[4], [bo, M])}`;
  const g = 'f-grey';
  // One stepper frame: the action, the tree, the key, and a remark.
  const fr = (what, f, bo, note) => `${T(12, 22, what, 'd-warn')}${tree(f, bo)}${T(440, 176, note[0], 'd-text')}${T(440, 202, note[1] || '', 'd-dim')}${T(440, 228, note[2] || '', 'd-dim')}`;

  registerGuide('get-set-by-path', {
    schema: 2,
    id: 'get-set-by-path', track: 'extras', order: 4, level: 'Medium',
    title: 'get and set by path: lodash-style access with arrays and defaults',
    concepts: ['javascript', 'objects', 'parsing', 'immutability', 'utility functions'],
    verified: '2026-12-25',
    goal: 'A ballet school keeps each production in one nested object: acts, dancers, shoes, hats. Marit from the wardrobe has a form in which the name of each field is a path, such as `acts[0].dancers[1].shoe`. The code behind it crashes on empty acts, builds a list with 2,027 places for one year, and lets a stranger give every object in the program a new property. By the end of this guide you will be able to write `get`, `set` and an unchanging `setIn` that do none of this, and to say where they differ from lodash.',
    question: ['get and set by path: lodash-style access with arrays and defaults.'],
    ask: [
      "Write `get(obj, 'a.b[0].c', fallback)`.",
      "Write `set(obj, 'a.b[0].c', value)`, which creates missing parts.",
      'Should `set` **change** the object? How would you write a version that does not?',
      'What is **prototype pollution**, and how do you prevent it here?'
    ],
    plain: 'You have the address of a value as a text, such as "first act, second dancer, shoe size". One function reads what is there. Another one puts something there, even if the place does not exist yet.',
    expects: [
      'That you split the problem: first turn the path into **keys**, then walk.',
      'That the fallback is used only for what is **missing**, and never for `0`, `null` or an empty text.',
      'That missing parts become a **list** or an **object**, and that you can say how you decide.',
      'That the unchanging version copies only the **way** to the value and shares everything else.',
      'That you know `__proto__` and why a list of forbidden words is not enough for data from outside.'
    ],
    words: [
      ['Path', 'The address of a value inside nested data, as a text or as a list of keys.'],
      ['Key', 'One step of a path: the name of a property or a place in a list.'],
      ['To parse', 'To read a text and turn it into something with a structure.'],
      ['Regular expression', 'A pattern for text.'],
      ['Sticky flag `y`', 'The pattern must match exactly where the last match has ended, and may not skip anything.'],
      ['Fallback', 'The value that you get when there is nothing at the path. Also called default.'],
      ['Own property', 'A property of the object itself, tested with `Object.hasOwn`.'],
      ['Prototype', 'The object from which another object inherits, for example `toString`.'],
      ['Prototype pollution', 'An attack: data from outside changes the prototype that all objects share.'],
      ['To mutate', 'To change an existing object in place.'],
      ['Structural sharing', 'A new version reuses all parts of the old one that have not changed.'],
      ['Sparse list', 'A list with a large length and holes, because somebody has set a far place.'],
      ['Allow-list', 'A list of what is permitted. Everything else is refused.'],
      ['Plain object', 'An object made with `{}`, and not by a class such as `Date`.']
    ],
    prereqs: [
      ['lodash-style-helpers', 'small helpers and what lodash does'],
      ['shallow-deep-copy', 'what a spread copies and what it shares'],
      ['optional-chaining-edge-cases', '`?.` and `??` for paths that you know in advance']
    ],
    analogy: {
      title: 'a hat in the store room',
      paras: [
        'The store room of the ballet school has cupboards, in them shelves, on them boxes. Somebody hands Marit a note: "cupboard Swan Lake, shelf 1, box 2, hat". She does not look at the whole room. She reads the note **step by step**, and with each step she opens only one thing. If there is no shelf 1, she stops and says "not there". She does not fall through the wall.',
        'To **put** something there, she may have to build. Is the next step a number? Then she builds a shelf with numbered places. Is it a name? Then a box with labels. And one more rule: if the note says "cupboard: the plan of the building", she gives it back. Whoever changes the plan changes **all** cupboards at once, and no hat needs that.'
      ]
    },
    figures: [
      {
        id: 'parse', viewBox: '0 0 720 176', title: 'From a text to a list of keys',
        desc: 'The path acts[0].dancers[1].shoe is cut into five keys: acts as a name, 0 as a number, dancers as a name, 1 as a number, shoe as a name. Below: the path sizes.2027.hats gives three names, because 2027 has a dot in front and no brackets.',
        caption: 'Brackets give a **number**, a dot gives a **name**. Later this decides between list and object.',
        svg: `${T(12, 32, 'acts[0].dancers[1].shoe', 'd-mono d-bold')}${[["'acts'", 'f-blue'], ['0', 'f-yellow'], ["'dancers'", 'f-blue'], ['1', 'f-yellow'], ["'shoe'", 'f-blue']].map(([s, f], i) => B([262, 356, 420, 540, 604][i], 10, [86, 56, 112, 56, 96][i], 36, f, [s, M])).join('')}
          ${T(12, 102, 'sizes.2027.hats', 'd-mono d-bold')}${[["'sizes'", 'f-blue'], ["'2027'", 'f-blue'], ["'hats'", 'f-blue']].map(([s, f], i) => B([262, 372, 472][i], 80, [102, 92, 92][i], 36, f, [s, M])).join('')}
          ${B(262, 134, 24, 24, 'f-yellow')}${T(296, 152, 'a place in a list', 'd-dim')}${B(452, 134, 24, 24, 'f-blue')}${T(486, 152, 'a name in an object', 'd-dim')}`
      },
      {
        id: 'missing', viewBox: '0 0 720 208', title: 'When does get use the fallback?',
        desc: 'Six cases. The values 0, null and the empty text are there, so get returns them. A missing key, a way through null and the value undefined lead to the fallback.',
        caption: 'Only **missing** leads to the fallback. `||` would also throw away 0 and the empty text.',
        svg: `${[['0', 'shoe size not measured'], ['null', 'nobody has a note'], ["''", 'an empty text']].map(([v, n], i) => `${B(12, 36 + i * 56, 80, 42, 'f-green', [v, M])}${T(104, 62 + i * 56, n)}`).join('')}${T(12, 22, 'is there: return it', 'd-good')}
          ${[['no key', 'acts[7]'], ['through null', 'note.text'], ['undefined', 'a: undefined']].map(([v, n], i) => `${B(372, 36 + i * 56, 132, 42, 'f-red', [v, 'd-text'])}${T(518, 62 + i * 56, n, M)}`).join('')}${T(372, 22, 'missing: return the fallback', 'd-bad')}`
      },
      {
        id: 'year', viewBox: '0 0 720 170', title: 'One year, 2,027 places',
        desc: 'Setting the path sizes.2026 with lodash 4.18.1 creates a list with the length 2027, in which only the last place is filled. Our function creates an object with one key 2026, because the key was written with a dot.',
        caption: 'If every number means "list", an id or a year builds a list full of **holes**.',
        svg: `${T(12, 30, "lodash: _.set({}, 'sizes.2026', 9)", 'd-mono')}${Array.from({ length: 13 }, (_, i) => B(12 + i * 44, 46, 38, 34, i === 12 ? 'f-green' : 'f-none d-dash', [i === 12 ? '9' : '', M])).join('')}${T(592, 68, 'length 2027', 'd-bad')}
          ${T(12, 118, "ours: set({}, 'sizes.2026', 9)", 'd-mono')}${B(12, 130, 180, 34, 'f-green', ["{ '2026': 9 }", M])}`
      },
      {
        id: 'proto', viewBox: '0 0 720 208', title: 'One path, and all objects are changed',
        desc: 'Three objects, the production, a user and an empty object, all inherit from Object.prototype. A path that begins with __proto__ leads from the production up to this shared object. There it writes admin yes. After that every object has the property admin.',
        caption: '`__proto__` leads **out** of your data, up to what all objects share.',
        svg: `${B(230, 14, 260, 56, 'f-red', ['Object.prototype', 'd-mono d-bold'], ["admin: 'yes'", 'd-mono d-bad'])}${['production', 'user', '{ }'].map((s, i) => `${B(40 + i * 240, 138, 160, 44, g, [s, M])}${A(`M${120 + i * 240} 136 L${300 + i * 60} 74`, i === 0 ? '-bad' : '')}`).join('')}${T(12, 100, "path: '__proto__.admin'", 'd-bad')}${T(708, 100, 'now has admin, too', S + ' d-end')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 182', title: 'How long does one read take?',
        desc: 'Bars from one measurement in Node 24. Optional chaining about 6 nanoseconds, our get with a ready list of keys about 130, lodash with a text about 130, our get with a text about 710 nanoseconds.',
        caption: 'Most of the time goes into **reading the path**, not into walking. Keep the keys if you need them often.',
        svg: `${[['known path: a?.b', 6], ['our get, list of keys', 130], ['lodash get, text', 134], ['our get, text', 713]].map(([n, v], i) => `${T(12, 34 + i * 40, n)}<rect class="${i === 3 ? 'f-yellow' : 'f-green'}" x="220" y="${16 + i * 40}" width="${Math.max(4, v * 0.55)}" height="26" rx="4"/>${T(232 + Math.max(4, v * 0.55), 34 + i * 40, 'about ' + (v === 6 ? 6 : Math.round(v / 10) * 10) + ' ns', 'd-dim')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 252', title: "setIn(production, 'acts[0].dancers[1].shoe', 41)",
      desc: 'Seven frames with the tree of the production. The walk goes down from the production over acts, dancers to Bo. On the way back new boxes are made for Bo, for the list of dancers, for acts and for the production. Ada and sizes are never touched and are shared.',
      svg: `<g class="step-frame" data-caption="Step 1: the old production. It is on the screen at the moment, so nothing in it may change.">${fr('the old production', [g, g, g, g, g, g], '1: Bo', ['Bo has no shoe size yet.'])}</g>
        <g class="step-frame" data-caption="Step 2: the walk begins at the top. The first keys are acts and 0.">${fr('down: acts, then 0', ['f-blue', 'f-blue', g, g, g, g], '1: Bo', ["keys: 'acts', 0"])}</g>
        <g class="step-frame" data-caption="Step 3: further down over dancers to place 1. Ada is at place 0, and nobody looks at her box.">${fr('down: dancers, then 1', ['f-blue', 'f-blue', 'f-blue', g, 'f-blue', g], '1: Bo', ["keys: 'dancers', 1"])}</g>
        <g class="step-frame" data-caption="Step 4: at the end of the path stands the new value. Bo gets a new box: a copy of the old one, plus the shoe.">${fr('a new box for Bo', ['f-blue', 'f-blue', 'f-blue', g, 'f-green', g], '1: Bo, 41', ['copy of Bo + shoe: 41'])}</g>
        <g class="step-frame" data-caption="Step 5: on the way back, the list of dancers is copied, too. Place 0 still holds the same old Ada.">${fr('back: a new list of dancers', ['f-blue', 'f-blue', 'f-green', g, 'f-green', g], '1: Bo, 41', ['new list, same Ada'])}</g>
        <g class="step-frame" data-caption="Step 6: the act, the list of acts and the production get new boxes. This is the whole way, from the bottom to the top.">${fr('back: act and production', ['f-green', 'f-green', 'f-green', g, 'f-green', g], '1: Bo, 41', ['new: only the way'])}</g>
        <g class="step-frame" data-caption="Step 7: done. Green is new, grey is shared with the old production. React compares the boxes and knows what to draw.">${fr('the new production', ['f-green', 'f-green', 'f-green', g, 'f-green', g], '1: Bo, 41', ['Ada and sizes are shared.', 'old.sizes === next.sizes', 'the old one is unchanged'])}</g>`
    }],
    bigPicture: [
      'If you know the path when you write the code, you need none of this. `production.acts?.[0]?.dancers?.[1]?.shoe ?? 38` is clear, quick and checked by TypeScript.',
      'The helpers are for paths that arrive as **data**: the names of form fields, the columns of a table, the rules in a settings file, the places of errors that a server reports. That is where they are used in form libraries and tables.',
      'And exactly there is the danger. A path that arrives as data may come from a stranger. So this is a task about nested objects, and just as much about **what you do not allow**.',
      { figure: 'parse' },
      'We build one piece after the other: a reader for paths, `get`, and then two ways to write.'
    ],
    stepsIntro: [
      'The production of Marit looks like this: a title, a list of acts, each with a list of dancers, and an object `sizes` with a year as the key.'
    ],
    steps: [
      {
        title: 'turn the path into keys, and refuse nonsense',
        body: [
          "The well-known short way is one line: `path.match(/[^.[\\]]+/g)`. It takes everything that is not a dot or a bracket. For good paths it is right. But it also reads `acts[0` and `a..b` without a word, and a typing mistake in a settings file becomes a silent `undefined`.",
          'Our pattern has the flag `y`, for "sticky". Each piece must begin exactly where the last one has ended. If there is anything in between, `exec` finds nothing, and we throw an error with the position: `Cannot read the path "acts[0" at position 4`.',
          'It also reads quoted keys, such as `notes["Act 1. Lake"]`. Without them, nobody can reach a key that contains a dot.',
          'And it remembers **how** a number was written. `[2026]` becomes the number 2026, a place in a list. `.2026` becomes the text "2026", a name. We will need this in step 4.',
          'A list of keys is accepted as well: `[\'acts\', 0, \'dancers\']`. It is the better form for programs, because nothing has to be escaped or read.'
        ]
      },
      {
        title: 'walk, and stop at the first missing step',
        body: [
          '`get` begins at the top and takes one key after the other. Before each step it asks: is there something at all, and does it have this key **itself**? If not, it returns the fallback.',
          { figure: 'missing' },
          'The fallback is for what is missing. A shoe size of 0, a note that is `null`, an empty title: these are answers. `value || fallback` throws them away. Lodash also uses the fallback only for `undefined`, and we do the same. (`??` is different again: it also replaces `null`.)',
          'Why `Object.hasOwn`? Because every object has a `toString` and a `constructor` that you did not write. With lodash 4.18.1, `_.get({}, \'constructor\', \'none\')` gives you a function. For data from a file or a server this is never what you want. The price: values that a class makes with a getter are not found. For plain data that is fine.'
        ]
      },
      {
        title: 'write in place, if the object is yours',
        body: [
          '`set` walks the same way. At the last key it writes. If something is missing on the way, it builds a box and goes on.',
          'What if there is already something else? In `{ shoe: 41 }` somebody sets `shoe.left`. Lodash replaces the 41 with an object, and the size is gone. We throw an error instead: `Cannot set "left" inside of [object Number]`. A mistake in a path should not cost data.',
          'The same for a `Date` or a `Map`: they are not boxes for names. And a list takes only numbers, because a name on a list disappears as soon as you turn it into JSON.',
          'This version **changes** your object. That is right while you build something new, such as the result of a form. It is wrong for everything that somebody else holds, and above all for the state of React.'
        ]
      },
      {
        title: 'decide between a list and an object',
        body: [
          'The next key says what to build. In lodash, every key that looks like a number means a list. Usually this is what people want: `dancers.0.name` and `dancers[0].name` are the same.',
          { figure: 'year' },
          'But Marit has hats for each **year**. With lodash 4.18.1, `_.set({}, \'sizes.2026\', 9)` gives a list with the length 2,027. As JSON, this is 2,026 times `null`. The same happens with ids of customers. Lodash has `_.setWith(…, Object)` for this case; you have to know it.',
          'We use the notation: brackets build a list, a dot builds an object. If the list is already there, `dancers.0` works as well, because then nothing has to be decided.',
          'A large number is dangerous even with brackets. A form field called `acts[99999999].x` made a list that was 500 megabytes as JSON, and one call of `JSON.stringify` took almost six seconds in Node 24. Step 7 shows the protection.'
        ]
      },
      {
        title: 'write without changing anything',
        body: [
          { stepper: 'way' },
          '`setIn` goes down to the value and builds **new boxes on the way back**. Everything that is not on the way is shared with the old version. With 200 dancers in ten acts, one new shoe size copies five boxes and not the whole production.',
          'This is what React needs. It compares with `===`: another box means "look here", the same box means "nothing new".',
          'So one more case is important: the value was already there. Then nothing has changed, and `setIn` gives back **the same object**. Without this line, each press of "Save" would draw everything again. We compare with `Object.is`, so `NaN` is equal to itself.',
          'And setting `undefined` on a missing key does change something: the key exists afterwards. That is why `known` is asked separately.'
        ]
      },
      {
        title: 'close the door to the prototype',
        body: [
          { figure: 'proto' },
          'A normal object has a hidden link to `Object.prototype`, and `obj.__proto__` leads there. A careless `set` with the path `__proto__.admin` writes to the object that **all** objects inherit from. After that `({}).admin` is "yes" in the whole program. This is prototype pollution, and real libraries have had it, lodash in old versions included.',
          'There is a second way: `constructor.prototype.admin`. Every object inherits a `constructor`, and from there it goes to the same place. Many answers therefore forbid three words.',
          'Our walk goes only through **own** properties. An object has no own `constructor`, so `set` builds a harmless new box with this name. Only `__proto__` must be refused by name, because writing it does something special.',
          'Now a trap in the protection itself. If a path is a list, somebody may send `[[\'__proto__\'], \'admin\']`. The first key is a list with one text. Compared with the forbidden word it is different, but used as a key it becomes exactly this word. So `toKeys` turns every key into a text **before** the check.'
        ]
      },
      {
        title: 'let strangers use only names that you know',
        body: [
          'For data from outside, forbidding is the weaker way. Turn it round: which paths does this form have? `form.js` in the walkthrough has two patterns, and one of them allows ten acts with a hundred dancers each. Everything else is refused and reported.',
          'This one list solves four problems at once: `__proto__`, the giant index, fields that this person may not change, such as `acts[0].fee`, and simple typing mistakes.',
          'On a server, check the finished object with a schema as well. The path only says **where** something stands. Whether a shoe size is a number is another question.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Where our functions differ from lodash' },
      { table: { title: 'Tried with lodash 4.18.1', head: ['Call', 'lodash', 'this guide'], rows: [["`get({}, 'constructor', 'none')`", 'a function', "'none'"], ["`get(obj, 'acts[0')`", '`undefined`', 'an error with the position'], ["`get({ 'a.b': 1 }, 'a.b')`", '1, it looks for the whole text first', "`undefined`; write `['a.b']`"], ['`get(obj, [])`', '`undefined`', 'the object itself'], ["`set({}, 'sizes.2026', 9)`", 'a list with 2,027 places', 'an object with one key'], ["`set({ shoe: 41 }, 'shoe.left', 1)`", 'the 41 is replaced', 'an error'], ["`set({}, '__proto__.x', 1)`", 'does nothing', 'an error']], note: 'On 17 of 28 reads and 12 of 21 writes in our comparison both gave the same. All others are cases in which we were stricter on purpose.' } }
    ],
    staffIntro: 'A senior answer adds four things: when not to use paths, types, larger changes, and the cost.',
    staffPoints: [
      { title: 'Paths are for data, not for your own code', body: [
        "`get(user, 'address.city')` in normal code is a step back. If somebody renames `city`, no tool finds the text. The page then shows the fallback, and nobody notices. Use `?.` for everything that you know when you write.",
        { callout: { kind: 'staff', paras: ['A good question in a review: "Where does this path come from?" If the answer is "I typed it here", the helper is not needed. If the answer is "from the form", ask for the allow-list.'] } }
      ] },
      { title: 'Types for paths', body: [
        'TypeScript can compute all valid paths of a type with template literal types, so that a wrong path is a mistake in the editor. Form libraries do this. It is a beautiful trick with a price: for deep or recursive types the compiler becomes slow, or gives up. Often a small function for each field, `production => production.acts[0].title`, gives the same safety for free.'
      ] },
      { title: 'More than one change', body: [
        'Three calls of `setIn` in a row copy the same upper boxes three times. For larger changes, Immer lets you write normal assignments on a draft and builds the new version at the end. We compared both on 20,000 random objects: same result, and in both cases the old object came back when nothing had changed (Immer 11.2.26).'
      ] },
      { title: 'The cost of a text', body: [
        { figure: 'cost' },
        'These numbers are from one run with a path of five keys, on Node 24. For a form with 50 fields they do not matter. For a table with 100,000 cells they do. Then read each path **once** and pass the list of keys. Lodash keeps the last 500 paths in a cache; that is why it is quick here.'
      ] }
    ],
    walks: [
      { label: 'path.js: toKeys, get, set, setIn', lang: 'js',
        code: `// path.js: read and write deep inside of nested data

// A name, [12], ["any text"] or ['any text'], always from where the last one ended
const PIECE = /(?:^|(?!^)\\.)([^.[\\]]+)|\\[(\\d+)\\]|\\[(["'])((?:\\\\.|(?!\\3)[^\\\\])*)\\3\\]/y;

export function toKeys(path) {
  if (Array.isArray(path)) return path.map(key => (typeof key === 'number' ? key : String(key)));
  const keys = [];
  PIECE.lastIndex = 0;
  while (PIECE.lastIndex < path.length) {
    const start = PIECE.lastIndex;
    const piece = PIECE.exec(path);
    if (!piece) throw new SyntaxError(\`Cannot read the path "\${path}" at position \${start}\`);
    const [, name, index, , quoted] = piece;
    if (index !== undefined) keys.push(Number(index));    // [2] is a number, .2 is a name
    else keys.push(name ?? quoted.replace(/\\\\(.)/g, '$1'));
  }
  return keys;
}

export function get(source, path, fallback) {
  let here = source;
  for (const key of toKeys(path)) {
    if (here == null || !Object.hasOwn(here, key)) return fallback;
    here = here[key];
  }
  return here === undefined ? fallback : here;
}

const emptyFor = key => (typeof key === 'number' ? [] : {});

function check(here, key) {
  if (key === '__proto__') throw new TypeError('"__proto__" is not allowed in a path');
  if (Array.isArray(here)) {
    if (!/^\\d+$/.test(key)) throw new TypeError(\`A list has no place "\${key}"\`);
    return;
  }
  const kind = here === null || typeof here !== 'object' ? null : Object.getPrototypeOf(here);
  if (kind !== Object.prototype && !(kind === null && typeof here === 'object')) {
    throw new TypeError(\`Cannot set "\${key}" inside of \${Object.prototype.toString.call(here)}\`);
  }
}

// Changes the object that you give it
export function set(target, path, value) {
  const keys = toKeys(path);
  if (keys.length === 0) throw new TypeError('The path is empty');
  let here = target;
  keys.forEach((key, i) => {
    check(here, key);
    if (i === keys.length - 1) { here[key] = value; return; }
    if (!Object.hasOwn(here, key) || here[key] === null || here[key] === undefined) here[key] = emptyFor(keys[i + 1]);
    here = here[key];
  });
  return target;
}

// Changes nothing: new boxes along the path, and everything else is shared
export const setIn = (source, path, value) => put(source, toKeys(path), 0, value);

function put(source, keys, at, value) {
  if (at === keys.length) return value;
  const key = keys[at];
  const here = source ?? emptyFor(key);
  check(here, key);
  const known = Object.hasOwn(here, key);
  const next = put(known ? here[key] : undefined, keys, at + 1, value);
  if (known && Object.is(here[key], next)) return here;   // nothing new: the same object
  const copy = Array.isArray(here) ? here.slice() : { ...here };
  copy[key] = next;
  return copy;
}`,
        notes: [
          '`(?!^)\\.` allows a dot everywhere except at the very beginning, so `.title` is refused.',
          '`(["\'])` remembers which quotation mark was used, and `\\3` waits for the same one. `(?:\\\\.|…)*` lets a quoted key contain an escaped quotation mark.',
          'In `check`, `kind` is the prototype. Only objects from `{}` and objects without a prototype pass. Everything else would lose something in a copy.',
          'In `put`, `source ?? emptyFor(key)` also replaces `null`. A note that was `null` may become an object; a 41 may not.',
          'An empty path means the whole thing. So `get(obj, [])` is `obj`, and `setIn(obj, [], x)` is `x`. For `set` it makes no sense, and it says so.'
        ] },
      { label: 'form.js: only names that we know', lang: 'js',
        code: `// form.js: flat names from a form become nested data, but only names that we know
import { set } from './path.js';

const ALLOWED = [
  /^title$/,
  /^acts\\[\\d\\]\\.dancers\\[\\d\\d?\\]\\.(name|shoe)$/       // at most 10 acts with 100 dancers
];

export function fromForm(entries) {
  const data = {};
  const refused = [];
  for (const [name, value] of entries) {
    if (ALLOWED.some(rule => rule.test(name))) set(data, name, value);
    else refused.push(name);
  }
  return { data, refused };
}`,
        notes: [
          'Here the changing `set` is right: `data` was made two lines above, and nobody else has it yet.',
          '`\\d\\d?` means one or two digits. The limit is part of the pattern, so no place above 99 can be asked for.'
        ] },
      { label: 'compare.mjs: 20,000 random objects against Immer', lang: 'js',
        code: `// compare.mjs: random objects, written by setIn and by Immer with lodash
import { produce } from 'immer';
import _ from 'lodash';
import { setIn } from './path.js';

const chance = (list) => list[Math.floor(Math.random() * list.length)];
function randomData(depth) {
  if (depth === 0) return chance([0, 1, null, 'x']);
  if (Math.random() < 0.5) return Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => randomData(depth - 1));
  return { a: randomData(depth - 1), b: randomData(depth - 1) };
}

let same = 0;
for (let round = 0; round < 20000; round++) {
  const old = { top: randomData(3) };
  const before = JSON.stringify(old);
  const path = ['top'];
  let here = old.top;
  while (here && typeof here === 'object' && Math.random() < 0.8) {
    path.push(Array.isArray(here) ? Math.floor(Math.random() * here.length) : chance(['a', 'b']));
    here = here[path.at(-1)];
  }
  const value = Math.random() < 0.3 ? here : 42;              // sometimes nothing new
  const ours = setIn(old, path, value);
  const theirs = produce(old, draft => { _.set(draft, path, value); });
  const ok = _.isEqual(ours, theirs) && (ours === old) === (theirs === old) && JSON.stringify(old) === before;
  if (!ok) throw new Error(\`Different: \${before} \${JSON.stringify(path)}\`);
  same++;
}
console.log(\`\${same} objects, the same result\`);`,
        notes: [
          'It prints `20000 objects, the same result` with Immer 11.2.26, lodash 4.18.1 and Node 24.',
          'Three things are compared: the values, whether the **same object** comes back when nothing is new, and whether the old object is untouched.',
          'The paths always lead to places that exist. For missing places lodash and we decide differently on purpose, so those cases stand in the normal tests.'
        ] },
      { label: 'path.test.js: values, holes and attacks', lang: 'js',
        code: `// path.test.js
import { expect, test } from 'vitest';
import { fromForm } from './form.js';
import { get, set, setIn, toKeys } from './path.js';

const lake = () => ({
  title: 'Swan Lake',
  acts: [{ dancers: [{ name: 'Ada', shoe: 0, note: null }, { name: 'Bo' }] }],
  sizes: { 2026: { hats: 12 } }
});

test('paths become keys', () => {
  expect(toKeys('acts[0].dancers[12].name')).toEqual(['acts', 0, 'dancers', 12, 'name']);
  expect(toKeys('sizes.2026.hats')).toEqual(['sizes', '2026', 'hats']);          // a name, not a number
  expect(toKeys(\`notes["Act 1. Lake"]['it\\\\'s']\`)).toEqual(['notes', 'Act 1. Lake', "it's"]);
  expect(toKeys('')).toEqual([]);
  expect(toKeys(['acts', 0])).toEqual(['acts', 0]);
});

test('broken paths say where', () => {
  expect(() => toKeys('acts[0')).toThrow('Cannot read the path "acts[0" at position 4');
  for (const bad of ['a..b', '.a', 'a.', 'a[]', 'a[-1]', 'a[0]b', 'a[b]']) expect(() => toKeys(bad)).toThrow(SyntaxError);
});

test('get finds values, and 0, null and "" are values', () => {
  expect(get(lake(), 'acts[0].dancers[1].name')).toBe('Bo');
  expect(get(lake(), 'acts[0].dancers[0].shoe', 38)).toBe(0);
  expect(get(lake(), 'acts[0].dancers[0].note', 'none')).toBe(null);
  expect(get(lake(), 'sizes.2026.hats')).toBe(12);
  expect(get(lake(), 'title.length')).toBe(9);
});

test('get gives the fallback for everything that is not there', () => {
  for (const path of ['nope', 'acts[7].dancers', 'acts[0].dancers[0].note.text', 'title.x.y']) {
    expect(get(lake(), path, 'none')).toBe('none');
  }
  expect(get(null, 'a.b', 'none')).toBe('none');
  expect(get({ a: undefined }, 'a', 'none')).toBe('none');
});

test('get does not find what belongs to every object', () => {
  for (const path of ['toString', 'constructor', '__proto__', 'acts.map']) expect(get(lake(), path, 'none')).toBe('none');
});

test('set makes lists for [0] and objects for names', () => {
  expect(set({}, 'acts[0].dancers[0].name', 'Cy')).toEqual({ acts: [{ dancers: [{ name: 'Cy' }] }] });
  expect(set({}, 'sizes.2027.hats', 9)).toEqual({ sizes: { 2027: { hats: 9 } } });
  expect(set({ note: null }, 'note.text', 'x')).toEqual({ note: { text: 'x' } });
});

test('setIn copies the way and shares the rest', () => {
  const old = lake();
  const next = setIn(old, 'acts[0].dancers[1].shoe', 41);
  expect(old).toEqual(lake());
  expect(next.acts[0].dancers[1]).toEqual({ name: 'Bo', shoe: 41 });
  expect(next.acts[0].dancers).not.toBe(old.acts[0].dancers);
  expect(next.acts[0].dancers[0]).toBe(old.acts[0].dancers[0]);
  expect(next.sizes).toBe(old.sizes);
});

test('setIn with the same value gives back the same object', () => {
  const old = lake();
  expect(setIn(old, 'acts[0].dancers[1].name', 'Bo')).toBe(old);
  expect('shoe' in setIn(old, 'acts[0].dancers[1].shoe', undefined).acts[0].dancers[1]).toBe(true);
});

test('no path reaches the prototype of all objects', () => {
  for (const path of ['__proto__.bad', 'acts.__proto__.bad', ['__proto__', 'bad'], [['__proto__'], 'bad']]) {
    expect(() => set(lake(), path, 1)).toThrow('not allowed');
    expect(() => setIn(lake(), path, 1)).toThrow('not allowed');
  }
  set({}, 'constructor.prototype.bad', 1);                   // makes own, harmless keys
  setIn({}, 'constructor.prototype.bad', 1);
  expect({}.bad).toBe(undefined);
});

test('nothing is thrown away silently', () => {
  expect(() => set({ shoe: 41 }, 'shoe.left', 1)).toThrow('Cannot set "left" inside of [object Number]');
  expect(() => setIn({ day: new Date(0) }, 'day.x', 1)).toThrow('[object Date]');
  expect(() => set({ acts: [] }, 'acts.first', 1)).toThrow('A list has no place "first"');
});

test('a form: known names are built, others are refused', () => {
  const form = new FormData();
  form.append('title', 'Swan Lake');
  form.append('acts[0].dancers[0].name', 'Ada');
  form.append('acts[0].dancers[1].name', 'Bo');
  form.append('acts[999999999].dancers[0].name', 'X');
  form.append('__proto__.admin', 'yes');
  expect(fromForm(form)).toEqual({
    data: { title: 'Swan Lake', acts: [{ dancers: [{ name: 'Ada' }, { name: 'Bo' }] }] },
    refused: ['acts[999999999].dancers[0].name', '__proto__.admin']
  });
});`,
        notes: [
          'These 11 tests passed with Vitest 5.1.2 on Node 24.',
          '`toBe` asks for the very same object. The sharing cannot be seen with `toEqual`.',
          'The test about the prototype ends with `expect({}.bad)`. It does not ask what the function did, but whether the world is still in order.'
        ] }
    ],
    demos: [
      {
        title: 'Read and write by path',
        intro: 'Change the path or press an example. The right side shows what is new and what is shared after setIn.',
        markup: `<div class="demo-controls"><label>Path <input type="text" class="gp-path" value="acts[0].dancers[1].shoe" size="28" spellcheck="false" autocapitalize="none"></label><label>New value <input type="text" class="gp-val" value="41" size="8"></label></div>
          <div class="demo-controls gp-ex"></div><div class="demo-stage"><p class="gp-keys"></p><p class="gp-get"></p><div class="gp-tree"></div></div><p class="demo-readout gp-read" aria-live="polite"></p>`,
        css: '.gp-keys,.gp-get{margin:0 0 8px;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}.gp-tree{margin:0;white-space:pre-wrap;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace}.gp-tree .is-new{color:#4ade80;font-weight:700}.gp-tree .is-old{color:#94a3b8}:root[data-theme="light"] .gp-tree .is-new{color:#166534}:root[data-theme="light"] .gp-tree .is-old{color:#475569}',
        js(root, G) {
          const $ = s => root.querySelector(s), old = { title: 'Swan Lake', acts: [{ dancers: [{ name: 'Ada', shoe: 0, note: null }, { name: 'Bo' }] }], sizes: { 2026: { hats: 12 } } };
          const PIECE = /(?:^|(?!^)\.)([^.[\]]+)|\[(\d+)\]|\[(["'])((?:\\.|(?!\3)[^\\])*)\3\]/y;
          function toKeys(p) { const keys = []; PIECE.lastIndex = 0; while (PIECE.lastIndex < p.length) { const at = PIECE.lastIndex, m = PIECE.exec(p); if (!m) throw new Error('Cannot read the path "' + p + '" at position ' + at); keys.push(m[2] !== undefined ? Number(m[2]) : m[1] ?? m[4].replace(/\\(.)/g, '$1')); } return keys; }
          const get = (o, keys) => { for (const k of keys) { if (o == null || !Object.hasOwn(o, k)) return undefined; o = o[k]; } return o; };
          const empty = k => typeof k === 'number' ? [] : {};
          function put(src, keys, at, v) {
            if (at === keys.length) return v; const k = keys[at], here = src ?? empty(k);
            if (k === '__proto__') throw new Error('"__proto__" is not allowed in a path');
            if (typeof here !== 'object') throw new Error('Cannot set "' + k + '" inside of ' + JSON.stringify(here));
            if (Array.isArray(here) && !/^\d+$/.test(k)) throw new Error('A list has no place "' + k + '"');
            if (Array.isArray(here) && Number(k) > 20) throw new Error('This demo shows lists only up to place 20');
            const known = Object.hasOwn(here, k), next = put(known ? here[k] : undefined, keys, at + 1, v); if (known && Object.is(here[k], next)) return here;
            const copy = Array.isArray(here) ? here.slice() : { ...here }; copy[k] = next; return copy;
          }
          let fresh = 0, shared = 0;
          function show(v, was, pad, label) {
            const box = v && typeof v === 'object', same = Object.is(v, was); if (box) { if (same) shared++; else fresh++; }
            const line = pad + label + (box ? (Array.isArray(v) ? 'list' : 'object') + (same ? ' (shared)' : ' (new)') : v === undefined ? '(hole)' : JSON.stringify(v)) + '\n';
            const kids = !box ? [] : Array.isArray(v) ? Array.from(v, (x, i) => [i, x]) : Object.entries(v);
            return [G.el('span', { class: same ? 'is-old' : 'is-new' }, line), ...kids.flatMap(([k, x]) => show(x, was && typeof was === 'object' && Object.hasOwn(was, k) ? was[k] : NaN, pad + '  ', k + ': '))];
          }
          function draw() {
            fresh = shared = 0; G.put($('.gp-get'), ''); G.put($('.gp-keys'), '');
            try {
              const keys = toKeys($('.gp-path').value.trim()), raw = $('.gp-val').value, value = raw !== '' && !isNaN(raw) ? Number(raw) : raw, was = get(old, keys);
              G.put($('.gp-keys'), 'keys: ' + JSON.stringify(keys)); G.put($('.gp-get'), 'get(old, path, "none"): ' + JSON.stringify(was === undefined ? 'none' : was));
              const next = put(old, keys, 0, value); G.put($('.gp-tree'), show(next, old, '', 'production: '));
              G.put($('.gp-read'), next === old ? 'The value was already there: setIn gives back the same object.' : fresh + ' new boxes, ' + shared + ' shared.');
            } catch (e) { G.put($('.gp-tree'), ''); G.put($('.gp-read'), 'Error: ' + e.message); }
          }
          [['a missing act', 'acts[1].dancers[0].name', 'Cy'], ['a year', 'sizes.2027.hats', '9'], ['same value', 'acts[0].dancers[1].name', 'Bo'], ['broken', 'acts[0', '1'], ['into a text', 'title.first', 'x'], ['attack', '__proto__.admin', 'yes']].forEach(([name, p, v]) => $('.gp-ex').append(G.el('button', { type: 'button', onclick: () => { $('.gp-path').value = p; $('.gp-val').value = v; draw(); } }, name)));
          $('.gp-path').addEventListener('input', draw); $('.gp-val').addEventListener('input', draw); draw();
        },
        read: 'In the first example, five boxes are new: the production, the list of acts, the act, the list of dancers and Bo. Ada and the sizes with the year are shared, three boxes. Press "same value", and nothing is new.'
      },
      {
        title: 'The attack, in a glass box',
        intro: 'All objects in this demo inherit from one small "shared" object that belongs only to the demo. Send a path to three versions of set.',
        markup: `<div class="demo-controls"><label>Path <select class="ax-path"></select></label><button type="button" class="ax-go">Send it</button><button type="button" class="ax-reset">Start again</button></div>
          <div class="demo-stage"><dl class="ax-out"></dl></div><p class="demo-readout ax-read" aria-live="polite"></p>`,
        css: '.ax-out dt{font-weight:700;margin-top:8px}.ax-out dd{margin:2px 0 0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}.ax-out .is-bad{color:#f87171}:root[data-theme="light"] .ax-out .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), paths = { 'title': ['title'], '__proto__.admin': ['__proto__', 'admin'], 'constructor.prototype.admin': ['constructor', 'prototype', 'admin'], "[['__proto__'], 'admin']": [['__proto__'], 'admin'] };
          Object.keys(paths).forEach(p => $('.ax-path').append(G.el('option', { value: p, selected: p === '__proto__.admin' }, p)));
          let worlds;
          // Each world has its own shared object, reached by "__proto__" and by constructor.prototype.
          const world = () => { const shared = Object.create({ get __proto__() { return shared; }, set __proto__(v) {} }), maker = Object.create(null); maker.prototype = shared; Object.defineProperty(shared, 'constructor', { value: maker, writable: true }); return { shared, production: Object.assign(Object.create(shared), { title: 'Swan Lake' }), user: Object.create(shared) }; };
          const walk = (o, keys, own) => { keys.forEach((k, i) => { if (i === keys.length - 1) { o[k] = 'yes'; return; } if (own ? !Object.hasOwn(o, k) : o[k] == null) o[k] = {}; o = o[k]; }); return 'written'; };
          const versions = [
            ['no check', (o, k) => walk(o, k)],
            ["forbids the word '__proto__' and walks on", (o, k) => k.some(x => x === '__proto__') ? 'refused' : walk(o, k)],
            ['ours: keys become texts, only own properties', (o, k) => { const keys = k.map(String); return keys.includes('__proto__') ? 'refused' : walk(o, keys, true); }]
          ];
          function reset() { worlds = versions.map(world); draw(versions.map(() => 'nothing sent yet')); }
          function draw(results) {
            G.put($('.ax-out'), versions.map(([name], i) => { const bad = worlds[i].user.admin; return [G.el('dt', {}, name), G.el('dd', {}, results[i]), G.el('dd', { class: bad ? 'is-bad' : null }, 'user.admin: ' + JSON.stringify(bad))]; }));
            const hit = worlds.filter(x => x.user.admin).length; G.put($('.ax-read'), hit ? hit + ' of 3 versions have made every user an admin.' : 'No user is an admin.');
          }
          $('.ax-go').addEventListener('click', () => { const k = paths[$('.ax-path').value]; draw(versions.map(([, fn], i) => fn(worlds[i].production, k))); });
          $('.ax-reset').addEventListener('click', reset); reset();
        },
        read: 'Nobody has touched the object `user`, and still it is an admin. Try the third and the fourth path as well: the version with one forbidden word lets both through.'
      }
    ],
    mistakes: [
      { wrong: '`get(obj, path) || 38`', right: 'A size of 0 or an empty text is replaced as well. Pass the fallback to `get`, and use it only for what is missing.' },
      { wrong: 'The short pattern reads every path, so it is fine.', right: 'It also reads broken ones. Then a typing mistake looks like "no data".' },
      { wrong: 'A key that is a number means a list.', right: 'Years and ids are numbers, too. Decide by the notation, or let the caller say it.' },
      { wrong: 'I call `set` on the state and then the setter.', right: 'The old state is changed, and the box is the same, so React may draw nothing. Use `setIn`.' },
      { wrong: 'I copy everything with `structuredClone` and then write.', right: 'Correct, but all boxes are new, so everything is drawn again. Copy only the way.' },
      { wrong: 'I forbid `__proto__`, so I am safe.', right: 'There is also `constructor.prototype`, and a list as a key. Walk through own properties, turn keys into texts, and use an allow-list for outside data.' },
      { wrong: 'If there is a number on the way, I replace it with an object.', right: 'Then a wrong path deletes data without a word. Throw an error.' }
    ],
    say: [
      'I split it into two parts. First I turn the path into keys, with a sticky pattern, so that a broken path gives an error with a position. Then I walk.',
      '`get` stops at the first missing own property and returns the fallback. It does not replace 0, null or an empty text.',
      '`set` creates missing parts: a list if the key was in brackets, an object if it was a name. If there is a different kind of value on the way, it throws. `setIn` does the same without changing anything: new boxes along the path, everything else shared, and the same object if the value was already there.',
      'For security I refuse `__proto__`, go only through own properties, and turn keys into texts before the check. If paths come from a form, I use an allow-list, also because of giant indexes. And for paths that I know in advance I would write `?.` and no helper.'
    ],
    follow: [
      ['How do you delete something by path?', 'With a third function, `removeIn`. It walks like `setIn`, and at the end it copies the last box without the key. For lists I must decide: `filter` closes the gap and moves all later places, and a hole keeps them. I would close the gap, and return the same object if the key was not there.'],
      ['How would you support `dancers[*].shoe` for all dancers?', 'Then the result is a list and not one value, so I would give it another name, such as `getAll`. The reader learns a third kind of piece, and the walk continues with every entry. If it goes further, with filters, there is a standard: JSONPath, RFC 9535. I would take a library for that.'],
      ['What about `Map` objects in the data?', '`get` does not find anything in them, and `setIn` throws, because a spread would make an empty object of a `Map`. If the project uses them, I add one branch in both functions, with `has`, `get` and a copy by `new Map(old)`. I do not add it before somebody needs it.'],
      ['Why not simply use lodash?', 'If it is already in the project, use it, and know the table above. For one function I would import only `lodash/get`. For new code I first ask whether the path is really data. Often it is not, and then neither lodash nor my own version is needed.'],
      ['How do you test such a parser?', 'With a table of good and broken paths, and with a comparison: I make random objects and random paths into them, write with my `setIn` and with Immer plus lodash, and compare. That found nothing for the walk. The differences to lodash were all in the edge cases, and I decided them one by one.']
    ],
    quiz: [
      ["What does `get({ shoe: 0 }, 'shoe', 38)` give?", '0. The key exists and has a value, so the fallback is not used.'],
      ["What does `set({}, 'sizes.2027.hats', 9)` build in this guide?", 'An object `sizes` with the key "2027", and in it `hats: 9`. The dot means a name.'],
      ["You call `setIn(p, 'acts[0].title', 'Lake')`. Is `next.sizes === p.sizes`?", 'Yes. `sizes` is not on the way, so both versions share it.'],
      ['The title was already "Lake". What does the same call return?', 'The object `p` itself. Nothing has changed.'],
      ['Why is it not enough to compare each key with the text `__proto__`?', 'A key can be a list with this text in it. It is a different value, but as a key it turns into the same text. And `constructor.prototype` leads to the same place.'],
      ['A colleague writes `get(user, \'address.city\')` in a component. What do you say?', 'The path is known, so `user.address?.city` is better. TypeScript checks it, and renaming finds it.'],
      ["What does `get(obj, 'acts[0')` do?", 'It throws a `SyntaxError` that names the path and position 4.']
    ],
    takeaways: [
      'First keys, then the walk.',
      'A sticky pattern refuses what it cannot read.',
      'The fallback is for missing values only.',
      'Brackets build a list, names build an object.',
      '`setIn` copies the way, shares the rest, and returns the same object if nothing is new.',
      'Walk through own properties, refuse `__proto__`, and turn keys into texts first.',
      'Paths from outside need an allow-list with limits.',
      'If you know the path, write `?.`.'
    ],
    related: ['lodash-style-helpers', 'shallow-deep-copy', 'optional-chaining-edge-cases', 'deep-clone-full', 'security-basics'],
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
      good: [
        '`toKeys` with a sticky regex (brackets give numbers, dots give names, errors carry a position); `get` walks own properties and uses the fallback only for missing.',
        '`setIn` copies the way, shares the rest, returns the same object when nothing changed; refuse `__proto__`, stringify keys before the check, allow-list for outside paths.'
      ],
      code: { lang: 'js', tags: ['javascript', 'immutability', 'security'], src: "function get(source, keys, fallback) {\n  let here = source;\n  for (const key of keys) {\n    if (here == null || !Object.hasOwn(here, key)) return fallback;\n    here = here[key];\n  }\n  return here === undefined ? fallback : here;\n}\n\nfunction setIn(source, [key, ...rest], value) {   // keys: ['acts', 0, 'title']\n  if (String(key) === '__proto__') throw new TypeError('not allowed');\n  const here = source ?? (typeof key === 'number' ? [] : {});\n  const old = Object.hasOwn(here, key) ? here[key] : undefined;\n  const copy = Array.isArray(here) ? here.slice() : { ...here };\n  copy[key] = rest.length ? setIn(old, rest, value) : value;\n  return copy;\n}" }
    }
  });
})();
