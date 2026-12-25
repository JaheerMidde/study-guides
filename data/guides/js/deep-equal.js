(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the two lists on the left, the memory of pairs on the right.
  const fr = (left, right, k, memory, note, nk = 'd-dim') => `${T(117, 20, 'rehearsal', 'd-bold d-mid')}${T(349, 20, 'tonight', 'd-bold d-mid')}${T(596, 20, 'pairs in the memory', 'd-bold d-mid')}
    ${B(12, 34, 210, 92, k, ...left)}${B(244, 34, 210, 92, k, ...right)}${B(484, 34, 224, 160, 'f-grey')}${memory.map(([s, c], i) => T(596, 58 + i * 24, s, (c || 'd-mono') + ' d-mid')).join('')}${T(233, 166, note, nk + ' d-mid')}`;

  registerGuide('deep-equal', {
    schema: 2,
    id: 'deep-equal', track: 'js', order: 16, level: 'Medium',
    title: 'Implement deepEqual: objects, arrays, Dates, Maps, Sets, NaN and cycles',
    concepts: ['javascript', 'algorithms', 'recursion', 'equality'],
    verified: '2026-12-25',
    goal: 'A small theatre checks its props twice: once after the dress rehearsal and once before the show. Are the two lists the same? `===` says no even when every item is back in its place, and comparing the text of both lists says no for the wrong reasons. By the end of this guide you will be able to write `deepEqual` yourself, explain each decision in it, handle dates, maps, sets and cycles, say what your function cannot see, and know when not to compare deeply at all.',
    question: ['Implement deepEqual: objects, arrays, Dates, Maps, Sets, NaN and cycles.'],
    ask: [
      'Write `deepEqual(a, b)` for objects, arrays, `Date`, `RegExp`, `Map`, `Set`, `NaN` and **cycles**.',
      'Why is comparing the output of `JSON.stringify` **not** a test for equality?',
      'How do you stop an endless loop when an object contains itself, and why is **one Set of visited objects** wrong?',
      'What does it cost, and what would you use **in practice**?'
    ],
    plain: 'How does a program find out that two things have the same contents, all the way down, without running for ever and without saying yes too easily?',
    expects: [
      'That you ask first what **equal** should mean.',
      'That you tell a **missing** key from a key whose value is `undefined`.',
      'That you know which objects show **no keys** at all, such as dates, maps and sets.',
      'That you remember **pairs** of objects, and can show where a plain list of visited objects fails.',
      'That you know the **cost**, and prefer to compare references where data is never changed in place.'
    ],
    words: [
      ['Identity', 'Being the very same object in memory. This is what `===` checks for objects.'],
      ['Deep equality', 'Two values have the same contents at every level, even if they are different objects.'],
      ['Recursion', 'A function that calls itself, here once for each pair of inner values.'],
      ['SameValueZero', 'The rule by which `Map` and `Set` compare keys: like `===`, but `NaN` equals `NaN`.'],
      ['Prototype', 'The object from which another object takes its methods. It tells a list from a date.'],
      ['Own key', 'A property that lies on the object itself and does not come from its prototype.'],
      ['Enumerable', 'A property that shows up in `Object.keys`. Normal properties are enumerable.'],
      ['Hole', 'An index in an array that was never filled. Reading it gives `undefined`.'],
      ['Internal slot', 'A hidden place inside a built-in object, such as the time in a `Date`. It is not a key.'],
      ['Cycle', 'A path through objects that leads back to where it started.'],
      ['Shared object', 'One object that can be reached in two ways, without any cycle.'],
      ['Call stack', 'The memory in which unfinished function calls wait. It has a limit.'],
      ['Matcher', 'A function of a test library that compares two values, such as `toEqual`.'],
      ['Immutable data', 'Data that is never changed in place. A change always makes a new object.']
    ],
    prereqs: [['equality-coercion', 'what `===`, `Object.is` and identity mean'], ['shallow-deep-copy', 'how nested objects are shared'], ['big-o-basics', 'why a loop inside a loop becomes slow']],
    analogy: {
      title: 'two people and two lists',
      paras: [
        'Petra is the stage manager of a small theatre. After the dress rehearsal Petra writes down what lies on the prop table. The next evening Idris writes a second list. "Is it the same sheet?" is of no use as a question. So they go through them **line by line**: same name? same number?',
        'Some lines need care. "Teacups: unknown" is not the same as no line for teacups. A closed box shows nothing on its lid, so they have to open it and look inside. A bag of loose things has no order, so each thing needs a **partner** of its own in the other bag. And a line that says "see the list itself" would keep them busy until morning, if they did not note down **which two things** they are already comparing.'
      ]
    },
    figures: [
      {
        id: 'same', viewBox: '0 0 720 250', title: 'Two sheets, four lines each',
        desc: 'Two boxes. The list rehearsal has lantern 2, silver key 1, teacup 4 and letter 1. The list tonight has lantern 2, silver key 1, teacup 3 and letter 1. Between them each line is compared: equal, equal, not equal, and the letter is no longer looked at. Below: three equals signs only ask whether it is the same sheet.',
        caption: '`===` asks about the **sheet**. `deepEqual` asks about the **lines**, and stops at the first difference.',
        svg: `${B(12, 36, 250, 170, 'f-blue')}${B(458, 36, 250, 170, 'f-purple')}${T(137, 24, 'rehearsal', 'd-bold d-mid')}${T(583, 24, 'tonight', 'd-bold d-mid')}
          ${[['lantern', 2, 2], ['silver key', 1, 1], ['teacup', 4, 3], ['letter', 1, 1]].map(([n, a, b], i) => { const y = 68 + i * 38; return `${T(32, y, n)}${T(240, y, a, 'd-mono d-end')}${T(478, y, n)}${T(686, y, b, 'd-mono d-end')}${T(360, y, ['same', 'same', 'not the same', 'not looked at'][i], ['d-good', 'd-good', 'd-bad', 'd-faint'][i] + ' d-mid')}`; }).join('')}
          ${T(360, 236, 'rehearsal === tonight is false, whatever the lines say', 'd-dim d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 316', title: 'Six questions, in this order',
        desc: 'Six boxes from top to bottom. One: the same value, or both NaN? If yes, equal. Two: is one of them null or not an object? If yes, not equal. Three: different prototypes? If yes, not equal. Four: is this pair in the memory? If yes, equal so far. Five: is there a difference inside, such as time, entries or length? If yes, not equal. Six: is a key missing, or is the value of a key different? If yes, not equal, otherwise equal.',
        caption: 'The cheap questions come **first**. Only the last two go down a level and ask everything again.',
        svg: `${[['the same value, or both NaN?', 'equal', 1], ['is one of them null, or no object?', 'not equal', 0], ['different prototypes?', 'not equal', 0], ['is this pair already in the memory?', 'equal, so far', 1], ['different inside: time, entries, length?', 'not equal', 0], ['a key missing, or a value different?', 'not equal', 0]].map(([q, a, g], i) => { const y = 10 + i * 46; return `${B(12, y, 400, 34, 'f-grey', `${i + 1}. ${q}`)}${A(`M412 ${y + 17} H536`, g ? '-good' : '-bad')}${T(470, y + 11, 'yes', 'd-dim d-small d-mid')}${B(544, y, 164, 34, g ? 'f-green' : 'f-red', a)}${i < 5 ? A(`M212 ${y + 34} V${y + 44}`) : ''}`; }).join('')}${T(212, 304, 'six times no: equal', 'd-good d-mid')}`
      },
      {
        id: 'hidden', viewBox: '0 0 720 262', title: 'Objects that keep their contents out of sight',
        desc: 'A table. For a Date, a RegExp, a Map, a Set and an object of a class with a private field, Object.keys gives an empty list. The date must be compared by its time, the pattern by source and flags, the map by its entries, the set by its members. The private field cannot be read from outside at all.',
        caption: 'For all five, `Object.keys` returns an **empty list**. A function that only compares keys would call any two dates equal.',
        svg: `${T(128, 24, 'the object', 'd-dim d-mid')}${T(332, 24, 'Object.keys', 'd-dim d-mid')}${T(572, 24, 'what has to be compared', 'd-dim d-mid')}${[['new Date(…)', 'the time', 'f-green'], ['/key/g', 'source and flags', 'f-green'], ['new Map(…)', 'the entries', 'f-green'], ['new Set(…)', 'the members', 'f-green'], ['class with #grams', 'nobody outside can see it', 'f-red']].map(([a, b, k], i) => { const y = 36 + i * 45; return `${B(12, y, 232, 36, 'f-grey', [a, M])}${B(262, y, 140, 36, 'f-yellow', ['[]', M])}${B(436, y, 272, 36, k, b)}`; }).join('')}`
      },
      {
        id: 'pairs', viewBox: '0 0 720 284', title: 'One lantern, used in two acts',
        desc: 'In the rehearsal, act one and act two point to one and the same lantern. There are two versions of tonight. In the first, act two has a teacup, so the right answer is no. In the second, there are two separate but equal lanterns, so the right answer is yes. One Set of visited objects says yes and yes: the first is wrong. One partner per object says no and no: the second is wrong. Remembering all pairs says no and yes: both right.',
        caption: 'There is **no cycle** here, only a shared object. Two of the three memories still give a wrong answer.',
        svg: `${T(130, 24, 'the memory holds', 'd-dim d-mid')}${T(378, 22, 'act 2 tonight: a teacup', 'd-dim d-mid')}${T(596, 22, 'act 2: a second lantern', 'd-dim d-mid')}${T(378, 42, 'right answer: no', 'd-bold d-mid')}${T(596, 42, 'right answer: yes', 'd-bold d-mid')}
          ${[['one Set of visited', 'seen the lantern? fine', 'yes', 0, 'yes', 1], ['one partner each', 'lantern belongs to one', 'no', 1, 'no', 0], ['all pairs', 'this one with that one?', 'no', 1, 'yes', 1]].map(([a, b, c, cg, d, dg], i) => { const y = 56 + i * 74; return `${B(12, y, 236, 60, 'f-grey', [a, 'd-bold'], [b, S])}${B(278, y, 200, 60, cg ? 'f-green' : 'f-red', [c, 'd-bold'], [cg ? 'right' : 'wrong', cg ? 'd-good d-small' : 'd-bad d-small'])}${B(496, y, 200, 60, dg ? 'f-green' : 'f-red', [d, 'd-bold'], [dg ? 'right' : 'wrong', dg ? 'd-good d-small' : 'd-bad d-small'])}`; }).join('')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 212', title: 'Finding partners for 40 props',
        desc: 'Three bars, drawn to scale. Two sets of 40 objects in the same order need 40 tries. The same sets in reverse order need 820 tries. Two maps with the name as key need 40 look-ups.',
        caption: 'A set of objects has no key to look up, so the worst case grows with the **square** of the size. A name as key takes this away.',
        svg: `${[['sets, same order', 40, 'f-green', '40 tries'], ['sets, reverse order', 820, 'f-red', '820 tries'], ['maps, name as key', 40, 'f-green', '40 look-ups']].map(([n, v, k, t], i) => { const y = 24 + i * 58, w = v * 0.55; return `${T(12, y + 23, n)}<rect class="${k}" x="164" y="${y}" width="${w}" height="36" rx="4"/>${T(172 + w, y + 23, t, 'd-bold')}`; }).join('')}${T(12, 200, 'n × (n + 1) ÷ 2 tries in the worst case: 1,000 props need 500,500', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 206', title: 'Comparing two lists that point back to themselves',
      desc: 'Seven frames. Each prop has a property list that points back to its list. The comparison writes down each pair of objects before it goes inside. When it follows the list property of the lantern, it meets the pair of lists again, finds it in the memory, and goes on instead of starting anew. At the teacup the counts differ, and the answer is false.',
      svg: `<g class="step-frame" data-caption="Step 1: deepEqual gets the two lists. They are different objects with the same prototype. Before it looks inside, it writes this pair into the memory.">${fr([['{ show, props }', M]], [['{ show, props }', M]], 'f-blue', [['list + list']], 'write the pair down first')}</g>
        <g class="step-frame" data-caption="Step 2: the key show has the same text on both sides. The key props holds two arrays. They are a new pair, so they are written down too. Both have a length of 4.">${fr([['props', M], ['4 items', S]], [['props', M], ['4 items', S]], 'f-blue', [['list + list'], ['props + props']], 'same length, now go inside')}</g>
        <g class="step-frame" data-caption="Step 3: the first two items are the lanterns. Name and count are the same: lantern and 2 on both sides.">${fr([['lantern', M], ['count: 2', M]], [['lantern', M], ['count: 2', M]], 'f-green', [['list + list'], ['props + props'], ['lantern + lantern']], 'same name, same count', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: each lantern also has a key list, and it leads back to the whole list. This exact pair is in the memory. Its comparison is still running, so the answer is: nothing against it, go on. Without the memory everything would start again from the top.">${fr([['lantern.list', M], ['back to rehearsal', S]], [['lantern.list', M], ['back to tonight', S]], 'f-yellow', [['list + list', 'd-mono d-warn'], ['props + props'], ['lantern + lantern']], 'this pair is known', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the silver keys are the next pair. Name and count are the same, and their key list leads to the known pair again.">${fr([['silver key', M], ['count: 1', M]], [['silver key', M], ['count: 1', M]], 'f-green', [['list + list'], ['props + props'], ['lantern + lantern'], ['key + key']], 'go on with the next item', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the teacups. The name is the same, but the rehearsal had 4 and tonight there are 3. Two different numbers: false.">${fr([['teacup', M], ['count: 4', M]], [['teacup', M], ['count: 3', M]], 'f-red', [['list + list'], ['props + props'], ['lantern + lantern'], ['key + key'], ['teacup + teacup', 'd-mono d-bad']], '4 is not 3', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the false travels up through all waiting calls, and each of them stops at once. The letter is never compared.">${fr([['letter', M], ['not looked at', S]], [['letter', M], ['not looked at', S]], 'f-grey', [['thrown away', 'd-dim']], 'deepEqual returns false', 'd-bad')}</g>`
    }],
    bigPicture: [
      'JavaScript has no built-in answer to "do these two objects have the same contents?". `===` compares objects by **identity**. So there are many functions for it, each with slightly different rules.',
      { figure: 'same' },
      'So the important part of this task is not the recursion. It is a list of small **decisions**: which values are the same, which keys count, and what to do with objects that cannot be looked into.',
      'One rule helps. A wrong **no** is annoying: somebody checks a list again. A wrong **yes** is dangerous: a missing teacup is noticed only on stage. If in doubt, say no.'
    ],
    stepsIntro: ['The complete function stands in the first walk below. It was run in Node.js 26.15.1 beside `isDeepStrictEqual`, which is built into Node. The steps go through it from top to bottom.'],
    steps: [
      {
        title: 'decide what the same value is',
        body: [
          'The first line asks for **identity**: `x === y`. If both sides are the same object, there is nothing more to compare, however large it is.',
          'Then come two special numbers. `NaN === NaN` is `false`. If the weight of a lantern is unknown and stored as `NaN`, a list would not even equal its own copy. So two `NaN` count as the same.',
          'For `0` and `-0` you have a real choice. `===` calls them the same, `Object.is` does not. A `-0` appears when a program mirrors the position of a prop on the middle line of the stage: `-1 * 0`. Nobody would say that this prop has moved. So this guide takes the rule that `Map` and `Set` use for their keys, which the specification calls **SameValueZero**: like `===`, but with `NaN` equal to itself.',
          { callout: { kind: 'warn', paras: ['Say this decision aloud. Node and Vitest tell the two zeros apart, this function does not. Both are defensible.'] } }
        ]
      },
      {
        title: 'send the wrong pairs away early',
        body: [
          { figure: 'order' },
          'If one side is not an object, or is `null`, the answer is now no. `typeof null` is `\'object\'`, so `null` needs a check of its own.',
          'Functions end here as well. A function equals only itself, because two functions with the same text may remember different variables.',
          'Then compare the **prototypes**. This one line tells an array from an object, and an instance of a class `Prop` from a plain object with the same keys. It has a price: an object made with `Object.create(null)` is not equal to `{}`, and neither is an object from an iframe, because each window has its own `Object.prototype`. For plain data you could allow both.'
        ]
      },
      {
        title: 'compare the keys, and not only their values',
        body: [
          'Count the own keys on both sides, then go through the keys of the left one. Their order plays no part.',
          'The classic mistake is to compare only the **values**. Take `{ note: undefined }` and `{ place: undefined }`. Both have one key, and reading `note` from the second object gives `undefined` too. So also ask whether the key **exists** on the other side.',
          'Two more decisions. Keys that are **symbols** are compared, although `Object.keys` leaves them out, because somebody put them there on purpose. Keys that are **not enumerable** are ignored as internal details. Node does the same.',
          'Arrays need no loop of their own, because their indexes are own keys. Only the length has to be compared first: `new Array(2)` and `new Array(3)` both have no keys. This treats **holes** correctly without extra work: `[, 1]` has only the key `1`, while `[undefined, 1]` has two.'
        ]
      },
      {
        title: 'look inside the objects that show no keys',
        body: [
          { figure: 'hidden' },
          'A `Date` keeps its time in an internal slot. Compare `getTime()` with the function `same`, so that two **invalid** dates, whose time is `NaN`, are equal. A `RegExp` is compared by `source` and `flags`.',
          'A pattern with the flag `g` has one more property, `lastIndex`: the place where the next search begins. Node compares it. This function does not, because it is a bookmark and not a part of the pattern.',
          '**Typed arrays** such as `Uint8Array` have their numbers as own keys, so length and keys are enough. An `ArrayBuffer`, a `URL` or a promise shows nothing, and the message of an `Error` is not enumerable.',
          'For all of these the last line of `sameInside` says **no**. Without it, the function would find no keys on both sides and call two different addresses equal. If you need errors or addresses, add a line for them. One gap remains: an instance of a class with a **private field** looks like an empty object. This function calls two of them equal, and so does `isDeepStrictEqual`.'
        ]
      },
      {
        title: 'find a partner in maps and sets',
        body: [
          'A `Map` or `Set` of text or numbers is easy: same size, each key is there, and for a map the values are the same. The order does not count.',
          'It becomes harder when the keys of a map or the members of a set are **objects**. `set.has(prop)` asks for identity, so it does not find an equal lantern that is another object. Take the first object on the left, try each one on the right until one fits, **remove** it from the right side, and go on.',
          { figure: 'cost' },
          'Removing it is important. Otherwise a set with two lanterns and a key would equal a set with one lantern and two keys.',
          'It is also expensive. In a test in Node 26.15.1, two sets of 1,000 small objects took 0.3 ms in the same order and about 80 ms in reverse order. If your data is large, use a name or an id as the key of a map.'
        ]
      },
      {
        title: 'remember pairs, not objects',
        body: [
          'In the theatre program every prop knows its list, and the list knows its props. That is a **cycle**, and a simple recursive function follows it until the call stack is full: `RangeError: Maximum call stack size exceeded`.',
          { stepper: 'walk' },
          'The usual first idea is one `Set` of visited objects: if we have been here, return `true`. It stops the loop, but it gives **wrong answers** even without a cycle.',
          { figure: 'pairs' },
          'One lantern is used in act 1 and act 2. In act 2 it is already "visited", so it is accepted beside a teacup. A second idea, one partner for each object, is wrong in the other direction: the lantern fits two separate copies, and is refused at the second.',
          'What has been compared is always a **pair**. So the memory maps each left object to a `Set` of all its right partners. If a pair is known, the answer is "nothing against it", because its comparison is still running or has gone well.',
          'One trap is left. In the search for a partner in a set, a try may **fail** and the search goes on. The pairs from this try must then be removed again. Otherwise a lantern and a key that were tried once would count as equal at the next meeting. This is the job of `trail`. One thing is left out: the search takes the first partner that fits, as Node does. If members of a set point to each other in cycles, this could in theory be the wrong one.'
        ]
      },
      {
        title: 'know what your function still says differently',
        body: [
                    { table: { title: 'Three ways to ask', head: ['Pair', 'JSON text', 'deepEqual here', 'Node 26'], rows: [['`{a:1, b:2}` and `{b:2, a:1}`', 'no', 'yes', 'yes'], ['`{a: undefined}` and `{}`', 'yes', 'no', 'no'], ['`{a: NaN}` and `{a: null}`', 'yes', 'no', 'no'], ['a date and its ISO text', 'yes', 'no', 'no'], ['two maps with other values', 'yes', 'no', 'no'], ['a list that contains itself', 'throws', 'compares', 'compares'], ['`0` and `-0`', 'yes', 'yes', 'no'], ['patterns, one half used', 'yes', 'yes', 'no'], ['two errors, same message', 'yes', 'no', 'yes'], ['a loop of one, a loop of two', 'throws', 'yes', 'no']], note: 'Run in Node.js 26.15.1. The last four rows are differences from Node that were kept on purpose. For URLs, buffers and boxed values such as `new Number(1)`, Node also looks inside, and this function says no.' } },
          'The first six rows show why `JSON.stringify` is **not** a test for equality. It depends on the order of the keys, changes values without a word, and throws at a cycle.',
          'In the last row, `next` of one list points to itself, and `next` of the other points to a second list that points back. Whatever path you read, you find the same values. So this function says yes, just as it accepts one lantern beside two equal copies. It compares what can be **read**, and not how many objects are behind it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order in an interview' },
      { ordered: ['Ask: which types, are cycles possible, and are `0` and `-0` the same?', 'Write the cheap questions: identity, `NaN`, `null`, prototypes.', 'Compare own keys: does it exist, and is it the same?', 'Look inside the kinds you know, and say no to the others.', 'Add the memory of pairs, and show the lantern in two acts.', 'Name the cost, and what you would use in practice.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: when to compare references, what deep or shared data does, which ready-made function to take, and what equal means for your own things.',
    staffPoints: [
      { title: 'In a user interface, compare references', body: [
        'React compares state, props of a `memo` component and dependencies with `Object.is`. This takes one step, however large the object is. It works when nobody changes data in place, because then the same object means "nothing changed".',
        { callout: { kind: 'staff', paras: ['The documentation of `memo` warns against deep comparisons unless the data has a known, limited depth, because they can become very slow. If a component renders too often, I look for the place that makes a new object with the same contents each time, and repair that. A deep comparison would only hide it.'] } }
      ] },
      { title: 'Depth and sharing are two different dangers', body: [
        'In a test in Node 26.15.1 this function managed a chain of about 2,300 nested objects and then threw a `RangeError`. The built-in function gave up at about 900, and Lodash at about 1,600. These were first calls in a fresh process. In code that has run often the limit can be higher, so do not count on a number. Data from a stranger may be that deep.',
        { callout: { kind: 'version', paras: ['Data can also be **shared** at each level: two keys that point to one and the same object, and so on for 20 levels. Without a memory this means 2,097,151 comparisons. The memory of pairs looks inside only once for each level. In Node 26.15.1, `isDeepStrictEqual` first tries without a memory and adds one only if the stack overflows. It took 0.13 seconds for 20 such levels and 3 seconds for 24. Later versions may behave differently.'] } }
      ] },
      { title: 'Take a ready-made function, and know its rules', body: [
        'On a server, use `isDeepStrictEqual` from `node:util`. In tests, use the matcher of your library, because it also shows **what** differs. In Vitest, `toEqual` ignores keys with the value `undefined`, holes and the class of an object. `toStrictEqual` checks all three.',
        'In the browser there is no built-in function. A small library is a better choice than your own code, if you know its rules: `fast-deep-equal` 3.1.3, for example, overflows the stack at a cycle. Write your own if you need other rules, with a test for each decision.'
      ] },
      { title: 'Say what equal means for your thing', body: [
        'Petra wants to know **which** props are missing. A general function answers "false" and leaves the search to Petra. A small function that knows props can compare name and count, ignore the rest, and return the names of what has changed.',
        'If you need this question often, change the data: give each list a version number that rises with every change, or let the server send an `ETag`. Then two short texts are compared, instead of two trees.'
      ] }
    ],
    walks: [
      { label: 'deep-equal.js: the complete function', lang: 'js', code: `// deep-equal.js: the same contents, all the way down
const isObject = v => typeof v === 'object' && v !== null;
const kindOf = v => Object.prototype.toString.call(v).slice(8, -1);
const hasKey = (o, k) => Object.prototype.propertyIsEnumerable.call(o, k);
const keysOf = o => [
  ...Object.keys(o),
  ...Object.getOwnPropertySymbols(o).filter(k => hasKey(o, k))
];

export function deepEqual(a, b) {
  const partners = new Map(); // left object -> Set of right objects it was paired with
  const trail = [];           // the same pairs in order, to undo a failed try

  function same(x, y) {
    if (x === y || (Number.isNaN(x) && Number.isNaN(y))) return true;
    if (!isObject(x) || !isObject(y)) return false;
    if (Object.getPrototypeOf(x) !== Object.getPrototypeOf(y)) return false;

    const known = partners.get(x) ?? new Set();
    if (known.has(y)) return true;
    partners.set(x, known.add(y));
    trail.push([known, y]);

    if (!sameInside(x, y)) return false;
    const keys = keysOf(x);
    return keys.length === keysOf(y).length
      && keys.every(k => hasKey(y, k) && same(x[k], y[k]));
  }

  // What an object holds apart from its keys.
  function sameInside(x, y) {
    const kind = kindOf(x);
    if (kind !== kindOf(y)) return false;
    if (kind === 'Object') return true;
    if (kind === 'Date') return same(x.getTime(), y.getTime());
    if (kind === 'RegExp') return x.source === y.source && x.flags === y.flags;
    if (kind === 'Set') return x.size === y.size
      && [...x].every(v => isObject(v) || y.has(v))
      && pairUp([...x].filter(isObject), [...y].filter(isObject));
    if (kind === 'Map') return x.size === y.size
      && [...x].every(([k, v]) => isObject(k) || (y.has(k) && same(v, y.get(k))))
      && pairUp([...x].filter(([k]) => isObject(k)), [...y].filter(([k]) => isObject(k)));
    if (kind === 'Array' || (ArrayBuffer.isView(x) && kind !== 'DataView')) return x.length === y.length;
    return false; // a kind that this function cannot look into
  }

  // Each item on the left needs a partner of its own on the right, in any order.
  function pairUp(left, right) {
    return left.every(item => {
      const at = right.findIndex(other => {
        const mark = trail.length;
        if (same(item, other)) return true;
        while (trail.length > mark) {
          const [known, y] = trail.pop();
          known.delete(y);
        }
        return false;
      });
      if (at !== -1) right.splice(at, 1);
      return at !== -1;
    });
  }

  return same(a, b);
}`, notes: [
        '`same` asks the six questions from the figure. `partners.get(x) ?? new Set()` gives the right objects with which `x` was paired before. The pair is stored **before** the function goes inside, or a cycle would never find it.',
        '`hasKey` answers two questions with one call: `propertyIsEnumerable` is `true` only if the key lies on the object itself **and** is enumerable.',
        '`sameInside` compares what the keys do not show. Its last line returns `false` for each kind that it does not know.',
        'In a map, an entry whose key is an object is compared as an array of two: key and value. So `pairUp` works for maps and sets alike. A failed try is undone with `trail`: everything that was added after `mark` is removed again.'
      ] },
      { label: 'deep-equal.test.js: beside the answers of Node', lang: 'js', code: `// deep-equal.test.js: our answers beside those of Node
import test from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { deepEqual } from './deep-equal.js';

const loop = () => { const list = { props: [{ name: 'lantern' }] }; list.props[0].list = list; return list; };
const lantern = { name: 'lantern' };
const key = { name: 'key' };
const used = Object.assign(/key/g, { lastIndex: 3 });

const agree = [
  ['key order', { name: 'key', count: 1 }, { count: 1, name: 'key' }, true],
  ['undefined is not missing', { note: undefined }, {}, false],
  ['a hole is not undefined', [, 1], [undefined, 1], false],
  ['array and object', [], {}, false],
  ['null and object', null, {}, false],
  ['NaN', { grams: NaN }, { grams: NaN }, true],
  ['dates', new Date(5), new Date(6), false],
  ['invalid dates', new Date('?'), new Date('soon'), true],
  ['map values', new Map([['key', { count: 1 }]]), new Map([['key', { count: 1 }]]), true],
  ['objects in a set', new Set([{ n: 1 }, { n: 2 }]), new Set([{ n: 2 }, { n: 1 }]), true],
  ['each needs its own partner', new Set([{ n: 1 }, { n: 1 }, { n: 2 }]), new Set([{ n: 1 }, { n: 2 }, { n: 2 }]), false],
  ['two loops', loop(), loop(), true],
  ['one lantern, two copies', [lantern, lantern], [{ name: 'lantern' }, { name: 'lantern' }], true],
  ['one lantern, two things', [lantern, lantern], [{ name: 'lantern' }, { name: 'key' }], false],
  ['a failed try is forgotten', [new Set([lantern, { name: 'key' }]), lantern], [new Set([key, { name: 'lantern' }]), key], false]
];
const onPurpose = [
  ['the two zeros', 0, -0, true],
  ['a pattern that was used', used, /key/g, true],
  ['errors', new Error('lost'), new Error('lost'), false]
];

for (const [name, a, b, expected] of [...agree, ...onPurpose]) {
  test(name, () => {
    assert.equal(deepEqual(a, b), expected);
    assert.equal(deepEqual(b, a), expected);
    const node = onPurpose.some(row => row[0] === name) ? !expected : expected;
    assert.equal(isDeepStrictEqual(a, b), node);
  });
}`, notes: [
        'Run it with `node --test`. All 18 tests passed in Node.js 26.15.1.',
        'Each pair is compared in both directions. `deepEqual(a, b)` and `deepEqual(b, a)` must never disagree.',
        'The second list is the important one. It writes down on **purpose** where we differ from Node. If a colleague "repairs" one of these cases, a test says so.',
        'A function that does not remove used partners fails at "each needs its own partner". One that keeps the pairs of a failed try fails at the last row of `agree`.'
      ] },
      { label: 'memories.js: why pairs are needed', lang: 'js', code: `// memories.js: three ways to remember, and two of them are wrong
import { deepEqual } from './deep-equal.js';

const compare = memory => function same(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  const known = memory(a, b);
  if (known !== undefined) return known;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length
    && keys.every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
};

function oneSet() {
  const visited = new Set();
  return a => { if (visited.has(a)) return true; visited.add(a); };
}
function onePartner() {
  const partner = new Map();
  return (a, b) => { if (partner.has(a)) return partner.get(a) === b; partner.set(a, b); };
}

const lantern = { name: 'lantern' };
const rehearsal = { act1: lantern, act2: lantern };
const swapped = { act1: { name: 'lantern' }, act2: { name: 'teacup' } };
const copies = { act1: { name: 'lantern' }, act2: { name: 'lantern' } };

console.log('one Set     ', compare(oneSet())(rehearsal, swapped), compare(oneSet())(rehearsal, copies));
console.log('one partner ', compare(onePartner())(rehearsal, swapped), compare(onePartner())(rehearsal, copies));
console.log('all pairs   ', deepEqual(rehearsal, swapped), deepEqual(rehearsal, copies));`, notes: [
        'Both wrong versions use the same function `compare`. Only the memory is different.',
        'The output is `true true` for the one `Set`, `false false` for the one partner, and `false true` for all pairs. The right answers are `false` and then `true`.',
        'Both wrong versions pass a test with a simple cycle such as `list.self = list`. The test that finds the mistake needs an object that is used **twice**.'
      ] },
      { label: 'tonight.js: the check before the show', lang: 'js', code: `// tonight.js: is everything on the table again?
import { deepEqual } from './deep-equal.js';

function propList(teacups) {
  const list = {
    show: 'The Winter Key',
    checked: new Date('2027-02-19T17:30:00Z'),
    props: [
      { name: 'lantern', count: 2 },
      { name: 'silver key', count: 1 },
      { name: 'teacup', count: teacups },
      { name: 'letter', count: 1 }
    ]
  };
  for (const prop of list.props) prop.list = list; // each prop knows its list
  return list;
}

const rehearsal = propList(4);
const tonight = propList(3);

console.log(rehearsal === propList(4), deepEqual(rehearsal, propList(4)));
console.log(deepEqual(rehearsal, tonight));

// Which props changed? Look each one up by its name, and compare the fields that count.
const before = new Map(rehearsal.props.map(p => [p.name, p]));
for (const { name, count } of tonight.props) {
  const was = before.get(name)?.count;
  if (was !== count) console.log(\`\${name}: \${was} at the rehearsal, \${count} tonight\`);
}`, notes: [
        'It prints `false true`, then `false`, and then `teacup: 4 at the rehearsal, 3 tonight`.',
        'Two calls of `propList(4)` make two objects, and `deepEqual` finds them equal in spite of the cycle.',
        'The second part is what Petra really needs. It looks up each prop by name, so there is no search for partners, and it compares only the fields that count.',
        'It would not notice a prop that is on the old list and missing tonight. For this you would go through the old list as well.'
      ] }
    ],
    demos: [
      {
        title: 'Three judges, one pair',
        intro: 'Choose a value for each side. Three judges look at them: `===`, the text from `JSON.stringify`, and the `deepEqual` of this guide, which really runs here.',
        markup: `<div class="demo-controls"><label>Left <select class="dq-left"></select></label><label>Right <select class="dq-right"></select></label><button type="button" class="dq-swap">Swap the sides</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Judge</th><th scope="col">Answer</th></tr></thead><tbody class="dq-rows"></tbody></table></div><p class="demo-readout dq-read" aria-live="polite"></p>`,
        css: '.dq-rows td{font-weight:700}.dq-rows .is-yes{color:#4ade80}.dq-rows .is-no{color:#f87171}:root[data-theme="light"] .dq-rows .is-yes{color:#15803d}:root[data-theme="light"] .dq-rows .is-no{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const isObject = v => typeof v === 'object' && v !== null, kindOf = v => Object.prototype.toString.call(v).slice(8, -1);
          const hasKey = (o, k) => Object.prototype.propertyIsEnumerable.call(o, k), keysOf = o => [...Object.keys(o), ...Object.getOwnPropertySymbols(o).filter(k => hasKey(o, k))];
          function deepEqual(a, b) {
            const partners = new Map(), trail = [];
            function same(x, y) {
              if (x === y || (Number.isNaN(x) && Number.isNaN(y))) return true;
              if (!isObject(x) || !isObject(y)) return false;
              if (Object.getPrototypeOf(x) !== Object.getPrototypeOf(y)) return false;
              const known = partners.get(x) ?? new Set(); if (known.has(y)) return true;
              partners.set(x, known.add(y)); trail.push([known, y]);
              if (!sameInside(x, y)) return false;
              const keys = keysOf(x); return keys.length === keysOf(y).length && keys.every(k => hasKey(y, k) && same(x[k], y[k]));
            }
            function sameInside(x, y) {
              const kind = kindOf(x); if (kind !== kindOf(y)) return false; if (kind === 'Object') return true;
              if (kind === 'Date') return same(x.getTime(), y.getTime());
              if (kind === 'Set') return x.size === y.size && [...x].every(v => isObject(v) || y.has(v)) && pairUp([...x].filter(isObject), [...y].filter(isObject));
              if (kind === 'Map') return x.size === y.size && [...x].every(([k, v]) => isObject(k) || (y.has(k) && same(v, y.get(k)))) && pairUp([...x].filter(([k]) => isObject(k)), [...y].filter(([k]) => isObject(k)));
              return kind === 'Array' && x.length === y.length;
            }
            function pairUp(left, right) {
              return left.every(item => {
                const at = right.findIndex(other => { const mark = trail.length; if (same(item, other)) return true; while (trail.length > mark) { const [known, y] = trail.pop(); known.delete(y); } return false; });
                if (at !== -1) right.splice(at, 1); return at !== -1;
              });
            }
            return same(a, b);
          }
          const loop = () => { const l = { show: 'The Winter Key' }; l.self = l; return l; };
          const values = [
            ['{ name: "teacup", count: 4 }', () => ({ name: 'teacup', count: 4 })], ['{ count: 4, name: "teacup" }', () => ({ count: 4, name: 'teacup' })],
            ['{ name: "teacup", count: 4, note: undefined }', () => ({ name: 'teacup', count: 4, note: undefined })], ['{ name: "teacup", count: 3 }', () => ({ name: 'teacup', count: 3 })],
            ['{ grams: NaN }', () => ({ grams: NaN })], ['{ grams: null }', () => ({ grams: null })], ['0', () => 0], ['-0', () => -0],
            ['new Date(0)', () => new Date(0)], ['new Date(0).toISOString()', () => new Date(0).toISOString()], ['{}', () => ({})], ['[]', () => []],
            ['new Map([["key", 1]])', () => new Map([['key', 1]])], ['new Map([["key", 2]])', () => new Map([['key', 2]])],
            ['new Set([{ n: 1 }, { n: 2 }])', () => new Set([{ n: 1 }, { n: 2 }])], ['new Set([{ n: 2 }, { n: 1 }])', () => new Set([{ n: 2 }, { n: 1 }])],
            ['[ , 1] with a hole', () => [, 1]], ['[undefined, 1]', () => [undefined, 1]], ['a list that contains itself', loop]
          ];
          for (const s of ['.dq-left', '.dq-right']) G.put($(s), values.map(([t], i) => G.el('option', { value: String(i) }, t)));
          $('.dq-right').value = '1';
          function draw() {
            const a = values[$('.dq-left').value][1](), b = values[$('.dq-right').value][1]();
            let text; try { text = JSON.stringify(a) === JSON.stringify(b); } catch (e) { text = e.name; }
            const deep = deepEqual(a, b), say = v => v === true ? 'yes' : v === false ? 'no' : 'throws a ' + v;
            G.put($('.dq-rows'), [['===', a === b], ['JSON text', text], ['deepEqual', deep]].map(([n, v]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', { class: v === true ? 'is-yes' : 'is-no' }, say(v)))));
            G.put($('.dq-read'), typeof text !== 'boolean' ? 'JSON cannot write down an object that contains itself. deepEqual says ' + say(deep) + '.' : text === deep ? 'The text and deepEqual agree on this pair: ' + say(deep) + '.' : text ? 'The text says yes, although the contents differ. A wrong yes hides a mistake.' : 'The text says no, although the contents are the same. Only the order of writing differs.');
          }
          $('.dq-swap').addEventListener('click', () => { const l = $('.dq-left').value; $('.dq-left').value = $('.dq-right').value; $('.dq-right').value = l; draw(); });
          $('.dq-left').addEventListener('change', draw); $('.dq-right').addEventListener('change', draw); draw();
        },
        read: 'The program builds two fresh values each time, even if you choose the same line twice. So `===` says yes only for text and numbers. Try the date beside its text, or the two maps: the JSON text says yes.'
      },
      {
        title: 'Which memory gives the right answer?',
        intro: 'The same comparison runs with four kinds of memory. Choose the data and the memory, and look at the pairs that it visits.',
        markup: `<div class="demo-controls"><label>Data <select class="dm-data"><option value="swap">one lantern beside a lantern and a teacup</option><option value="copies">one lantern beside two equal lanterns</option><option value="loop">two lists, props point back to them</option></select></label><label>Memory <select class="dm-mem"><option value="none">none</option><option value="set">one Set of visited objects</option><option value="one">one partner for each object</option><option value="pairs">all pairs</option></select></label></div>
          <div class="demo-stage"><ol class="dm-log"></ol><p>Answer: <strong class="dm-ans"></strong></p></div><p class="demo-readout dm-read" aria-live="polite"></p>`,
        css: '.dm-log{margin:0;padding-left:1.6em;font-family:ui-monospace,monospace;font-size:.9em}.dm-ans.is-bad{color:#f87171}:root[data-theme="light"] .dm-ans.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), lantern = () => ({ name: 'lantern' });
          const data = {
            swap: () => { const l = lantern(); return [{ act1: l, act2: l }, { act1: lantern(), act2: { name: 'teacup' } }, false]; },
            copies: () => { const l = lantern(); return [{ act1: l, act2: l }, { act1: lantern(), act2: lantern() }, true]; },
            loop: () => { const make = () => { const l = { props: [lantern()] }; l.props[0].list = l; return l; }; return [make(), make(), true]; }
          };
          function memoryOf(kind) {
            if (kind === 'set') { const v = new Set(); return a => { if (v.has(a)) return true; v.add(a); }; }
            if (kind === 'one') { const m = new Map(); return (a, b) => { if (m.has(a)) return m.get(a) === b; m.set(a, b); }; }
            if (kind === 'pairs') { const m = new Map(); return (a, b) => { const k = m.get(a) ?? new Set(); if (k.has(b)) return true; m.set(a, k.add(b)); }; }
            return () => undefined;
          }
          function draw() {
            const [a, b, right] = data[$('.dm-data').value](), memory = memoryOf($('.dm-mem').value), log = []; let calls = 0, answer;
            function same(x, y, path) {
              if (Object.is(x, y)) return true;
              if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) return false;
              calls++; const known = memory(x, y); if (log.length < 8) log.push(path + (known === undefined ? ': look inside' : ': answered from the memory, ' + (known ? 'yes' : 'no')));
              if (known !== undefined) return known;
              const keys = Object.keys(x); return keys.length === Object.keys(y).length && keys.every(k => Object.hasOwn(y, k) && same(x[k], y[k], path + '.' + k));
            }
            try { answer = same(a, b, 'list'); } catch (e) { answer = e.name; }
            G.put($('.dm-log'), log.map(t => G.el('li', {}, t)));
            const ok = answer === right, name = answer === true ? 'yes' : answer === false ? 'no' : answer;
            G.put($('.dm-ans'), name); $('.dm-ans').classList.toggle('is-bad', !ok);
            G.put($('.dm-read'), typeof answer === 'string' ? 'The comparison went round in a circle until the call stack was full. Only the first 8 pairs are shown.' : ok ? 'Right. ' + calls + ' pairs of objects were met.' : 'Wrong. The right answer is ' + (right ? 'yes' : 'no') + '.');
          }
          $('.dm-data').addEventListener('change', draw); $('.dm-mem').addEventListener('change', draw); draw();
        },
        read: 'Without a memory, only the list that points back to itself fails. Each of the two short memories repairs that, and breaks one of the other two cases. Only the memory of all pairs is right three times. Here the memory never has to be undone, because there are no sets.'
      }
    ],
    mistakes: [
      { wrong: '`JSON.stringify(a) === JSON.stringify(b)` is a simple deep comparison.', right: 'It says no when only the order of keys differs, and yes for any two maps. It throws at a cycle.' },
      { wrong: 'Both objects have the same number of keys, and all values are the same, so they are equal.', right: 'Reading a missing key gives `undefined`. Ask also whether the key exists on the other side.' },
      { wrong: 'A `Date` is an object, so comparing its keys is enough.', right: 'It has no keys, so any two dates would be equal. Compare `getTime()`.' },
      { wrong: 'A `Set` of visited objects protects against cycles, so the function is correct.', right: 'It stops the loop, but accepts a lantern beside a teacup if the lantern was met before. Remember pairs.' },
      { wrong: 'For sets I check the size and call `has` for each member.', right: '`has` compares objects by identity. They need a search for a partner, and each partner may be used only once.' },
      { wrong: 'If the function meets a type it does not know, it compares the keys.', right: 'Many built-in objects show no keys. Two different addresses would be equal. Say no.' },
      { wrong: 'My component renders too often, so I compare its props deeply.', right: 'This walks through all the data at each render. Keep the same object when nothing has changed.' }
    ],
    say: [
      'First I would ask what equal should mean: which types, whether cycles can occur, and whether zero and minus zero are the same. Then I start with the cheap questions: identity, NaN, null, and different prototypes.',
      'For objects I compare the number of own keys, and for each key I ask whether it exists on the other side and whether its value is the same. Dates, patterns, maps and sets show no keys, so I compare their contents. For a kind that I cannot look into I return false, because a wrong yes is worse than a wrong no.',
      'Against cycles I remember pairs, before I go inside. One set of visited objects is not enough: if the same lantern is used in two acts, the second meeting would be accepted without a look. In sets of objects each member needs a partner of its own, which costs n squared in the worst case.',
      'In practice I use isDeepStrictEqual in Node and the strict matcher in tests. In React I compare references, which is enough with immutable updates.'
    ],
    follow: [
      ['Why not use a `WeakMap` for the memory?', 'You can, but it brings nothing here. The memory is created inside `deepEqual` and can be collected as soon as the function has returned. A `WeakMap` is useful when a memory lives **longer** than the objects in it. Keeping results between calls would be a cache that becomes wrong as soon as somebody changes an object.'],
      ['Could you compare two hashes instead?', 'Yes, if both sides already have one, for example an `ETag` from the server. To calculate a hash you walk through the whole object, in a fixed order of keys, with rules for dates and maps. This cannot stop at the first difference.'],
      ['How would you report where the difference is?', 'I would pass the path along, such as `props`, `2`, `count`, and return it with both values instead of `false`. In sets this is harder, because there is no single place where a member "should" have been. I would take the output of a test library before writing my own.'],
      ['Is `toEqual` in my tests strict enough?', 'It depends on the thing. In Vitest, `toEqual` treats `{ note: undefined }` and `{}` as equal, ignores holes, and accepts a plain object in place of a class instance. For the answer of a server, a missing key may be the mistake that I am looking for. There I use `toStrictEqual`.'],
      ['How do you avoid the stack limit?', 'I would first ask whether such data can occur. If it can, I keep a list of pairs still to compare, take one, and add its children to the list. Objects in sets do not fit into this well, because their comparison has to finish before the search can go on. A limit on the depth, with a clear error message, is often the better answer.']
    ],
    quiz: [
      ['What does this `deepEqual` say to `[undefined]` and `new Array(1)`?', 'No. Both have the length 1, but the second has a hole and no key.'],
      ['`new Set([lantern])` and `new Set([{ ...lantern }])`: does `has` find the partner?', 'No, because `has` asks for identity, and the copy is another object. The function has to compare the members one by one.'],
      ['Two lists hold 40 props each, as sets of objects in reverse order. How many tries are needed?', '820. The first prop needs 40 tries, the second 39, and so on.'],
      ['Why must the pair be stored before the function looks inside?', 'If the pair were stored only afterwards, a cycle would come back to it, not find it, and start again.'],
      ['`deepEqual(new URL(\'https://a.example\'), new URL(\'https://b.example\'))`: what would happen without the last line of `sameInside`?', 'It would say yes. Both objects have the same prototype and no own keys.'],
      ['A search for a partner tried a lantern beside a key, failed, and went on. What must happen with this pair?', 'It must be removed from the memory. If it stayed, the lantern and the key would count as equal the next time they meet.'],
      ['Two instances of a class with a private field `#grams`, 200 and 900. Are they equal?', 'This function says yes, and so does `isDeepStrictEqual`. Give such a class an `equals` method of its own.']
    ],
    takeaways: [
      'Equality is a list of decisions. Say each one, above all for `NaN`, for `0` and `-0`, and for `undefined`.',
      'Ask the cheap questions first: identity, no object, prototypes.',
      'A missing key is not the same as a key with the value `undefined`.',
      'Dates, patterns, maps and sets show no keys, so compare what is inside them.',
      'Say no to kinds that you cannot look into. A wrong yes is worse than a wrong no.',
      'Remember pairs of objects, before going inside, and forget the pairs of a failed try.',
      'Sets of objects cost up to n × (n + 1) ÷ 2 tries. An id as key avoids this.',
      'In practice take `isDeepStrictEqual` or a strict matcher, and compare references where data is immutable.'
    ],
    related: ['equality-coercion', 'shallow-deep-copy', 'deep-clone-full', 'prototypes-classes', 'test-what'],
    staff: [
      'Compare references in the interface, and repair the place that makes equal objects anew.',
      'Test deep data and shared data separately: one fills the stack, the other multiplies the work.',
      'Prefer a ready-made function, and write down the rules in which yours differs.',
      'Give data a version or an id, so that no tree has to be compared.'
    ],
    sources: [
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['ECMAScript specification: SameValueZero', 'https://tc39.es/ecma262/multipage/abstract-operations.html#sec-samevaluezero'],
      ['Node.js: util.isDeepStrictEqual', 'https://nodejs.org/api/util.html#utilisdeepstrictequalval1-val2-options'],
      ['Node.js: assert.deepStrictEqual and its comparison details', 'https://nodejs.org/api/assert.html#assertdeepstrictequalactual-expected-message'],
      ['Vitest: toEqual and toStrictEqual', 'https://vitest.dev/api/expect.html#tostrictequal'],
      ['React: memo, with the warning about deep comparisons', 'https://react.dev/reference/react/memo']
    ],
    portal: {
      good: [
        'Ask cheap questions first (identity, `NaN`, `null`, prototypes), then compare inside (time, entries, members) and own keys, with "does the key exist?" as a question of its own.',
        'Remember **pairs** of objects against cycles. One `Set` of visited objects accepts a lantern beside a teacup. In React, compare references instead.'
      ],
      code: { lang: 'js', tags: ['javascript', 'algorithms', 'recursion', 'equality'], src: "import { isDeepStrictEqual } from 'node:util';\n\nisDeepStrictEqual({ name: 'key', count: 1 }, { count: 1, name: 'key' }); // true\nisDeepStrictEqual({ note: undefined }, {});                              // false\nisDeepStrictEqual(0, -0);                                                // false" }
    }
  });
})();
