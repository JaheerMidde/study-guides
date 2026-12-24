(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const camp = [['Ada', 'Fox'], ['Bo', 'Owl'], ['Cem', 'Fox'], ['Dee', 'Owl'], ['Eli', 'Fox'], ['Fen', 'Bear'], ['Gus', 'Bear']];
  // One stepper frame: the queue of scouts, and the groups after the first n of them.
  const fr = (n, head, note) => `${T(360, 20, head, 'd-mono d-mid')}${camp.map(([name], i) => B(14 + i * 100, 32, 92, 34, i === n - 1 ? 'f-yellow' : i < n ? 'f-grey d-dash' : 'f-blue', [name, i < n - 1 ? 'd-dim' : 'd-text'])).join('')}
    ${['Fox', 'Owl', 'Bear'].map((tent, t) => { const members = camp.slice(0, n).filter(c => c[1] === tent).map(c => c[0]), x = 14 + t * 236; return members.length ? `${T(x + 110, 98, tent, 'd-bold d-mid')}${B(x, 108, 220, 50, 'f-green', [members.join(', '), M])}` : `${T(x + 110, 98, '(no ' + tent + ' key yet)', S + ' d-mid')}<rect class="f-none d-dash" x="${x}" y="108" width="220" height="50" rx="8"/>`; }).join('')}${T(360, 190, note, 'd-dim d-mid')}`;
  const row = (y, label, parts, x0 = 130) => `${T(14, y + 22, label, 'd-bold')}${parts.map(([text, c], i) => B(x0 + i * 82, y, 76, 34, c, [text, M])).join('')}`;

  registerGuide('lodash-style-helpers', {
    schema: 2,
    id: 'lodash-style-helpers', track: 'extras', order: 2, level: 'Easy',
    title: 'groupBy, chunk, uniq, zip and other lodash-style helpers',
    concepts: ['javascript', 'arrays', 'utility functions', 'reduce', 'Map'],
    verified: '2026-12-24',
    goal: 'At a scout camp, the kitchen team needs lists: who sleeps in which tent, who washes up in which shift, which allergies to cook around, and what is for dinner each day. By the end of this guide you will be able to write `groupBy`, `chunk`, `uniq`, `uniqBy` and `zip` from memory, name the unusual inputs that break them, say where your version differs from lodash, and decide when to use a built-in, a library or your own ten lines.',
    question: ['groupBy, chunk, uniq, zip and other lodash-style helpers.'],
    ask: [
      'Write **`groupBy`**, **`chunk`**, **`uniq`** and **`uniqBy`**, and **`zip`**.',
      'What should each do with an **empty** list, a size of **0**, or two lists of **different lengths**?',
      'Which keys break a result that is a **plain object**?',
      'Which of these does **JavaScript itself** now offer, and when would you add a **library**?'
    ],
    plain: 'Write a few small functions that reorganise a list: sort it into groups, cut it into pieces, remove repeats, pair it with another list. Make them right for unusual input, and know when you do not need to write them at all.',
    expects: [
      'That you write a clear loop with `Map`, `Set` or an object, in **one pass**.',
      'That you **say the rules** first: order, duplicates, empty input, bad arguments.',
      'That you know the trap of **plain object keys** such as `constructor`.',
      'That you know the **built-ins** and where they are available.',
      'That you can weigh a **dependency** against a few lines of your own.'
    ],
    words: [
      ['Helper', 'A small function for a job that comes up again and again. Also called a utility.'],
      ['lodash', 'A very widely used JavaScript library of helpers.'],
      ['Key function', 'A function you pass in that says what matters about an item, such as `scout => scout.tent`.'],
      ['Bucket', 'The list that collects all items with the same key.'],
      ['Plain object', 'An object made with `{}`. It inherits names such as `constructor` from a shared parent, its prototype.'],
      ['Prototype', 'The object that another object inherits properties from.'],
      ['`Map`', 'A collection of key and value pairs. Any value can be a key, and the order of insertion is kept.'],
      ['`Set`', 'A collection in which each value appears only once.'],
      ['SameValueZero', 'The rule `Set` and `Map` use to compare keys. `NaN` equals `NaN`, and `0` equals `-0`.'],
      ['Sparse array', 'An array with a hole: a position that was never filled, as in `[1, , 3]`.'],
      ['Mutate', 'To change the value you were given, instead of returning a new one.'],
      ['Baseline', 'A label for web features. "Newly" means all main browsers have it. "Widely" means they have had it for 30 months.'],
      ['Bundle', 'The file of JavaScript that a build tool makes for the browser.'],
      ['Tree shaking', 'A build tool leaving out code that nothing uses.']
    ],
    prereqs: [['js-basics', 'functions and loops'], ['js-objects-arrays', 'arrays, objects, references and copies'], ['big-o-basics', 'why one pass is better than a search inside a loop']],
    analogy: {
      title: 'the camp cook and the pile of forms',
      paras: [
        'Mira cooks for the camp. She gets a pile of sign-up forms. She lays out one tray per tent and drops each form into its tray: that is `groupBy`. For washing up she deals the names into shifts of three: that is `chunk`. She copies every allergy onto the wall once, however many forms mention it: that is `uniq`.',
        'One family has sent two forms. The first says "no allergies", the second says "eggs". If Mira keeps the first form she reads and throws the other away, a child may be served eggs. A helper that removes duplicates always has a rule about **which one stays**, and somebody has to choose it on purpose.'
      ]
    },
    figures: [
      {
        id: 'group', viewBox: '0 0 720 236', title: 'groupBy sorts into trays',
        desc: 'Seven scouts in a row: Ada, Bo, Cem, Dee, Eli, Fen, Gus. Below are three groups made from their tent: Fox holds Ada, Cem and Eli, Owl holds Bo and Dee, Bear holds Fen and Gus. Inside each group the order of the original list is kept.',
        caption: '**One pass**, one tray per key, and inside each tray the old order stays.',
        svg: `${camp.map(([name, tent], i) => B(14 + i * 100, 16, 92, 52, 'f-blue', [name, 'd-bold'], [tent, S])).join('')}${A('M360 74 V104')}${T(372, 94, 'scout =&gt; scout.tent', M)}
          ${[['Fox', 'Ada, Cem, Eli'], ['Owl', 'Bo, Dee'], ['Bear', 'Fen, Gus']].map(([t, m], i) => `${T(124 + i * 236, 134, t, 'd-bold d-mid')}${B(14 + i * 236, 144, 220, 54, 'f-green', [m, M])}`).join('')}${T(360, 224, 'the input list is not changed', S + ' d-mid')}`
      },
      {
        id: 'chunk', viewBox: '0 0 720 170', title: 'Seven scouts in shifts of three',
        desc: 'The seven names cut into pieces of three: Ada, Bo, Cem form the first shift, Dee, Eli, Fen the second, and Gus alone the third. The starting positions are 0, 3 and 6.',
        caption: 'The start moves by **size** each time. The last piece may be shorter.',
        svg: `${[['Ada', 'Bo', 'Cem'], ['Dee', 'Eli', 'Fen'], ['Gus']].map((g, i) => `${T(20 + i * 250, 30, 'start = ' + i * 3, M)}<rect class="f-none d-dash" x="${14 + i * 250}" y="44" width="${g.length * 72 + 12}" height="62" rx="10"/>${g.map((n, j) => B(22 + i * 250 + j * 72, 54, 66, 42, 'f-blue', [n])).join('')}${T(14 + i * 250 + (g.length * 72 + 12) / 2, 132, 'shift ' + (i + 1), 'd-bold d-mid')}`).join('')}${T(360, 160, 'chunk(names, 3): slice(0, 3), slice(3, 6), slice(6, 9)', S + ' d-mid')}`
      },
      {
        id: 'first', viewBox: '0 0 720 232', title: 'Which form stays?',
        desc: 'Two forms with the same id 2 for Bo. The first has an empty allergy list, the second has eggs. uniqBy keeps the first, so the eggs allergy is lost. keyBy keeps the last, so eggs is kept.',
        caption: '`uniqBy` keeps the **first**, `keyBy` keeps the **last**. With allergies, that difference matters.',
        svg: `${B(30, 30, 300, 48, 'f-grey', ['form 1, id 2: allergies []', M])}${B(390, 30, 300, 48, 'f-yellow', ['form 2, id 2: ["eggs"]', M])}${T(180, 20, 'arrives first', S + ' d-mid')}${T(540, 20, 'arrives later', S + ' d-mid')}
          ${A('M180 80 V126', '-bad')}${A('M540 80 V126', '-good')}${B(30, 134, 300, 48, 'f-red', ['uniqBy keeps form 1', 'd-bold'])}${B(390, 134, 300, 48, 'f-green', ['keyBy keeps form 2', 'd-bold'])}${T(180, 214, 'the eggs allergy is lost', 'd-bad d-mid')}${T(540, 214, 'the newest answer wins', 'd-good d-mid')}`
      },
      {
        id: 'zip', viewBox: '0 0 720 260', title: 'Three days, two dinners',
        desc: 'The days Fri, Sat, Sun are paired with the dinners stew and curry. Zipping to the longest list gives three pairs, and Sunday gets undefined. Zipping to the shortest list gives two pairs, and Sunday disappears. A strict zip throws an error.',
        caption: 'lodash pads to the **longest** list. `Iterator.zip` stops at the **shortest**, unless you say otherwise.',
        svg: `${row(14, 'days', [['Fri', 'f-blue'], ['Sat', 'f-blue'], ['Sun', 'f-blue']], 170)}${row(56, 'dinners', [['stew', 'f-yellow'], ['curry', 'f-yellow']], 170)}${L('M14 106 H706')}
          ${[['longest', '3 pairs, Sun gets undefined', 'd-warn'], ['shortest', '2 pairs, Sun is silently gone', 'd-bad'], ['strict', 'throws a TypeError', 'd-good']].map(([a, b, k], i) => `${T(14, 134 + i * 36, a, 'd-bold')}${T(170, 134 + i * 36, b, k)}`).join('')}${T(170, 248, 'Iterator.zip([days, dinners], { mode })', S)}`
      },
      {
        id: 'size', viewBox: '0 0 720 270', title: 'Four helpers, gzipped, to scale',
        desc: 'Bar chart of the gzipped size of a bundle that uses groupBy, chunk, uniqBy and zip. Named import from lodash: 26,681 bytes. Separate lodash paths: 10,630. lodash-es: 9,865. es-toolkit compat: 3,940. es-toolkit: 535. Own helpers: 455.',
        caption: 'The import line decides more than the code. From `lodash`, a named import brings **the whole library**.',
        svg: `${[['from "lodash"', 26681, '26,681', 'f-red'], ['lodash/groupBy …', 10630, '10,630', 'f-orange'], ['from "lodash-es"', 9865, '9,865', 'f-orange'], ['es-toolkit/compat', 3940, '3,940', 'f-yellow'], ['es-toolkit', 535, '535', 'f-green'], ['own helpers', 455, '455', 'f-green']].map(([a, v, t, c], i) => `${T(14, 34 + i * 36, a, M)}<rect class="${c}" x="200" y="${16 + i * 36}" width="${(v / 26681 * 440).toFixed(1)}" height="26" rx="2"/>${T(208 + v / 26681 * 440, 34 + i * 36, t, M)}`).join('')}${T(360, 252, 'bytes after gzip; esbuild 0.28.2, lodash 4.18.1, es-toolkit 1.54.0', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'trays', viewBox: '0 0 720 200', title: 'groupBy, one scout at a time',
      desc: 'Seven frames, one for each scout. Each scout is added to the group of their tent. The Fox key appears with Ada, the Owl key with Bo, the Bear key with Fen. At the end Fox holds Ada, Cem and Eli, Owl holds Bo and Dee, and Bear holds Fen and Gus.',
      svg: `<g class="step-frame" data-caption="Step 1: Ada is in the Fox tent. There is no Fox key yet, so an empty array is made, and Ada is pushed into it.">${fr(1, 'key = "Fox"', 'groups[key] ??= []  then push')}</g>
        <g class="step-frame" data-caption="Step 2: Bo is in the Owl tent. Again the key is new, so a second bucket is made.">${fr(2, 'key = "Owl"', 'a new key, a new bucket')}</g>
        <g class="step-frame" data-caption="Step 3: Cem is in Fox. The bucket exists, so ??= leaves it alone and Cem is pushed after Ada.">${fr(3, 'key = "Fox"', 'the bucket exists: only push')}</g>
        <g class="step-frame" data-caption="Step 4: Dee joins Bo in Owl. Nothing is searched: the key leads straight to the bucket.">${fr(4, 'key = "Owl"', 'no search through the groups')}</g>
        <g class="step-frame" data-caption="Step 5: Eli is the third Fox. Inside a bucket the order of the original list is kept.">${fr(5, 'key = "Fox"', 'Ada, Cem, Eli: the old order')}</g>
        <g class="step-frame" data-caption="Step 6: Fen is the first Bear, so the third key appears.">${fr(6, 'key = "Bear"', 'a new key, a new bucket')}</g>
        <g class="step-frame" data-caption="Step 7: Gus joins Fen. One pass over seven scouts has made three groups of 3, 2 and 2.">${fr(7, 'key = "Bear"', 'done: 7 scouts, 3 groups')}</g>`
    }],
    bigPicture: [
      'Each of these helpers is about ten lines. Interviewers ask for them because ten lines are enough to show how you think: what you promise the caller, which inputs you consider, and whether you know what the language already does for you.',
      { figure: 'group' },
      'The camp has seven scouts: Ada, Bo, Cem, Dee, Eli, Fen and Gus. Ada, Cem and Eli sleep in the Fox tent, Bo and Dee in Owl, Fen and Gus in Bear. The same seven appear everywhere below.',
      'This guide goes deep on `groupBy`, `chunk`, `uniqBy` and `zip`, and treats the others briefly. All results about lodash were compared by running it: version 4.18.1, against the code in this guide, on thousands of random lists.'
    ],
    stepsIntro: ['Take the helpers one at a time. For each, say the rule, write the loop, then name the input that could break it.'],
    steps: [
      {
        title: 'say what the helper promises',
        body: [
          'Before the loop, answer four questions aloud. Does it change the input, or return something new? Is the order kept? What happens with an empty list? What happens with a wrong argument?',
          'The sensible defaults are: never mutate the input, keep the order, give an empty result for an empty list, and **throw** for an argument that makes no sense. A silent empty answer hides a bug until much later.',
          { table: { title: 'The helpers of the camp kitchen', head: ['Helper', 'Camp question', 'Result'], rows: [['`groupBy`', 'Who is in each tent?', 'An object of arrays'], ['`keyBy`', 'Which form belongs to id 2?', 'An object with one item per key'], ['`chunk`', 'Who washes up in which shift?', 'An array of arrays'], ['`uniq`, `uniqBy`', 'Which allergies? Which children?', 'A shorter array'], ['`zip`', 'Which dinner on which day?', 'An array of pairs'], ['`partition`', 'Who is vegetarian, who is not?', 'Two arrays']] } }
        ]
      },
      {
        title: 'write groupBy, and watch the keys',
        body: [
          'Walk the list once. Ask the key function for the key, create the bucket if it does not exist, and push the item. The operator `??=` assigns only when the left side is `null` or `undefined`.',
          { stepper: 'trays' },
          'The subtle part is the container. A plain `{}` is not empty: it inherits names from its prototype. Group a list by surname, meet a child called "constructor", or by any text that users type, and it goes wrong.',
          { table: { title: 'What a plain {} does with unlucky keys (run in Node 26.15.1)', head: ['Code on `o = {}`', 'What happens'], rows: [['`(o["constructor"] ??= []).push(1)`', 'TypeError: `push` is not a function, because a function is already there'], ['`o["__proto__"] = [1]`', 'No key is added. The prototype of `o` is replaced'], ['`(o["toString"] ?? 0) + 1`', 'Text of a function with "1" glued on, not the number 1']], note: '`Object.create(null)` makes an object with no prototype, and all three keys then work as ordinary keys.' } },
          'lodash returns a normal object but checks for the key itself, so it gets these right. The built-in `Object.groupBy` returns an object without a prototype. Note one consequence of any object: keys that look like whole numbers come **first**, in number order. The words `b, 10, 2, a` give the keys `2, 10, b, a`. `Map.groupBy` keeps `b, 10, 2, a`, and lets the key be an object.',
          '`keyBy` is the same loop with one item per key: `byKey[key] = item`. A later item silently replaces an earlier one.'
        ]
      },
      {
        title: 'write chunk, and refuse bad sizes',
        body: [
          'Move a start position forward by `size`, and take `slice(start, start + size)` each time. `slice` never reads past the end, so the last piece needs no special case. An empty list gives `[]`.',
          { figure: 'chunk' },
          'Now the argument. With `size` 0 the start never moves, and the loop runs until memory is full. A negative size runs away backwards. A size of 1.5 quietly gives pieces of different lengths, `[[1], [2, 3]]` for `[1, 2, 3]`. So check for a whole number of 1 or more, and throw a `RangeError`.',
          { table: { title: 'chunk([1, 2, 3], size) in lodash 4.18.1', head: ['size', 'lodash', 'This guide'], rows: [['`0`, `-1`, `NaN`', '`[]`', '`RangeError`'], ['`1.5`', '`[[1], [2], [3]]` (cut down to 1)', '`RangeError`'], ['`"2"`', '`[[1, 2], [3]]`', '`RangeError`'], ['left out', 'size 1', '`RangeError`']], note: 'Neither is wrong. lodash is forgiving, this version is strict. Say which you chose.' } },
          'There is one more difference. In a sparse array such as `[1, , 3]`, `slice` keeps the hole, while lodash fills it with `undefined`. On every list without holes, with a proper size, the two gave identical results.',
          'A language feature is on the way: a `chunks` method for iterators. The proposal has reached the last stage, but it was not there yet in Node 26.15.1 or Chrome 159.'
        ]
      },
      {
        title: 'remove duplicates, and decide which one stays',
        body: [
          'For plain values, `[...new Set(items)]` is the whole function. A `Set` keeps the order of first appearance. It compares with SameValueZero, so two `NaN` become one, which `indexOf` could not do, since it never finds `NaN`.',
          'Objects are compared by identity. Two forms with the same content are still two values, so `uniq` keeps both. That is why `uniqBy` takes a key function: it keeps a `Set` of keys seen, and pushes an item only when its key is new. It is one pass. A version that searches the result for each item would be `O(n²)`, the trap the guide `big-o-basics` explains.',
          { figure: 'first' },
          'The first item with a key wins. That is also what lodash does. When the **newest** should win, use `keyBy` and take `Object.values`, and remember that number-like keys reorder the result. Or walk the list from the end.',
          'One tiny difference turned up in the random test: for `-0`, lodash `uniqBy` returns `0`, and this version returns the item unchanged. It matters almost never, but it is an honest answer to "is it the same as lodash?".'
        ]
      },
      {
        title: 'zip, and say what uneven lengths do',
        body: [
          '`zip` takes several lists and returns one list of rows: the first items together, then the second items, and so on. Find the length, then build each row with `lists.map(list => list[i])`.',
          { figure: 'zip' },
          'The only real question is the length. The version here and lodash use the longest list, so a missing dinner shows up as `undefined`. Stopping at the shortest loses data without a word. A strict version that throws is often the best for code where the lists must match.',
          '`Math.max()` with no numbers is `-Infinity`, so write `Math.max(0, ...)`. Then `zip()` gives `[]`. lodash also ignores an argument that is `undefined`; this version throws, because a missing list is probably a bug.',
          '`unzip` turns rows back into lists. It is the same operation, so `unzip = rows => zip(...rows)`. For very many rows, spreading them as arguments can exceed a limit of the engine, so use a loop there.',
          'The language now has `Iterator.zip`. It is Baseline "newly" since 14 December 2026, so only very recent browsers have it, and Node 26.15.1 does not. It returns an iterator and stops at the shortest list, unless you pass `{ mode: "longest" }` or `{ mode: "strict" }`.'
        ]
      },
      {
        title: 'know the traps of the rest',
        body: [
          'These are often asked as follow-ups. The second walk has the code.',
          { table: { title: 'One line of warning for each', head: ['Helper', 'Watch out for'], rows: [['`pick`', 'Copy only the object\'s **own** keys. lodash also picks inherited ones such as `toString`, and in 4.18.1 it left out own keys called `constructor` or `__proto__`'], ['`omit`', 'A shallow copy: nested objects are still shared'], ['`range`', 'Step 0 must throw. Count the items first: adding 0.1 while `n < 1` gives 11 numbers, the last one 0.9999999999999999'], ['`partition`', 'One pass, two arrays. Two calls to `filter` run the test twice'], ['`sortBy`', '`NaN` is neither smaller nor bigger than anything: `[3, NaN, 1]` stays unsorted. Use `toSorted`, not `sort`, so the input survives'], ['`get`', 'Return the fallback only for `undefined`. A stored `null` is a real value']] } },
          'For several sort keys, compare by the first and go on to the next only on a tie. Sorting is stable, so equal items keep their order. The guide `get-set-by-path` treats paths written as text, such as `"a.b[0]"`.'
        ]
      },
      {
        title: 'choose built-in, library or your own',
        body: [
          'Look for a built-in first. Check its support against the browsers and Node versions you must serve.',
          { table: { title: 'Built-ins and their support (webstatus.dev, 24 December 2026)', head: ['Instead of', 'Built-in', 'Baseline'], rows: [['`groupBy`', '`Object.groupBy`, `Map.groupBy`', 'Widely: Chrome 117, Firefox 119, Safari 17.4'], ['`uniq`', '`[...new Set(items)]`', 'Long available'], ['`union`, `intersection`', '`Set` methods', 'Widely since December 2026'], ['`sortBy`', '`toSorted` with a compare function', 'Widely'], ['`cloneDeep`', '`structuredClone`', 'Widely, but it rejects functions and drops class types'], ['lazy `map`, `filter`, `take`', 'Iterator helpers', 'Newly since March 2025'], ['`zip`', '`Iterator.zip`', 'Newly since December 2026'], ['`chunk`', '`iterator.chunks(n)`', 'Not shipped in the browser tested']] } },
          'Then count the cost of a library. These bundles each use `groupBy`, `chunk`, `uniqBy` and `zip`.',
          { figure: 'size' },
          'The package `lodash` is written in an old module format that a bundler cannot shake, so a named import from it brings everything. Import `lodash/groupBy`, or use `lodash-es`. lodash\'s own site advises against the separate `lodash.groupby` packages.',
          'In TypeScript, give the helpers type parameters, so the caller keeps their types. The result of `groupBy` should be `Partial<Record<K, T[]>>`: a key may have no group. `Object.groupBy` is typed the same way. The fourth walk shows it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"I will not mutate the input, and I keep its order."', '"The keys come from data, so I use an object without a prototype, or a `Map`."', '"A size below 1 is a bug in the caller, so I throw."', '"A `Set` of keys makes this one pass."', '"In real code I would check for a built-in first."'] }
    ],
    staffIntro: 'A staff-level answer treats a helper as code that others will depend on: how it is verified, maintained and chosen.',
    staffPoints: [
      { title: 'Compare with a reference on random input', body: [
        'Hand-written examples only cover what you thought of. Generate thousands of short lists from a small pool of awkward values, run your helper and lodash on each, and print the differences. Each one is either a bug or a decision to write down. Here it turned up the holes, the `-0` and the `NaN` sorting. The third walk contains a small version.'
      ] },
      { title: 'A library can have the traps too', body: [
        'Do not assume that popular means right for every input. In the versions tested, lodash `pick` dropped own keys named `constructor` and `__proto__`, and `groupBy` of es-toolkit, a newer library, lost the key `__proto__`. Such keys are rare in camp forms and normal in data that an attacker writes.',
        { callout: { kind: 'version', paras: ['lodash 4.18.0 fixed two security problems, one in `_.unset` and `_.omit` and one in `_.template`. Whatever library you use, keep it up to date.'] } }
      ] },
      { title: 'When a dependency is the right answer', body: [
        'Write your own when the helper is short, the inputs are your own, and you will test it. Take a library for code that is hard to get right: deep equality, deep merge, debounce with its options, or many helpers across a large team. es-toolkit is MIT licensed, has no dependencies, and offers `es-toolkit/compat` for replacing lodash. Its strict main functions are not identical to lodash, for example `chunk` throws on size 0.'
      ] },
      { title: 'One decision for the whole team', body: [
        'Three copies of `groupBy` in one code base, each with other edge behaviour, are worse than any of the choices. Pick one source, put it in one module, and forbid the others with a lint rule. When a built-in reaches your supported browsers, change that one module.'
      ] }
    ],
    walks: [
      { label: 'helpers.js: groupBy, keyBy, chunk, uniq, uniqBy, zip', lang: 'js', code: "// Every object used as a lookup has no prototype, so any key is safe.\nexport function groupBy(items, keyOf) {\n  const groups = Object.create(null);\n  for (const item of items) (groups[keyOf(item)] ??= []).push(item);\n  return groups;\n}\n\nexport function keyBy(items, keyOf) {\n  const byKey = Object.create(null);\n  for (const item of items) byKey[keyOf(item)] = item; // the last one wins\n  return byKey;\n}\n\nexport function chunk(items, size) {\n  if (!Number.isInteger(size) || size < 1) {\n    throw new RangeError('size must be a whole number of 1 or more');\n  }\n  const chunks = [];\n  for (let start = 0; start < items.length; start += size) {\n    chunks.push(items.slice(start, start + size));\n  }\n  return chunks;\n}\n\nexport const uniq = items => [...new Set(items)];\n\nexport function uniqBy(items, keyOf) {\n  const seen = new Set();\n  const kept = [];\n  for (const item of items) {\n    const key = keyOf(item);\n    if (!seen.has(key)) {\n      seen.add(key);\n      kept.push(item); // the first one wins\n    }\n  }\n  return kept;\n}\n\nexport function zip(...lists) {\n  const length = Math.max(0, ...lists.map(list => list.length));\n  return Array.from({ length }, (_, i) => lists.map(list => list[i]));\n}\n\nexport const unzip = rows => zip(...rows);",
        notes: [
          'Both object helpers start from `Object.create(null)`, so no key is special.',
          '`for…of` visits a hole as `undefined`. `slice` keeps holes, which is why `chunk` differs from lodash there.',
          '`chunk` checks its argument before the loop, so a bad size cannot start an endless loop.',
          '`new Set` stores `-0` as `0`, so `uniq` never returns `-0`.'
        ] },
      { label: 'more.js: pick, omit, range, partition, sortBy, get', lang: 'js', code: "export function pick(source, keys) {\n  return Object.fromEntries(keys\n    .filter(key => Object.hasOwn(source, key))\n    .map(key => [key, source[key]]));\n}\n\nexport function omit(source, keys) {\n  const copy = { ...source }; // shallow copy of its own properties\n  for (const key of keys) delete copy[key];\n  return copy;\n}\n\nexport function range(start, end, step = 1) {\n  if (step === 0) throw new RangeError('step must not be 0');\n  const length = Math.max(0, Math.ceil((end - start) / step));\n  return Array.from({ length }, (_, i) => start + i * step);\n}\n\nexport function partition(items, test) {\n  const yes = [];\n  const no = [];\n  for (const item of items) (test(item) ? yes : no).push(item);\n  return [yes, no];\n}\n\n// Keys must be all numbers or all strings. No NaN, null or undefined.\nexport function sortBy(items, ...keys) {\n  return items.toSorted((a, b) => {\n    for (const keyOf of keys) {\n      const x = keyOf(a), y = keyOf(b);\n      if (x < y) return -1;\n      if (x > y) return 1;\n    }\n    return 0; // equal on every key: the old order stays\n  });\n}\n\nexport function get(source, path, fallback) {\n  let value = source;\n  for (const key of path) {\n    if (value === null || value === undefined) return fallback;\n    value = value[key];\n  }\n  return value === undefined ? fallback : value;\n}",
        notes: [
          '`Object.hasOwn` keeps inherited names out of `pick`. `Object.fromEntries` creates real own keys, even for `__proto__`.',
          '`range` works out the number of items first and multiplies, so rounding errors do not pile up.',
          '`sortBy` states its limit in a comment. For mixed or missing values, write a compare function that says where they go.',
          '`get` takes the path as an array, so no text has to be parsed.'
        ] },
      { label: 'camp.test.js: the rules, checked against lodash', lang: 'js', code: "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport _ from 'lodash';\nimport { groupBy, keyBy, chunk, uniq, uniqBy, zip } from './helpers.js';\n\nconst names = ['Ada', 'Bo', 'Cem', 'Dee', 'Eli', 'Fen', 'Gus'];\nconst tents = ['Fox', 'Owl', 'Fox', 'Owl', 'Fox', 'Bear', 'Bear'];\nconst scouts = names.map((name, i) => ({ id: i + 1, name, tent: tents[i] }));\n\ntest('the camp kitchen', () => {\n  const byTent = groupBy(scouts, scout => scout.tent);\n  assert.deepEqual(byTent.Fox.map(s => s.name), ['Ada', 'Cem', 'Eli']);\n  assert.deepEqual(chunk(names, 3).map(c => c.length), [3, 3, 1]);\n  assert.deepEqual(uniq(['nuts', 'milk', 'nuts']), ['nuts', 'milk']);\n  assert.deepEqual(zip(['Fri', 'Sat', 'Sun'], ['stew', 'curry'])[2],\n    ['Sun', undefined]);\n});\n\ntest('two forms from one child: which one stays?', () => {\n  const forms = [{ id: 2, allergies: [] }, { id: 2, allergies: ['eggs'] }];\n  assert.deepEqual(uniqBy(forms, f => f.id)[0].allergies, []);\n  assert.deepEqual(keyBy(forms, f => f.id)[2].allergies, ['eggs']);\n});\n\ntest('keys that a plain {} gets wrong', () => {\n  const groups = groupBy(['constructor', '__proto__'], word => word);\n  assert.deepEqual(Object.keys(groups), ['constructor', '__proto__']);\n});\n\ntest('where lodash differs on purpose', () => {\n  assert.throws(() => chunk(names, 0), RangeError);\n  assert.deepEqual(_.chunk(names, 0), []);\n  assert.equal(1 in chunk([1, , 3], 3)[0], false); // the hole stays\n  assert.equal(1 in _.chunk([1, , 3], 3)[0], true);\n});\n\ntest('same answers as lodash on 5,000 random lists', () => {\n  const pool = [undefined, null, NaN, 0, 1, '', '1', 'a', 'constructor'];\n  const random = n => Math.floor(Math.random() * n);\n  const list = () => Array.from({ length: random(7) },\n    () => pool[random(pool.length)]);\n  const same = x => x;\n  const plain = object => ({ ...object }); // ignore the missing prototype\n  for (let run = 0; run < 5000; run++) {\n    const a = list(), b = list(), size = 1 + random(4);\n    assert.deepEqual(plain(groupBy(a, same)), _.groupBy(a, same));\n    assert.deepEqual(chunk(a, size), _.chunk(a, size));\n    assert.deepEqual(uniqBy(a, same), _.uniqBy(a, same));\n    assert.deepEqual(zip(a, b), _.zip(a, b));\n  }\n});",
        notes: [
          'Run it with `node --test`. All five tests passed with Node 26.15.1 and lodash 4.18.1.',
          'The fourth test records differences that are intended, so that nobody "fixes" them by accident.',
          'The random test uses only inputs on which the two should agree: no holes, no `-0` and sizes of 1 or more.'
        ] },
      { label: 'types.ts: helpers that keep the caller\'s types', lang: 'ts', code: "export function groupBy<T, K extends PropertyKey>(\n  items: Iterable<T>, keyOf: (item: T) => K\n): Partial<Record<K, T[]>> {\n  const groups = Object.create(null) as Partial<Record<K, T[]>>;\n  for (const item of items) (groups[keyOf(item)] ??= []).push(item);\n  return groups;\n}\n\nexport function chunk<T>(items: readonly T[], size: number): T[][] {\n  if (!Number.isInteger(size) || size < 1) {\n    throw new RangeError('size must be a whole number of 1 or more');\n  }\n  const chunks: T[][] = [];\n  for (let start = 0; start < items.length; start += size) {\n    chunks.push(items.slice(start, start + size));\n  }\n  return chunks;\n}\n\nexport function zip<A, B>(\n  a: readonly A[], b: readonly B[]\n): [A | undefined, B | undefined][] {\n  const length = Math.max(a.length, b.length);\n  return Array.from({ length }, (_, i) => [a[i], b[i]]);\n}\n\nexport function pick<T extends object, K extends keyof T>(\n  source: T, keys: readonly K[]\n): Pick<T, K> {\n  return Object.fromEntries(\n    keys.map(key => [key, source[key]])) as Pick<T, K>;\n}\n\ntype Scout = { name: string; tent: 'Fox' | 'Owl' | 'Bear' };\ndeclare const scouts: Scout[];\nconst byTent = groupBy(scouts, scout => scout.tent);\nbyTent.Fox?.length;\n// @ts-expect-error: there may be no Fox at all\nbyTent.Fox.length;\n// @ts-expect-error: a typing mistake in the key\npick(scouts[0]!, ['nmae']);",
        notes: [
          '`K extends PropertyKey` allows only strings, numbers and symbols as keys.',
          'The two `@ts-expect-error` lines prove that the types catch a missing group and a misspelt key.',
          '`as` tells the compiler to trust us about the object being built. Keep such casts inside the helper.',
          'It passed `tsc --strict` with TypeScript 7.1.2.'
        ] }
    ],
    demos: [
      {
        title: 'The camp kitchen board',
        intro: 'Seven scouts and one helper at a time. Choose a question and read the result. For the shifts you can change the size.',
        markup: `<div class="demo-controls"><label>Question <select class="ck-q"><option value="tent">groupBy: who is in each tent?</option><option value="shift">chunk: washing-up shifts</option><option value="allergy">uniq: which allergies?</option><option value="forms">two forms from Bo</option><option value="dinner">zip: days and dinners</option></select></label><label>Shift size <input class="ck-size" type="number" value="3" min="0" step="1"></label></div><ul class="ck-out"></ul><p class="demo-readout ck-read" aria-live="polite"></p>`,
        css: '.ck-out{min-height:6em;font-family:ui-monospace,monospace}.ck-size{width:5em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const scouts = [['Ada', 'Fox', ['nuts']], ['Bo', 'Owl', []], ['Cem', 'Fox', []], ['Dee', 'Owl', ['milk']], ['Eli', 'Fox', []], ['Fen', 'Bear', []], ['Gus', 'Bear', ['nuts']]].map(([name, tent, allergies]) => ({ name, tent, allergies }));
          function paint() {
            const q = $('.ck-q').value; let lines = [], read = '';
            if (q === 'tent') { const g = Object.create(null); for (const s of scouts) (g[s.tent] ??= []).push(s.name); lines = Object.keys(g).map(k => k + ': ' + g[k].join(', ')); read = lines.length + ' groups from ' + scouts.length + ' scouts.'; }
            else if (q === 'shift') { const size = Number($('.ck-size').value), names = scouts.map(s => s.name); if (!Number.isInteger(size) || size < 1) { read = 'RangeError: size must be a whole number of 1 or more.'; } else { for (let i = 0; i < names.length; i += size) lines.push(names.slice(i, i + size).join(', ')); read = lines.length + (lines.length === 1 ? ' shift.' : ' shifts.'); } }
            else if (q === 'allergy') { const all = scouts.flatMap(s => s.allergies); lines = ['all mentions: ' + all.join(', '), 'uniq: ' + [...new Set(all)].join(', ')]; read = all.length + ' mentions, ' + new Set(all).size + ' allergies.'; }
            else if (q === 'forms') { const forms = [{ id: 2, allergies: [] }, { id: 2, allergies: ['eggs'] }], first = forms[0], last = forms[forms.length - 1]; const say = f => '[' + f.allergies.join(', ') + ']'; lines = ['uniqBy keeps: ' + say(first), 'keyBy keeps: ' + say(last)]; read = 'Only keyBy keeps the eggs allergy.'; }
            else { const days = ['Fri', 'Sat', 'Sun'], dinners = ['stew', 'curry']; lines = days.map((d, i) => d + ': ' + dinners[i]); read = 'Sunday has no dinner yet: undefined.'; }
            G.put($('.ck-out'), lines.map(l => G.el('li', {}, l))); G.put($('.ck-read'), read);
          }
          $('.ck-q').addEventListener('change', paint); $('.ck-size').addEventListener('input', paint);
          paint();
        },
        read: 'With size 3 there are three shifts: the last holds only Gus. Size 7 gives one shift, and size 0 gives a RangeError. The shift size box is used only by the chunk question.'
      },
      {
        title: 'Break the careless version',
        intro: 'Each case runs a careless version and a careful one on the same input.',
        markup: `<div class="demo-controls"><label>Case <select class="eg-case"><option value="ctor">group the word "constructor"</option><option value="zero">chunk with size 0</option><option value="half">chunk with size 1.5</option><option value="nan">sort [3, NaN, 1]</option><option value="step">range from 0 to 1, step 0.1</option></select></label></div><p>Careless: <code class="eg-bad"></code></p><p>Careful: <code class="eg-good"></code></p><p class="demo-readout eg-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), show = v => Array.isArray(v) ? '[' + v.map(show).join(', ') + ']' : String(v);
          function careless(size) { const out = []; let rounds = 0; for (let i = 0; i < 3; i += size) { if (++rounds > 1000) return 'still running after 1,000 rounds'; out.push([1, 2, 3].slice(i, i + size)); } return show(out); }
          const cases = {
            ctor: () => { let bad; try { const o = {}; (o.constructor ??= []).push('constructor'); bad = 'no error'; } catch (e) { bad = e.name; } const g = Object.create(null); (g.constructor ??= []).push('constructor'); return [bad, 'keys: ' + Object.keys(g).join(), 'A plain {} already has a constructor.']; },
            zero: () => [careless(0), 'RangeError', 'The start position never moves. The demo stops after 1,000 rounds.'],
            half: () => [careless(1.5), 'RangeError', 'slice cuts 1.5 down to 1, so the pieces overlap oddly.'],
            nan: () => [show([3, NaN, 1].toSorted((a, b) => a < b ? -1 : a > b ? 1 : 0)), show([3, NaN, 1].toSorted((a, b) => Number.isNaN(a) - Number.isNaN(b) || a - b)), 'NaN compares false with everything, so say where it goes.'],
            step: () => { const bad = []; for (let n = 0; n < 1; n += 0.1) bad.push(n); const good = Array.from({ length: Math.ceil((1 - 0) / 0.1) }, (_, i) => i * 0.1); return [bad.length + ' numbers, the last ' + bad.at(-1), good.length + ' numbers, the last ' + good.at(-1), 'Adding 0.1 again and again collects rounding errors.']; }
          };
          function paint() { const [bad, good, why] = cases[$('.eg-case').value](); G.put($('.eg-bad'), bad); G.put($('.eg-good'), good); G.put($('.eg-read'), why); }
          $('.eg-case').addEventListener('change', paint);
          paint();
        },
        read: 'For "constructor" the careless code ends in a TypeError. For size 1.5 it returns [[1], [2, 3]]. For the range it returns 11 numbers where the careful version returns 10.'
      }
    ],
    mistakes: [
      { wrong: 'An empty `{}` is a safe place for any key.', right: 'It inherits names such as `constructor`. Use `Object.create(null)` or a `Map`.' },
      { wrong: '`chunk` needs no check, because nobody passes 0.', right: 'A size from a form or a setting can be 0, and the loop never ends. Throw first.' },
      { wrong: 'I remove duplicates with `filter` and `indexOf`.', right: 'That searches the list for every item, `O(n²)`, and loses `NaN`. Use a `Set`.' },
      { wrong: '`uniq` removes two objects with the same content.', right: 'Objects are compared by identity. Use `uniqBy` with a key.' },
      { wrong: '`zip` can simply use the length of the first list.', right: 'Say what uneven lengths do: pad, cut or throw.' },
      { wrong: 'A named import from `lodash` adds only that function.', right: 'It brings the whole library. Import by path or use `lodash-es`.' },
      { wrong: '`Object.groupBy` gives the same object as lodash.', right: 'It has no prototype, so methods such as `hasOwnProperty` are not on it. Use `Object.hasOwn`.' }
    ],
    say: [
      'Before writing: I will return a new value, keep the input order, and throw on arguments that make no sense.',
      'groupBy is one loop. I compute the key, create the bucket if needed, and push. The keys come from data, so I use an object without a prototype, or a Map if keys are not strings.',
      'chunk steps through by size and uses slice, after checking that size is a positive whole number. uniq is a Set. uniqBy keeps a Set of keys, and the first item wins. zip pads to the longest list, and I would confirm that is wanted.',
      'In real code I would use Object.groupBy or a Set where our browsers support them, and for harder helpers a maintained library, imported so that unused code is left out.'
    ],
    follow: [
      ['Can you write `groupBy` with `reduce`?', 'Yes: `items.reduce((groups, item) => { (groups[keyOf(item)] ??= []).push(item); return groups; }, Object.create(null))`. It does the same work. I prefer the loop for reading. What I avoid is `{ ...groups }` in each step, which copies everything again and again.'],
      ['How would you make `chunk` work on a stream or a huge list?', 'As a generator: collect items into an array, `yield` it when it has `size` items, start a new one, and yield the rest at the end. Only one piece is in memory at a time. It is what `iterator.chunks` will do.'],
      ['How would you compare two objects in `uniqBy` by all their content?', 'A key function needs a string or number. `JSON.stringify` works only if the keys are always in the same order and the values are simple. For real deep equality you compare pairs, which is `O(n²)`, or build a stable key. I would ask what makes two items equal for this product.'],
      ['Your `sortBy` gets names with accents. Is it right?', 'No. `<` compares character codes, so "Zoë" and capital letters may land in surprising places. For text shown to people, use `Intl.Collator` or `localeCompare` in the compare function.'],
      ['Would you replace lodash in an existing app?', 'Only with a reason, such as size on a slow page. First I would switch to path imports, which is safe and mechanical. Then I would replace calls that have a built-in, one helper at a time, with tests, because edge behaviour differs.']
    ],
    quiz: [
      ['What does `chunk` return for seven names and size 3?', 'Three arrays, of 3, 3 and 1 names.'],
      ['Why can `groupBy` with `{}` throw on the key `constructor`?', 'The object inherits a `constructor` function, so `??=` keeps it, and a function has no `push`.'],
      ['Two forms with id 2 arrive. Which does `uniqBy` keep?', 'The first one. `keyBy` would keep the last.'],
      ['`[...new Set([NaN, NaN, {}, {}])]` has how many items?', 'Three: one `NaN` and two different objects.'],
      ['lodash `zip` of three days and two dinners gives what for Sunday?', '`["Sun", undefined]`.'],
      ['What does `Iterator.zip` do by default with those lists?', 'It stops after two rows, at the shortest list.'],
      ['Why does `import { chunk } from "lodash"` make a large bundle?', 'The package cannot be tree shaken, so the whole library comes along. Use `lodash/chunk` or `lodash-es`.']
    ],
    takeaways: [
      'Say the rules first: order, mutation, empty input, bad arguments.',
      'Use `Object.create(null)` or a `Map` for keys from data.',
      '`chunk` must reject sizes below 1 and fractions.',
      '`Set` does `uniq`; a `Set` of keys does `uniqBy`, first one wins.',
      'Decide what `zip` does with uneven lengths.',
      'Check for a built-in and its browser support.',
      'The import line decides the bundle size.',
      'Compare your helper with a reference on random input.'
    ],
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
    portal: {
      good: [
        'One loop each: `groupBy` into `Object.create(null)` or a `Map`, `chunk` with `slice` after checking the size, `uniqBy` with a `Set` of keys, `zip` with a stated length rule.',
        'Know `Object.groupBy` and `Set`, the differences from lodash, and that a named import from `lodash` brings the whole library.'
      ],
      code: { lang: 'js', tags: ['javascript', 'arrays'], src: "const groups = Object.create(null);\nfor (const item of items) (groups[keyOf(item)] ??= []).push(item);" }
    }
  });
})();
