(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A row of slots. null is a hole: a dashed, empty box.
  const slots = (x, y, w, list, c, h = 36) => list.map((v, i) => v === null ? `<rect class="f-none d-dash" x="${x + i * w}" y="${y}" width="${w - 8}" height="${h}" rx="8"/>${T(x + i * w + (w - 8) / 2, y + h / 2 + 4, 'hole', 'd-faint d-small d-mid')}` : B(x + i * w, y, w - 8, h, typeof c === 'function' ? c(i) : c, [String(v), M])).join('');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], taken = [4, 6, null, 5, null, 8, 7];
  const heads = (x, y, w) => days.map((d, i) => T(x + i * w + (w - 8) / 2, y, i + ' ' + d, 'd-dim d-small d-mid')).join('');
  // Stepper: the week, the position that is being looked at, and the total.
  const fr = (at, first, total, calls, note, k = 'd-dim') => `${heads(20, 20, 98)}${slots(20, 30, 98, taken, i => i === at ? (first ? 'f-yellow' : 'f-green') : i < at ? 'f-grey' : 'f-blue', 44)}
    ${A(`M${20 + at * 98 + 45} 106 V82`)}${B(20, 116, 200, 44, 'f-orange', ['total: ' + total, M])}${B(240, 116, 220, 44, 'f-grey', ['calls of the callback: ' + calls, 'd-text'])}${B(480, 116, 220, 44, taken[at] === null ? 'f-red' : 'f-green', [at + ' in list: ' + (taken[at] === null ? 'false' : 'true'), M])}${T(360, 190, note, k + ' d-mid')}`;

  registerGuide('map-filter-reduce-spec', {
    schema: 2,
    id: 'map-filter-reduce-spec', track: 'js', order: 14, level: 'Medium',
    title: 'Implement Array.prototype.map, filter and reduce the way the spec does',
    concepts: ['javascript', 'arrays', 'polyfills', 'spec'],
    verified: '2026-12-25',
    goal: 'Tilda sells eggs at the farm gate. There is a table, a pile of boxes and an honesty box for the money. In the evening Tilda writes down how many boxes are gone, but not every evening. So the list of the week has gaps, and gaps are where most home-made versions of `map`, `filter` and `reduce` go wrong. By the end of this guide you will be able to write all three step by step as the specification describes them, explain each step, prove that they behave like the built-in ones, and say which steps you may leave out in an interview.',
    question: ['Implement Array.prototype.map, filter and reduce the way the spec does.'],
    ask: [
      'Write `map`, `filter` and `reduce` **without the built-in ones**.',
      'What do they do with **holes**, as in `[1, , 3]`, and with array-like objects?',
      'What happens if the callback **changes the list** during the loop?',
      'How does `reduce` know whether there was a **start value**, and what if the list is empty?'
    ],
    plain: 'Three tools walk along a list. One makes a new value for each item, one keeps some items, and one boils everything down to a single value. Build them so exactly that nobody can tell them from the originals.',
    expects: [
      'That you read the length **once** and test each position with **`in`**.',
      'That you can tell a **hole** from an `undefined` that somebody wrote.',
      'That you pass on all the arguments and **`thisArg`**.',
      'That you detect a missing start value by the **number of arguments**, not by its value.',
      'That you know what you have **left out**, and say so.'
    ],
    words: [
      ['Specification', 'The official text that says step by step how JavaScript behaves. Its name is ECMA-262.'],
      ['Callback', 'The function that you hand over and that is called for each item.'],
      ['Hole', 'A position in an array where nothing was ever stored. `[1, , 3]` has one at position 1.'],
      ['Sparse array', 'An array with holes. An array without holes is called dense.'],
      ['`in`', 'An operator that asks whether a position or a name exists: `1 in list`.'],
      ['Array-like', 'An object with a `length` and numbered positions that is not an array. Strings count too.'],
      ['`thisArg`', 'The second argument of `map` and `filter`. It becomes `this` inside the callback.'],
      ['Start value', 'The second argument of `reduce`, the value with which the total begins.'],
      ['Species', 'A way for a class that extends `Array` to say which class the copies should have.'],
      ['Own property', 'A property on the object itself, not one that comes from its prototype.'],
      ['Setter', 'A function that runs when somebody assigns to a property.'],
      ['Polyfill', 'Code that adds a missing built-in method to an old browser.'],
      ['Proxy', 'An object that stands in front of another one and sees each access to it.'],
      ['Quadratic', 'Twice as many items need four times as much work.']
    ],
    prereqs: [['array-flat-polyfill', 'holes, and how to add a missing method safely'], ['js-objects-arrays', 'what the three methods are used for'], ['this-rules', 'what `this` is inside a callback']],
    analogy: {
      title: 'the notebook at the egg stall',
      paras: [
        'Tilda\'s notebook has seven lines, one for each day. On Monday 4 boxes are gone, on Tuesday 6. On Wednesday Tilda forgot to write anything. The line is **there, but empty**. That is a hole. It does not say "0 boxes": a zero is a real entry for a rainy day. It does not say "unknown" either, because then somebody would have written that word.',
        'Now a neighbour helps with the sums. `map` copies the notebook with each number turned into euros, and leaves the empty lines empty. `filter` makes a new, shorter list of the good days. `reduce` goes down the lines with one running total. All three follow the same house rules: count the lines before you begin, skip an empty line instead of inventing a number, and never write in the original. A strange total often means that somebody read an empty line as a number.'
      ]
    },
    figures: [
      {
        id: 'week', viewBox: '0 0 720 232', title: 'One week, three results',
        desc: 'The list taken has seven positions: 4, 6, a hole, 5, a hole, 8 and 7. map with times 2 gives 8, 12, a hole, 10, a hole, 16 and 14, so seven positions again with the holes in the same place. filter with more than 5 gives 6, 8 and 7, without holes. reduce with plus gives 30.',
        caption: '`map` **keeps** the holes, `filter` **closes** them, `reduce` **steps over** them.',
        svg: `${heads(150, 18, 80)}${T(12, 48, 'taken', 'd-bold')}${slots(150, 26, 80, taken, 'f-blue')}
          ${T(12, 104, 'map, times 2', 'd-text')}${slots(150, 82, 80, [8, 12, null, 10, null, 16, 14], 'f-green')}
          ${T(12, 160, 'filter, over 5', 'd-text')}${slots(150, 138, 80, [6, 8, 7], 'f-green')}${T(400, 160, 'length 3, no holes', S)}
          ${T(12, 216, 'reduce, plus', 'd-text')}${slots(150, 194, 80, [30], 'f-orange')}${T(240, 216, 'five entries were added, not seven', S)}`
      },
      {
        id: 'ops', viewBox: '0 0 720 300', title: 'From the text of the specification to the code',
        desc: 'Seven pairs. ToObject of the this value is Object of list. LengthOfArrayLike is toLength of obj.length. IsCallable of the callback is typeof fn equals function. ArraySpeciesCreate is newLike. HasProperty is i in obj. Call with thisArg is fn.call. CreateDataPropertyOrThrow is put, which uses Object.defineProperty.',
        caption: 'The specification is written like a program. **Each line has a short partner** in JavaScript.',
        svg: `${T(170, 20, 'in the specification', 'd-dim d-mid')}${T(550, 20, 'in our code', 'd-dim d-mid')}${[['ToObject(this value)', 'Object(list)'], ['LengthOfArrayLike(obj)', 'toLength(obj.length)'], ['IsCallable(callback)', "typeof fn === 'function'"], ['ArraySpeciesCreate(obj, length)', 'newLike(obj, length)'], ['HasProperty(obj, key)', 'i in obj'], ['Call(callback, thisArg, ...)', 'fn.call(thisArg, obj[i], i, obj)'], ['CreateDataPropertyOrThrow', 'put(out, i, value)']].map(([a, b], i) => `${B(12, 32 + i * 38, 316, 30, 'f-grey', [a, M])}${A(`M328 ${47 + i * 38} H380`)}${B(388, 32 + i * 38, 320, 30, 'f-blue', [b, M])}`).join('')}`
      },
      {
        id: 'len', viewBox: '0 0 720 230', title: 'Two ways to read a length',
        desc: 'A table with four lengths. For minus 1, the old trick with three greater-than signs and a zero gives 4,294,967,295, and the specification gives 0. For 4,294,967,297 the trick gives 1 and the specification gives 4,294,967,297. For 2.7 both give 2. For the text x both give 0.',
        caption: '`>>> 0` cuts a number to 32 bits. The specification **clamps** it between 0 and the largest safe integer.',
        svg: `${T(110, 22, 'length', 'd-dim d-mid')}${T(330, 22, 'length &gt;&gt;&gt; 0', 'd-mono d-mid')}${T(580, 22, 'today: ToLength', 'd-dim d-mid')}${[['-1', '4,294,967,295', '0', 0], ['4,294,967,297', '1', '4,294,967,297', 0], ['2.7', '2', '2', 1], ["'x'", '0', '0', 1]].map(([a, b, c, ok], i) => `${B(12, 34 + i * 48, 196, 38, 'f-grey', [a, M])}${B(230, 34 + i * 48, 200, 38, ok ? 'f-green' : 'f-red', [b, M])}${B(452, 34 + i * 48, 256, 38, 'f-green', [c, M])}`).join('')}`
      },
      {
        id: 'start', viewBox: '0 0 720 226', title: 'How reduce begins',
        desc: 'A decision. Was a start value passed, even undefined? If yes, the total is the start value and the loop begins at position 0. If no, look for the first position that is not a hole. If there is one, its value is the total and the loop begins one position later. If there is none, a TypeError is thrown.',
        caption: 'Without a start value, the first entry **becomes the total**, and the callback is not called for it.',
        svg: `${B(12, 70, 190, 74, 'f-yellow', ['start value passed?', 'd-bold'], ['undefined counts too', S])}
          ${A('M202 90 L268 46', '-good')}${T(214, 56, 'yes', 'd-good d-small')}${B(276, 12, 432, 56, 'f-green', ['total = start, begin at position 0', 'd-text'])}
          ${A('M202 126 L268 158')}${T(214, 162, 'no', 'd-dim d-small')}${B(276, 116, 176, 84, 'f-grey', ['find the first', 'd-text'], ['that is no hole', 'd-text'])}
          ${A('M452 138 L488 122', '-good')}${B(496, 92, 212, 52, 'f-green', ['found: it is the total', 'd-text'], ['begin one position later', S])}
          ${A('M452 178 L488 188', '-bad')}${B(496, 162, 212, 52, 'f-red', ['nothing: TypeError', 'd-text'], ['empty, or only holes', S])}`
      },
      {
        id: 'cost', viewBox: '0 0 720 214', title: 'A new object in each round',
        desc: 'Bars drawn to scale. Building an object with spread inside reduce took 26 milliseconds for 1,000 entries, 194 for 2,000, 909 for 4,000 and 4,037 for 8,000. Filling one object took less than 1 millisecond in all four cases.',
        caption: 'Twice the entries, **more than four times** the time. Filling one object stayed under 1 ms (Node 26, one computer).',
        svg: `${T(12, 20, 'entries', S)}${T(120, 20, '{ ...all, [day]: n } in each round', 'd-dim d-small')}${[[1000, 26], [2000, 194], [4000, 909], [8000, 4037]].map(([n, ms], i) => { const y = 32 + i * 44, w = ms * 0.12; return `${T(12, y + 21, n.toLocaleString('en-GB'), 'd-text')}<rect class="f-red" x="120" y="${y}" width="${w.toFixed(1)}" height="32"/>${T(132 + w, y + 21, ms.toLocaleString('en-GB') + ' ms', 'd-text')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'sum', viewBox: '0 0 720 204', title: 'reduce(taken, add) without a start value',
      desc: 'Seven frames, one for each position of the week. Position 0 holds 4, which becomes the total without a call. Position 1 makes 10. Position 2 is a hole and is skipped. Position 3 makes 15. Position 4 is a hole. Position 5 makes 23. Position 6 makes 30. The callback was called four times.',
      svg: `<g class="step-frame" data-caption="Step 1: there is no start value, so reduce looks for the first position that is not a hole. Position 0 has a 4. It becomes the total, and the callback is not called.">${fr(0, 1, 4, 0, 'the first entry is the total', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2: position 1 exists. The callback gets the total 4, the value 6, the position 1 and the list. It returns 10, and this is the new total.">${fr(1, 0, 10, 1, 'add(4, 6, 1, list) returns 10')}</g>
        <g class="step-frame" data-caption="Step 3: position 2 is a hole. The test with in says false, so nothing is read and nothing is called. A version that reads the value would add undefined here, and the total would be NaN from now on.">${fr(2, 0, 10, 1, 'skipped, the total stays', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: position 3 holds 5. The total is 15.">${fr(3, 0, 15, 2, 'add(10, 5, 3, list) returns 15')}</g>
        <g class="step-frame" data-caption="Step 5: position 4 is the second hole. Skipped again.">${fr(4, 0, 15, 2, 'skipped, the total stays', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: position 5 holds 8. The total is 23.">${fr(5, 0, 23, 3, 'add(15, 8, 5, list) returns 23')}</g>
        <g class="step-frame" data-caption="Step 7: position 6 holds 7. The total is 30 boxes. Seven positions, five entries, and only four calls, because the first entry was the start.">${fr(6, 0, 30, 4, 'add(23, 7, 6, list) returns 30', 'd-good')}</g>`
    }],
    bigPicture: [
      'Nearly everyone can write a loop that calls a function for each item. The interviewer asks for "the way the spec does" to see something else: whether you know where the simple loop and the real method part ways.',
      { figure: 'week' },
      'With Tilda\'s week, a simple loop with `push` returns `[8, 12, NaN, 10, NaN, 16, 14]`. It has read two lines on which nothing was written. The good news is that the specification can be read almost like code. We go through it line by line, and each line answers one "what if".'
    ],
    stepsIntro: ['The list is `const taken = [4, 6, , 5, , 8, 7]`, boxes from Monday to Sunday, at 2 euros a box. The functions here take the list as the **first argument** and do not touch `Array.prototype`.'],
    steps: [
      {
        title: 'begin as the specification begins',
        body: [
          'All three methods open with the same three lines: turn the list into an object, read its length, check the callback. The order matters for the errors. `null` as a list fails first. A callback that is not a function fails **before** the loop, so `[].map(5)` throws as well, although there is nothing to do.',
          { figure: 'ops' },
          'The first line is the reason why the methods work for more than arrays. `Array.prototype.map.call(\'egg\', …)` works, because `Object(\'egg\')` has a length and numbered positions. An array-like object such as `{ length: 2, 0: \'a\' }` works too, and so does a `NodeList`.'
        ]
      },
      {
        title: 'read the length once, and clamp it',
        body: [
          'The length is read **once**, before the loop. If the callback adds something to the list, the loop still ends. A loop with `i < list.length` in its head would run for ever.',
          'Many polyfills write `const length = list.length >>> 0`, and many articles say that this is what the specification does. It was true in 2011, in ES5. Since ES2015 the text says something else.',
          { figure: 'len' },
          'With a real array you never see the difference. With an array-like whose length is -1, the old trick starts a loop of four billion rounds. The modern rule is: cut off the fraction, turn `NaN` into 0, and keep the result between 0 and `Number.MAX_SAFE_INTEGER`.'
        ]
      },
      {
        title: 'ask whether the position exists',
        body: [
          'Before each call comes the question `i in obj`. For Wednesday the answer is `false`, and nothing is read or called.',
          { table: { title: 'What is on the line?', head: ['Written', '`2 in list`', 'Callback called?'], rows: [['nothing: `[4, 6, , 5]`', '`false`', 'No'], ['`undefined`: `[4, 6, undefined, 5]`', '`true`', 'Yes, with `undefined`'], ['`0`: `[4, 6, 0, 5]`', '`true`', 'Yes, with `0`']], note: 'So `if (list[i] === undefined) continue` is wrong. It skips an entry that somebody has really made.' } },
          'The specification says HasProperty and not "own property". A position that comes from a prototype counts as well. This is rare, but it is why `in` is right here, and `hasOwn` is not.',
          'Other tools do not follow this rule. `for…of`, spread, `Array.from` and `includes` treat a hole as `undefined`. Newer methods like `toSorted` do too. If holes bother you, `[...list]` turns them into `undefined` once and for all.'
        ]
      },
      {
        title: 'call the callback properly',
        body: [
          'The callback of `map` and `filter` gets three arguments: value, position, and the object that is being walked. `fn.call(thisArg, …)` sets `this`. In strict code, `this` is exactly what you passed. In old sloppy code, `undefined` becomes the global object, and a number is wrapped in an object. An arrow function ignores `thisArg`. All of this is done by the call itself, so you need no extra code for it.',
          'And if the callback changes the list? Each position is looked at only when its turn comes. From this one rule everything follows.',
          { table: { title: 'The callback changes the list at position 0', head: ['Change', 'What the loop does'], rows: [['`list.push(4)`', 'Never visits it: the length was read before'], ['`delete list[1]`', 'Skips it: it is a hole now'], ['`list[2] = 30`', 'Sees 30: the value is read late'], ['`list.shift()`', 'Leaves out one item: everything moved one to the left']], note: 'Better not to do it at all. But an exact copy must behave the same way.' } }
        ]
      },
      {
        title: 'build the result with care',
        body: [
          '`map` begins with a new array that already has the **full length** and consists only of holes. Each result goes to the same position. So the holes of the old list remain holes in the new one. `filter` begins with length 0 and counts its own position `to`. It stores the **value** that it read before the call, not the answer of the callback.',
          '**Species.** Which class does the new array have? If `taken` is an object of `class EggLog extends Array`, then `taken.map(…)` gives an `EggLog` again. The specification asks `constructor` and then `Symbol.species`, and calls the constructor **with a length as its only argument**. A class whose constructor expects something else gets a number instead, without any error.',
          '**Writing.** The specification says CreateDataProperty, not "assign". `out[i] = value` looks up the prototype chain for a setter. If some script has put a setter for `0` on `Array.prototype`, an assignment lands there, and the array stays empty. `Object.defineProperty` always writes on the array itself. In an interview, plain assignment is fine if you mention this.'
        ]
      },
      {
        title: 'give reduce its start',
        body: [
          { figure: 'start' },
          'The question is not "is there a value?" but "**was an argument passed?**". `[1, 2].reduce(add, undefined)` has a start value, namely `undefined`, and gives `NaN`. `[].reduce(add, undefined)` returns `undefined` and does not throw. So count the arguments. With `...start`, that is `start.length`.',
          { stepper: 'sum' },
          'A list with one single entry and no start value returns that entry, and the callback is never called. This is a real trap: `reduce` over orders returns a **whole order** instead of a sum, as soon as there is exactly one. With a start value it cannot happen, and an empty list does not throw either.',
          '`reduceRight` is the same thing from the other end: begin at `length - 1`, count down, and everything else stays.'
        ]
      },
      {
        title: 'know what they do not do for you',
        body: [
          '**They do not wait.** An `async` callback returns a promise at once. `map` then gives a list of promises, which is useful together with `Promise.all`. `filter` keeps **every** entry, because a promise is truthy. And `reduce` gets a promise as its total: with Tilda\'s week the result was the text `[object Promise]7`. Write a `for…of` loop with `await`, or first `map`, then wait, then `filter`.',
          '**They do not save work.** A popular style copies the whole result in each round, so that nothing is changed.',
          { figure: 'cost' },
          'The object is new and belongs only to this `reduce`. Nobody else can see it, so filling it is as clean as copying it. The walk `stall.mjs` does this with a list.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say in the first minute' },
      { ordered: ['"I write functions that take the list, so I do not change `Array.prototype`."', '"I check the callback, and read the length once."', '"I skip holes with `in`."', '"`map` keeps the positions, `filter` counts its own."', '"`reduce` counts its arguments, and throws if there is nothing to begin with."', '"I leave out species and array-likes at first. Shall I add them?"'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how to prove "like the spec", which parts may be left out, why the prototype is not yours, and when none of the three is the right tool.',
    staffPoints: [
      { title: 'There is an official exam', body: [
        'The people who write the specification also keep a set of tests, **Test262**. Browsers use it, and you can too. The long version in this guide was put in place of the built-in methods and run against all files for `map`, `filter` and `reduce` (December 2026): 716 of 718 passed.',
        'The two others test one special case of species: an array from another window, for example from an `iframe`, should give an ordinary array of the **current** window. Code written in JavaScript has no clean way to find that out. This is a good example of an honest limit: known, tested and written down.'
      ] },
      { title: 'Species may be left out, if you say so', body: [
        'If your function promises "returns a normal array", then `new Array(length)` is right and simpler. The language itself goes this way: newer methods such as `toSorted`, `toReversed` and `with` always return a plain array.',
        { callout: { kind: 'version', paras: ['MDN warns that species can lead to security problems and slows engines down, and it advises against relying on it. A proposal to remove it from the built-in methods is at stage 1 of the TC39 process. Whether it will ever come is open, because old pages could break.'] } }
      ] },
      { title: 'The prototype belongs to everybody', body: [
        'Never add your version to `Array.prototype` in a real project. Every script on the page would use it, also those that you did not write. A loop with `for…in` would suddenly see one name more. And `map` exists in every browser that still matters.',
        'If a newer method is really missing, take a tested polyfill such as core-js, which first looks whether it is needed. The guide on `Array.prototype.flat` shows how that is done and what went wrong once.'
      ] },
      { title: 'reduce is not a medal', body: [
        'Anything can be written with `reduce`, and that says little about whether it should be. A sum or a maximum reads well. A `reduce` with four branches and a big object is a loop in disguise, and a `for…of` loop is easier to read, can use `break` and can `await`.',
        { callout: { kind: 'staff', paras: ['In a review I ask one question: "Can you say in one sentence what the total is after each round?" If yes, `reduce` is fine. For groups there is `Object.groupBy`, and for pairs `Object.fromEntries`.'] } }
      ] }
    ],
    walks: [
      { label: 'short.mjs: the version for the interview', lang: 'js',
        code: `// short.mjs: what I would write first in an interview
export function map(list, fn, thisArg) {
  if (typeof fn !== 'function') throw new TypeError('the callback is not a function');
  const length = list.length;                  // read once
  const out = new Array(length);               // as long as the list, only holes
  for (let i = 0; i < length; i++) {
    if (i in list) out[i] = fn.call(thisArg, list[i], i, list);
  }
  return out;
}

export function filter(list, fn, thisArg) {
  if (typeof fn !== 'function') throw new TypeError('the callback is not a function');
  const length = list.length, out = [];
  for (let i = 0; i < length; i++) {
    if (!(i in list)) continue;
    const value = list[i];
    if (fn.call(thisArg, value, i, list)) out.push(value);
  }
  return out;
}

export function reduce(list, fn, ...start) {
  if (typeof fn !== 'function') throw new TypeError('the callback is not a function');
  const length = list.length;
  let i = 0, total = start[0];
  if (start.length === 0) {
    while (i < length && !(i in list)) i++;
    if (i >= length) throw new TypeError('empty, and no start value');
    total = list[i++];
  }
  for (; i < length; i++) {
    if (i in list) total = fn(total, list[i], i, list);
  }
  return total;
}`,
        notes: [
          'Each function checks the callback, reads the length once, and skips holes with `in`. For real arrays it gave the same results as the built-in methods on random lists with holes.',
          '`new Array(length)` makes `length` holes. That is what `map` needs: untouched positions stay empty.',
          '`...start` collects what comes after the callback. Its length is 0 or 1, whatever the value is. `start = undefined` as a default could not tell the two cases apart.',
          'It leaves out three things: array-likes with odd lengths, species, and setters on the prototype. Say this aloud.'
        ] },
      { label: 'spec-array.mjs: every step of the specification', lang: 'js',
        code: `// spec-array.mjs: map, filter and reduce, step by step as in the specification
function prepare(list, fn) {
  if (list == null) throw new TypeError('called on null or undefined');
  const obj = Object(list);
  const length = toLength(obj.length);
  if (typeof fn !== 'function') throw new TypeError('the callback is not a function');
  return { obj, length };
}

function toLength(value) {
  const n = Math.trunc(value) || 0;            // NaN becomes 0
  return Math.min(Math.max(n, 0), Number.MAX_SAFE_INTEGER);
}

function newLike(original, length) {           // ArraySpeciesCreate
  let C = Array.isArray(original) ? original.constructor : undefined;
  if (C !== null && (typeof C === 'object' || typeof C === 'function')) {
    C = C[Symbol.species] ?? undefined;
  }
  return C === undefined ? new Array(length) : new C(length);
}

function put(target, key, value) {             // CreateDataPropertyOrThrow
  Object.defineProperty(target, key,
    { value, writable: true, enumerable: true, configurable: true });
}

export function map(list, fn, thisArg) {
  const { obj, length } = prepare(list, fn);
  const out = newLike(obj, length);
  for (let i = 0; i < length; i++) {
    if (i in obj) put(out, i, fn.call(thisArg, obj[i], i, obj));
  }
  return out;
}

export function filter(list, fn, thisArg) {
  const { obj, length } = prepare(list, fn);
  const out = newLike(obj, 0);
  let to = 0;
  for (let i = 0; i < length; i++) {
    if (!(i in obj)) continue;
    const value = obj[i];                      // read once, before the callback
    if (fn.call(thisArg, value, i, obj)) put(out, to++, value);
  }
  return out;
}

export function reduce(list, fn, ...start) {
  const { obj, length } = prepare(list, fn);
  let i = 0, total = start[0];
  if (start.length === 0) {
    while (i < length && !(i in obj)) i++;
    if (i >= length) throw new TypeError('empty, and no start value');
    total = obj[i++];
  }
  for (; i < length; i++) {
    if (i in obj) total = fn(total, obj[i], i, obj);
  }
  return total;
}`,
        notes: [
          '`prepare` holds the common beginning. The length is read before the callback is checked, because the specification does it in this order. A getter could show the difference.',
          '`toLength` uses `Math.trunc`, which turns text into numbers and throws for a `BigInt`, just like the original.',
          '`newLike` asks for the species only if the original is a real array. `null` as a species means "take a normal array".',
          'In `filter` the value is stored in a variable, since the list may change during the callback, and reading twice could give two answers.'
        ] },
      { label: 'stall.mjs: Tilda does the accounts', lang: 'js',
        code: `// stall.mjs: the week at the farm gate, 2 euros a box
import { map, filter, reduce } from './spec-array.mjs';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const taken = [4, 6, , 5, , 8, 7];             // boxes, two days without an entry
const money = [8, 10, , 10, , 16, 12];         // euros in the box in the evening

const add = (total, n) => total + n;
const missing = map(taken, (boxes, day) => boxes * 2 - money[day]);

console.log(missing);                          // [ 0, 2, <1 empty item>, 0, <1 empty item>, 0, 2 ]
console.log(reduce(missing, add, 0));          // 4
console.log(filter(taken, boxes => boxes > 5)); // [ 6, 8, 7 ]

const boxes = reduce(taken, add, 0);           // 30
const entries = reduce(taken, n => n + 1, 0);  // 5
console.log(boxes / entries, boxes / taken.length); // 6 4.285714285714286

const busy = reduce(taken, (list, n, day) => {
  if (n > 5) list.push(days[day]);
  return list;                                 // the same list, not a copy
}, []);
console.log(busy);                             // [ 'Tue', 'Sat', 'Sun' ]`,
        notes: [
          'On Tuesday and Sunday, 2 euros each are missing. The days without an entry stay holes: Tilda does not know anything about them, and the program does not pretend to.',
          'The average shows why holes matter. 30 boxes on 5 recorded days make 6 a day. Divided by `length` it would be 4.29. `length` counts lines, not entries.',
          'The last `reduce` fills **one** list and returns it each time. If you forget `return list`, the next round gets `undefined`.',
          'The output in the comments comes from Node 26.'
        ] },
      { label: 'compare.test.mjs: prove it against the built-in methods', lang: 'js',
        code: `// compare.test.mjs: run with  node --test compare.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as mine from './spec-array.mjs';

const lists = [
  [4, 6, , 5, , 8, 7], [], [, , ], [, , 5], [undefined], [0, '', null, NaN],
  'egg', 5, null, undefined, { length: 2, 0: 'a' }, { length: '2', 1: 'b' },
  { length: -1, 0: 'a' }, { length: 2.7, 0: 'a', 2: 'c' }, { length: NaN }
];
const callbacks = [x => x, x => x > 5, (a, b) => a + b, undefined, 'text'];

// Runs a function on a list and writes down each question it asks the list.
function trace(run, list) {
  const steps = [];
  if (Object(list) === list) {
    list = new Proxy(list, {
      has: (t, key) => { steps.push('has ' + String(key)); return key in t; },
      get: (t, key) => { steps.push('get ' + String(key)); return t[key]; }
    });
  }
  try {
    return { steps, result: run(list) };
  } catch (error) {
    return { steps, error: error.name };
  }
}

for (const name of ['map', 'filter', 'reduce']) {
  test(name + ' behaves like the built-in', () => {
    const builtIn = Array.prototype[name];
    for (const list of lists) for (const fn of callbacks) for (const start of [[], [undefined], [0]]) {
      assert.deepEqual(
        trace(l => mine[name](l, fn, ...start), list),
        trace(l => builtIn.call(l, fn, ...start), list)
      );
    }
  });
}`,
        notes: [
          'The test does not only compare results. The `Proxy` writes down each question that a method asks the list. So the order of the steps must be right as well.',
          '`builtIn.call(l, …)` runs the real method on anything, also on text and on array-likes.',
          'Results and errors are compared by their kind, not by the text of the message, which is not part of the specification.',
          'All three tests pass with Node 26. Change `in` to `!== undefined`, and they fail at once.'
        ] }
    ],
    demos: [
      {
        title: 'Walk along the week',
        intro: 'Choose a list and a method. The table shows every position, whether the callback was called, and what came out. "Simple loop" is the version without the test for holes.',
        markup: `<div class="demo-controls"><label>List <select class="mf-list"><option value="week">the week: 4, 6, hole, 5, hole, 8, 7</option><option value="undef">with undefined: 4, undefined, 5</option><option value="one">one entry: hole, hole, 5</option><option value="holes">only holes: hole, hole</option><option value="empty">empty list</option></select></label><label>Method <select class="mf-how"><option value="map">map, times 2</option><option value="filter">filter, more than 5</option><option value="reduce">reduce, plus, no start value</option><option value="zero">reduce, plus, start 0</option><option value="undefined">reduce, plus, start undefined</option></select></label><label><span>Version</span><select class="mf-kind"><option value="spec">as in the specification</option><option value="simple">simple loop</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Position</th><th scope="col">Entry</th><th scope="col">Callback</th></tr></thead><tbody class="mf-rows"></tbody></table><p>Result: <strong class="mf-out"></strong></p></div><p class="demo-readout mf-read" aria-live="polite"></p>`,
        css: '.mf-rows .is-hole td,.mf-rows .is-hole th{color:#94a3b8;font-style:italic}:root[data-theme="light"] .mf-rows .is-hole td,:root[data-theme="light"] .mf-rows .is-hole th{color:#475569}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const lists = { week: [4, 6, , 5, , 8, 7], undef: [4, undefined, 5], one: [, , 5], holes: [, , ], empty: [] };
          const show = a => Array.isArray(a) ? '[' + Array.from({ length: a.length }, (_, i) => i in a ? String(a[i]) : 'hole').join(', ') + ']' : String(a);
          function run(list, how, spec) {
            const seen = {}, exists = i => !spec || i in list; let calls = 0;
            const call = (i, text, value) => { calls++; seen[i] = text + ' returned ' + value; return value; };
            const length = list.length; let out, error;
            if (how === 'map') { out = spec ? new Array(length) : []; for (let i = 0; i < length; i++) if (exists(i)) out[i] = call(i, list[i] + ' * 2', list[i] * 2); }
            else if (how === 'filter') { out = []; for (let i = 0; i < length; i++) if (exists(i)) { const v = list[i]; if (call(i, v + ' > 5', v > 5)) out.push(v); } }
            else {
              const start = how === 'reduce' ? [] : how === 'zero' ? [0] : [undefined]; let i = 0; out = start[0];
              if (!start.length) { while (i < length && !exists(i)) i++; if (i >= length && spec) error = 'TypeError, there is nothing to begin with'; else { out = list[i]; if (i < length) seen[i] = 'not called, this is the start'; i++; } }
              if (!error) for (; i < length; i++) if (exists(i)) out = call(i, out + ' + ' + list[i], out + list[i]);
            }
            return { seen, calls, out, error };
          }
          function draw() {
            const list = lists[$('.mf-list').value], how = $('.mf-how').value, spec = $('.mf-kind').value === 'spec', r = run(list, how, spec);
            G.put($('.mf-rows'), list.length ? Array.from({ length: list.length }, (_, i) => G.el('tr', { class: i in list ? null : 'is-hole' }, G.el('th', { scope: 'row' }, i), G.el('td', {}, i in list ? String(list[i]) : 'hole'), G.el('td', {}, r.seen[i] || 'not called'))) : G.el('tr', {}, G.el('td', { colspan: 3 }, 'no positions')));
            G.put($('.mf-out'), r.error || show(r.out));
            const wrong = !spec && show(run(list, how, true).error || run(list, how, true).out) !== show(r.error || r.out);
            G.put($('.mf-read'), r.calls + (r.calls === 1 ? ' call' : ' calls') + ' for ' + list.length + (list.length === 1 ? ' position.' : ' positions.') + (spec ? '' : wrong ? ' The built-in method gives something else.' : ' The same result as the built-in method.'));
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); draw();
        },
        read: 'Take the week with `map` and change the version: the simple loop turns the two holes into `NaN`. Then take "one entry" with `reduce` and no start value: the result is 5 without a single call. With "only holes", the specification throws.'
      },
      {
        title: 'Somebody changes the list during the loop',
        intro: 'The list is a, b, c, d. When the callback is called for the first time, it does one thing to the list. The real `map` of your browser runs here and next to it our own version.',
        markup: `<div class="demo-controls"><label>The first call does this <select class="mc-act"><option value="none">nothing</option><option value="push">list.push("e")</option><option value="delete">delete list[1]</option><option value="change">list[2] = "X"</option><option value="shift">list.shift()</option><option value="length">list.length = 2</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Version</th><th scope="col">Items that the callback saw</th><th scope="col">Length of the result</th></tr></thead><tbody class="mc-rows"></tbody></table><p>The list afterwards: <strong class="mc-list"></strong></p></div><p class="demo-readout mc-read" aria-live="polite"></p>`,
        css: '.mc-rows td{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const own = (list, fn) => { const length = list.length, out = new Array(length); for (let i = 0; i < length; i++) if (i in list) out[i] = fn(list[i], i, list); return out; };
          const acts = { none() {}, push(l) { l.push('e'); }, delete(l) { delete l[1]; }, change(l) { l[2] = 'X'; }, shift(l) { l.shift(); }, length(l) { l.length = 2; } };
          const why = { none: 'Four items, four calls.', push: 'e is in the list, but the length was read before the loop.', delete: 'b is gone, and position 1 is now a hole.', change: 'The value is read only when its turn comes.', shift: 'b moved to position 0, which was already done. So b is left out.', length: 'Positions 2 and 3 no longer exist, but the result still has the old length.' };
          function draw() {
            const act = $('.mc-act').value; let after;
            const run = map => { const list = ['a', 'b', 'c', 'd'], seen = []; const out = map(list, (v, i) => { seen.push(v); if (i === 0) acts[act](list); return v; }); after = Array.from({ length: list.length }, (_, i) => i in list ? list[i] : 'hole').join(', '); return [seen.join(', '), out.length]; };
            const rows = [['built-in map', run((l, f) => l.map(f))], ['our map', run(own)]];
            G.put($('.mc-rows'), rows.map(([n, [s, len]]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, s), G.el('td', {}, len))));
            G.put($('.mc-list'), after); G.put($('.mc-read'), why[act]);
          }
          $('.mc-act').addEventListener('change', draw); draw();
        },
        read: 'Both rows are always the same. Look at `list.shift()`: the callback never sees b, although nobody asked for that. This is why you should not change a list while you walk along it.'
      }
    ],
    mistakes: [
      { wrong: 'A hole is the same as `undefined`.', right: '`undefined` is an entry, a hole is none. `map`, `filter` and `reduce` skip holes, but call the callback for `undefined`.' },
      { wrong: '`list.length >>> 0` is what the specification says.', right: 'That was ES5. Today the length is clamped between 0 and the largest safe integer, so -1 becomes 0 and not four billion.' },
      { wrong: 'In `reduce` I check `if (start === undefined)`.', right: '`undefined` can be passed on purpose. Count the arguments instead.' },
      { wrong: '`reduce` of an empty list simply returns `undefined`.', right: 'Without a start value it throws a `TypeError`. The same happens if the list has only holes.' },
      { wrong: 'I use `filter` with an `async` callback to check each item on the server.', right: 'Every promise is truthy, so everything stays in. Collect the answers with `Promise.all` first, then filter.' },
      { wrong: 'I spread the total in each round, because `reduce` must not change anything.', right: 'It must not change what **others** can see. The new object is yours. Copying it each time makes the work quadratic.' },
      { wrong: 'My version gives the right sum for `[1, 2, 3]`, so it is finished.', right: 'Compare it with the built-in one: holes, one entry, no entry, odd lengths, errors, changes during the loop.' }
    ],
    say: [
      'I write three functions that take the list as the first argument, so I do not touch `Array.prototype`. All three check the callback before the loop, read the length once, and test each position with `in`, because holes are skipped while `undefined` is not.',
      '`map` starts with an array of the full length, so holes stay in their place. `filter` keeps its own counter and stores the original value. Both pass value, position and list to the callback, and use `call` for `thisArg`.',
      'For `reduce` the interesting part is the start. I count the arguments, since `undefined` is a valid start value. Without one, the first entry that is not a hole becomes the total, and if there is none I throw a `TypeError`.',
      'Compared with the full text I have left out array-likes with odd lengths, `Symbol.species`, and defining properties instead of assigning them. I can add them. To prove the result I would run it next to the built-in methods, or against Test262.'
    ],
    follow: [
      ['Is `forEach` or a `for` loop faster than `map`?', 'For normal lists the difference is so small that readability should decide. A plain loop can be a little faster, since there is no call for each item, but engines often remove that call. What really counts is work that grows with the square, such as a spread in each round or an `indexOf` inside the callback. I would measure before I rewrite a `map`.'],
      ['Why does `map` keep holes, and `filter` does not?', '`map` promises that the result has the same length and that position 3 belongs to position 3. So a hole must stay a hole. `filter` promises a list of the entries that passed. For a hole there is no entry that could pass, and the positions move together anyway. Both follow from what the result means, and not from the loop.'],
      ['How would you type `map` in TypeScript?', 'With two type parameters: `map<T, U>(list: readonly T[], fn: (value: T, index: number, list: readonly T[]) => U): U[]`. For `reduce` you need two versions, one without a start value, where the total has the type `T`, and one with a start value of type `U`. Holes do not appear in the types at all: TypeScript believes that each position holds a `T`.'],
      ['Can you write `map` and `filter` with `reduce`?', 'Yes. Start with an empty list, push in each round and return the list. For dense arrays the results are the same. With holes, `map` written like this loses them, because `reduce` skips them and `push` moves the rest together. You can repair this by writing to `out[i]` and setting the length at the end. It is a good exercise, but I would not ship it.'],
      ['When does it matter that the callback gets three arguments?', 'When you hand over a function that takes more than one. `[\'10\', \'10\', \'10\'].map(parseInt)` gives `[10, NaN, 2]`, because the position arrives as the number base. The guide on curry and pipe explains this case. The safe habit is a small arrow function that passes on only what you mean.']
    ],
    quiz: [
      ['`[4, , 5].map(() => 1)`. What is the result?', '`[1, , 1]`. The hole stays a hole, even though the callback does not look at its arguments.'],
      ['`[, , 5].reduce(fn)`. How often is `fn` called?', 'Not at all. 5 is the only entry, so it becomes the total and is returned.'],
      ['`[, , ].reduce(fn, 0)`. Does this throw?', 'No. There is a start value, so the result is 0. Without it, a `TypeError` would be thrown.'],
      ['Tilda writes `taken.reduce((sum, n) => sum + n) / taken.length`. What is wrong?', 'The length counts lines, not entries. It gives 30 / 7 and not 30 / 5. Count the entries with a second `reduce`.'],
      ['A callback of `filter` returns `\'no\'`. Is the entry kept?', 'Yes. The answer is turned into true or false, and any text that is not empty is true.'],
      ['`Array.prototype.map.call({ length: 3 }, x => x)`. What do you get?', 'An array of length 3 with only holes. The length is 3, but none of the positions exists.'],
      ['Your `map` uses `out.push(...)`. For which lists is it still right?', 'For lists without holes. After the first hole, every later result lands one position too early.']
    ],
    takeaways: [
      'Read the length once, before the loop, and test each position with `in`.',
      'A hole is no entry. `undefined`, `0` and an empty text are entries.',
      '`map` keeps the positions, `filter` packs the values together, `reduce` steps over holes.',
      '`reduce` decides by the number of arguments whether there is a start value.',
      'No start value and nothing to begin with means `TypeError`. A start value avoids it.',
      'The specification clamps the length. `>>> 0` is from ES5.',
      'None of the three waits for promises, and `filter` keeps everything if the callback is `async`.',
      'Fill one new object in `reduce` instead of copying it in each round, and leave `Array.prototype` alone.'
    ],
    related: ['array-flat-polyfill', 'curry-compose-pipe', 'js-objects-arrays', 'big-o-basics', 'this-rules'],
    staff: [
      'Test a polyfill against Test262, and write down what does not pass and why.',
      'Leave out species when you promise a plain array, as the newer built-in methods do.',
      'Do not extend built-in prototypes in a product, and use a tested polyfill for what is missing.',
      'Ask in reviews what the total means after each round. If nobody can say it, write a loop.'
    ],
    sources: [
      ['ECMAScript specification: indexed collections (map, filter, reduce)', 'https://tc39.es/ecma262/multipage/indexed-collections.html'],
      ['Test262, the tests of the specification', 'https://github.com/tc39/test262'],
      ['MDN: Array.prototype.reduce()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce'],
      ['MDN: Array, empty slots and copying methods', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array'],
      ['MDN: Symbol.species', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/species'],
      ['TC39 proposal: restricting subclassing support', 'https://github.com/tc39/proposal-rm-builtin-subclassing']
    ],
    portal: {
      good: [
        'Check the callback, read the length once, skip holes with `i in list`, pass value, index, list and `thisArg`. `map` keeps holes, `filter` closes them.',
        '`reduce` counts its arguments: without a start value the first entry becomes the total, and an empty or hole-only list throws a `TypeError`.'
      ],
      code: { lang: 'js', tags: ['javascript', 'arrays', 'polyfills'], src: "function map(list, fn, thisArg) {\n  const length = list.length, out = new Array(length);\n  for (let i = 0; i < length; i++) {\n    if (i in list) out[i] = fn.call(thisArg, list[i], i, list);\n  }\n  return out;\n}" }
    }
  });
})();
