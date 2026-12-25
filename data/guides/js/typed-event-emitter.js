(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the live list on the left, the copy in the middle, what happened on the right.
  const fr = (live, copy, log, note, nk = 'd-dim') => { const col = (x, w, rows) => rows.map(([s, k, c], i) => B(x, 34 + i * 34, w, 28, k, [s, c || M])).join('');
    return `${T(112, 20, 'the live list', 'd-bold d-mid')}${T(342, 20, 'the copy', 'd-bold d-mid')}${T(590, 20, 'what happened', 'd-bold d-mid')}${col(12, 200, live)}${col(242, 200, copy)}${log.map(([s, c], i) => T(476, 53 + i * 34, s, c || 'd-text')).join('')}${T(360, 226, note, nk + ' d-mid')}`; };
  const LV = ['siren', 'door (once)', 'pagers', 'log book'];

  registerGuide('typed-event-emitter', {
    schema: 2,
    id: 'typed-event-emitter', track: 'js', order: 17, level: 'Medium',
    title: 'Implement a typed EventEmitter with on, off, once and safe emit',
    concepts: ['javascript', 'typescript', 'patterns', 'events'],
    verified: '2026-12-25',
    goal: 'A call reaches a volunteer lifeboat station. The siren has to sound, the pagers have to ring, and the log book has to be written, even if one of the three is broken. An event emitter connects them. By the end of this guide you will be able to write one with types that catch a wrong event name or a wrong payload, decide what happens when a listener throws or changes the list during an emit, clean up with an `AbortSignal`, and say when the built-in `EventTarget` or the emitter of Node is enough.',
    question: ['Implement a typed EventEmitter with on, off, once and safe emit.'],
    ask: [
      'Write an emitter with `on`, `off`, `once` and `emit`, and **types** for event names and payloads.',
      'What happens if a listener is added or removed **during** an emit?',
      'What happens to the others if **one listener throws**, or if it is `async` and fails later?',
      'How do you make sure that no listener is left behind?'
    ],
    plain: 'One part of a program announces that something has happened. Other parts react. How do you connect them so that a spelling mistake is found while typing, a broken listener harms nobody else, and nobody goes on listening for ever?',
    expects: [
      'That you describe each event as a **tuple of arguments**, so that events without a payload need no trick.',
      'That each `on` is a **subscription** of its own, with a function that ends exactly this one.',
      'That `emit` goes through a **copy**, and that you can say when a live `Set` really never ends.',
      'That you **choose** what happens to an error, and do not swallow it.',
      'That you know what the types do **not** protect against.'
    ],
    words: [
      ['Event', 'A named announcement that something has happened, such as `call`.'],
      ['Listener', 'A function that is called when the event happens.'],
      ['Emitter', 'The object in the middle. It knows the listeners and calls them.'],
      ['Emit', 'To announce an event. All its listeners are called, one after the other.'],
      ['Payload', 'The data that travels with an event.'],
      ['Subscription', 'One entry in the list: this listener, for this event, until it is ended.'],
      ['Event map', 'A type that lists all event names and the data of each one.'],
      ['Tuple type', 'An array type with a fixed length and a type for each place, such as `[id: number, crew: number]`.'],
      ['`keyof`', 'A type operator. `keyof Events` is the union of all event names.'],
      ['Constraint', 'What a type parameter has to fulfil. It stands after `extends`.'],
      ['Snapshot', 'A copy of the list, taken when the emit begins.'],
      ['Uncaught error', 'An error that nobody has caught. A browser reports it, and Node ends the process.'],
      ['Rejection', 'The failure of a promise. A normal `try` around the call does not see it.'],
      ['`AbortSignal`', 'An object that tells everybody who holds it: stop now.']
    ],
    prereqs: [['ts-basics', 'interfaces, unions and simple generics'], ['closures', 'why the returned function remembers its subscription'], ['js-dom-events', 'how listeners work in the browser']],
    analogy: {
      title: 'the duty board',
      paras: [
        'In the lifeboat station hangs a board with one column for each kind of news: "call", "launched", "stand down". Whoever wants to react hangs a card under the news. Maren, who is on duty, does not know what the cards do. When a call comes in, Maren reads the cards in the column "call" from top to bottom and does what they say: sound the siren, ring the pagers, write in the log book.',
        'Maren works from a **photo** of the column, so that a card hung up in the middle of the alarm causes no confusion. If the pagers are out of order, Maren notes that and goes on, because the log book is not less important. A card marked "only once" is taken down **before** it is followed. And a volunteer who leaves takes their cards along.'
      ]
    },
    figures: [
      {
        id: 'store', viewBox: '0 0 720 232', title: 'What the emitter keeps',
        desc: 'A Map with event names as keys. The key call leads to a Set with three entries: siren, pagers and log book. The key launched leads to a Set with one entry, log book, marked as once. The event standDown has no listeners, so it has no key in the Map at all. Each entry holds the function, the mark once, and a function stop.',
        caption: 'One entry for each **subscription**. An event without listeners takes no space.',
        svg: `${T(80, 22, 'Map', 'd-dim d-mid')}${T(420, 22, 'Set of entries: { fn, once, stop }', 'd-dim d-mid')}
          ${B(12, 36, 136, 48, 'f-blue', ['\'call\'', M])}${A('M148 60 H184')}${['siren', 'pagers', 'log book'].map((n, i) => B(192 + i * 176, 36, 164, 48, 'f-green', n)).join('')}
          ${B(12, 104, 136, 48, 'f-blue', ['\'launched\'', M])}${A('M148 128 H184')}${B(192, 104, 164, 48, 'f-yellow', 'log book, once')}
          <rect class="f-none d-dash" x="12" y="172" width="136" height="48" rx="8"/>${T(80, 201, '\'standDown\'', 'd-mono d-faint d-mid')}${T(192, 201, 'nobody listens, so there is no key', 'd-dim')}`
      },
      {
        id: 'types', viewBox: '0 0 720 238', title: 'From one line to two signatures',
        desc: 'Three rows. call is a tuple with one Call, so a listener takes one Call and emit needs one. launched is a tuple with callId and crew, so a listener takes two numbers and emit needs two. standDown is an empty tuple, so a listener takes nothing and emit needs only the name.',
        caption: 'The tuple **is** the list of arguments. An empty tuple means: no payload.',
        svg: `${T(136, 22, 'in the event map', 'd-dim d-mid')}${T(382, 22, 'the listener', 'd-dim d-mid')}${T(604, 22, 'the emit', 'd-dim d-mid')}${[['call: [call: Call]', '(call) =&gt; void', 'emit(\'call\', call)'], ['launched: [id, crew]', '(id, crew) =&gt; void', 'emit(\'launched\', 41, 5)'], ['standDown: []', '() =&gt; void', 'emit(\'standDown\')']].map(([a, b, c], i) => { const y = 36 + i * 66; return `${B(12, y, 248, 48, 'f-purple', [a, M])}${A(`M260 ${y + 24} H284`)}${B(292, y, 180, 48, 'f-blue', [b, M])}${B(490, y, 218, 48, 'f-green', [c, M])}`; }).join('')}`
      },
      {
        id: 'live', viewBox: '0 0 720 286', title: 'When does a loop over the live Set never end?',
        desc: 'Four rows, each with what the listener does and the result of a loop over the live Set. It adds one other function: that one runs too, then the loop ends. It adds itself again: nothing changes, because it is already in the Set. It removes itself and adds itself again: the loop never ends. Each new function adds another new function: the loop never ends.',
        caption: 'Only **two** of the four never end: each run has to put something new at the end of the list.',
        svg: `${T(180, 22, 'what the listener does', 'd-dim d-mid')}${T(540, 22, 'a loop over the live Set', 'd-dim d-mid')}${[['adds one other function', 'runs it too, then ends', 'f-yellow'], ['adds itself again', 'ends: it is already in the Set', 'f-green'], ['removes itself, then adds itself', 'never ends', 'f-red'], ['adds a new one that does the same', 'never ends', 'f-red']].map(([a, b, k], i) => { const y = 36 + i * 62; return `${B(12, y, 336, 46, 'f-grey', a)}${A(`M348 ${y + 23} H372`)}${B(380, y, 328, 46, k, b)}`; }).join('')}`
      },
      {
        id: 'errors', viewBox: '0 0 720 262', title: 'The pagers fail. What now?',
        desc: 'Three rows, each with siren, pagers and log book. First, no try: the siren sounds, the pagers throw, the log book is never written, and the station gets the error. Second, collect: all three run, and at the end the station gets one error that holds all of them. Third, report: all three run, the error goes to a handler, and the station goes on.',
        caption: 'In the first row the **log book** pays for an error of the pagers, and so does the station.',
        svg: `${[['no try', 'not written', 'f-grey', 'emit throws', 'd-bad'], ['collect', 'written', 'f-green', 'throws at the end', 'd-warn'], ['report', 'written', 'f-green', 'emit returns', 'd-good']].map(([n, l, k, e, ek], i) => { const y = 34 + i * 76; return `${T(12, y + 32, n, 'd-bold')}${B(92, y, 130, 54, 'f-green', 'siren', ['sounds', S])}${A(`M222 ${y + 27} H236`)}${B(244, y, 130, 54, 'f-red', 'pagers', ['throw', S])}${A(`M374 ${y + 27} H388`, i ? '' : '-bad')}${B(396, y, 130, 54, k, 'log book', [l, S])}${T(548, y + 32, e, ek)}`; }).join('')}${T(548, 20, 'the station sees', 'd-dim')}`
      },
      {
        id: 'narrow', viewBox: '0 0 720 226', title: 'One emitter, two views',
        desc: 'The class Station holds the whole emitter in a private field and may call emit. Outside, the same object is offered under a narrower type with on, once and off only. The siren and the log book can listen, but calling emit from there is an error for TypeScript.',
        caption: 'Only the station can announce a call. For everybody else `emit` **does not exist** in the type.',
        svg: `<rect class="f-none d-dash" x="12" y="28" width="328" height="184" rx="10"/>${T(176, 20, 'class Station', 'd-bold d-mid')}${B(32, 46, 288, 64, 'f-blue', ['#events: Emitter', M], ['on, once, off, emit', S])}${B(32, 132, 288, 64, 'f-green', ['events: Pick&lt;Emitter, …&gt;', M], ['the same object: on, once, off', S])}${A('M176 110 V124')}
          ${B(490, 46, 218, 64, 'f-grey', 'siren, log book', ['listen with events.on', S])}${B(490, 132, 218, 64, 'f-red', ['events.emit(…)', M], ['error in TypeScript', S])}${A('M490 78 H416 V150 H328', '-good')}${A('M490 178 H328', '-bad')}`
      }
    ],
    steppers: [{
      id: 'emit', viewBox: '0 0 720 240', title: 'One call, four listeners, three surprises',
      desc: 'Seven frames. The live list has siren, door marked once, pagers and log book. Emit makes a copy. The siren runs and adds a floodlight, which appears in the live list only. The door is removed from the live list and then runs. The pagers throw, and the error is reported. The log book runs. The floodlight is not called for this call. At the next call the copy has siren, pagers, log book and floodlight.',
      svg: `<g class="step-frame" data-caption="Step 1: a call comes in, and the station calls emit. The emitter takes a copy of the live list. From now on it works through this copy.">${fr(LV.map(n => [n, 'f-blue']), LV.map(n => [n, 'f-grey']), [['copy made']], 'emit(\'call\', call)', 'd-mono')}</g>
        <g class="step-frame" data-caption="Step 2: the siren sounds. It is night, so this listener also adds a floodlight for the harbour. The new listener joins the live list. The copy does not change.">${fr([...LV.map(n => [n, 'f-blue']), ['floodlight', 'f-yellow']], LV.map((n, i) => [n, i ? 'f-grey' : 'f-green']), [['siren sounds', 'd-good'], ['floodlight added', 'd-warn']], 'added now, called next time', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the listener that opens the boathouse door was added with once. It is taken out of the live list first, and called after that. If it threw an error, or announced another call itself, it would still have run only once.">${fr([['siren', 'f-blue'], ['door (gone)', 'f-none', 'd-mono d-faint'], ['pagers', 'f-blue'], ['log book', 'f-blue'], ['floodlight', 'f-yellow']], LV.map((n, i) => [n, i > 1 ? 'f-grey' : 'f-green']), [['siren sounds', 'd-good'], ['door opens', 'd-good']], 'remove first, then call')}</g>
        <g class="step-frame" data-caption="Step 4: the pagers throw an error. The emitter catches it and gives it to the error handler, together with the name of the event. It does not stop.">${fr([['siren', 'f-blue'], ['pagers', 'f-red'], ['log book', 'f-blue'], ['floodlight', 'f-yellow']], LV.map((n, i) => [n, i === 2 ? 'f-red' : i > 2 ? 'f-grey' : 'f-green']), [['siren sounds', 'd-good'], ['door opens', 'd-good'], ['pagers: error reported', 'd-bad']], 'onError(error, \'call\')', 'd-mono d-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the log book is written, although the listener before it has failed. Neither of them knows about the other.">${fr([['siren', 'f-blue'], ['pagers', 'f-blue'], ['log book', 'f-blue'], ['floodlight', 'f-yellow']], LV.map((n, i) => [n, i === 2 ? 'f-red' : 'f-green']), [['siren sounds', 'd-good'], ['door opens', 'd-good'], ['pagers: error reported', 'd-bad'], ['log book written', 'd-good']], 'the error has harmed nobody else', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the copy is finished, and emit returns to the station. The floodlight was not called. It was added after the copy had been made.">${fr([['siren', 'f-blue'], ['pagers', 'f-blue'], ['log book', 'f-blue'], ['floodlight', 'f-yellow']], [['thrown away', 'f-none', 'd-dim']], [['emit returns', 'd-good']], 'the station goes on')}</g>
        <g class="step-frame" data-caption="Step 7: the next call takes a new copy. The door is no longer in it, and the floodlight is. If the siren added a floodlight at each call, there would be more and more of them: a leak that no copy prevents.">${fr([['siren', 'f-blue'], ['pagers', 'f-blue'], ['log book', 'f-blue'], ['floodlight', 'f-blue']], [['siren', 'f-grey'], ['pagers', 'f-grey'], ['log book', 'f-grey'], ['floodlight', 'f-grey']], [['a new copy']], 'the second call')}</g>`
    }],
    bigPicture: [
      'The station does not call the siren directly. It only says "a call has come in". So a new listener, such as a floodlight, can be added without touching the station.',
      { figure: 'store' },
      'The basic code has about fifteen lines. The rest of the interview is about **promises** that the emitter makes: when a new listener counts, whether a removed one can still be called, who hears about an error, and what the types guarantee.',
      '"Custom EventEmitter" builds one in plain JavaScript, and "Design an event emitter" discusses the design. This guide is about the types and about a **safe** emit.'
    ],
    stepsIntro: ['Everything was run with TypeScript 7.1.2 in strict mode and Node.js 26.15.1. The complete class is the first walk below.'],
    steps: [
      {
        title: 'describe the events as tuples',
        body: [
          { figure: 'types' },
          'Write one interface that names each event, and for each one the **list of arguments** as a tuple. The names inside the tuple, such as `callId`, are only for people.',
          'From this, two signatures follow. `on` takes a name `K` from `keyof E`, and a listener of type `(...args: E[K]) => void`. `emit` takes the same name and then `...args: E[K]`. An event without data is an empty tuple, and `emit(\'standDown\')` needs nothing more. Many examples use `void` for this, together with a conditional type. That works too, but it is harder to read.',
          'Now the mistakes are found while typing. `emit(\'cal\', …)` gives: `Argument of type \'"cal"\' is not assignable to parameter of type \'keyof StationEvents\'`. And `emit(\'standDown\', 41)` gives: `Expected 1 arguments, but got 2`.'
        ]
      },
      {
        title: 'let the map be an interface',
        body: [
          'The type parameter needs a constraint: each event must have a list of arguments. The obvious one is `E extends Record<string, unknown[]>`. It accepts a `type`, but refuses an `interface`: `Index signature for type \'string\' is missing in type \'StationEvents\'`.',
          'The reason: an interface can be extended later in another place, so TypeScript does not assume that **all** its keys fit. It is friendlier to write a constraint that asks only about the keys that exist: `E extends Record<keyof E, unknown[]>`. It looks as if it went in a circle, but it is allowed, and the types of Node do the same.',
          'Inside the class, one `Map` holds listeners of different types, and TypeScript cannot connect the key with its value there. So the private field needs one `any`. It never leaves the class.'
        ]
      },
      {
        title: 'store subscriptions, not functions',
        body: [
          'A `Set` of functions looks tidy. But think of two parts of the program that add the **same** function. With a `Set` of functions there is only one entry. When the first part ends its subscription, the second one goes silent too.',
          'So here each `on` makes an entry of its own: `{ fn, once, stop }`. It returns `stop`, a function that ends exactly this subscription. You do not need to keep the listener in a variable, and `useEffect(() => events.on(\'call\', show), [])` cleans up by itself.',
          '`off(event, fn)` is kept for people who expect it. Here it ends **all** subscriptions of this function: after `off`, it is not called any more. Because `once` is a mark in the entry and not a wrapper function, `off` finds these too. With a wrapper, `off` would compare the wrong function and do nothing, without any message.',
          { callout: { kind: 'warn', paras: ['`stop` may be called twice, so its first line asks whether the entry is still there. Without it, a second call could find its old list empty, delete the key from the `Map`, and throw away listeners that were added in the meantime.'] } }
        ]
      },
      {
        title: 'go through a copy, and still ask',
        body: [
          { stepper: 'emit' },
          'You often read that a loop over the live list skips a listener or never ends. For a `Set` this is only half true.',
          { figure: 'live' },
          'A `Set` skips nobody when an entry is removed. An **array** does: remove the first listener inside the loop, and the second moves to its place and is left out. A loop over a live `Set` never ends only if each run adds something **new** at the end. This includes a listener that removes itself and adds itself again.',
          'A copy ends all these questions: whoever is added during an emit is called from the **next** one on. For removal the emitter makes a second promise: after `stop`, a listener is never called again, not even in the emit that is running. That is why the loop asks `entries.has(entry)` before each call. The browser does the same with its own events. The emitter of Node calls such a listener once more.',
          'A `once` listener is removed **before** it is called. If it were removed afterwards, a listener that announces the same event again would call itself until the stack is full.'
        ]
      },
      {
        title: 'decide who hears about an error',
        body: [
          { figure: 'errors' },
          'If `emit` simply calls the functions, the first error leaves through it. The listeners after it are not called, and the **station** gets an error about pagers. "Safe emit" means that neither happens.',
          { table: { title: 'What to do with the error of a listener', head: ['Choice', 'The others run?', 'Who learns of it', 'Fits'], rows: [['Let it through', 'No', 'The caller, about the first one', 'A listener may forbid something'], ['Collect, then throw an `AggregateError`', 'Yes', 'The caller, about all', 'The caller must know whether all went well'], ['Give it to a handler', 'Yes', 'Your error reporting', 'Most apps'], ['Throw it again later', 'Yes', 'The global handler for uncaught errors', 'A good default'], ['Catch it and do nothing', 'Yes', 'Nobody', 'Never']], note: 'In Node an uncaught error ends the process, unless there is a global handler. So on a server, always pass a handler of your own.' } },
          'This emitter takes a handler. Without one it throws the error again in a microtask, after the running code, so that it shows up in the console and in monitoring.',
          'An `async` listener is allowed, since a function that returns a promise fits the type `(…) => void`. But its failure comes **later**, and `try` does not see it. So the emitter looks at the result: if it is a promise, its rejection goes to the same handler. `emit` does not wait for it.'
        ]
      },
      {
        title: 'clean up with a signal',
        body: [
          'Whatever the emitter holds lives as long as the emitter, with everything that the listeners remember. In a test with Node, a panel with a large array stayed in memory as long as its listener was subscribed, and was gone after `stop`.',
          'If a part of the program has five subscriptions, it has to keep five functions. An `AbortSignal` makes this one: pass `{ signal }` to each `on`, and call `abort()` once.',
          'Two details are easy to miss. If the signal is **already** aborted when `on` is called, its event will never come again, so the emitter must not subscribe at all. And when a subscription ends in another way, it must take its listener off the signal too. Otherwise a signal that lives long collects them.'
        ]
      },
      {
        title: 'give others less than you have',
        body: [
          { figure: 'narrow' },
          'If the emitter is public, anybody can announce a call. So keep it in a private field, and offer it under a **narrower type**: `Pick<Emitter<StationEvents>, \'on\' | \'once\' | \'off\'>`. This costs nothing at runtime. It is a fence for colleagues and not a lock, because at runtime the method is still there.',
          'Before you write your own emitter, look at the two that exist.',
          { table: { title: 'Three emitters', head: ['Question', 'This one', '`EventTarget`', 'Node `EventEmitter`'], rows: [['The same function twice', 'called twice', 'called once', 'called twice'], ['Removed during an emit', 'not called', 'not called', 'still called'], ['A listener throws', 'handler, others run', 'reported, others run', '`emit` throws, others do not run'], ['An `async` listener fails', 'same handler', 'browser: unhandled rejection', 'unhandled rejection, unless `captureRejections`'], ['Types for the payload', 'yes', 'no, without casts', 'yes'], ['A wrong event name', 'error', 'accepted', 'accepted']], note: 'Tried in Node.js 26.15.1 with TypeScript 7.1.2 and `@types/node` 26.6.12, and the column `EventTarget` in Chrome 159 too.' } },
          'The last row surprises. `new EventEmitter<StationEvents>()` checks the payload of the names that it knows. A misspelled name is accepted with any arguments, because an emitter of Node may have other events too.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The promises, in one list' },
      { ordered: ['Listeners are called in the order in which they were added, at once and one after the other.', 'Added during an emit: called from the next one on.', 'Stopped during an emit: not called any more.', '`once`: removed first, then called.', 'An error harms neither the other listeners nor the caller, and is always reported.', 'A signal ends a subscription, and nothing stays behind on the signal.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what the types cannot promise, how to notice a leak, what it means that `emit` does not wait, and when an emitter is the wrong tool.',
    staffPoints: [
      { title: 'Know the holes in the types', body: [
        'If the event name is a **union**, the check becomes weak. With `name` of type `\'launched\' | \'standDown\'`, the call `emit(name, 41, 5)` is accepted, although it is wrong for one of the two. TypeScript chooses the whole union for `K`, and so any of the tuples fits.',
        { callout: { kind: 'staff', paras: ['Types also say nothing about data from outside. If calls arrive over a WebSocket, `emit(\'call\', JSON.parse(text))` compiles, because `JSON.parse` returns `any`. I would check the data once, at the border, and emit only what has passed. Then every listener can rely on the type.'] } }
      ] },
      { title: 'Make a leak visible', body: [
        'Node prints a warning when more than 10 listeners are added for one event: `MaxListenersExceededWarning: Possible EventEmitter memory leak detected`.',
        'For your own emitter, add a method that returns the number of entries. In a test, open and close a panel ten times, and expect the same number as before.'
      ] },
      { title: '`emit` does not wait, and that is a decision', body: [
        'The station cannot know when the pagers have really rung. If it has to know, an event is the wrong form. Then call a function and `await` it. I would not make `emit` itself `async`: every caller would then have to handle its promise, and most would forget it.',
        { callout: { kind: 'warn', paras: ['Do not let listeners depend on their order. The order is fixed here, but it follows from the order in which files were loaded or components were mounted. If the log book needs a result of the pagers, that is one task with two steps, and not two listeners.'] } }
      ] },
      { title: 'An emitter is not a place for state', body: [
        'An event is gone after the emit. A panel that opens a second later has missed the call. If somebody needs to know what is true **now**, keep state in a store, where a late reader can look it up. In a React app this is nearly always the better way for data on the screen.',
        'Emitters are good at the edges: a connection, a media player, a library that must not know its users.'
      ] }
    ],
    walks: [
      { label: 'emitter.ts: the complete class', lang: 'ts', code: `// emitter.ts: typed events, and an emit that no listener can break
export type EventMap<E> = Record<keyof E, unknown[]>; // event name -> list of arguments
export type Listener<Args extends unknown[]> = (...args: Args) => void;
type Options = { once?: boolean; signal?: AbortSignal };
type Entry<Args extends unknown[]> = { fn: Listener<Args>; once: boolean; stop: () => void };

const throwLater = (error: unknown) => queueMicrotask(() => { throw error; });

export class Emitter<E extends EventMap<E>> {
  #events = new Map<keyof E, Set<Entry<any>>>();
  #onError: (error: unknown, event: keyof E) => void;

  constructor(onError: (error: unknown, event: keyof E) => void = throwLater) {
    this.#onError = onError;
  }

  on<K extends keyof E>(event: K, fn: Listener<E[K]>, { once = false, signal }: Options = {}): () => void {
    if (signal?.aborted) return () => {};
    const entries: Set<Entry<E[K]>> = this.#events.get(event) ?? new Set();
    const stop = () => {
      if (!entries.delete(entry)) return; // already stopped
      if (entries.size === 0) this.#events.delete(event);
      signal?.removeEventListener('abort', stop);
    };
    const entry: Entry<E[K]> = { fn, once, stop };
    this.#events.set(event, entries.add(entry));
    signal?.addEventListener('abort', stop);
    return stop;
  }

  once<K extends keyof E>(event: K, fn: Listener<E[K]>, options: Omit<Options, 'once'> = {}): () => void {
    return this.on(event, fn, { ...options, once: true });
  }

  off<K extends keyof E>(event: K, fn: Listener<E[K]>): void {
    for (const entry of this.#events.get(event) ?? []) if (entry.fn === fn) entry.stop();
  }

  emit<K extends keyof E>(event: K, ...args: E[K]): void {
    const entries = this.#events.get(event);
    if (!entries) return;
    for (const entry of [...entries]) {       // a copy: listeners may add others
      if (!entries.has(entry)) continue;      // stopped by an earlier listener
      if (entry.once) entry.stop();           // before the call, not after it
      try {
        const result: unknown = entry.fn(...args);
        if (result instanceof Promise) result.catch(error => this.#report(error, event));
      } catch (error) {
        this.#report(error, event);
      }
    }
  }

  #report(error: unknown, event: keyof E) {
    try { this.#onError(error, event); } catch (e) { throwLater(e); }
  }
}`, notes: [
        '`EventMap<E>` is the constraint that also accepts interfaces. `Entry<any>` is the one place where the types of different events meet.',
        '`stop` is a closure over its own `entry`. It does its work only once, removes an empty event from the `Map`, and takes itself off the signal.',
        '`emit` keeps the variable `entries`. If all listeners stop and others are added during the emit, the `Map` may hold a new `Set`. The question `entries.has(entry)` is still answered correctly, because it asks the old one.',
        '`result instanceof Promise` sees normal promises. It misses objects that only behave like one. '
      ] },
      { label: 'station.ts: who may emit, and who may listen', lang: 'ts', code: `// station.ts: the station may emit, everybody else may only listen
import { Emitter } from './emitter.ts';

export interface Call { id: number; place: string; people: number }
export interface StationEvents {
  call: [call: Call];
  launched: [callId: number, crew: number];
  standDown: [];
}

export class Station {
  readonly #events = new Emitter<StationEvents>((error, event) => {
    console.error(\`A listener for \${event} failed. \${error}\`);
  });
  readonly events: Pick<Emitter<StationEvents>, 'on' | 'once' | 'off'> = this.#events;

  report(call: Call) { this.#events.emit('call', call); }
  launch(callId: number, crew: number) { this.#events.emit('launched', callId, crew); }
  standDown() { this.#events.emit('standDown'); }
}

const station = new Station();
const shift = new AbortController(); // everything that belongs to this shift

station.events.on('call', call => console.log(\`Siren: \${call.place}\`), { signal: shift.signal });
station.events.on('call', async () => { throw new Error('Pager network is down'); });
station.events.on('call', call => console.log(\`Log book: call \${call.id}, \${call.people} people\`));
station.events.once('launched', (id, crew) => console.log(\`Log book: call \${id}, crew of \${crew}\`));

station.report({ id: 41, place: 'Gull Rocks', people: 3 });
station.launch(41, 5);
console.log('The station goes on.');
shift.abort();`, notes: [
        'It prints: `Siren: Gull Rocks`, `Log book: call 41, 3 people`, `Log book: call 41, crew of 5`, `The station goes on.`, and at the very end `A listener for call failed. Error: Pager network is down`.',
        'The pagers fail inside an `async` function. Their error is reported only after the running code has finished, so it comes last.',
        '`#events` is private to the class, and `events` is the same object under the narrower type.',
        '`shift.abort()` ends everything that was added with this signal. Here it is only the siren.'
      ] },
      { label: 'types.check.ts: a test for the types', lang: 'ts', code: `// types.check.ts: each marked line must be an error, or the check itself fails
import { Emitter } from './emitter.ts';
import type { StationEvents } from './station.ts';

const events = new Emitter<StationEvents>();

events.emit('launched', 41, 5);
events.emit('standDown');
events.on('launched', id => id.toFixed());      // fewer parameters are fine
events.on('call', async call => call.place);    // so are async functions

// @ts-expect-error: Argument of type '"cal"' is not assignable to parameter of type 'keyof StationEvents'.
events.emit('cal', { id: 41, place: 'Gull Rocks', people: 3 });

// @ts-expect-error: Property 'people' is missing in type '{ id: number; place: string; }' but required in type 'Call'.
events.emit('call', { id: 41, place: 'Gull Rocks' });

// @ts-expect-error: Expected 1 arguments, but got 2.
events.emit('standDown', 41);

// @ts-expect-error: Property 'boat' does not exist on type 'Call'.
events.on('call', call => call.boat);

// Not an error, although it is wrong half of the time:
const name = Math.random() < 0.5 ? 'launched' : 'standDown';
events.emit(name, 41, 5);`, notes: [
        '`@ts-expect-error` turns the check around: if the next line is **no** error, TypeScript complains. So `tsc` becomes a test that the types still refuse what they should refuse.',
        'The text after the colon is only a comment. It shows the message that TypeScript 7.1.2 really gives.',
        'A listener with fewer parameters is fine, as with `forEach`. A listener that returns something is fine too, because the type says `void`. If you wrote `void | Promise<void>` instead, `() => log.push(\'x\')` would be refused, since it returns a number.',
        'The last line is the hole from the staff part.'
      ] },
      { label: 'emitter.test.ts: the promises as tests', lang: 'ts', code: `// emitter.test.ts: the cases that interviewers ask about
import test from 'node:test';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { Emitter } from './emitter.ts';

type Events = { call: [] };
const setup = () => {
  const errors: unknown[] = [], log: string[] = [];
  return { errors, log, events: new Emitter<Events>(error => errors.push(error)) };
};

test('a listener that throws does not stop the others', () => {
  const { events, errors, log } = setup();
  events.on('call', () => { throw new Error('pagers'); });
  events.on('call', () => log.push('log book'));
  events.emit('call');
  assert.deepEqual([log, errors.length], [['log book'], 1]);
});

test('a listener that rejects is reported later', async () => {
  const { events, errors } = setup();
  events.on('call', async () => { throw new Error('pagers'); });
  events.emit('call');
  assert.equal(errors.length, 0);
  await new Promise(resolve => setTimeout(resolve));
  assert.equal(errors.length, 1);
});

test('once: only one time, even if it emits again itself', () => {
  const { events, log } = setup();
  events.once('call', () => { log.push('door'); events.emit('call'); });
  events.emit('call');
  assert.deepEqual(log, ['door']);
});

test('off removes a listener that was added with once', () => {
  const { events, log } = setup();
  const door = () => log.push('door');
  events.once('call', door);
  events.off('call', door);
  events.emit('call');
  assert.deepEqual(log, []);
});

test('added during emit: next time. Stopped during emit: not any more', () => {
  const { events, log } = setup();
  events.once('call', () => { events.on('call', () => log.push('floodlight')); stop(); });
  const stop = events.on('call', () => log.push('siren'));
  events.emit('call');
  assert.deepEqual(log, []);
  events.emit('call');
  assert.deepEqual(log, ['floodlight']);
});

test('stopping twice does not hurt a newer listener', () => {
  const { events, log } = setup();
  const stop = events.on('call', () => log.push('old'));
  stop();
  events.on('call', () => log.push('new'));
  stop();
  events.emit('call');
  assert.deepEqual(log, ['new']);
});

test('a signal: aborted before, aborted later, and nothing left on it', () => {
  const { events, log } = setup();
  events.on('call', () => log.push('too late'), { signal: AbortSignal.abort() });
  const shift = new AbortController();
  events.on('call', () => log.push('siren'), { signal: shift.signal });
  events.on('call', () => log.push('never'), { signal: shift.signal })();
  assert.equal(getEventListeners(shift.signal, 'abort').length, 1);
  shift.abort();
  events.emit('call');
  assert.deepEqual(log, []);
  assert.equal(getEventListeners(shift.signal, 'abort').length, 0);
});`, notes: [
        'Run it with `node --test emitter.test.ts`. Node 26 removes the types itself. All 7 tests passed.',
        'The second test shows the moment: right after `emit` there is no error yet. It arrives a little later.',
        'The fifth test covers both promises about changes during an emit: the siren was stopped before its turn, and the floodlight waits for the next call.',
        'The last one counts the listeners on the **signal**, with a helper from Node.'
      ] }
    ],
    demos: [
      {
        title: 'A call comes in',
        intro: 'A small emitter with four listeners runs here. Break one of them, choose what happens to the error, and let calls come in.',
        markup: `<div class="demo-controls"><label>Error policy <select class="em-policy"><option value="through">let it through</option><option value="collect">collect, throw at the end</option><option value="report">report, go on</option></select></label><label><input type="checkbox" class="em-pagers" checked> the pagers throw</label><label><input type="checkbox" class="em-flood"> at each call, the siren adds a floodlight</label><button type="button" class="em-call">A call comes in</button><button type="button" class="em-reset">Start again</button></div>
          <div class="demo-stage"><p>Subscribed: <strong class="em-list"></strong></p><ol class="em-log"></ol></div><p class="demo-readout em-read" aria-live="polite"></p>`,
        css: '.em-log{margin:0;padding-left:1.6em}.em-log .is-err{color:#f87171;font-weight:700}:root[data-theme="light"] .em-log .is-err{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let entries, calls;
          const add = (name, fn, once) => entries.add({ name, fn, once });
          function reset(text) {
            entries = new Set(); calls = 0;
            add('siren', say => { say('siren sounds'); if ($('.em-flood').checked) add('floodlight', s => s('floodlight on')); });
            add('door (once)', say => say('boathouse door opens'), true);
            add('pagers', say => { if ($('.em-pagers').checked) throw new Error('pager network is down'); say('pagers ring'); });
            add('log book', say => say('log book written')); G.put($('.em-log')); list(); G.put($('.em-read'), text);
          }
          const list = () => G.put($('.em-list'), [...entries].map(e => e.name).join(', '));
          function emit(policy, say) {
            const errors = [];
            for (const entry of [...entries]) {
              if (!entries.has(entry)) continue;
              if (entry.once) entries.delete(entry);
              if (policy === 'through') { entry.fn(say); continue; }
              try { entry.fn(say); } catch (error) { errors.push(error); if (policy === 'report') say('handler: ' + error.message, true); }
            }
            if (policy === 'collect' && errors.length) throw new AggregateError(errors, errors.length + ' listener failed');
          }
          $('.em-call').addEventListener('click', () => {
            const lines = [], say = (t, bad) => lines.push([t, bad]); let caller = 'The station goes on: emit has returned.'; calls++;
            try { emit($('.em-policy').value, say); } catch (error) { caller = 'The station gets an error: ' + error.message + '.'; }
            G.put($('.em-log'), lines.map(([t, bad]) => G.el('li', { class: bad ? 'is-err' : null }, t))); list();
            const written = lines.some(l => l[0] === 'log book written');
            G.put($('.em-read'), 'Call ' + calls + '. ' + caller + (written ? '' : ' The log book was not written.'));
          });
          $('.em-reset').addEventListener('click', () => reset('Fresh list. Four listeners.'));
          for (const s of ['.em-policy', '.em-pagers', '.em-flood']) $(s).addEventListener('change', () => reset('New setting, fresh list.'));
          reset('Nobody has called yet.');
        },
        read: 'With the first policy the log book is not written, and the station gets the error of the pagers. Switch on the floodlight and let three calls come in: a new floodlight joins at each call and works from the next call on. The copy keeps each emit finite, but the list grows, and that is a leak.'
      },
      {
        title: 'Live list or copy?',
        intro: 'Listener A changes the list while the list is being worked through. Listener B stands after it. Choose what A does, and over what the loop runs.',
        markup: `<div class="demo-controls"><label>Listener A <select class="lv-act"><option value="other">adds one other function</option><option value="again">adds itself again</option><option value="renew">removes itself and adds itself</option><option value="chain">adds a new one that does the same</option><option value="self">removes itself</option><option value="next">removes B</option></select></label><label>The loop runs over <select class="lv-over"><option value="set">the live Set</option><option value="array">the live array</option><option value="copy">a copy</option><option value="ask">a copy, and asks before each call</option></select></label></div>
          <div class="demo-stage"><p>Called: <strong class="lv-out"></strong></p></div><p class="demo-readout lv-read" aria-live="polite"></p>`,
        css: '.lv-out{font-family:ui-monospace,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), LIMIT = 12;
          function run(act, over) {
            const isArray = over === 'array', list = isArray ? [] : new Set(), out = [];
            const add = f => isArray ? list.push(f) : list.add(f), del = f => { if (!isArray) return list.delete(f); const i = list.indexOf(f); if (i >= 0) list.splice(i, 1); };
            const b = () => out.push('B');
            const a = () => { out.push('A'); if (act === 'other') add(() => out.push('C')); if (act === 'again') add(a); if (act === 'renew') { del(a); add(a); } if (act === 'chain') chain(); if (act === 'self') del(a); if (act === 'next') del(b); };
            const chain = () => add(() => { out.push('C'); chain(); });
            add(a); add(b);
            for (const f of over === 'copy' || over === 'ask' ? [...list] : list) { if (over === 'ask' && !list.has(f)) continue; f(); if (out.length >= LIMIT) return [out, true]; }
            return [out, false];
          }
          function draw() {
            const act = $('.lv-act').value, over = $('.lv-over').value, [out, endless] = run(act, over);
            G.put($('.lv-out'), out.join(' ') + (endless ? ' …' : ''));
            const text = endless ? 'It would never end. The demo stopped it after ' + LIMIT + ' calls.' : act !== 'next' && !out.includes('B') ? 'B was skipped, although nobody removed it.' + (out.length > 1 ? ' A ran twice instead.' : '') : act === 'next' && out.includes('B') ? 'B was called, although it had been removed.' : act === 'next' ? 'B was removed and is not called.' : out.includes('C') ? 'The new function was called in the same emit.' : act === 'other' || act === 'chain' ? 'The new function waits for the next emit.' : 'Each of the two was called once.';
            G.put($('.lv-read'), text);
          }
          $('.lv-act').addEventListener('change', draw); $('.lv-over').addEventListener('change', draw); draw();
        },
        read: 'A live array never ends when A adds itself again, because it holds the same function twice, while a live Set ignores it. Only an array skips B when A removes itself. The last kind of loop is the one in this guide: nothing new, nothing removed, and always an end.'
      }
    ],
    mistakes: [
      { wrong: 'I type the payload as `any`, the listeners know what they get.', right: 'Then a renamed field breaks listeners silently. One interface with a tuple for each event checks both sides.' },
      { wrong: 'My constraint is `Record<string, unknown[]>`, so every event map fits.', right: 'An interface does not fit. Write `E extends Record<keyof E, unknown[]>`.' },
      { wrong: '`once` wraps the function, and `off` removes it as usual.', right: '`off` then compares the wrapper with your function and finds nothing. Mark the entry instead.' },
      { wrong: 'A loop over the live `Set` skips listeners.', right: 'That is true for arrays. A `Set` can run on for ever if each call adds something new. A copy avoids both.' },
      { wrong: 'I put `try` around each listener and ignore the error, now `emit` is safe.', right: 'It is silent and not safe. Give the error to a handler, or throw it again later.' },
      { wrong: '`try` also catches the errors of `async` listeners.', right: 'It sees only the promise. Add a `catch` to the returned promise, or the failure is an unhandled rejection.' },
      { wrong: 'With an `AbortSignal` there is no leak any more.', right: 'A subscription that ends earlier must leave the signal too, and a signal that is already aborted must not subscribe at all.' }
    ],
    say: [
      'I would start with the types. One interface lists the events, each with a tuple of arguments, so an event without data is an empty tuple. on and emit take the name as a type parameter, and the arguments follow from it. The constraint uses keyof, so that an interface is accepted.',
      'For storage I use a Map from the name to a Set of entries. Each on makes its own entry with the function and a mark for once, and returns a function that ends exactly this one. There is no wrapper, so off works for once too.',
      'emit goes through a copy. New listeners wait for the next emit, and I ask before each call whether the entry is still there. A once entry is removed before it is called. Each call has its own try, and the error goes to a handler. If a listener returns a promise, its rejection goes there as well.',
      'For cleaning up I support an AbortSignal, including one that is already aborted. The class keeps the emitter private and offers only on, once and off. And if somebody needs the present state and not the event, I would use a store instead.'
    ],
    follow: [
      ['Why not simply use `EventTarget`?', 'I often would. It exists in browsers and in Node, isolates errors, knows `once` and `signal`, and needs no code of mine. The price is in the types: any text is accepted as an event name, and the data sits in `detail` of a `CustomEvent`, which TypeScript does not connect with the name. My own class is worth it if I want my own error handler, or several arguments.'],
      ['How do you test that there is no leak?', 'With numbers and not with the feeling that memory grows. I count the entries before and after a component has been opened and closed ten times. For the signal, Node has `getEventListeners`. A test with the garbage collector is possible with `--expose-gc` and a `WeakRef`, but it is slower and less stable.'],
      ['Should `emit` return something?', 'Node returns whether there were listeners. That is useful for a warning such as "nobody listens to this event". I would not return the results of the listeners. A caller that needs an answer depends on the listeners again, and the emitter was built to avoid that.'],
      ['Would you add wildcards, priorities or a history?', 'Not without a real need. Each of them makes it harder to say who reacts and when. A wildcard also weakens the types, because its listener gets a union of all payloads. A history of old events is really state, and belongs in a store.'],
      ['Could `emit` run the listeners later, in a microtask?', 'Yes, and the caller would then be free of their run time and of errors. But the order becomes harder to follow: the code after `emit` runs before the listeners, and several emits queue up. Tests have to wait. I keep it synchronous, as Node and the DOM do, and let a listener with heavy work postpone that work itself.']
    ],
    quiz: [
      ['The map has `standDown: []`. Is `emit(\'standDown\', undefined)` allowed?', 'No. The tuple is empty, so the call takes exactly one argument, the name. TypeScript says: Expected 1 arguments, but got 2.'],
      ['Listener A calls `stop` of listener B, and B stands later in the list. Is B called in this emit?', 'No, not here. The copy still holds B, but the loop asks whether it is still subscribed. The emitter of Node would call B once more.'],
      ['The same function was added twice with `on`. The first returned function is called. What happens at the next emit?', 'It runs once. Each `on` made an entry of its own, and only the first one was ended. `off` would end both.'],
      ['Without a handler, a listener throws in Node. Does the code after `emit` still run?', 'Yes, the running code finishes. Then the error is thrown again in a microtask, and as an uncaught error it ends the process.'],
      ['A listener on a live `Set` adds itself again with `set.add(f)`. Does the loop never end?', 'It ends. `f` is already in the `Set`, so nothing changes. Only removing it first, or adding a new function each time, keeps the loop alive.'],
      ['Why is `entries.delete(entry)` the first line of `stop`?', 'It answers whether the entry was still there. If not, there is nothing to do. This makes a second call harmless, also when new listeners have been added since.'],
      ['`new EventEmitter<StationEvents>().emit(\'cal\', 1)` in Node: error or not?', 'No error. The types of Node check the payload of known names, but accept other names with any arguments.']
    ],
    takeaways: [
      'Describe each event as a tuple of arguments. An empty tuple is an event without a payload.',
      'The constraint `E extends Record<keyof E, unknown[]>` accepts interfaces and types.',
      'Each `on` is one subscription, and returns a function that ends exactly this one.',
      'Mark `once` in the entry, remove it before the call, and `off` works too.',
      'Go through a copy, and ask before each call whether the listener is still subscribed.',
      'An error must not reach other listeners or the caller, and must never vanish.',
      'Rejections of `async` listeners need a `catch` of their own.',
      'Keep `emit` private, and offer `on`, `once` and `off` under a narrower type.'
    ],
    related: ['custom-event-emitter', 'event-emitter', 'ts-generics-utility', 'find-memory-leak', 'js-dom-events'],
    staff: [
      'Check data from outside before you emit it, because types end at the border.',
      'Count subscriptions in a test, so that a leak is found on the day it is written.',
      'Do not make `emit` wait. If the caller needs an answer, call a function.',
      'Use a store for what is true now, and an emitter for what has just happened.'
    ],
    sources: [
      ['TypeScript Handbook: Generics and constraints', 'https://www.typescriptlang.org/docs/handbook/2/generics.html#generic-constraints'],
      ['TypeScript Handbook: tuple types', 'https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types'],
      ['Node.js: Events', 'https://nodejs.org/api/events.html'],
      ['MDN: EventTarget.addEventListener, with once and signal', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: EventTarget.dispatchEvent and exceptions in listeners', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/dispatchEvent'],
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal']
    ],
    portal: {
      good: [
        'One interface maps each event to a tuple of arguments. `on` and `emit` take `K extends keyof E`, and an empty tuple means no payload.',
        '`emit` works through a copy, asks whether each entry is still subscribed, removes `once` entries first, and sends every error (also a rejection) to a handler.'
      ],
      code: { lang: 'ts', tags: ['javascript', 'typescript', 'patterns', 'events'], src: "interface StationEvents {\n  call: [call: Call];\n  launched: [callId: number, crew: number];\n  standDown: [];\n}\n\nconst stop = station.events.on('call', call => console.log(call.place));\nstop(); // ends exactly this subscription" }
    }
  });
})();
