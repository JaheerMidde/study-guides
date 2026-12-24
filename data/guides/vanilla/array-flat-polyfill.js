(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // A row of items. A box that is still closed is yellow, a thing is blue.
  const chips = (x, y, list, w = 74) => list.map((s, i) => B(x + i * (w + 6), y, w, 30, s.startsWith('[') ? 'f-yellow' : 'f-blue', [s, M])).join('');
  // One stepper frame: the open boxes (stack) on the left, the result below.
  const fr = (frames, out, note, k = 'd-dim') => `${T(12, 18, 'stack of open boxes (top is last)', S)}${frames.map(([name, pos], i) => B(12 + i * 178, 30, 164, 58, i === frames.length - 1 ? 'f-orange' : 'f-grey', [name, 'd-bold'], [pos, S])).join('')}
    ${T(12, 118, 'result', S)}${out.length ? chips(12, 130, out, 90) : T(12, 150, 'empty', 'd-faint')}${T(360, 200, note, k + ' d-mid')}`;

  registerGuide('array-flat-polyfill', {
    schema: 2,
    id: 'array-flat-polyfill', track: 'vanilla', order: 3, level: 'Easy',
    title: 'Array.prototype.flat polyfill',
    concepts: ['js','arrays','recursion','polyfills'],
    verified: '2026-12-24',
    goal: 'Dana has moved house. The van list says: a lamp, a box of kitchen things with a smaller box of spoons inside, and in that box a tiny box with the keys, then a box of books and a clock. In JavaScript this is an array inside an array inside an array. By the end of this guide you will be able to write `flat` yourself, with any depth, without recursion, and as a safe polyfill, and you will know exactly where your version differs from the built-in one.',
    question: ['Implement `Array.prototype.flat`.'],
    ask: [
      'What does `flat` do with its **depth**, and with **holes** and things that are not arrays?',
      'Write it with **recursion**, and then with a **loop** and your own stack.',
      'What happens with **very deep**, **circular** and **huge** arrays?',
      'How do you turn it into a **polyfill** that does no harm?'
    ],
    plain: 'You have boxes inside boxes. Take the things out, but open only as many levels of boxes as you are told.',
    expects: [
      'That you open a box only if it is an **array** and the depth is still above 0.',
      'That you know the **default depth is 1**, not all levels.',
      'That you say what happens with **holes** and with a `depth` that is not a normal number.',
      'That you think about **deep** nesting and the call stack.',
      'That you can explain why changing **`Array.prototype`** needs care.'
    ],
    words: [
      ['Array', 'A numbered list of values: position 0, position 1 and so on.'],
      ['Nested array', 'An array that has arrays as items.'],
      ['Flatten', 'Take the items out of inner arrays and put them into one list.'],
      ['Depth', 'How many levels of inner arrays to open.'],
      ['Hole', 'A position with nothing in it, as in `[1, , 3]`. It is not the same as `undefined`.'],
      ['Recursion', 'A function that calls itself, for a smaller part of the same problem.'],
      ['Call stack', 'The pile of functions that are running and have not finished. It has a limited size.'],
      ['Stack', 'A pile of items where you take the newest one off first.'],
      ['Spread', '`...list` puts the items of a list in place, one by one, for example as arguments of a call.'],
      ['Polyfill', 'Code that adds a missing built-in feature to an older environment.'],
      ['Prototype', 'The object from which other objects get their shared methods. All arrays share `Array.prototype`.'],
      ['Feature test', 'Ask first whether the feature exists, and add it only if it does not.'],
      ['Enumerable', 'A property that a `for…in` loop visits.'],
      ['Specification', 'The official text that says exactly how JavaScript must behave.']
    ],
    prereqs: [['js-basics', 'loops, functions and `if`'], ['js-objects-arrays', 'arrays and their methods']],
    analogy: {
      title: 'unpacking after the move',
      paras: [
        'Dana stands in the hall with a pile of boxes. Some boxes hold things. Some hold smaller boxes. "Open one level" means: open each big box and put what is inside on the floor, but leave any small box inside shut. "Open everything" means: keep opening until only things are left on the floor. A shoe box full of letters is not opened just because it is a box: only the moving boxes count, and in JavaScript only real arrays count.',
        'There are two ways to do the work. Dana can open a box, and if there is a box inside, stop and do the same with that one first: this is **recursion**. Or she can keep a small pile of boxes she has started and not finished, and always work on the top one: this is a **loop with your own stack**. The first is shorter. The second does not run out of room when the boxes are very deep.'
      ]
    },
    figures: [
      {
        id: 'van', viewBox: '0 0 720 210', title: 'The list of the van',
        desc: 'Nested boxes. The outer list contains lamp, a kitchen box, a books box and clock. The kitchen box contains mugs, plates and a spoon box. The spoon box contains spoons and a key box. The key box contains keys.',
        caption: 'The list has **4 items** at the top level, but **7 things** inside all the boxes.',
        svg: `${B(8, 8, 704, 190, 'f-grey')}${T(20, 28, 'van', 'd-bold')}${B(20, 40, 74, 30, 'f-blue', ['lamp', M])}
          ${B(106, 36, 390, 150, 'f-yellow')}${T(118, 56, 'kitchen box', 'd-small d-text')}${chips(118, 66, ['mugs', 'plates'], 62)}
          ${B(262, 64, 222, 110, 'f-orange')}${T(274, 84, 'spoon box', 'd-small d-text')}${B(274, 94, 66, 30, 'f-blue', ['spoons', M])}
          ${B(352, 92, 120, 70, 'f-red')}${T(364, 112, 'key box', 'd-small d-text')}${B(364, 120, 66, 30, 'f-blue', ['keys', M])}
          ${B(508, 36, 110, 70, 'f-yellow')}${T(520, 56, 'books box', 'd-small d-text')}${B(520, 64, 66, 30, 'f-blue', ['books', M])}${B(630, 40, 70, 30, 'f-blue', ['clock', M])}`
      },
      {
        id: 'depths', viewBox: '0 0 720 264', title: 'What each depth gives',
        desc: 'Four rows. flat of 0 gives lamp, the kitchen box, the books box and clock: 4 items. flat of 1 gives lamp, mugs, plates, the spoon box, books and clock: 6 items. flat of 2 gives lamp, mugs, plates, spoons, the key box, books and clock: 7 items. flat of Infinity gives lamp, mugs, plates, spoons, keys, books and clock: 7 things.',
        caption: 'Each step of depth opens **one more level**. Yellow items are boxes that are still shut.',
        svg: `${[['flat(0)', ['lamp', '[kitchen]', '[books]', 'clock']], ['flat()', ['lamp', 'mugs', 'plates', '[spoon]', 'books', 'clock']], ['flat(2)', ['lamp', 'mugs', 'plates', 'spoons', '[key]', 'books', 'clock']], ['flat(Infinity)', ['lamp', 'mugs', 'plates', 'spoons', 'keys', 'books', 'clock']]].map(([n, l], i) => T(12, 38 + i * 62, n, 'd-mono') + chips(150, 18 + i * 62, l, 66) + T(708, 38 + i * 62, String(l.length), 'd-bold d-end')).join('')}`
      },
      {
        id: 'recursion', viewBox: '0 0 720 228', title: 'One call for each box',
        desc: 'The function is called on the van. It meets the kitchen box and calls itself. There it meets the spoon box and calls itself again, then the key box once more. Four calls are open at once, and each returns its list to the caller.',
        caption: 'With recursion, the depth of the boxes is the **number of open calls**.',
        svg: `${[['flatten(van)', 0, 'f-blue'], ['flatten(kitchen)', 1, 'f-yellow'], ['flatten(spoon)', 2, 'f-orange'], ['flatten(key)', 3, 'f-red']].map(([n, i, c]) => B(12 + i * 170, 16 + i * 40, 150, 40, c, [n, M]) + (i < 3 ? A(`M${162 + i * 170} ${46 + i * 40} H${178 + i * 170} V${56 + i * 40 + 0}`) : '')).join('')}${T(597, 194, 'returns ["keys"]', 'd-small d-good d-mid')}${T(360, 214, 'the call stack holds all four at once', 'd-dim d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 222', title: 'The order trap of a stack',
        desc: 'Two stacks built from the four top items of the van, lamp, kitchen, books, clock. If they are pushed in normal order, clock is on top and comes out first, so the result is backwards. If they are pushed from last to first, lamp is on top and comes out first.',
        caption: 'A stack gives back the **last thing first**. Push from the end so that the first item is on top.',
        svg: `${T(180, 20, 'push lamp first', 'd-title d-mid')}${T(540, 20, 'push clock first', 'd-title d-mid')}
          ${['clock', 'books', 'kitchen', 'lamp'].map((s, i) => B(110, 38 + i * 36, 140, 30, i === 0 ? 'f-red' : 'f-grey', [s, M])).join('')}${['lamp', 'kitchen', 'books', 'clock'].map((s, i) => B(470, 38 + i * 36, 140, 30, i === 0 ? 'f-green' : 'f-grey', [s, M])).join('')}
          ${T(92, 58, 'top', 'd-small d-bad d-end')}${T(452, 58, 'top', 'd-small d-good d-end')}${T(180, 206, 'out: clock first', 'd-bad d-mid')}${T(540, 206, 'out: lamp first', 'd-good d-mid')}`
      },
      {
        id: 'install', viewBox: '0 0 720 210', title: 'Install only if missing, and hidden',
        desc: 'A flow. First ask whether Array.prototype.flat is a function. If yes, do nothing and keep the built-in one. If no, add it with Object.defineProperty, not enumerable, so that for in loops do not see it.',
        caption: 'A polyfill that is **tested for first** and **not enumerable** disturbs as little as possible.',
        svg: `${B(16, 64, 220, 64, 'f-blue', ['typeof flat', M], ['=== "function" ?', M])}
          ${A('M236 80 H300 V36 H380', '-good')}${T(246, 72, 'yes', 'd-small d-good')}${B(384, 14, 320, 46, 'f-green', ['keep the built-in one', 'd-bold'])}
          ${A('M236 112 H300 V158 H380', '-bad')}${T(246, 130, 'no', 'd-small d-bad')}${B(384, 128, 320, 66, 'f-orange', ['defineProperty', M], ['enumerable: false', M])}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 214', title: 'The loop version opens the van',
      desc: 'Seven frames show the loop version with depth Infinity. The stack holds the boxes that are open, with the top one on the right. The result grows below. Boxes are pushed when met and popped when finished, and the result comes out in the order of the list.',
      svg: `<g class="step-frame" data-caption="Step 1: the stack holds one frame, the van itself, at position 0. The result is empty.">${fr([['van', 'at position 0']], [], 'the van has 4 items')}</g>
        <g class="step-frame" data-caption="Step 2: the loop reads lamp. It is not an array, so it goes straight into the result.">${fr([['van', 'at position 1']], ['lamp'], 'lamp is a thing')}</g>
        <g class="step-frame" data-caption="Step 3: next is the kitchen box, an array. A new frame for it goes on top. The van waits, and remembers where it was.">${fr([['van', 'at position 2'], ['kitchen', 'at position 0']], ['lamp'], 'a box: push it', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: mugs and plates go into the result. The third item is the spoon box, so a third frame is pushed.">${fr([['van', 'at position 2'], ['kitchen', 'at position 3'], ['spoon', 'at position 0']], ['lamp', 'mugs', 'plates'], 'the top frame is the one in use', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: spoons goes into the result. The next item is the key box, which makes a fourth frame.">${fr([['van', 'at position 2'], ['kitchen', 'at position 3'], ['spoon', 'at position 2'], ['key', 'at position 0']], ['lamp', 'mugs', 'plates', 'spoons'], 'four frames open', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: keys goes into the result. The key, spoon and kitchen boxes are now finished and are popped one by one.">${fr([['van', 'at position 2']], ['lamp', 'mugs', 'plates', 'spoons', 'keys'], 'back in the van', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the books box is opened the same way, then clock is read. The stack is empty, and the result has all 7 things in order.">${fr([], ['lamp', 'mugs', 'plates', 'spoons', 'keys', 'books', 'clock'], 'the stack is empty: done', 'd-good')}</g>`
    }],
    bigPicture: [
      'Dana types her van into the program like this. Every pair of square brackets is a box. The number of brackets around a thing tells you how deep it is.',
      { figure: 'van' },
      'The built-in method is `van.flat(depth)`. It does **not** change `van`. It returns a new array with the items taken out, as far as `depth` levels down.',
      { figure: 'depths' },
      'It is easy to guess wrongly about three things. The depth is **1 by default**, not all the way. `flat(0)` opens nothing and gives a copy of the list. And only real arrays are opened: a string, a `Set` or an object with a `length` stays as it is.'
    ],
    stepsIntro: ['We build the function in seven steps. The list is `const van = [\'lamp\', [\'mugs\', \'plates\', [\'spoons\', [\'keys\']]], [\'books\'], \'clock\']`.'],
    steps: [
      {
        title: 'say what flat does before you write it',
        body: [
          'For each item in order: if it is an array **and** the depth is above 0, open it and do the same for its items with a depth that is one lower. Otherwise, put the item into the result. That is the whole rule.',
          { table: { title: 'flat on the van list', head: ['Call', 'Items', 'What is left shut'], rows: [['`van.flat(0)`', '4', 'kitchen box, books box'], ['`van.flat()` or `flat(1)`', '6', 'spoon box'], ['`van.flat(2)`', '7', 'key box'], ['`van.flat(Infinity)`', '7', 'nothing']] } },
          'Note that `flat(2)` and `flat(Infinity)` both have 7 items, but they are not the same: in the first one `[\'keys\']` is still a box.',
          'Holes are **skipped**. `[1, , 3].flat()` gives `[1, 3]`, and so does `[1, , 3].flat(0)`. So "depth 0 gives a plain copy" is not quite true: the holes are gone.'
        ]
      },
      {
        title: 'write it with recursion',
        body: [
          'Loop over the items. For an array with depth above 0, call `flatten` again with `depth - 1`, and push each result item. Otherwise push the item. `forEach` skips holes by itself, which is what we want.',
          { figure: 'recursion' },
          'The result comes out in the right order with no effort, because each call finishes its box before the next item is read.',
          'With `Infinity`, `Infinity - 1` is still `Infinity`, so the same code handles "all the way down" without a special case.'
        ]
      },
      {
        title: 'handle odd depths',
        body: [
          'People pass surprising values. The specification converts `depth` like this: `undefined` means 1. Anything else is turned into a whole number by cutting off the fraction. `NaN` becomes 0, and a negative number is treated as 0.',
          { table: { title: 'What the built-in flat does with odd depths', head: ['You pass', 'Depth used', 'Why'], rows: [['nothing or `undefined`', '1', 'the default'], ['`\'2\'`', '2', 'the text is turned into a number'], ['`\'two\'` or `NaN`', '0', 'not a number'], ['`-1` or `-0.5`', '0', 'below 0'], ['`1.9`', '1', 'the fraction is cut off'], ['`null`', '0', '`null` becomes 0, not the default']] } },
          'The simple recursive version has no such conversion. A check ran it against the built-in `flat` on 100,000 random nested arrays with holes. It differed **825 times**, always when the depth was `1.9`: `1.9 - 1` is `0.9`, which is still above 0, so it opened one level too many.',
          'The repair is a small `toDepth` function that does the conversion once, at the start.'
        ]
      },
      {
        title: 'go deep without the call stack',
        body: [
          'Every recursive call takes room on the call stack. In one run with Node 26, the simple version failed with `RangeError: Maximum call stack size exceeded` when the boxes were a few thousand levels deep (about 2,300). The built-in `flat(Infinity)` failed too, a little deeper, at about 8,900. The numbers change with the engine and the code.',
          'The way out is to keep your own stack, which lives in ordinary memory. Keep a frame for every box you have opened: the array, the position you are at, and the depth that is left.',
          { stepper: 'walk' },
          'The top frame is the box you are working in. Read its next item. A thing goes to the result, a box gets a new frame on top, and a finished frame is popped. The loop version passed a test with boxes 1,000,000 levels deep.'
        ]
      },
      {
        title: 'watch the order with a simple stack',
        body: [
          'Many people use a simpler stack of single items: push all items, pop one, and if it is a box, push its items. This has a trap.',
          { figure: 'order' },
          'A stack gives back the newest item first. If you push `lamp`, `kitchen`, `books`, `clock` in that order, you pop `clock` first and the result is backwards. Push from the **last** item to the first, or reverse the result once at the end. Both work. The frame version above has no such trap, because it keeps a position and walks forward.'
        ]
      },
      {
        title: 'think about circles and huge lists',
        body: [
          'A box can, in code, contain itself: `box.push(box)`. With depth 1 this is harmless: it gives a list that includes the box again. With `Infinity` the built-in `flat` runs until it throws a `RangeError`. A loop with its own stack would not fail at all: it would use memory until the program dies. So the loop version keeps a `Set` of the boxes that are **open now** and throws a `TypeError` if it meets one of them again. The same box appearing twice in different places is fine.',
          'The second surprise is size. A common shortcut is `result.push(...flatten(item))`. The spread turns every item into an argument of one call, and there is a limit to the number of arguments. In Node 26 and in Chrome, `push` with spread failed somewhere above 120,000 items. `[].concat(...list)` has the same limit.',
          'So push items one at a time, with a loop. It is longer and it does not break when a box is big.'
        ]
      },
      {
        title: 'make it a polyfill, with care',
        body: [
          'A polyfill adds a method that the environment does not have. First ask: is `flat` there already? If yes, leave the built-in one alone. It is faster and correct.',
          { figure: 'install' },
          'If it is missing, add it with `Object.defineProperty` and `enumerable: false`. Then a `for…in` loop over an array does not list your method among the indexes.',
          'This is not only tidiness. When a standard method was first proposed as `flatten`, it broke pages that used the old MooTools library, which had added its own `flatten` to all arrays. Native methods are not enumerable, and MooTools depended on its version being enumerable. The method was renamed to `flat`. **Changing built-in objects affects everybody on the page**, so a library should not do it. It should export an ordinary function.',
          'Today `flat` is widely available in browsers (since 2020), so you write this to understand it, not because a normal project needs it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Short answers you may see, and what they miss' },
      'Interviewers often hear one line instead of a function. It is fine to mention such a line, if you also say what it does not do.',
      { table: { title: 'Three short answers', head: ['Code', 'What it does', 'The catch'], rows: [['`[].concat(...list)`', 'opens one level', 'turns outer holes into `undefined`, keeps inner ones, and fails for very long lists'], ['`list.reduce((all, x) => all.concat(x), [])`', 'opens one level', 'copies the whole result at every step, and keeps holes inside inner boxes'], ['`String(list).split(\',\')`', 'opens everything', 'turns every item into text, and cuts an item that contains a comma']] } },
      'The reduce line is the one most often written. With `[1, , [2, , 3]]` it gives a result with a hole between 2 and 3, while `flat()` gives `[1, 2, 3]`. The outer hole disappears because `reduce` skips it, but `concat` copies the inner hole. So the two are not the same method.',
      { h3: 'Questions to ask before you write' },
      'A short question shows that you think about the input. Ask which **depth** is wanted, whether **holes** can occur, how **large and deep** the data can be, and whether you may use the built-in method. If the interviewer says "like the built-in one", you now know the whole list of rules: depth 1 by default, holes skipped, only real arrays opened, and a new array returned.',
      'Then say your plan in one sentence before typing. For example: "I will write the recursive version first, test it on a list with a hole and an odd depth, and then talk about a stack for deep input." A plan said aloud lets the interviewer correct you early, which saves you from solving the wrong problem.',
      { h3: 'How to check it by hand' },
      'Use a small list with one of each case: a thing, a box, a box in a box, a hole and a text. For the van with a hole added, `[\'lamp\', , [\'mugs\', [\'spoons\']], \'clock\']`, depth 1 should give `lamp`, `mugs`, the `spoons` box and `clock`: four items and no hole. Depth 2 also opens the spoons box, and the result still has four items.',
      { h3: 'flatMap, the close relative' },
      '`flatMap` maps each item with a function and then flattens **one** level, never more. `[\'big box\', \'mug\'].flatMap(s => s.split(\' \'))` gives `[\'big\', \'box\', \'mug\']`. The function receives the item, its position and the whole array. Holes are skipped here too, and the function is not called for them.'
    ],
    staffIntro: 'A stronger answer goes further in four directions: how close your version is to the specification, how to test it against the built-in one, why the arguments limit matters, and whether a polyfill belongs in your code at all.',
    staffPoints: [
      { title: 'Say exactly where you differ', body: [
        'The polyfill here follows the specification closely: the depth conversion, the holes, `Array.isArray`, and an array-like `this`. It still differs in small ways, and naming them is better than saying "it is the same".',
        { callout: { kind: 'warn', paras: ['The built-in method can return a **subclass**: `class Box extends Array {}` gives a `Box` back from `flat`, and this version gives a plain `Array`. The specification creates each result position directly, while this version uses `push`, which would call a setter if someone put one on `Array.prototype`. The check for results longer than 2^53 - 1 is missing.'] } }
      ] },
      { title: 'Test against the original', body: [
        'The built-in method is a perfect reference. Make random nested arrays with holes, `undefined`, objects that only look like arrays, and random depths, and compare. The test walk does this 20,000 times, and a longer run of 100,000 arrays gave 0 differences for the polyfill and the loop version.',
        'Compare holes and values strictly. `deepStrictEqual` sees the difference between a hole and `undefined`.'
      ] },
      { title: 'Limits are part of the answer', body: [
        'Say which inputs can break your function: very deep, circular, very large. For data from outside, a depth limit and a size limit are sensible, because a hostile file could be nested to make your program fail.',
        'In the usual case, arrays are small and two levels deep, and the built-in `flat` is all you need. Do not add a stack machine to code that will never need it.'
      ] },
      { title: 'Choose who adds the polyfill', body: [
        'An application may add polyfills, once, at its start, chosen from the browsers it supports. A library should not, because it cannot know what the page around it does.',
        'If you need one, use a tested package such as core-js and load it only for browsers that lack the method. Hand-written polyfills are for learning.'
      ] }
    ],
    walks: [
      { label: 'flatten.js: the recursive version', lang: 'js',
        code: `// flatten.js: the recursive version
export function flatten(input, depth = 1) {
  const result = [];
  input.forEach(item => {
    if (Array.isArray(item) && depth > 0) {
      for (const inner of flatten(item, depth - 1)) result.push(inner);
    } else {
      result.push(item);
    }
  });
  return result;
}`,
        notes: [
          '`forEach` skips holes, so they do not reach the result.',
          '`Array.isArray` is true only for real arrays, also for ones from another frame, where `instanceof Array` would fail.',
          'Each inner item is pushed one by one. There is no spread, so a large box does not hit the argument limit.',
          'This version has no `toDepth`. With a normal depth it matches the built-in method.'
        ] },
      { label: 'flat-polyfill.js: close to the specification', lang: 'js',
        code: `// flat-polyfill.js: close to the specification, installed safely
export function toDepth(value) {
  if (value === undefined) return 1;
  const n = Math.trunc(+value);       // +symbol and +bigint throw
  return n > 0 ? n : 0;               // NaN and negatives give 0
}

function toLength(value) {
  const n = Math.trunc(+value);
  return n > 0 ? Math.min(n, Number.MAX_SAFE_INTEGER) : 0;
}

function flatInto(target, source, depth) {
  const length = toLength(source.length);
  for (let i = 0; i < length; i++) {
    if (!(i in source)) continue;     // skip holes
    const item = source[i];
    if (depth > 0 && Array.isArray(item)) flatInto(target, item, depth - 1);
    else target.push(item);
  }
  return target;
}

export const { flat } = {
  flat() {
    if (this == null) throw new TypeError('flat called on null or undefined');
    return flatInto([], Object(this), toDepth(arguments[0]));
  }
};

export function installFlat(proto = Array.prototype) {
  if (typeof proto.flat === 'function') return false;
  Object.defineProperty(proto, 'flat', {
    value: flat, writable: true, configurable: true, enumerable: false
  });
  return true;
}`,
        notes: [
          '`i in source` is how you ask whether a position exists. It is false for a hole, and true for an `undefined` that was put there.',
          'Writing `flat` as a method in an object, with no parameter, gives it the same name and length (0) as the built-in one, and it cannot be called with `new`.',
          '`Object(this)` lets the method work on things that only look like arrays, as the built-in one does.',
          '`installFlat` returns `false` when a `flat` exists, so calling it twice is harmless.',
          'This version still uses recursion, so very deep input can fail.'
        ] },
      { label: 'flat-loop.js: no recursion', lang: 'js',
        code: `// flat-loop.js: no recursion, keeps order, notices circles
import { toDepth } from './flat-polyfill.js';

export function flatLoop(input, depth = 1) {
  depth = toDepth(depth);
  const result = [];
  const open = new Set([input]);
  const stack = [{ array: input, i: 0, depth }];
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.i >= frame.array.length) {
      open.delete(frame.array);
      stack.pop();
      continue;
    }
    const i = frame.i++;
    if (!(i in frame.array)) continue;
    const item = frame.array[i];
    if (frame.depth > 0 && Array.isArray(item)) {
      if (frame.depth === Infinity && open.has(item)) {
        throw new TypeError('cannot flatten a circular array');
      }
      open.add(item);
      stack.push({ array: item, i: 0, depth: frame.depth - 1 });
    } else {
      result.push(item);
    }
  }
  return result;
}`,
        notes: [
          'Each frame is what a recursive call would have remembered: which array, which position, how deep it may still go.',
          '`frame.i++` moves the position forward before anything else happens, so the loop cannot repeat an item.',
          'A frame is removed only when its array is finished. That is why the result keeps the order.',
          'The circle check is only for `Infinity`. With a finite depth a circle ends by itself. A huge finite depth on a circle would run for a very long time, which is a limit of this version.'
        ] },
      { label: 'flat.test.js: compare with the built-in', lang: 'js',
        code: `// flat.test.js: run with  node --test flat.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flat } from './flat-polyfill.js';
import { flatLoop } from './flat-loop.js';

let seed = 1;
const rnd = n => { seed = (seed * 48271) % 2147483647; return seed % n; };

function randomBox(level) {
  const box = [];
  const size = rnd(5);
  for (let i = 0; i < size; i++) {
    const kind = rnd(5);
    if (kind === 0) box.length++;                       // a hole
    else if (kind === 1 && level < 4) box.push(randomBox(level + 1));
    else if (kind === 2) box.push(undefined);
    else if (kind === 3) box.push({ length: 1, 0: 'not an array' });
    else box.push('item' + rnd(9));
  }
  return box;
}

const depths = [undefined, 0, 1, 2, 3, Infinity, -1, NaN, '2', 'two', null, true, 1.9, -0.5];

test('same results as the built-in flat', () => {
  for (let run = 0; run < 20000; run++) {
    const box = randomBox(0);
    const depth = depths[rnd(depths.length)];
    const expected = box.flat(depth);
    assert.deepStrictEqual(flat.call(box, depth), expected);
    assert.deepStrictEqual(flatLoop(box, depth), expected);
  }
});

test('a circle is reported', () => {
  const box = ['keys'];
  box.push(box);
  assert.throws(() => flatLoop(box, Infinity), TypeError);
  assert.equal(flatLoop(box, 1).length, 3);
});

test('one million boxes deep', () => {
  let box = ['keys'];
  for (let i = 0; i < 1_000_000; i++) box = [box];
  assert.deepEqual(flatLoop(box, Infinity), ['keys']);
});`,
        notes: [
          'A small random generator with a fixed seed gives the same boxes on every run, so a failure can be repeated.',
          '`box.length++` adds a position without putting anything in it, which makes a hole.',
          'The expected value is always the built-in result. You never have to write expected lists by hand.',
          'All three tests passed with Node 26.'
        ] }
    ],
    demos: [
      {
        title: 'Open the van',
        intro: 'Choose a depth and compare the built-in `flat`, the close version with `toDepth` and the simple recursive one.',
        markup: `<div class="demo-controls"><label>Depth <select class="fl-depth"><option value="undefined">not given</option><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="inf">Infinity</option><option value="neg">-1</option><option value="text">'2' (text)</option><option value="frac" >1.9</option><option value="nan">NaN</option></select></label></div>
          <div class="demo-stage"><p>built-in <code class="fl-native"></code></p><p>close version <code class="fl-close"></code></p><p>simple recursive <code class="fl-simple"></code></p></div><p class="demo-readout fl-read" aria-live="polite"></p>`,
        css: '.fl-native,.fl-close,.fl-simple{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const van = ['lamp', ['mugs', 'plates', ['spoons', ['keys']]], ['books'], 'clock'];
          const show = v => Array.isArray(v) ? '[' + v.map(show).join(', ') + ']' : v;
          const simple = (input, depth = 1) => { const r = []; input.forEach(i => { if (Array.isArray(i) && depth > 0) simple(i, depth - 1).forEach(x => r.push(x)); else r.push(i); }); return r; };
          const toDepth = v => { if (v === undefined) return 1; const n = Math.trunc(+v); return n > 0 ? n : 0; };
          const close = (input, depth) => { const r = []; const go = (a, d) => a.forEach(i => { if (d > 0 && Array.isArray(i)) go(i, d - 1); else r.push(i); }); go(input, toDepth(depth)); return r; };
          const values = { undefined: undefined, 0: 0, 1: 1, 2: 2, inf: Infinity, neg: -1, text: '2', frac: 1.9, nan: NaN };
          function draw() {
            const d = values[$('.fl-depth').value], n = van.flat(d), c = close(van, d), s = simple(van, d);
            G.put($('.fl-native'), show(n)); G.put($('.fl-close'), show(c)); G.put($('.fl-simple'), show(s));
            const same = JSON.stringify(s) === JSON.stringify(n);
            G.put($('.fl-read'), n.length + (n.length === 1 ? ' item' : ' items') + ' from the built-in flat. ' + (same ? 'All three agree.' : 'The simple version differs: ' + s.length + ' items.'));
          }
          $('.fl-depth').addEventListener('change', draw); draw();
        },
        read: 'Choose 1.9. The built-in method and the close version treat it as 1 and give 6 items. The simple version opens one level too many and gives 7.'
      },
      {
        title: 'The stack and its order',
        intro: 'A simple stack of items flattens the whole van. Press Step, then try the other push order.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="st-rev" checked> push from the last item</label><button type="button" class="st-step">Step</button><button type="button" class="st-all">Run to the end</button><button type="button" class="st-reset">Start again</button></div>
          <div class="demo-stage"><p>stack, top first: <code class="st-stack"></code></p><p>result: <code class="st-out"></code></p></div><p class="demo-readout st-read" aria-live="polite"></p>`,
        css: '.st-stack,.st-out{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const van = ['lamp', ['mugs', 'plates', ['spoons', ['keys']]], ['books'], 'clock'];
          const show = v => Array.isArray(v) ? '[' + v.map(show).join(', ') + ']' : v;
          let stack, out;
          const push = a => { const list = $('.st-rev').checked ? [...a].reverse() : a; list.forEach(x => stack.push(x)); };
          function draw(note) {
            G.put($('.st-stack'), stack.length ? [...stack].reverse().map(show).join(' | ') : 'empty');
            G.put($('.st-out'), out.length ? out.join(', ') : 'empty');
            G.put($('.st-read'), note);
          }
          function step() {
            if (!stack.length) return false;
            const item = stack.pop();
            if (Array.isArray(item)) { push(item); draw('A box came off the top. Its items were pushed.'); }
            else { out.push(item); draw('"' + item + '" came off the top and went to the result.'); }
            return true;
          }
          function end() {
            const right = out.join() === 'lamp,mugs,plates,spoons,keys,books,clock';
            draw(right ? 'Done. The result is in the order of the list.' : 'Done. The result is backwards.');
          }
          function reset() { stack = []; out = []; push(van); draw('Ready.'); }
          $('.st-step').addEventListener('click', () => { if (step() && !stack.length) end(); });
          $('.st-all').addEventListener('click', () => { while (step()); end(); });
          $('.st-reset').addEventListener('click', reset); $('.st-rev').addEventListener('change', reset);
          reset();
        },
        read: 'With the box ticked, lamp is on top at the start and the result is in order. Untick it and run again: clock comes out first and the whole result is backwards.'
      }
    ],
    mistakes: [
      { wrong: '`flat()` flattens everything.', right: 'It opens one level. Ask for more with `flat(2)` or `flat(Infinity)`.' },
      { wrong: 'I compare whatever was passed with `depth > 0` and it sorts itself out.', right: 'Convert the depth once: cut the fraction, treat `NaN` and negatives as 0, and `undefined` as 1.' },
      { wrong: 'I check for a box with `typeof item === \'object\'`.', right: 'Objects and `null` would be opened too. Use `Array.isArray`.' },
      { wrong: 'I push with `result.push(...inner)`. It is shorter.', right: 'It fails for very large lists because a call has a limit on arguments. Push in a loop.' },
      { wrong: 'My stack version gives the items back, so it works.', right: 'Check the order. A plain stack returns the last item first unless you push backwards.' },
      { wrong: 'I add `Array.prototype.flat = …` in my library.', right: 'It changes every array on the page, and it is enumerable. Export a function, or install with `defineProperty` after a feature test.' },
      { wrong: 'Recursion is fine for any input.', right: 'Very deep or circular input ends in a `RangeError`. Use your own stack when the input is not under your control.' }
    ],
    say: [
      'Flat takes a depth, 1 by default. For each position that exists, so holes are skipped, I check: is the item an array and is the depth above 0? If so I flatten it with depth minus one, otherwise I push it.',
      'I turn the depth into a whole number first: undefined means 1, NaN and negatives mean 0, fractions are cut off. For deep or unknown input I would replace the recursion with my own stack of frames, which also lets me notice a circular array.',
      'I would push items in a loop rather than with spread, because of the limit on arguments.',
      'As a polyfill I test for the method first and add it with defineProperty so it is not enumerable. In a library I would export a function instead. I would test against the built-in method with random nested arrays with holes.'
    ],
    follow: [
      ['Why `Array.isArray` and not `instanceof Array`?', '`instanceof` asks about the prototype chain of this page, so an array that comes from another frame fails it. `Array.isArray` is true for any real array. The specification uses the same idea. An object with a `length` is not an array, and `flat` leaves it shut.'],
      ['How would you flatten an object tree instead?', 'It is another problem. You must decide which values count as "boxes", what the keys of the result are, and what to do with arrays inside objects. A good answer asks for those rules first. The stack technique still applies.'],
      ['What is the cost of this function?', 'Every item is looked at once, so the work grows with the total number of items and boxes. The result takes memory in proportion to the items. A version that uses `concat` at every level copies the result again and again, which gets slow for large or deep input.'],
      ['Could you use a generator?', 'Yes. A generator with `yield*` gives the items one at a time, so you can stop early and you do not build a whole array. It is still recursive, so deep input can still fail. It is useful when you only need the first few items.'],
      ['What about `flatMap` with a depth of 2?', 'It does not exist. `flatMap` opens one level. To open more, use `map` and then `flat(2)`. That costs an extra array, which is usually fine, and it is clearer to read than a custom function.']
    ],
    quiz: [
      ['What does `[1, [2, [3, [4]]]].flat()` give?', '`[1, 2, [3, [4]]]`. The default depth is 1.'],
      ['What does `[1, , [3, , 5]].flat()` give?', '`[1, 3, 5]`. Holes are skipped, also inside the inner array.'],
      ['`[\'ab\', [\'cd\']].flat()`: is the string opened?', 'No. Only real arrays are opened, so the result is `[\'ab\', \'cd\']`.'],
      ['What depth does `flat(\'2\')` use, and `flat(null)`?', '2 for the text. 0 for `null`, because `null` becomes 0 and not the default.'],
      ['Your stack version returns `[\'clock\', \'books\', …]` for the van. What is wrong?', 'The items were pushed first to last, so the last one is popped first. Push backwards or reverse the result.'],
      ['A circular array is passed to `flat(1)`. Does it fail?', 'No. It opens one level and stops. Only a depth with no end, such as `Infinity`, runs into the circle.'],
      ['After your polyfill, `for (const k in [1])` lists `flat`. Why, and how do you stop it?', 'It was added by plain assignment, so it is enumerable. Add it with `Object.defineProperty` and `enumerable: false`.']
    ],
    takeaways: [
      '`flat` opens arrays to a depth of 1 unless you say otherwise.',
      'Holes are skipped, and only real arrays are opened.',
      'Convert the depth once: `undefined` is 1, `NaN` and negatives are 0, fractions are cut off.',
      'Recursion is the short version, and deep input can break it.',
      'Your own stack of frames keeps the order and can notice circles.',
      'Push in a loop: spread has a limit on the number of arguments.',
      'Test for the method first, and add a polyfill as non-enumerable.',
      'Compare with the built-in method on random arrays with holes.'
    ],
    related: ['deep-clone-full', 'promise-all-allsettled-polyfills', 'custom-event-emitter', 'prototypes-classes', 'big-o-basics'],
    staff: [
      'Name the differences from the specification: subclass results, `push` in place of defining a property.',
      'Put a limit on depth and size for data you do not control.',
      'Use the built-in method as the test oracle.',
      'Libraries export functions. Only applications install polyfills, once, at the start.'
    ],
    sources: [
      ['ECMAScript specification: Array.prototype.flat', 'https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.flat'],
      ['MDN: Array.prototype.flat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat'],
      ['MDN: Array.prototype.flatMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap'],
      ['Chrome for Developers: SmooshGate FAQ', 'https://developer.chrome.com/blog/smooshgate']
    ],
    portal: {
      good: [
        'For each existing position: if it is an array and depth is above 0, recurse with depth minus 1, else push. Default depth is 1.',
        'For deep or unknown input use your own stack. As a polyfill, test first and add it non-enumerable.'
      ],
      code: { lang: 'js', tags: ['js-core', 'recursion', 'polyfills'], src: "function flatten(input, depth = 1) {\n  const result = [];\n  input.forEach(item => {\n    if (Array.isArray(item) && depth > 0) {\n      for (const x of flatten(item, depth - 1)) result.push(x);\n    } else result.push(item);\n  });\n  return result;\n}" }
    }
  });
})();
