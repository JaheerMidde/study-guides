(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Time axis for the support figure: 82 units for one year, 2019 starts at x = 36.
  const Y = year => 36 + (year - 2019) * 82;
  // One stepper frame: four chairs, and the counter in two versions.
  const chairs = ['cornet', 'horn', 'drums', 'tuba'];
  const fr = (time, got, plain, flag, line, note, k = 'd-dim') => `${T(12, 24, time, 'd-dim')}
    ${chairs.map((n, i) => `${B(12 + i * 106, 38, 98, 58, got.includes(i) ? 'f-green' : 'f-grey', got.includes(i) ? ['ready', 'd-bold'] : ['no answer', S])}${T(61 + i * 106, 116, n, 'd-dim d-small d-mid')}`).join('')}
    ${T(507, 24, 'without a flag', 'd-dim d-small d-mid')}${T(643, 24, 'with a flag', 'd-dim d-small d-mid')}
    ${B(452, 38, 110, 58, plain <= 0 ? 'f-red' : 'f-blue', [String(plain), 'd-title'])}${B(588, 38, 110, 58, flag === 0 ? 'f-green' : 'f-blue', [String(flag), 'd-title'])}${T(575, 116, 'open answers', 'd-dim d-small d-mid')}
    ${T(360, 150, line, 'd-mono d-mid')}${T(360, 176, note, k + ' d-mid')}`;

  registerGuide('promise-all-allsettled-polyfills', {
    schema: 2,
    id: 'promise-all-allsettled-polyfills', track: 'vanilla', order: 6, level: 'Medium',
    title: 'Promise.all and Promise.allSettled polyfills',
    concepts: ['async', 'promises', 'polyfills'],
    verified: '2026-12-25',
    goal: 'Before a concert, the conductor of a brass band asks every player whether they are ready. The tablet on the music desk is so old that it does not know `Promise.allSettled`. By the end of this guide you will be able to write both functions as the specification describes them, and not only as an interview answer: with the right constructor, with one look at `resolve`, with a list that is closed after an accident, and with a counter that nobody can fool. You will also know how to install them, how to prove them, and why you will probably not need them.',
    question: ['Promise.all and Promise.allSettled polyfills.'],
    ask: [
      'Implement **`Promise.all`** and **`Promise.allSettled`** as real polyfills.',
      'What is **`this`** in a static method, and why does it matter for subclasses?',
      'What happens if a `then` calls back **twice**?',
      'How do you **install** a polyfill without disturbing the page, and when is one still needed?'
    ],
    plain: 'You know how to write a function that waits for several promises. Now write one that can take the place of the built-in, so that no program notices the difference.',
    expects: [
      'That you make the new promise with **`this`**, and not with the word `Promise`.',
      'That you know which faults are **thrown** and which ones **reject** the promise.',
      'That you know when the **iterator must be closed**, and that `for...of` does it for you.',
      'That each item counts **once**, also when its `then` calls back twice.',
      'That you test the result **beside the built-in**, and say honestly where the two differ.'
    ],
    words: [
      ['Polyfill', 'Code that adds a missing standard function and behaves like the real one.'],
      ['Receiver', 'The object before the dot in a call. Inside the function it is `this`.'],
      ['Static method', 'A method of the class itself, such as `Promise.all`, and not of a single promise.'],
      ['Subclass', 'A class made with `extends`. It inherits the static methods too.'],
      ['Capability', 'The word of the specification for three things together: a promise, its `resolve` and its `reject`.'],
      ['Executor', 'The function that you give to `new Promise`. It receives `resolve` and `reject`.'],
      ['Iterator', 'The object that hands out a list piece by piece with `next()`.'],
      ['Closing an iterator', 'Calling its `return()` method, so that it can tidy up when you stop too early.'],
      ['Thenable', 'An object with a `then` method. It need not follow the rules of promises.'],
      ['Settled', 'Fulfilled or rejected, and never changing again.'],
      ['Property descriptor', 'The settings of a property: its value, and whether it is writable, enumerable and configurable.'],
      ['Test262', 'The official collection of tests for JavaScript engines.'],
      ['core-js', 'The best-known collection of polyfills for JavaScript.'],
      ['Baseline', 'A label for how long a feature has worked in all the big browsers.']
    ],
    prereqs: [['promise-combinators', 'what the four combinators do, and a first `promiseAll`'], ['this-rules', 'how the call decides what `this` is'], ['array-flat-polyfill', 'a smaller polyfill, and why the name `flat` was chosen']],
    analogy: {
      title: 'the roll call before the concert',
      paras: [
        'Agnes conducts a brass band. Ten minutes before the concert, Agnes goes along the row with a list and asks each player: "Ready?" Each chair on the plan gets its answer, whoever shouts first. Sometimes one "no" is enough, and nobody goes on stage (`all`). Sometimes Agnes wants a card for every chair, with "ready" or with the reason why not (`allSettled`).',
        'A simple list works on a quiet evening. A good one also works with a drummer who shouts "Ready! Ready!" in one breath. Whoever counts **shouts** thinks that two players have answered, and begins without the tuba. Whoever ticks off **chairs** does not. And if Agnes is called away in the middle of the row, the list is closed and put back. A polyfill is the good list. You notice the difference only when something goes wrong.'
      ]
    },
    figures: [
      {
        id: 'cards', viewBox: '0 0 720 264', title: 'One row, two questions',
        desc: 'Four chairs: cornet, ready after 200 milliseconds; horn, valve stuck after 400; drums, ready after 500; tuba, ready after 800. Below, all: the promise rejects after 400 milliseconds with the reason valve stuck. Below that, allSettled: after 800 milliseconds it is fulfilled with four objects. Three have the keys status and value, the one of the horn has the keys status and reason.',
        caption: '`all` gives one result for the row. `allSettled` gives **one object per chair**, with `value` or with `reason`, never with both.',
        svg: `${[['cornet', '200 ms', 'ready', 'f-green'], ['horn', '400 ms', 'valve stuck', 'f-red'], ['drums', '500 ms', 'ready', 'f-green'], ['tuba', '800 ms', 'ready', 'f-green']].map(([n, t, v, k], i) => `${B(12 + i * 176, 12, 164, 58, k, [n + ', ' + t, 'd-bold'], [v, S])}${A(`M${94 + i * 176} 174 V188`, k === 'f-red' ? '-bad' : '-good')}${B(12 + i * 176, 192, 164, 62, k, [k === 'f-red' ? 'status: rejected' : 'status: fulfilled', 'd-mono d-small'], [k === 'f-red' ? 'reason: valve stuck' : 'value: ready', 'd-mono d-small'])}`).join('')}
          ${T(12, 102, 'all', 'd-mono d-bold')}${T(110, 102, 'rejects at 400 ms with "valve stuck", and says nothing about the others', 'd-bad')}${L('M12 122 H708', 'd-line d-dash')}${T(12, 154, 'allSettled', 'd-mono d-bold')}${T(110, 154, 'is fulfilled at 800 ms with four objects', 'd-good')}`
      },
      {
        id: 'receiver', viewBox: '0 0 720 216', title: 'What is before the dot?',
        desc: 'Three calls. Promise.all of row: this is Promise, and the result is a Promise. RollCall.all of row: this is RollCall, and the result is a RollCall with its own methods. The bare call all of row after taking the function out of Promise: this is undefined, and a TypeError is thrown at once.',
        caption: 'The object before the dot decides **which kind of promise** comes out. That is why a polyfill must not write `new Promise`.',
        svg: `${T(120, 22, 'the call', 'd-dim d-mid')}${T(360, 22, 'this', 'd-mono d-dim d-mid')}${T(594, 22, 'the result', 'd-dim d-mid')}
          ${[['Promise.all(row)', 'Promise', ['a Promise', 'd-text'], 'f-green', '-good'], ['RollCall.all(row)', 'RollCall', ['a RollCall', 'd-text'], 'f-green', '-good'], ['all(row)', 'undefined', ['throws a TypeError at once', 'd-text'], 'f-red', '-bad']].map(([a, b, c, k, arrow], i) => { const y = 36 + i * 60; return `${B(12, y, 216, 44, 'f-grey', [a, M])}${A(`M228 ${y + 22} H278`)}${B(286, y, 148, 44, k === 'f-red' ? 'f-red' : 'f-blue', [b, M])}${A(`M434 ${y + 22} H472`, arrow)}${B(480, y, 228, 44, k, c)}`; }).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 340', title: 'Five stations, and what a fault does at each',
        desc: 'Five stations from top to bottom. One, make a new promise with this: a fault is thrown at the caller, because there is no promise yet that could reject. Two, read resolve once: the promise rejects. Three, open the list: the promise rejects. Four, for each item, next, resolve and then: the promise rejects, and if the fault came from resolve or then, the list is closed as well. Five, resolve with the values: the promise rejects, and the list is already at its end.',
        caption: 'Only the **first** station throws. After it there is a promise, and every fault becomes its rejection.',
        svg: `${T(180, 20, 'what happens', 'd-dim d-mid')}${T(540, 20, 'if it goes wrong', 'd-dim d-mid')}${[['1  new this(executor)', 'thrown at the caller', 'there is no promise yet', 'f-red'], ['2  read this.resolve, once', 'the promise rejects', 'the list was not touched', 'f-yellow'], ['3  open the list', 'the promise rejects', 'for example: null is no list', 'f-yellow'], ['4  each item: next, resolve, then', 'the promise rejects', 'fault in resolve or then: close the list too', 'f-orange'], ['5  resolve(values)', 'the promise rejects', 'the list is already at its end', 'f-yellow']].map(([a, b, c, k], i) => { const y = 32 + i * 62; return `${B(12, y, 336, 48, 'f-blue', [a, M])}${i < 4 ? A(`M180 ${y + 48} V${y + 59}`) : ''}${L(`M348 ${y + 24} H372`)}${B(372, y, 336, 48, k, [b, 'd-bold'], [c, S])}`; }).join('')}`
      },
      {
        id: 'flag', viewBox: '0 0 720 266', title: '"Ready!" and then "No, wait!"',
        desc: 'With allSettled, the drummer calls the first callback and then the second one. Three versions. Without a flag both calls count, the counter falls by two and the card is overwritten. With one flag in each callback both calls still count, because each callback is called for the first time. With one flag shared by both callbacks only the first call counts, and the card stays at fulfilled.',
        caption: 'In `allSettled` two callbacks belong to **one** chair. So they need one flag **together**.',
        svg: `${B(12, 16, 110, 44, 'f-blue', ['1st: ok()', M])}${B(136, 16, 110, 44, 'f-orange', ['2nd: no()', M])}${T(264, 43, 'the drummer calls both, in this order', 'd-dim')}
          ${[['no flag', 'counted twice', 'card: rejected, the first answer is lost', 'f-red', 'd-bad', '4 open, then 2'], ['a flag in each callback', 'counted twice', 'each one is called for the first time', 'f-red', 'd-bad', '4 open, then 2'], ['one flag for both', 'counted once', 'card: fulfilled, as in the built-in', 'f-green', 'd-good', '4 open, then 3']].map(([a, b, c, k, t, n], i) => { const y = 80 + i * 60; return `${B(12, y, 234, 48, 'f-grey', [a, 'd-bold'])}${A(`M246 ${y + 24} H266`, k === 'f-red' ? '-bad' : '-good')}${B(274, y, 140, 48, k, [n, 'd-text'])}${T(430, y + 20, b, t)}${T(430, y + 38, c, S)}`; }).join('')}`
      },
      {
        id: 'support', viewBox: '0 0 720 218', title: 'Who still lacks allSettled?',
        desc: 'A time axis from 2019 to the end of 2026. Promise.allSettled arrived in Chrome 76 in July 2019, in Safari 13 in September 2019, in Firefox 71 in December 2019, in Edge 79 in January 2020 and in Firefox for Android 79 in July 2020. Since January 2023 it counts as widely available. The tablet of the conductor stopped at iOS 12, before all of this.',
        caption: 'Drawn to scale, dates from webstatus.dev. `Promise.all` itself is older than this picture: it has been everywhere since July 2015.',
        svg: `${L(`M${Y(2019)} 176 H${Y(2027)}`)}${[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027].map(y => `${L(`M${Y(y)} 171 V181`)}${T(Y(y), 200, String(y), 'd-dim d-small d-mid')}`).join('')}
          ${[['Chrome 76', 2019.58], ['Safari 13', 2019.72], ['Firefox 71', 2019.94], ['Edge 79', 2020.04], ['Firefox for Android 79', 2020.57]].map(([n, y], i) => `${B(Y(y), 14 + i * 25, Y(2026.98) - Y(y), 19, 'f-blue')}${T(Y(y) + 10, 28 + i * 25, n, 'd-small d-text')}`).join('')}
          ${B(Y(2023.08), 142, Y(2026.98) - Y(2023.08), 24, 'f-green', ['widely available: no polyfill for most sites', 'd-small'])}${T(Y(2023.08) - 10, 159, 'iOS 12 has never had it', 'd-bad d-small d-end')}`
      }
    ],
    steppers: [{
      id: 'twice', viewBox: '0 0 720 190', title: 'The button of the drummer bounces',
      desc: 'Seven frames with the four chairs cornet, horn, drums and tuba, and two counters: one without and one with a flag for each chair. After the loop both show 4. The cornet answers at 200 milliseconds and the horn at 400, and both counters show 2. At 500 the button of the drums calls back twice. Without a flag the counter falls to 0 and the concert begins without the tuba. With a flag it stays at 1, and the promise is fulfilled when the tuba answers at 800.',
      svg: `<g class="step-frame" data-caption="Step 1: Agnes begins the walk along the row. The counter starts at 1, because the walk itself counts as one open job.">${fr('at the start', [], 1, 1, 'let waiting = 1;', 'no chair has been asked yet')}</g>
        <g class="step-frame" data-caption="Step 2: all four have been asked, and the walk is over. Four answers are open in both versions.">${fr('after the loop', [], 4, 4, 'oneDone();', 'the walk has reported itself as done')}</g>
        <g class="step-frame" data-caption="Step 3: after 200 ms the cornet is ready, and after 400 ms the horn. So far the two versions do the same.">${fr('400 ms', [0, 1], 2, 2, 'values[1] = \'ready\';', 'two chairs, two answers')}</g>
        <g class="step-frame" data-caption="Step 4: after 500 ms the drummer presses the button. The first call is counted, and one answer is open, the one of the tuba.">${fr('500 ms, first call', [0, 1, 2], 1, 1, 'values[2] = \'ready\';', 'only the tuba is missing')}</g>
        <g class="step-frame" data-caption="Step 5: in the same moment the button bounces and calls a second time. Without a flag, the counter falls to 0, and the promise is fulfilled with three values. The band begins without the tuba.">${fr('500 ms, second call', [0, 1, 2], 0, 1, 'resolve(values)', 'too early: three values for four chairs', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: with a flag, the second call returns at once. This chair has already been ticked off. The counter stays at 1.">${fr('500 ms, second call', [0, 1, 2], 0, 1, 'if (answered) return;', 'the shout was heard, but it does not count', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: after 800 ms the tuba is ready. With a flag, the promise is now fulfilled with four values. Without one, the tuba writes into an array that somebody else has been using for 300 ms.">${fr('800 ms', [0, 1, 2, 3], -1, 0, 'resolve(values)', 'four chairs, four answers', 'd-good')}</g>`
    }],
    bigPicture: [
      'The row this evening has four chairs. Each music stand has a button, and each button gives a promise. The cornet answers after 200 ms, the horn after 400 with "valve stuck", the drums after 500 and the tuba after 800.',
      { figure: 'cards' },
      'A short version of `all` has a place for each item, a counter and `Promise.resolve`. The guide "Promise.all, allSettled, race and any" builds it, and for your own program it is enough. A **polyfill** promises more: it carries the name of the built-in. Every library on the page will call it, and some of them do unusual things. This guide is about the distance.'
    ],
    stepsIntro: ['How large is this distance? The committee behind JavaScript keeps a collection of tests called Test262. For `Promise.all` it has 98 files. The short version passes 67 of them, the version in this guide 97. The steps below are the difference. The code was run in Node 26.15.1, the demos in Chrome 159.'],
    steps: [
      {
        title: 'make the new promise with `this`',
        body: [
          '`Promise.all` is a static method, and `all` finds its class through `this`. A subclass inherits static methods. So with `class RollCall extends Promise`, the call `RollCall.all(row)` works, and it must give back a `RollCall`.',
          { figure: 'receiver' },
          'So a polyfill writes `new C(…)`, where `C` is the receiver. The third line in the picture is a known trap. After `const { all } = Promise`, there is nothing before the dot any more. The built-in throws a `TypeError`, and so do we, without an extra line: `new undefined(…)` is not possible.',
          'The specification does not trust `C`. A strange class could call the executor twice, or never. Therefore it checks two things after the call: that both functions came, and that they came only once. Promise, `resolve` and `reject` together are called a **capability**. In our code, `openPromise` makes it.'
        ]
      },
      {
        title: 'know what is thrown and what rejects',
        body: [
          'Callers of an asynchronous function expect one kind of fault: a rejection. So it matters what happens in which order.',
          { figure: 'order' },
          'The first station has to throw, because no promise exists yet. As soon as there is one, everything goes into a single `try`, and its `catch` calls `reject`. So `Promise.all(null)` does not throw. It gives a rejected promise.',
          'At station 2 the method reads `C.resolve` **once**, before it opens the list, and keeps the function. A short version with `Promise.resolve(item)` in the loop reads it again for every item, and always from `Promise`, also if the receiver is a subclass.'
        ]
      },
      {
        title: 'close the list after an accident',
        body: [
          'The row of players need not be an array. It may be a generator that reads names from an open file, one after the other. If we stop in the middle, somebody has to tell the generator, so that it can close the file. This message is the method `return()` of the iterator.',
          'When do we stop in the middle? Not when a player says no. A rejection comes later, when the loop has long finished. The built-in always reads the list to its end, and an endless list would hang it. We stop only if `resolve` or `then` **throws** during the walk. A fault in the list itself, in `next()`, is different: a broken list is not closed.',
          'This needs no code of its own, because `for...of` follows exactly these rules. If the body of the loop throws, it calls `return()`. If `next()` throws, it does not.',
          'Many published answers begin with `Array.from(iterable)`. For a normal array you see no difference. With a generator and a `resolve` that fails for the horn, the log shows it: the built-in reads cornet, horn, and closes. The version with `Array.from` first reads all four names. With an endless list it never comes back.'
        ]
      },
      {
        title: 'count chairs and not shouts',
        body: [
          '"A promise settles only once, so its handler runs only once." This is true for real promises. And `Promise.resolve` wraps every foreign thenable in a real one, so a thenable that calls back twice does no harm.',
          'But there is a gap. If the item **is already a promise** of the same class, `Promise.resolve` gives it back unchanged. If a library has overwritten the `then` of this one object, for example to count or to log, then our handlers go straight to that `then`. The driver of the drummer\'s button does this, and the button bounces. In this picture, everybody is ready.',
          { stepper: 'twice' },
          'The remedy is one flag for each item: `answered`. The specification has the same, under the name AlreadyCalled. The counter still starts at 1, and now you know the official reason. A bad `then` may call back **at once**, while the loop is still running. With 0 as the start, the first such answer would bring the counter to 0 before the second chair has been asked.',
          'Frame 7 shows a second fault. The array was handed over at 500 ms and changed at 800.'
        ]
      },
      {
        title: 'give `allSettled` one flag for two callbacks',
        body: [
          'In `allSettled` a rejection is an answer like any other. Both callbacks write a card and count. So what if the drummer calls "ready" and then "no, wait"?',
          { figure: 'flag' },
          'Two separate flags do not help, because each callback is called for the first time. The specification makes one small record for each item and gives it to **both** functions. In our code the flag stands in the common part, `gather`, in front of both callbacks.',
          '`all` is different here. Its second callback is the `reject` of the whole promise, and it has no flag. "Ready" and then "no, wait" rejects the roll call, if it is still open. The built-in does the same.',
          { table: { title: 'The exact cards of `allSettled`', head: ['Answer', 'Object', 'Not in it'], rows: [['fulfilled with "ready"', '`{ status: \'fulfilled\', value: \'ready\' }`', 'no key `reason`'], ['fulfilled with nothing', '`{ status: \'fulfilled\', value: undefined }`', 'the key `value` is there'], ['rejected with an error', '`{ status: \'rejected\', reason: error }`', 'no key `value`, and not `error`']], note: '`status` always comes first. As JSON the cards lose something: `value: undefined` disappears, and an `Error` as the reason becomes `{}`. Send `reason.message` instead.' } }
        ]
      },
      {
        title: 'install it like a guest',
        body: [
          'First look whether the function is there. If it is, do nothing: the built-in is right, and it costs no download. The tablet of Agnes is stuck at iOS 12. It has `Promise.all`, but not `allSettled`, so only one of the two gets installed.',
          { table: { title: 'Look like the built-in', head: ['Property', 'Built-in', 'How ours gets it'], rows: [['`writable`', 'yes', 'said in `defineProperty`'], ['`enumerable`', '**no**', 'said in `defineProperty`. A plain assignment would make it visible in `for...in`'], ['`configurable`', 'yes', 'said in `defineProperty`'], ['`length`', '1', 'one parameter, `iterable`'], ['`name`', '`allSettled`', 'comes from the method itself'], ['usable with `new`', 'no', 'methods in short form cannot be constructors']], note: '`Object.getOwnPropertyDescriptor(Promise, \'allSettled\')` shows the first three. Compare it before and after.' } },
          'The last row is the reason for the short form `all(iterable) { … }` in an object. With `all: function (iterable) { … }`, the function could be called with `new`. An arrow function is not possible either, because it has no `this` of its own.',
          'And the polyfill must run **before** the first library that asks for the function.'
        ]
      },
      {
        title: 'prove it beside the built-in',
        body: [
          'With a polyfill, you have the perfect judge in the house: the real function. Give the same row to both and compare. It was done with random rows: late players, broken buttons, broken lists, subclasses. Results, order of events and the number of waiting rounds were the same. Only the text of some `TypeError`s differs, and no program should depend on it.',
          'Then Test262, version of 20 December 2026. For `all` 97 of 98 files pass, for `allSettled` 103 of 104. The file that fails is the same in both. It puts a **setter** for the index 0 on `Array.prototype`, and then `values[0] = …` calls this setter. core-js 3.52.0 does not pass this file either. If you want it, write with `Object.defineProperty`.',
          { callout: { kind: 'warn', paras: ['A test can be fooled by exactly the mistake it is looking for. Without the flag, the promise is fulfilled too early, but a moment later the tuba writes into the same array. If the test compares a little late, everything looks right. So take a **copy** of the result in the first handler, as in the fourth piece of code.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The same work, in seven lines to remember' },
      { ordered: ['Make the promise with `this`, and check `resolve` and `reject`.', 'Everything after that goes into one `try`, and its `catch` calls `reject`.', 'Read `this.resolve` once.', 'Walk with `for...of`, and it closes the list for you.', 'One place and one flag for each item.', 'The counter starts at 1, and the end of the loop counts as well.', 'Install it only if it is missing, and not enumerable.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: whether anybody needs this code at all, what a library like core-js does better, the short way through `Promise.all` and its price, and why your own package must not install anything.',
    staffPoints: [
      { title: 'Ask who needs it, with data', body: [
        { figure: 'support' },
        'A polyfill costs everybody something and helps a few. So look at your own visitors first. `core-js-compat` is a list of which browser needs which polyfill. Asked on 25 December 2026 for the usual targets of a new project (`defaults`), and for everything that is widely available, it names neither `all` nor `allSettled`. For iOS 12 it names `allSettled`.',
        { callout: { kind: 'staff', paras: ['I would write down which browsers we support and derive the polyfills from this list in the build. Then somebody deletes a line, and the code disappears by itself. A polyfill copied in by hand stays, because nobody dares to remove it.'] } }
      ] },
      { title: 'What core-js does, and what it weighs', body: [
        'core-js has almost the same loop as our `gather`: the counter at 1, a flag for each item, `C.resolve` read once. But it looks more closely before it trusts the built-in: it hands a test list to `Promise.all`, and if this goes wrong, the function is replaced. If the `Promise` of the browser has known faults, core-js can replace the whole class.',
        'This care has a weight. The entry `core-js/actual/promise/all-settled` was 38.6 kB after minifying with esbuild 0.28.2, or 15.7 kB with gzip. The single module `es.promise.all-settled` was 20.0 kB, and our two files 1.2 kB. For one method in one known browser, a small file can be right. For more, take the library.'
      ] },
      { title: '`allSettled` made out of `all`', body: [
        'Turn each item into a promise that cannot fail, and give these to `Promise.all`. The third piece of code shows it.',
        'It is not a polyfill, though. It ignores the receiver. It takes one more round of the microtask queue. And in the case of the drummer it goes wrong: a `then` that has been overwritten may return nothing, and then the card is `undefined`.'
      ] },
      { title: 'A package installs nothing', body: [
        'If your package changes `Promise`, it changes it for the whole page, also for the code of other teams.',
        'So a package exports a **function**, `allSettled(list)`, that takes the built-in if there is one. Only the application, which knows all its visitors, may install a polyfill. In the code below, `methods` changes nothing, and only `install` does.'
      ] }
    ],
    walks: [
      { label: 'gather.js: the part that both methods share', lang: 'js', code: `// gather.js: what Promise.all and Promise.allSettled have in common
function openPromise(C) {
  let resolve, reject;
  const promise = new C((yes, no) => {
    if (resolve !== undefined || reject !== undefined) {
      throw new TypeError('The executor was called twice');
    }
    resolve = yes;
    reject = no;
  });
  if (typeof resolve !== 'function' || typeof reject !== 'function') {
    throw new TypeError('The constructor gave no resolve and reject');
  }
  return { promise, resolve, reject };
}

export function gather(C, iterable, listen) {
  const { promise, resolve, reject } = openPromise(C);
  try {
    const toPromise = C.resolve; // read once, not once per item
    if (typeof toPromise !== 'function') throw new TypeError('resolve is not a function');

    const values = [];
    let waiting = 1; // the walk along the list counts as one
    let index = 0;
    const oneDone = () => {
      waiting -= 1;
      if (waiting === 0) resolve(values);
    };

    for (const item of iterable) {
      const place = index++;
      const next = toPromise.call(C, item);
      let answered = false; // one flag for each item
      const store = value => {
        if (answered) return;
        answered = true;
        values[place] = value;
        oneDone();
      };
      waiting += 1;
      listen(next, store, reject);
    }
    oneDone();
  } catch (error) {
    reject(error);
  }
  return promise;
}`,
        notes: [
          '`openPromise` stands outside of the `try`. If `C` is not a constructor, `new C` throws, and the caller hears it at once.',
          '`toPromise.call(C, item)` passes the class on. Inside, `RollCall.resolve` has to know that it should make a `RollCall`.',
          '`answered` is made anew in each round of the loop. It is asked before anything is written, so that a second call changes neither the card nor the counter.',
          '`oneDone()` after the loop is the end of the walk. For an empty list it is the only call, and the promise is fulfilled with `[]`.',
          'If `resolve(values)` itself throws, the `catch` turns this into a rejection. The loop is over by then, so there is no list left to close.'
        ] },
      { label: 'promise-polyfills.js: two methods and the installation', lang: 'js', code: `// promise-polyfills.js: the two methods, and how to install them
import { gather } from './gather.js';

export const methods = {
  all(iterable) {
    return gather(this, iterable, (next, store, reject) => {
      next.then(value => store(value), reject);
    });
  },
  allSettled(iterable) {
    return gather(this, iterable, (next, store) => {
      next.then(
        value => store({ status: 'fulfilled', value }),
        reason => store({ status: 'rejected', reason })
      );
    });
  }
};

export function install(target = Promise) {
  for (const name of Object.keys(methods)) {
    if (typeof target[name] === 'function') continue;
    Object.defineProperty(target, name, {
      value: methods[name], writable: true, enumerable: false, configurable: true
    });
  }
}`,
        notes: [
          '`gather(this, …)`: in short methods `this` is the object before the dot. In a module, a bare call gives `undefined`.',
          'In `all`, a rejection goes straight to `reject`. In `allSettled`, the third parameter is not even taken, because no answer of a player may reject the promise.',
          'The arrow function around `store` looks unnecessary. It is there for one test: the built-in passes a function without a name.',
          '`install` goes through both names. On the tablet with iOS 12, `all` is skipped and `allSettled` is added.'
        ] },
      { label: 'settle-with-all.js: the short relative', lang: 'js', code: `// settle-with-all.js: allSettled made out of Promise.all
function* cards(list) {
  for (const item of list) {
    yield Promise.resolve(item).then(
      value => ({ status: 'fulfilled', value }),
      reason => ({ status: 'rejected', reason })
    );
  }
}

export const settle = list => Promise.all(cards(list));`,
        notes: [
          '`cards` is a generator. It walks through the list only when `Promise.all` asks for the next card.',
          'That solves a usual weakness of this trick. With `Promise.all(Array.from(list, …))`, a `null` as the list is **thrown** at the caller. Here the generator fails during the first `next()`, inside `Promise.all`, and the result is a rejected promise.',
          'Each card promise has a handler for success and one for failure, so it can never reject. `Promise.all` waits for all of them.'
        ] },
      { label: 'promise-polyfills.test.js: the built-in as the judge', lang: 'js', code: `// promise-polyfills.test.js: the same row for ours and for the built-in
import test from 'node:test';
import assert from 'node:assert/strict';
import { methods } from './promise-polyfills.js';

const after = (ms, value) => new Promise(ok => setTimeout(ok, ms, value));
const stuck = () => after(5).then(() => { throw new Error('valve stuck'); });
const button = (...presses) => {
  const promise = new Promise(() => {});
  promise.then = (ok, no) => presses.forEach(p => (p === 'yes' ? ok('ready') : no('not ready')));
  return promise;
};

const rows = {
  'slow before fast': () => [after(20, 'tuba'), after(5, 'cornet')],
  'one failure': () => ['cornet', stuck(), after(10, 'tuba')],
  'an empty list': () => [],
  'a Set': () => new Set(['cornet', 'tuba']),
  'no list at all': () => null,
  'ready, ready': () => [button('yes', 'yes'), after(5, 'tuba')],
  'ready, not ready': () => [button('yes', 'no'), after(5, 'tuba')],
  'not ready, ready': () => [button('no', 'yes'), after(5, 'tuba')]
};

const outcome = promise => promise.then(
  value => ({ value: [...value] }), // a copy, taken at once
  error => ({ error: error instanceof TypeError ? 'a TypeError' : error })
);

for (const name of ['all', 'allSettled']) {
  for (const [title, row] of Object.entries(rows)) {
    test(\`\${name}: \${title}\`, async () => {
      const ours = await outcome(methods[name].call(Promise, row()));
      assert.deepEqual(ours, await outcome(Promise[name](row())));
    });
  }

  test(\`\${name}: closes the list if resolve throws\`, async () => {
    const log = [];
    function* names() {
      try {
        for (const name of ['cornet', 'horn']) { log.push(name); yield name; }
      } finally { log.push('closed'); }
    }
    class Broken extends Promise { static resolve() { throw new Error('no promise'); } }
    await assert.rejects(methods[name].call(Broken, names()), /no promise/);
    assert.deepEqual(log, ['cornet', 'closed']);
  });
}`,
        notes: [
          '`button` is the driver of the drummer: a real promise with a `then` of its own. A simple thenable would not find the missing flag, because `Promise.resolve` wraps it.',
          'Each row is a **function**. Both sides need fresh promises, and a generator can be read only once.',
          'The copy in `outcome` is the point from step 7. Without it, "ready, ready" passes although the flag is missing.',
          'All 18 tests pass in Node 26.15.1. Take out the flag, and four fail. Write `Array.from(iterable)` in the loop, and the two tests about closing fail. A test that never fails tells you nothing.'
        ] }
    ],
    demos: [
      {
        title: 'The drummer\'s button',
        intro: 'Choose how the drummer presses the button and which version counts the answers. The same row goes to the real function of your browser at the same time. Everybody else in the row is ready.',
        markup: `<div class="demo-controls"><label>Function <select class="db-fn"><option value="all">all</option><option value="allSettled">allSettled</option></select></label><label>The drummer calls <select class="db-press"><option value="yy">ready, ready</option><option value="yn">ready, then not ready</option><option value="ny">not ready, then ready</option><option value="y">ready, once</option></select></label><label>Version <select class="db-flag"><option value="none">no flag</option><option value="each">a flag in each callback</option><option value="shared">one flag for each chair</option></select></label><button type="button" class="db-go">Ask the row</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Time</th><th scope="col">Call</th><th scope="col">Open answers</th></tr></thead><tbody class="db-rows"></tbody></table></div><p class="demo-readout db-read" aria-live="polite"></p>`,
        css: '.db-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .db-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['cornet', 'horn', 'drums', 'tuba']; let run = 0;
          const after = ms => new Promise(ok => setTimeout(ok, ms, 'ready'));
          const button = presses => { const p = new Promise(() => {}); p.then = (ok, no) => { setTimeout(() => { for (const x of presses) x === 'y' ? ok('ready') : no('not ready'); }, 500); }; return p; };
          const row = () => [after(200), after(400), button($('.db-press').value), after(800)];
          function ours(fn, flag, list, log) {
            return new Promise((resolve, reject) => {
              const values = []; let waiting = 1, index = 0; const oneDone = () => { waiting -= 1; if (waiting === 0) resolve(values.slice()); return waiting; };
              for (const item of list) {
                const place = index++, used = { a: false, b: false }; waiting += 1;
                const once = (key, what, card) => value => { const k = flag === 'shared' ? 'a' : key; if (flag !== 'none' && used[k]) { log(names[place] + ': ' + what + ', ignored', waiting); return; } used[k] = true; values[place] = card(value); log(names[place] + ': ' + what, oneDone()); };
                Promise.resolve(item).then(once('a', 'ready', v => fn === 'all' ? v : { status: 'fulfilled', value: v }), fn === 'all' ? e => { log(names[place] + ': not ready, rejects', waiting); reject(e); } : once('b', 'not ready', reason => ({ status: 'rejected', reason })));
              }
              oneDone();
            });
          }
          const show = (p, clock) => p.then(v => { const cards = v.map(c => typeof c === 'string' ? c : c.status); return 'fulfilled with ' + cards.length + ' of 4 (' + cards.join(', ') + ') after about ' + clock() + ' ms'; }, e => 'rejected with "' + e + '" after about ' + clock() + ' ms');
          async function go() {
            const mine = ++run, fn = $('.db-fn').value, start = performance.now(), clock = () => Math.round((performance.now() - start) / 100) * 100; G.put($('.db-rows')); G.put($('.db-read'), 'Agnes is asking.');
            const log = (text, open) => { if (mine === run) $('.db-rows').append(G.el('tr', {}, G.el('td', {}, clock() + ' ms'), G.el('td', {}, text), G.el('td', { class: open < 0 || (open === 0 && !text.startsWith('tuba')) ? 'is-bad' : null }, String(open)))); };
            const results = await Promise.all([show(ours(fn, $('.db-flag').value, row(), log), clock), show(Promise[fn](row()), clock), after(850)]);
            if (mine === run) G.put($('.db-read'), 'This version: ' + results[0] + '. Built-in: ' + results[1] + '. ' + (results[0] === results[1] ? 'The same.' : 'Different!'));
          }
          $('.db-go').addEventListener('click', go); G.put($('.db-read'), 'Before you press: will the band wait for the tuba?');
        },
        read: 'With `all`, a flag of either kind is enough. With `allSettled` and "ready, then not ready", the flag in each callback fails too, and only the shared one helps.'
      },
      {
        title: 'Where does it break, and who closes the list?',
        intro: 'The four names come from a generator that writes a log. Choose a fault and compare three versions. The first one is the real function of your browser.',
        markup: `<div class="demo-controls"><label>Fault <select class="cl-fault"><option value="resolve">resolve throws for the horn</option><option value="then">the then of the horn throws</option><option value="next">the list breaks after the cornet</option><option value="reject">the horn rejects (no fault)</option><option value="null">null instead of a list</option><option value="bare">called without a class</option></select></label></div>
          <div class="demo-stage cl-stage"></div><p class="demo-readout cl-read" aria-live="polite"></p>`,
        css: '.cl-stage{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.cl-stage ol{margin:.3em 0 0;padding-left:1.5em}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['cornet', 'horn', 'drums', 'tuba']; let run = 0;
          const make = (readAll) => ({ all(iterable) {
            const C = this; let resolve, reject; const promise = new C((a, b) => { resolve = a; reject = b; });
            try {
              const toPromise = C.resolve, values = []; let waiting = 1, index = 0; const oneDone = () => { waiting -= 1; if (waiting === 0) resolve(values); };
              for (const item of readAll ? Array.from(iterable) : iterable) { const place = index++; let answered = false; const next = toPromise.call(C, item); waiting += 1; next.then(v => { if (answered) return; answered = true; values[place] = v; oneDone(); }, reject); }
              oneDone();
            } catch (e) { reject(e); }
            return promise;
          } }).all;
          const versions = [['built-in', Promise.all], ['our gather', make(false)], ['Array.from first', make(true)]];
          async function attempt(all, fault) {
            const log = []; let closed = false;
            function* list() {
              try { for (const n of names) { if (fault === 'next' && n === 'horn') throw new Error('page torn'); log.push('reads ' + n); yield n === 'horn' && fault === 'reject' ? Promise.reject(new Error('valve stuck')) : n; } log.push('end of the list'); closed = true; }
              catch (e) { closed = true; log.push('the list itself broke'); throw e; } finally { if (!closed) log.push('closes the list'); }
            }
            class Row extends Promise { static resolve(x) { if (x === 'horn' && fault === 'resolve') throw new Error('no promise'); if (x === 'horn' && fault === 'then') return { then() { throw new Error('bad then'); } }; return super.resolve(x); } }
            const rows = fault === 'null' ? null : list(); let promise;
            try { promise = fault === 'bare' ? all(rows) : all.call(Row, rows); } catch (e) { log.push('throws a ' + e.name + ' at the caller'); return log; }
            await promise.then(() => log.push('fulfilled'), e => log.push('rejects: ' + (e instanceof TypeError ? 'a TypeError' : e.message))); return log;
          }
          async function test() {
            const mine = ++run, fault = $('.cl-fault').value, logs = []; for (const [, all] of versions) logs.push(await attempt(all, fault)); if (mine !== run) return;
            G.put($('.cl-stage'), versions.map(([n], i) => G.el('div', {}, G.el('strong', {}, n), G.el('ol', {}, logs[i].map(x => G.el('li', {}, x))))));
            const same = i => logs[i].join() === logs[0].join();
            G.put($('.cl-read'), (same(1) ? 'Our version does the same as the built-in' : 'Our version differs from the built-in') + (same(2) ? ', and so does the one with Array.from.' : '. The one with Array.from has a different log.'));
          }
          $('.cl-fault').addEventListener('change', test); test();
        },
        read: 'Look at "the horn rejects": the list is read to its end, because a rejection arrives only later. And in the last choice, no list is read and no promise exists.'
      }
    ],
    mistakes: [
      { wrong: 'A polyfill for `all` returns `new Promise(…)`.', right: 'It returns `new this(…)`. Otherwise `RollCall.all(row)` gives a plain promise, without the methods of the subclass.' },
      { wrong: 'A promise calls back only once, so I need no flag.', right: 'A real one does. But a promise whose own `then` was overwritten passes through `Promise.resolve` unchanged, and it may call as often as it likes.' },
      { wrong: 'In `allSettled` I protect each callback with its own flag.', right: 'Then "ready" followed by "not ready" counts twice. Both callbacks need the same flag.' },
      { wrong: '`Promise.all(null)` throws, so I put the call into `try`.', right: 'Without `await`, the `try` catches nothing, because the promise rejects. Only a wrong receiver is thrown at once.' },
      { wrong: 'I begin with `Array.from(iterable)`. That is the same as the built-in.', right: 'It reads everything before it asks the first player, accepts objects that only look like arrays, and does not stop early after a fault.' },
      { wrong: '`Promise.allSettled = allSettled` is enough to install it.', right: 'It replaces a good built-in, and it is visible in `for...in`. Test first, then use `defineProperty`.' },
      { wrong: 'My tests are green, so the polyfill is finished.', right: 'Take out the flag and see whether a test turns red. Then run the matching files of Test262, and remove the polyfill when nobody needs it.' }
    ],
    say: [
      'For my own code I would write a small promiseAll with a place for each item and a counter. For a polyfill I follow the specification, because other people\'s code will call it.',
      'I make the promise with this, so that subclasses work, and I check that I got resolve and reject. If that fails, it throws. After that, everything is in one try, and each fault rejects the promise. I read this.resolve once, before I open the list. Then I walk with for of, which closes the iterator if resolve or then throws.',
      'Each item gets its place and one flag, because a promise with its own then can call back twice. The counter starts at one for the loop. In allSettled both callbacks share the flag, and they write objects with status and value, or status and reason.',
      'I install it only if it is missing, with defineProperty and not enumerable. I compare it with the built-in and run the Test262 files. And I would first check whether we need it: allSettled has been in all the big browsers since July 2020, and all since 2015. For old browsers I would normally let core-js and our list of targets decide.'
    ],
    follow: [
      ['Is there a shorter way to write `openPromise` today?', 'Yes: `Promise.withResolvers.call(C)` gives an object with `promise`, `resolve` and `reject`, and it does the same checks. But it arrived in March 2024, years after `allSettled`. A browser that needs our polyfill does not have it.'],
      ['Does `Promise.all` use `Symbol.species`?', 'No. The new promise is made directly with the receiver. `species` plays a part in `then`: it decides which class the promise after a `then` belongs to. Test262 has a file for it: the getter of `species` throws, and `Promise.all` must not notice.'],
      ['Can your polyfill run in a browser that has no `Promise` at all?', 'No. It needs the class, and it also needs `for...of` and arrow functions. Internet Explorer 11, for example, knows none of the three. Syntax has to be translated by a compiler, and a missing class has to come from a full polyfill.'],
      ['Why does a rejection not stop the walk along the list?', 'Because handlers always run later, as microtasks, and the loop runs in one go. When the first rejection is heard, all items have been asked. If you want to stop early, you need a different tool: a loop with `await`, or a pool that looks at a signal before it starts the next job.'],
      ['How would you add `Promise.any`?', 'I would turn `all` around. The first fulfilled value goes straight to `resolve`, and the rejections are collected with places, counter and flag. At 0 it rejects with an `AggregateError` that holds the list. So `gather` needs one more parameter, for what happens at 0. An old browser may lack `AggregateError` too.']
    ],
    quiz: [
      ['`const { allSettled } = Promise; allSettled(row).catch(show)`. Does `show` run?', 'No. `this` is `undefined`, and the call throws a `TypeError` before there is a promise. Keep the dot, or use `Promise.allSettled.bind(Promise)`.'],
      ['`Promise.all(undefined).catch(show)`. And here?', 'Yes. The receiver is fine, so there is a promise. Opening the list fails, and that rejects it.'],
      ['The horn rejects after 400 ms. Is the generator with the names closed because of this?', 'No. The loop had long finished by then. `return()` is called only if `resolve` or `then` throws during the walk.'],
      ['A thenable `{ then(ok) { ok(1); ok(2); } }` goes into a version without a flag. Does it count twice?', 'No. It is not a promise, so `Promise.resolve` wraps it in a real one, and that settles once. The danger is a real promise with a `then` of its own.'],
      ['In `allSettled`, the drummer calls `no` and then `ok`. What is on the card?', '`{ status: \'rejected\', reason: \'not ready\' }`. The first call wins, whichever it is.'],
      ['Why does the counter start at 1 and not at 0?', 'A bad `then` can call back at once, during the loop. With 0 the count would reach 0 after the first chair. The 1 stands for the loop itself.'],
      ['After a script has run, `for (const k in Promise)` lists `allSettled`. What do you conclude?', 'Somebody installed it by plain assignment. The built-in is not enumerable, and neither is a good polyfill.']
    ],
    takeaways: [
      'A polyfill has the name of the built-in, so it has to behave like it in strange cases as well.',
      'The receiver is the constructor: `new this(…)`, and `this.resolve`, read once.',
      'A wrong receiver throws. Every later fault rejects.',
      '`for...of` closes the iterator after a fault in its body, and not after a fault in `next()`.',
      'One flag for each item, shared by both callbacks in `allSettled`.',
      'The counter starts at 1, because a bad `then` may answer during the loop.',
      'Test for the function first, then `defineProperty`: writable, configurable, not enumerable.',
      '`allSettled` has been widely available since January 2023. Let your list of targets decide about polyfills.'
    ],
    related: ['promise-combinators', 'promise-internals', 'concurrency-promise-pool', 'array-flat-polyfill', 'cancellation-abort-backpressure'],
    staff: [
      'Derive polyfills from a written list of browsers, so that they disappear when the list gets shorter.',
      'A package exports a function and never changes `Promise`. Only the application may install something.',
      'Weigh it: a full library is right for many methods, a small file for one method in one known browser.',
      'Break the code on purpose and see whether the tests notice.'
    ],
    sources: [
      ['ECMAScript specification: Promise.all', 'https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all'],
      ['ECMAScript specification: Promise.allSettled', 'https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.allsettled'],
      ['Test262: the files for Promise.allSettled', 'https://github.com/tc39/test262/tree/main/test/built-ins/Promise/allSettled'],
      ['core-js: es.promise.all-settled.js', 'https://github.com/zloirock/core-js/blob/master/packages/core-js/modules/es.promise.all-settled.js'],
      ['MDN: Promise.allSettled()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled'],
      ['MDN: Iteration protocols', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols'],
      ['Web platform status: Promise.allSettled()', 'https://webstatus.dev/features/promise-allsettled']
    ],
    portal: {
      good: [
        'A real polyfill uses the receiver: `new this(…)` and `this.resolve`, read once. A wrong receiver throws, every later fault rejects, and `for...of` closes the list.',
        'One flag for each item, shared by both callbacks in `allSettled`, and a counter that starts at 1. Install only if missing, with `defineProperty`.'
      ],
      code: { lang: 'js', tags: ['async', 'promises', 'polyfills'], src: "for (const item of iterable) {\n  const place = index++;\n  const next = toPromise.call(C, item);\n  let answered = false;\n  const store = card => {\n    if (answered) return;\n    answered = true;\n    values[place] = card;\n    if (--waiting === 0) resolve(values);\n  };\n  waiting += 1;\n  next.then(\n    value => store({ status: 'fulfilled', value }),\n    reason => store({ status: 'rejected', reason })\n  );\n}" }
    }
  });
})();
