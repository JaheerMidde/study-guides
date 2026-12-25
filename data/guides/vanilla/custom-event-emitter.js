(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the list in the hand of emit, the list in the Map, and what has been called.
  const COL = { bell: 'f-blue', gate: 'f-purple', board: 'f-cyan' }, NAME = { bell: 'bell', gate: 'school, once', board: 'board' };
  const row = (y, label, list, now) => `${T(12, y + 24, label, 'd-text')}${list.map((n, i) => B(196 + i * 172, y, 160, 38, now === n ? 'f-yellow' : COL[n], [NAME[n], now === n ? 'd-bold' : 'd-text'])).join('') || T(196, y + 24, 'nothing', 'd-faint')}`;
  const fr = (hand, map, called, now, note, k = 'd-dim') => `${row(14, 'emit holds', hand, now)}${row(72, 'the Map holds', map)}${T(12, 148, 'called so far', 'd-text')}${T(196, 148, called || 'nobody', called ? 'd-text' : 'd-faint')}${L('M12 164 H708')}${T(360, 190, note, k + ' d-mid')}`;

  registerGuide('custom-event-emitter', {
    schema: 2,
    id: 'custom-event-emitter', track: 'vanilla', order: 5, level: 'Medium',
    title: 'Custom EventEmitter',
    concepts: ['js', 'patterns', 'memory', 'typescript'],
    verified: '2026-12-25',
    goal: 'The clock in a village bell tower announces every hour. The bell strikes, a display board changes, and at eight the school opens its gate. By the end of this guide you will be able to write the emitter between them in plain JavaScript, **from the smallest version to one that keeps the promises of Node**: `on`, `off`, `once`, `emit`, a count, and removing all. You will know the bug in each short version, and you will prove your code by playing the same scenes with the emitter of Node.',
    question: ['Custom EventEmitter'],
    ask: [
      'Write a class with **`on`**, **`off`**, **`once`** and **`emit`**. An event can have several arguments.',
      'What should `on` **return**: the emitter, for chaining, or a function that ends the subscription?',
      'What happens if a listener is **removed or added during** an `emit`?',
      'How do you **show and count** a memory leak, and what is special about the event **`error`** in Node?'
    ],
    plain: 'One part of a program says "it is eight o\'clock". Others react, and the clock knows none of them. Build the piece in the middle, so that nobody is skipped, nobody is called twice by accident, and nobody stays on the list for ever.',
    expects: [
      'That you have something **working after five minutes** and improve it step by step.',
      'That `off` also finds a listener that was added with **`once`**.',
      'That nobody is **skipped** when the list changes during an `emit`.',
      'That you choose **`Map`** and **array** for reasons, and can say what a `Set` would change.',
      'That you know the rules of Node, and name each place where you **leave them on purpose**.'
    ],
    words: [
      ['Event', 'Something that has happened, with a name, such as `hour`.'],
      ['Listener', 'A function that is called when the event happens.'],
      ['Emitter', 'The object in the middle. It keeps the listeners and calls them.'],
      ['Emit', 'To announce an event. All its listeners are called at once, one after the other.'],
      ['Rest and spread', 'The three dots. `(...args)` collects all arguments, and `fn(...args)` hands them on.'],
      ['Chaining', 'Calling the next method directly on the result of the one before: `a.on(…).on(…)`.'],
      ['Unsubscribe function', 'A function that ends one subscription. You get it back from `on`.'],
      ['Wrapper', 'A function around another function, which adds something to it.'],
      ['Entry', 'A small object in the list: the listener and the note whether it runs only once.'],
      ['`splice`', 'An array method that removes elements from the array itself. All later elements move up.'],
      ['Prototype', 'The object from which another object inherits. A plain `{}` inherits `constructor` and `toString`.'],
      ['`Map`', 'A store from keys to values. It contains only what you put in.'],
      ['`Set`', 'A collection in which each value exists only once.'],
      ['Memory leak', 'Memory that is no longer needed and is still held, because something points to it.']
    ],
    prereqs: [['closures', 'why the returned function still knows its entry'], ['prototypes-classes', 'where the `constructor` of an empty object comes from'], ['this-rules', 'what `this` is inside a listener']],
    analogy: {
      title: 'the list by the tower door',
      paras: [
        'By the door of the tower hangs a list with the heading "every hour". Whoever wants to be told writes their name on it. When the clock moves on, Hedda, who keeps the tower, takes the list and calls the names from top to bottom. Hedda does not know what these people do with the news, and that is the strength of the system: the baker can join tomorrow, and nobody has to rebuild the clock.',
        'Now the small print begins. If somebody crosses out a name **while Hedda is reading**, and everybody below moves up one line, Hedda misses a name. So Hedda never writes on a list that is being read. A change means a **new sheet**, and whoever is reading finishes the old one. If two families have the same name, crossing out one must not remove both. And people who have moved away must be crossed out, or Hedda will be calling into empty houses for years.'
      ]
    },
    figures: [
      {
        id: 'tower', viewBox: '0 0 720 222', title: 'One announcement, three listeners',
        desc: 'On the left the clock calls emit with hour, 8 and Monday. In the middle stands the emitter with a Map. The key hour leads to a list with three entries: bell, school once, and board. On the right the three listeners: the bell strikes 8 times, the school opens the gate, and the board shows Monday 8:00.',
        caption: 'The clock knows only the **name** of the event. Who listens is known only to the emitter.',
        svg: `${B(12, 74, 168, 74, 'f-yellow', ['the clock', 'd-bold'], ['emit(\'hour\', 8, \'Monday\')', 'd-small d-text'])}${A('M180 111 H222')}
          ${B(230, 20, 210, 182, 'f-grey')}${T(335, 46, 'emitter', 'd-bold d-mid')}${T(335, 68, '\'hour\' leads to', 'd-dim d-small d-mid')}${[['bell', 'f-blue'], ['school, once', 'f-purple'], ['board', 'f-cyan']].map(([n, c], i) => B(250, 80 + i * 40, 170, 32, c, n)).join('')}
          ${[['strikes 8 times', 20, 96, 'f-blue'], ['opens the gate', 84, 136, 'f-purple'], ['shows Monday, 8:00', 148, 176, 'f-cyan']].map(([n, y, from, c]) => `${A(`M420 ${from} L510 ${y + 27}`)}${B(518, y, 190, 54, c, n)}`).join('')}`
      },
      {
        id: 'names', viewBox: '0 0 720 222', title: 'Four event names, two kinds of store',
        desc: 'A table. In a plain object, the name hour works. The names constructor, toString and __proto__ throw a TypeError as soon as on is called, because the object already has something under these names. In a Map all four names work.',
        caption: 'An empty `{}` is **not empty** for these names. A `Map` has only the keys that you set.',
        svg: `${T(330, 24, 'events = {}', 'd-mono d-mid')}${T(582, 24, 'events = new Map()', 'd-mono d-mid')}${[['hour', 'works', 'f-green'], ['constructor', 'on throws a TypeError', 'f-red'], ['toString', 'on throws a TypeError', 'f-red'], ['__proto__', 'on throws a TypeError', 'f-red']].map(([n, r, c], i) => `${T(12, 61 + i * 46, n, M)}${B(212, 38 + i * 46, 236, 36, c, r)}${B(466, 38 + i * 46, 232, 36, 'f-green', 'works')}`).join('')}`
      },
      {
        id: 'wrapper', viewBox: '0 0 720 232', title: 'Why off cannot find the gate',
        desc: 'Two rows. In the first, once has put a wrapper into the list. off compares the wrapper with the function gate. They are not the same, so nothing is removed and the gate opens anyway. In the second row the list holds an entry with fn equal to gate and once equal to true. off compares the field fn with gate, finds it and removes the entry.',
        caption: 'Do not hide the function. **Write a note next to it**.',
        svg: `${T(12, 24, 'once with a wrapper', 'd-title')}${B(12, 38, 226, 54, 'f-grey', ['(...args) =&gt; { … gate }', M])}${T(300, 70, '=== gate ?', 'd-mono d-mid')}${A('M362 65 H422', '-bad')}${B(430, 38, 278, 54, 'f-red', ['no, nothing is removed', 'd-bold'], ['the gate opens anyway', S])}
          ${T(12, 134, 'once as a note', 'd-title')}${B(12, 148, 226, 54, 'f-purple', ['{ fn: gate, once: true }', M])}${T(300, 180, 'fn === gate ?', 'd-mono d-mid')}${A('M362 175 H422', '-good')}${B(430, 148, 278, 54, 'f-green', ['yes, the entry goes', 'd-bold'], ['the gate stays shut', S])}`
      },
      {
        id: 'twice', viewBox: '0 0 720 214', title: 'The bell is added twice, then removed once',
        desc: 'Three rows with the columns: after two calls of on, and after one call of off. An array of functions holds bell and bell, and afterwards one bell. A Set of functions holds one bell, and afterwards nothing. A list of entries holds two entries, and afterwards one.',
        caption: 'The church and the fire brigade both need the bell. In a `Set`, **the first one to leave silences it** for the other.',
        svg: `${T(330, 24, 'after on, on', 'd-dim d-mid')}${T(586, 24, 'after off', 'd-dim d-mid')}${[['array of functions', 2, 1], ['Set of functions', 1, 0], ['array of entries', 2, 1]].map(([n, a, b], i) => { const y = 40 + i * 58; const boxes = (x, k) => k ? Array.from({ length: k }, (_, j) => B(x + j * 116, y, 106, 40, 'f-blue', i === 2 ? ['{ bell }', M] : ['bell', M])).join('') : B(x, y, 170, 40, 'f-red', 'nobody is left'); return `${T(12, y + 25, n, 'd-text')}${boxes(218, a)}${A(`M452 ${y + 20} H492`)}${boxes(500, b)}`; }).join('')}`
      },
      {
        id: 'leak', viewBox: '0 0 720 262', title: 'Twelve times opened, twelve times closed',
        desc: 'A bar chart, drawn to scale. The number of listeners after each of twelve openings and closings of a panel. If the panel forgets to unsubscribe, the number grows from 1 to 12. A dashed line at 10 marks the point after which Node prints a warning. If the panel unsubscribes, the number is 0 after each closing.',
        caption: 'A leak is a number that **does not come back**. Here it should be 0 after each closing.',
        svg: (() => { const base = 210, h = 14; return `${T(12, 24, 'listeners after closing', 'd-dim d-small')}${[0, 5, 10].map(v => T(52, base - v * h + 5, String(v), 'd-dim d-small d-end')).join('')}${L(`M62 ${base} H560`)}
          ${Array.from({ length: 12 }, (_, i) => `<rect class="${i > 9 ? 'f-red' : 'f-orange'}" x="${72 + i * 40}" y="${base - (i + 1) * h}" width="28" height="${(i + 1) * h}" rx="3"/>${T(86 + i * 40, base + 20, String(i + 1), 'd-dim d-small d-mid')}`).join('')}
          ${L(`M62 ${base - 10 * h} H560`, ' d-dash')}${T(572, base - 10 * h - 4, 'Node warns', 'd-warn')}${T(572, base - 10 * h + 16, 'from 11 on', 'd-warn')}${T(572, 132, 'without cleaning:', 'd-bad')}${T(572, 152, '1, 2, 3, … 12', 'd-bad')}${T(572, 192, 'with cleaning:', 'd-good')}${T(572, 212, 'always 0', 'd-good')}${T(306, 252, 'openings', 'd-dim d-small d-mid')}`; })()
      }
    ],
    steppers: [{
      id: 'eight', viewBox: '0 0 720 200', title: 'Eight o\'clock on Monday',
      desc: 'Seven frames. The first row shows the list that emit holds, the second the list in the Map. At the start both hold bell, school once, and board. The bell is called. Before the school is called, the Map gets a new list without it. emit still holds the old list, so the board is called as well. At nine o\'clock emit takes the new list with bell and board.',
      svg: `<g class="step-frame" data-caption="Step 1: the clock calls emit with hour, 8 and Monday. emit takes the list out of the Map. Both point to the same list with three entries.">${fr(['bell', 'gate', 'board'], ['bell', 'gate', 'board'], '', '', 'emit(\'hour\', 8, \'Monday\')', 'd-mono d-dim')}</g>
        <g class="step-frame" data-caption="Step 2: the first entry is the bell. It is called with 8 and Monday, and uses only the 8. Nothing changes in the Map.">${fr(['bell', 'gate', 'board'], ['bell', 'gate', 'board'], 'bell', 'bell', 'the bell strikes 8 times')}</g>
        <g class="step-frame" data-caption="Step 3: the second entry is marked with once. So it has to go before it is called. The Map gets a new list with bell and board. The list in the hand of emit stays as it is.">${fr(['bell', 'gate', 'board'], ['bell', 'board'], 'bell', 'gate', 'first remove: a new list for the Map', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: now the school is called, and the gate opens. If this listener threw an error or announced something itself, it would still never run a second time.">${fr(['bell', 'gate', 'board'], ['bell', 'board'], 'bell, school', 'gate', 'then call: the gate opens')}</g>
        <g class="step-frame" data-caption="Step 5: the board is still third in the list that emit holds, so it is called. With splice on one common list it would have moved up to second place, and would have been skipped.">${fr(['bell', 'gate', 'board'], ['bell', 'board'], 'bell, school, board', 'board', 'the board shows Monday, 8:00', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the list has been read to the end, and emit returns true. Nobody holds the old list any more, so its memory can be used again.">${fr([], ['bell', 'board'], 'bell, school, board', '', 'emit returns true', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: at nine, emit takes the list that is in the Map now. Bell and board are called, and the school is left in peace.">${fr(['bell', 'board'], ['bell', 'board'], 'bell, board', '', 'emit(\'hour\', 9, \'Monday\')', 'd-mono d-good')}</g>`
    }],
    bigPicture: [
      'The clock could call `bell.strike(8)`, `board.show(8)` and `school.open()` itself. Then every new listener would mean a change in the clock. With an emitter, the clock says only what has happened.',
      { figure: 'tower' },
      'A first version has ten lines and works. An interviewer knows this and asks about the rest: a function added twice, a `once` that is taken back, a list that changes while it is read. This guide walks from the small version to a complete one.',
      '"Implement a typed EventEmitter with on, off, once and safe emit" adds types, errors that harm nobody and an `AbortSignal`. "Design an event emitter" is about the design round. Here the measure is Node: its emitter is widely used, and its rules are written down.'
    ],
    stepsIntro: ['Everything was run in Node.js 26.15.1. The small version is the first walk, the finished class is the second. Each `hour` event carries two arguments: the hour and the day.'],
    steps: [
      {
        title: 'write the smallest version that works',
        body: [
          'You need a store from event names to lists, a method that adds, and a method that calls. `on` puts a function into the list of its event and makes the list if there is none. `emit` goes through the list and calls each function.',
          '**Several arguments** cost three dots: `emit(event, ...args)` collects them, `fn(...args)` hands them on. The bell takes only the hour, the board takes hour and day, and JavaScript does not mind if a function ignores an argument.',
          'Say two things now. `emit` is **synchronous**: when it returns, all listeners have run. And the listeners run in the order in which they were added. Both are rules in Node too.'
        ]
      },
      {
        title: 'add off, and choose what on returns',
        body: [
          '`off(event, fn)` looks for the function and removes it. It needs the **same** function that was given to `on`. `off(\'hour\', () => show())` creates a new function and removes nothing, without any message.',
          'So what should `on` give back? There are two good answers.',
          { table: { title: 'The result of `on`', head: ['It returns', 'Good', 'Less good'], rows: [
            ['the emitter (`this`), as in Node', '`tower.on(…).on(…)` in one chain', 'To clean up, you must keep the function yourself.'],
            ['an unsubscribe function', 'Works with arrow functions, and ends exactly this subscription', 'No chain, and people who know Node expect one.']
          ], note: 'One result cannot be both. Ask your interviewer, or choose and give your reason.' } },
          'The finished class returns the **function**, because forgotten cleaning is a more expensive mistake than two lines instead of one. `off` stays for people who expect it, and it returns `true` or `false`. A `false` in a test shows the mistake from above at once.'
        ]
      },
      {
        title: 'choose Map, and an array of entries',
        body: [
          'The small version keeps the lists in `{}`. It fails for names that every object already knows.',
          { figure: 'names' },
          '`{}.constructor` is a function, so `??=` sees a value there and makes no list. Then `push` is missing. Even `emit(\'constructor\')` fails, although nobody listens. Names often come from data: a file, a user, a plug-in. Node uses an object **without** a prototype. A `Map` is the clearer choice, and it accepts symbols as well.',
          'And the lists? A `Set` of functions looks modern and removes quickly. But it answers a question that nobody asked: what if the same function is added twice?',
          { figure: 'twice' },
          'Node calls it twice and removes one per `off`, the one that was added last. An array does the same without effort. With a `Set` you would have to say aloud that duplicates disappear. The DOM does this with `addEventListener`, so it is not wrong, only different.'
        ]
      },
      {
        title: 'let once be a note, not a disguise',
        body: [
          'The short way to write `once` is a wrapper that calls `off` and then the listener. It works until somebody changes their mind: on Sunday evening the school hears that Monday is a holiday, and calls `off(\'hour\', gate)`.',
          { figure: 'wrapper' },
          'In the small version the gate opened anyway. Node keeps the wrapper and remembers the original function on it. Simpler is a list of small objects: `{ fn, once, done }`. `off` compares `fn`, and it does not matter how the entry was added.',
          'What is `done` for? Suppose the bell listener itself calls `emit` when it is 8, to announce something. This inner `emit` runs the school listener. Then the outer `emit` goes on and finds the same entry in **its** list. Without the note, the gate would open twice.'
        ]
      },
      {
        title: 'never change a list that is being read',
        body: [
          'Now the bug that nearly every first version has. `once` removes itself with `splice` while `emit` goes through the same array. All later listeners move up by one, and the loop goes on to the next number. With bell, school and board, the small version called the bell and the school at eight, and **the board still showed the old hour**. At nine everything was fine, and that is why such a bug is hard to find.',
          { stepper: 'eight' },
          'The rule in the finished class: a list is **replaced, never changed**. `on` makes a new array with one entry more, and removing makes one with an entry less. `emit` can read its list in peace, without a copy.',
          'The usual alternative is `for (const fn of [...list])`, a copy in each `emit`. It gives the same behaviour. Both lead to the rules of Node: whoever is **added** during an `emit` is called from the next one on, and whoever is **removed** by an earlier listener is still called once more. If your interviewer finds the second rule strange, say that the browser does it the other way, and that it takes one more question in the loop.'
        ]
      },
      {
        title: 'give emit a result, and error a special place',
        body: [
          '`emit` returns `true` if there were listeners, and `false` if not. It does not return the results of the listeners. The clock must not depend on what the board answers.',
          '**A listener that throws.** In Node the error leaves `emit`, and the listeners after it are not called. This class does the same, because it is what a reader of Node code expects. If the board must run even when the rope of the bell is torn, each call needs its own `try`. The guide about the typed emitter compares the ways.',
          '**The event `error`.** For Node this name is special. If you emit `error` and nobody listens, `emit` **throws**. The reason is good: a failure that nobody handles must not vanish. So a tower without a listener for `error` stops loudly when the clock has a fault. With a listener, `error` is an event like any other.',
          { callout: { kind: 'warn', paras: ['The rule holds only for exactly this name. `emit(\'fail\', error)` with nobody listening returns `false`, and no one learns of the fault. If you use your own names for errors, check the result of `emit`.'] } }
        ]
      },
      {
        title: 'count the listeners, and catch the leak',
        body: [
          'Hedda has a panel on the phone that shows the present hour. Each opening calls `tower.on(\'hour\', draw)`. If closing forgets to unsubscribe, the panel is gone from the screen and still on the list.',
          { figure: 'leak' },
          'In a test, each panel kept about 1 MB of notes. After 50 openings and closings without cleaning, `listenerCount(\'hour\')` was 50, and memory had grown by 50 MB. With cleaning, both numbers were 0. After `removeAllListeners()` the 50 MB were gone too: the **list** held them, nothing else.',
          'So `listenerCount` turns "I believe we clean up" into a test with a number.',
          '`removeAllListeners(\'hour\')` empties one event, and without an argument it empties all. The code asks for `arguments.length` and not for `event === undefined`. Otherwise a misspelled constant, which is `undefined`, would silently empty the whole tower. Use this method only on your own emitter, because it also removes the listeners of others.',
          'When the last listener of an event leaves, the finished class deletes the key as well. With names such as `lesson:4711` this matters: 100,000 empty arrays left behind, with their names, took about 10 MB.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order for the interview' },
      { ordered: ['`Map`, `on`, `emit` with `...args`. Call it once and show that it works.', '`off`, and the question what `on` returns.', '`once` as a note in an entry. Say why not a wrapper.', 'Bell, school and board on paper: who is skipped? Then replace instead of change.', '`emit` returns a boolean, and `error` throws if nobody listens.', '`listenerCount`, `removeAllListeners`, and one test for the leak.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: a comparison with the original, the price of the design, names that are data, and who watches the list in production.',
    staffPoints: [
      { title: 'Compare with the original, and list what is different', body: [
        'The class was played against Node\'s `EventEmitter` in more than 40 scenes and in many thousand random programs with nested calls and errors. The behaviour is the same, apart from this list. I would put it at the top of the file.',
        { table: { title: 'Differences that stay', head: ['Situation', 'This class', 'Node 26.15.1'], rows: [
          ['`on` and `once` return', 'an unsubscribe function', 'the emitter'],
          ['`off` returns', '`true` or `false`', 'the emitter'],
          ['`off` without a function', 'returns `false`', 'throws a `TypeError`'],
          ['the names `8` and `\'8\'`', 'two events', 'one event, names become text'],
          ['`emit(\'error\', \'no power\')`, nobody listens', 'error with the text in `cause`', 'error with the text in its message'],
          ['`newListener`, the warning, listeners at the front', 'do not exist', 'exist']
        ], note: 'If a plain object is used as a name, Node turns it into `[object Object]`, so all objects are one event.' } }
      ] },
      { title: 'Know what replacing costs', body: [
        'Each `on` copies the list. For three listeners this hardly matters. For 10,000 listeners on one event, adding them all took about 30 ms, against far less than 1 ms with `push`. A copy in each `emit` costs little too: about 5 nanoseconds more with three listeners.',
        'So speed does not decide here. The argument for replacing is safety: the person who writes the next method that loops **cannot forget** to copy. If your lists are very long and change all the time, choose the copy in `emit`.'
      ] },
      { title: 'Treat event names as an interface', body: [
        'A misspelled name gives no error. `emit(\'huor\', 8)` returns `false`, and the village has no eight o\'clock. In plain JavaScript, export the names as constants from one file. With TypeScript, let the compiler check them.',
        'Also decide who may emit. If the tower hands out the whole emitter, the school can announce midnight. Hand out only `on` and `once`, and keep `emit` for the clock.'
      ] },
      { title: 'Let the leak report itself', body: [
        'Node prints `MaxListenersExceededWarning: Possible EventEmitter memory leak detected` when the 11th listener is added to one event. It is a hint and not a limit: all 11 are called. `setMaxListeners` moves the line. Do that only if you know the reason for the number.',
        'For your own class, report the largest `listenerCount` from time to time. A value that only grows, hour after hour, is most likely a leak.'
      ] }
    ],
    walks: [
      { label: 'emitter-first.mjs: small, chainable, and wrong in three places', lang: 'js',
        code: `// emitter-first.mjs: the smallest version that works, and what is still wrong
export class SmallEmitter {
  events = {};                       // wrong for some names, see step 3

  on(event, fn) {
    (this.events[event] ??= []).push(fn);
    return this;                     // so that calls can be chained
  }
  off(event, fn) {
    const list = this.events[event] ?? [];
    const at = list.indexOf(fn);
    if (at >= 0) list.splice(at, 1); // changes the list, see step 5
    return this;
  }
  once(event, fn) {
    const wrapper = (...args) => {   // off(event, fn) cannot find it, see step 4
      this.off(event, wrapper);
      fn(...args);
    };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    for (const fn of this.events[event] ?? []) fn(...args);
  }
}`,
        notes: [
          'This is a good answer for the first five minutes. `return this` allows `tower.on(…).once(…)`.',
          'Each comment names a bug that the steps repair. In an interview, say them yourself: "This works for the normal case. Three things are still wrong."',
          'In a run with bell, `once` for the school, and board, the first `emit` called bell and school, and skipped the board.'
        ] },
      { label: 'emitter.mjs: the finished class', lang: 'js',
        code: `// emitter.mjs: an event emitter that keeps the promises of Node
export class Emitter {
  #events = new Map();   // name -> list of entries; a list is replaced, never changed

  #add(event, fn, once) {
    if (typeof fn !== 'function') throw new TypeError('the listener must be a function');
    const entry = { fn, once, done: false };
    this.#events.set(event, [...(this.#events.get(event) ?? []), entry]);
    return () => this.#remove(event, entry);
  }

  #remove(event, entry) {
    const list = this.#events.get(event) ?? [];
    const rest = list.filter(other => other !== entry);
    if (rest.length > 0) this.#events.set(event, rest);
    else this.#events.delete(event);
    return rest.length < list.length;
  }

  on(event, fn) { return this.#add(event, fn, false); }
  once(event, fn) { return this.#add(event, fn, true); }

  off(event, fn) {
    const entry = this.#events.get(event)?.findLast(other => other.fn === fn);
    return entry !== undefined && this.#remove(event, entry);
  }

  emit(event, ...args) {
    const list = this.#events.get(event);
    if (!list) {
      if (event !== 'error') return false;
      const [error] = args;
      throw error instanceof Error ? error : new Error('Unhandled "error" event', { cause: error });
    }
    for (const entry of list) {
      if (entry.once) {
        if (entry.done) continue;       // an emit inside an emit was faster
        entry.done = true;
        this.#remove(event, entry);     // first remove, then call
      }
      entry.fn.apply(this, args);
    }
    return true;
  }

  listenerCount(event) { return this.#events.get(event)?.length ?? 0; }

  removeAllListeners(event) {
    if (arguments.length === 0) this.#events.clear();
    else this.#events.delete(event);
  }
}`,
        notes: [
          '`#add` never uses `push`. It builds a new array and puts it into the `Map`. `#remove` does the same with `filter`. These are the only two places where a list changes.',
          'The returned function remembers its `entry`. A second call finds nothing and does no harm, even if the same function has been added again since.',
          '`findLast` takes the entry that was added last, as Node does. For equal functions this decides which place in the order stays.',
          'In `emit`, the entry is marked and removed **before** the call. `entry.fn.apply(this, args)` sets `this` to the emitter for normal functions, which is a rule in Node as well. Arrow functions ignore it.',
          'If the value for `error` is not an `Error`, it is packed into one, with the value in `cause`. So `catch` always gets a stack.'
        ] },
      { label: 'tower.mjs: a morning in the village', lang: 'js',
        code: `// tower.mjs: the clock announces, and three listeners react
import { Emitter } from './emitter.mjs';

const tower = new Emitter();
const strike = hour => console.log(\`bell: strikes \${hour} times\`);
const show = (hour, day) => console.log(\`board: \${day}, \${hour}:00\`);

tower.on('hour', strike);
tower.once('hour', (hour, day) => console.log(\`school: the gate opens, \${day}\`));
const stopBoard = tower.on('hour', show);
tower.on('error', error => console.log(\`keeper: \${error.message}\`));

tower.emit('hour', 8, 'Monday');
tower.emit('hour', 9, 'Monday');

console.log(tower.off('hour', strike));           // the bell is repaired
stopBoard();                                      // the board is switched off
console.log(tower.emit('hour', 10, 'Monday'), tower.listenerCount('hour'));

tower.emit('error', new Error('the clock has stopped'));`,
        notes: [
          'It prints: `bell: strikes 8 times`, `school: the gate opens, Monday`, `board: Monday, 8:00`, `bell: strikes 9 times`, `board: Monday, 9:00`, `true`, `false 0`, `keeper: the clock has stopped`.',
          '`strike` has a name, so `off` can find it. The board uses the function that `on` has returned.',
          'After both have left, `emit` returns `false`. The last line would throw if there were no listener for `error`.'
        ] },
      { label: 'emitter.test.mjs: the same scenes for two emitters', lang: 'js',
        code: `// emitter.test.mjs: one list of scenes, played with Node's emitter and with ours
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { Emitter } from './emitter.mjs';

const scenes = {
  'arguments, order and return value'(tower, log) {
    log.push(tower.emit('hour', 7));
    tower.on('hour', (...args) => log.push(['bell', ...args]));
    tower.on('hour', hour => log.push(['board', hour]));
    log.push(tower.emit('hour', 8, 'Monday'));
  },
  'the same function twice, off once'(tower, log) {
    const bell = () => log.push('bell');
    tower.on('hour', bell); tower.on('hour', () => log.push('board')); tower.on('hour', bell);
    tower.off('hour', bell);                      // the last one goes
    tower.emit('hour'); log.push(tower.listenerCount('hour'));
  },
  'off finds a listener that was added with once'(tower, log) {
    const gate = () => log.push('gate');
    tower.once('hour', gate); tower.off('hour', gate);
    log.push(tower.emit('hour'));
  },
  'once in the middle does not hide the next one'(tower, log) {
    for (const name of ['bell', 'gate', 'board']) {
      tower[name === 'gate' ? 'once' : 'on']('hour', () => log.push(name));
    }
    tower.emit('hour'); tower.emit('hour');
  },
  'an emit inside an emit runs once only once'(tower, log) {
    tower.on('hour', hour => { if (hour === 8) tower.emit('hour', 9); });
    tower.once('hour', hour => log.push(hour));
    tower.emit('hour', 8);
  },
  'added during emit: next time, removed: last time'(tower, log) {
    const board = () => log.push('board');
    tower.once('hour', () => { tower.on('hour', () => log.push('new')); tower.off('hour', board); });
    tower.on('hour', board);
    tower.emit('hour'); tower.emit('hour');
  },
  'difficult names'(tower, log) {
    for (const name of ['constructor', '__proto__', 'toString', Symbol('hour')]) {
      log.push(tower.emit(name));
      tower.on(name, () => log.push('called')); log.push(tower.emit(name));
    }
  },
  'an error leaves emit, and error needs a listener'(tower, log) {
    tower.once('hour', () => { throw new Error('the rope is torn'); });
    tower.on('hour', () => log.push('board'));
    for (const name of ['hour', 'error']) {
      try { tower.emit(name, new Error('no power')); } catch (error) { log.push(error.message); }
    }
    log.push(tower.listenerCount('hour'));
  }
};

for (const [name, play] of Object.entries(scenes)) {
  test(name, () => {
    const ours = [], node = [];
    play(new Emitter(), ours);
    play(new EventEmitter(), node);
    assert.ok(ours.length > 0);
    assert.deepEqual(ours, node);
  });
}

test('fifty panels, opened and closed, leave nothing behind', () => {
  const tower = new Emitter();
  const panel = () => {};
  const stops = Array.from({ length: 50 }, () => tower.on('hour', panel));
  assert.equal(tower.listenerCount('hour'), 50);
  for (const stop of stops) { stop(); stop(); }   // a second stop does no harm
  assert.equal(tower.listenerCount('hour'), 0);
});`,
        notes: [
          'Each scene gets an emitter and a log. It is played with both classes, and the two logs must be equal. So Node is the expected value, and you cannot write down a wrong one.',
          'The scenes use only what both share. They do not use the result of `on`, since it differs on purpose.',
          '`assert.ok(ours.length > 0)` protects against an empty scene, which would be equal without testing anything.',
          'The last test is about our own promise: 50 subscriptions, all ended, count 0. All nine tests passed with `node --test`. Taking `done` out of the class makes the fifth scene fail.'
        ] }
    ],
    demos: [
      {
        title: 'Three ways to keep the bell',
        intro: 'The same buttons work on three kinds of list. Try two orders of clicks: `once`, `off`, `emit`, and then `on`, `on`, `off`, `emit`.',
        markup: `<div class="demo-controls"><label>The list is <select class="ks-kind"><option value="array">an array of functions</option><option value="set">a Set of functions</option><option value="entry">an array of entries (this guide)</option></select></label><button type="button" class="ks-on">on(bell)</button><button type="button" class="ks-once">once(bell)</button><button type="button" class="ks-off">off(bell)</button><button type="button" class="ks-emit">emit</button><button type="button" class="ks-reset">Start again</button></div>
          <div class="demo-stage"><p>In the list: <span class="ks-list"></span></p><ol class="ks-log"></ol></div><p class="demo-readout ks-read" aria-live="polite"></p>`,
        css: '.ks-list code{display:inline-block;margin:2px 6px 2px 0;padding:2px 8px;border:1px solid #64748b;border-radius:6px}.ks-log{margin:0;padding-left:1.6em;min-height:5em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let list, strikes, log;
          const bell = () => { strikes++; }, isSet = () => $('.ks-kind').value === 'set', isEntry = () => $('.ks-kind').value === 'entry';
          const put = x => { if (isSet()) list.add(x); else list.push(x); };
          const size = () => isSet() ? list.size : list.length;
          function drop(match) { if (isSet()) return list.delete(match); let i = -1; list.forEach((x, k) => { if ((isEntry() && x !== match ? x.fn : x) === match) i = k; }); if (i >= 0) list.splice(i, 1); return i >= 0; }
          function note(text, read) { log.push(text); G.put($('.ks-log'), log.slice(-6).map(t => G.el('li', {}, t))); $('.ks-log').start = Math.max(1, log.length - 5); show(read); }
          function show(read) {
            const label = x => isEntry() ? (x.once ? '{ fn: bell, once: true }' : '{ fn: bell, once: false }') : x === bell ? 'bell' : 'wrapper around bell';
            G.put($('.ks-list'), size() ? [...list].map(x => G.el('code', {}, label(x))) : 'nobody'); G.put($('.ks-read'), read);
          }
          function reset() { list = isSet() ? new Set() : []; log = []; G.put($('.ks-log')); show('The list is empty.'); }
          $('.ks-on').addEventListener('click', () => { const before = size(); put(isEntry() ? { fn: bell, once: false } : bell); note('on(bell): ' + size() + ' in the list', size() === before ? 'The Set already had this function. The second on did nothing.' : 'The bell is on the list.'); });
          $('.ks-once').addEventListener('click', () => {
            if (isEntry()) put({ fn: bell, once: true }); else { const wrapper = () => { drop(wrapper); bell(); }; put(wrapper); }
            note('once(bell): ' + size() + ' in the list', isEntry() ? 'The entry holds the bell itself and a note.' : 'The list holds a new function. The bell is hidden inside it.');
          });
          $('.ks-off').addEventListener('click', () => {
            const before = size(), found = drop(bell);
            note('off(bell): ' + size() + ' in the list', found ? (isSet() ? 'The bell is gone, also for everybody else who had added it.' : 'One was removed, the one that was added last.') : before ? 'off found no bell, only wrappers. Nothing was removed.' : 'There was nobody to remove.');
          });
          $('.ks-emit').addEventListener('click', () => {
            strikes = 0; const had = size(); for (const x of [...list]) { if (isEntry()) { if (x.once) drop(x); x.fn(); } else x(); }
            note('emit: the bell was called ' + strikes + (strikes === 1 ? ' time' : ' times'), had ? 'emit returns true.' : 'Nobody is listening. emit returns false.');
          });
          $('.ks-reset').addEventListener('click', reset); $('.ks-kind').addEventListener('change', reset); reset();
        },
        read: 'After `once` and `off`, the first two lists still call the bell, and the entries do not. After `on`, `on` and `off`, the array and the entries call it once, and the `Set` does not call it at all.'
      },
      {
        title: 'The panel that never leaves',
        intro: 'Open and close the panel of the tower, with and without cleaning up. Then let the clock strike, and see who is still called.',
        markup: `<div class="demo-controls"><label>Closing the panel <select class="lk-mode"><option value="forget">forgets to unsubscribe</option><option value="stop">calls the unsubscribe function</option></select></label><button type="button" class="lk-toggle">Open the panel</button><button type="button" class="lk-five">Open and close 5 times</button><button type="button" class="lk-hour">The clock strikes</button><button type="button" class="lk-all">removeAllListeners('hour')</button></div>
          <div class="demo-stage"><p>The panel is <strong class="lk-state">closed</strong>. listenerCount('hour'): <strong class="lk-count">0</strong></p><div class="lk-marks" aria-hidden="true"></div><p class="lk-warn"></p></div><p class="demo-readout lk-read" aria-live="polite"></p>`,
        css: '.lk-marks{display:flex;flex-wrap:wrap;gap:4px;min-height:22px}.lk-marks i{width:18px;height:18px;border-radius:4px;background:#64748b}.lk-marks .is-open{background:#15803d}.lk-warn{color:#fbbf24;min-height:1.6em}:root[data-theme="light"] .lk-warn{color:#92400e}:root[data-theme="light"] .lk-marks i{background:#94a3b8}:root[data-theme="light"] .lk-marks .is-open{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s); let list = [], panel = null, hour = 7, warned = false;
          const on = fn => { const entry = { fn }; list = [...list, entry]; if (list.length > 10) warned = true; return () => { list = list.filter(e => e !== entry); }; };
          const open = () => { const p = { open: true, drawn: 0 }; p.stop = on(() => { p.drawn++; return p.open; }); p.entry = list[list.length - 1]; panel = p; };
          const close = () => { panel.open = false; if ($('.lk-mode').value === 'stop') panel.stop(); panel = null; };
          const count = n => n + (n === 1 ? ' listener' : ' listeners');
          function draw(text) {
            G.put($('.lk-state'), panel ? 'open' : 'closed'); G.put($('.lk-count'), list.length); G.put($('.lk-toggle'), panel ? 'Close the panel' : 'Open the panel');
            G.put($('.lk-marks'), list.map(e => G.el('i', { class: panel && e === panel.entry ? 'is-open' : null })));
            G.put($('.lk-warn'), warned ? 'Node would have warned: possible memory leak, 11 hour listeners added.' : ''); G.put($('.lk-read'), text);
          }
          const after = () => { const extra = list.length - (panel ? 1 : 0); return extra ? count(extra) + ' of closed panels left on the list.' : 'No closed panel is on the list.'; };
          $('.lk-toggle').addEventListener('click', () => { if (panel) close(); else open(); draw(after()); });
          $('.lk-five').addEventListener('click', () => { if (panel) close(); for (let i = 0; i < 5; i++) { open(); close(); } draw(after()); });
          $('.lk-hour').addEventListener('click', () => { hour = hour % 12 + 1; let seen = 0; for (const e of list) if (e.fn()) seen++; draw(hour + ' o\'clock: ' + count(list.length) + ' called, ' + seen + ' of them for a panel that somebody can see.'); });
          $('.lk-all').addEventListener('click', () => { list = []; warned = false; draw(panel ? 'The list is empty. The open panel gets no hours any more.' : 'The list is empty.'); });
          $('.lk-mode').addEventListener('change', () => { list = []; panel = null; warned = false; draw('New setting, empty list.'); });
          draw('Nobody is listening yet.');
        },
        read: 'Forget to unsubscribe, and press "Open and close 5 times" three times: 15 listeners, and no panel on the screen. With cleaning, the number is 0 after each round. `removeAllListeners` also stops an open panel, and that is why it is not a way to clean up after yourself.'
      }
    ],
    mistakes: [
      { wrong: 'I remove a listener with `off(\'hour\', () => show())`, exactly as I added it.', right: 'It looks the same and is another function. Keep the first one in a variable, or use the function that `on` returns.' },
      { wrong: '`once` is three lines: a wrapper that calls `off` and then `fn`.', right: 'Then `off(event, fn)` does not find it, and the gate opens on a holiday. Put `once` as a note into the entry.' },
      { wrong: 'I loop over the array and let listeners remove themselves with `splice`.', right: 'The next listener moves up and is skipped. Replace the list at each change, or loop over a copy.' },
      { wrong: 'A plain object is enough as a store. Nobody calls an event `constructor`.', right: 'Until names come from data. Then `on` and even `emit` throw a `TypeError`. A `Map` costs nothing more.' },
      { wrong: 'A `Set` is better than an array, since it removes duplicates.', right: 'Two parts of the program may add the same function. In a `Set`, the first one to leave silences the other.' },
      { wrong: '`emit(\'error\', …)` is an event like any other.', right: 'Not in Node. Without a listener it throws. Add a listener for `error` to every emitter that may fail.' },
      { wrong: 'The panel is closed, so its listener will be collected as garbage.', right: 'The emitter still points to it, and to everything that it remembers. Only unsubscribing helps. Count the listeners in a test.' }
    ],
    say: [
      'I start with a Map from the event name to a list, on and emit with rest arguments, and show that it works. I take a Map and not a plain object, because names such as constructor already exist on objects.',
      'The list holds small entries: the function and a note whether it runs only once. Without a wrapper, off finds a once listener too. I keep duplicates, as Node does, and off removes the one that was added last.',
      'I never change a list in place. Adding and removing create a new array, so an emit that is running reads its own list to the end, and nobody is skipped. A once entry is marked and removed before it is called, so that a nested emit cannot run it twice.',
      'on returns a function that ends the subscription. I give up chaining for that, because forgotten listeners are the usual leak. emit returns whether anybody listened, and error without a listener throws. I test by playing the same scenes with the emitter of Node, and I check that the count goes back to zero.'
    ],
    follow: [
      ['Why not simply use the emitter of Node in the browser?', 'It is part of Node and not of the browser, so a bundler would have to add a copy. The browser has `EventTarget`, which has its own rules: a function added twice runs once, and the data sits in an event object. For a small page this is often enough. A class of our own is worth it if we want several arguments, or the same code on both sides.'],
      ['Could `on` offer both, chaining and unsubscribing?', 'You could add a second method, for example `subscribe`, that returns the function, and let `on` return the emitter as in Node. Then existing habits still work. The price is that two methods do nearly the same, and new colleagues will use the one that leaks. I would do it only for a library that has to replace the emitter of Node.'],
      ['What would you change to call the listeners later, and not at once?', 'I would put the loop into `queueMicrotask`. Then the clock would not wait for slow listeners. But the clock could no longer see an error, the result of `emit` would say little, and tests would have to wait. A listener with heavy work can postpone this work itself. So I keep `emit` synchronous.'],
      ['How do you wait for an event with `await`?', 'Node has a function for it: `once(emitter, \'hour\')` from `node:events` gives a promise with an array of the arguments. It is rejected if `error` comes first. For our own class it is one line: `new Promise(done => tower.once(\'hour\', done))`. It passes on only the first argument, and it may wait for ever.'],
      ['Should somebody who comes late get the last event?', 'Not from an emitter. An event is a moment. If the board is switched on at ten past eight, it needs the present time, and that is state. Let it ask the clock once and then listen. Some brokers keep the last message of each topic, but that is another promise, for another class.']
    ],
    quiz: [
      ['Listeners: bell, school with `once`, board. `emit` loops over the live array, and `once` uses `splice`. Who is called?', 'Bell and school. The school removes itself, the board moves from place three to place two, and the loop goes on with place three.'],
      ['`on(\'hour\', bell)`, `on(\'hour\', bell)`, `off(\'hour\', bell)`. How often does the bell run at the next `emit`?', 'Once, here and in Node. In a `Set` of functions it would not run at all.'],
      ['The bell listener removes the board during an `emit`. Is the board still called this time?', 'Yes, once more, here and in Node. The running `emit` reads the list that it took at the start.'],
      ['`emit(\'error\', new Error(\'no power\'))` and nobody listens. What happens?', '`emit` throws this error. With any other name it would return `false`.'],
      ['`const names = { hour: \'hour\' }`, and somebody writes `removeAllListeners(names.huor)`. What is removed here?', 'Nothing. The argument is `undefined`, but there is an argument. A version that tests for `event === undefined` would empty the whole emitter.'],
      ['A `once` listener throws. Is it called again at the next `emit`?', 'No. It was removed before the call, so the error cannot keep it on the list.'],
      ['After 50 panels, `listenerCount(\'hour\')` is 50, and only one panel is open. What do you look for?', 'For the place where a panel closes. It must call the function that `on` returned. 49 closed panels are still held in memory.']
    ],
    takeaways: [
      'Use a `Map` for the events, because a plain object already knows names such as `constructor`.',
      'Keep entries, not wrappers, so that `off` finds a listener that was added with `once`.',
      'Replace a list instead of changing it, and no listener is ever skipped.',
      'Mark and remove a `once` entry before you call it.',
      'Let `on` return the function that ends this subscription.',
      'The event `error` without a listener must be loud.',
      'Count listeners: after closing, the number must be the old one.',
      'Play the same scenes with the original, and write down every difference that you keep.'
    ],
    related: ['typed-event-emitter', 'event-emitter', 'pubsub-broker', 'dom-events', 'closures'],
    staff: [
      'Test against Node\'s own emitter with a common list of scenes, and document each difference.',
      'Choose a design in which the next method cannot forget to copy the list.',
      'Export event names as constants or types, and give only the owner the right to emit.',
      'Report the largest number of listeners per event, and look into a number that only grows.'
    ],
    sources: [
      ['Node.js Docs: Events', 'https://nodejs.org/api/events.html'],
      ['Node.js Docs: error events', 'https://nodejs.org/api/events.html#error-events'],
      ['MDN: Map, and how it differs from objects', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: Array.prototype.splice()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice'],
      ['MDN: addEventListener, multiple identical listeners', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['ECMAScript: array iterators', 'https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array-iterator-objects']
    ],
    portal: {
      good: [
        'A `Map` from names to arrays of `{ fn, once }`. `off` compares `fn`, so it finds `once` listeners too, and `on` returns a function that ends exactly this subscription.',
        'Replace the array at each change, so that a running `emit` skips nobody. Remove a `once` entry before calling it, and throw if `error` has no listener.'
      ],
      code: { lang: 'js', tags: ['js', 'patterns', 'memory'], src: "for (const entry of list) {\n  if (entry.once) {\n    if (entry.done) continue;\n    entry.done = true;\n    this.#remove(event, entry);   // first remove, then call\n  }\n  entry.fn.apply(this, args);\n}" }
    }
  });
})();
