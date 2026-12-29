(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('custom-event-emitter', {
    schema: 3,
    id: 'custom-event-emitter',
    track: 'vanilla',
    order: 5,
    level: 'Medium',
    title: 'Custom EventEmitter',
    concepts: ['js', 'patterns', 'memory', 'typescript'],
    verified: '2026-12-29',
    goal: 'After this guide you can write an EventEmitter from an empty file, handle `once` and changes during an emit, and show that it does not leak.',
    ask: ['Write a class with **`on`**, **`off`**, **`once`** and **`emit`**. An event can have several arguments.', 'What should `on` **return**?', 'What happens if a listener is **removed or added during** an `emit`?', 'How do you **find** a forgotten listener, and what is special about the event **`error`** in Node?'],
    plain: 'Can you build your own small version of `addEventListener`, for your own events?',
    start: {
      know: 'You know classes, arrays and `Map`. You have used `addEventListener`.',
      need: 'This is one of the most frequent coding tasks. We write it in plain JavaScript, begin very small, and repair one weakness after the other.'
    },
    words: [
      ['EventEmitter', 'An object that remembers listeners and calls them.'], ['Listener', 'A function that is called when something happens.'], ['Subscribe', 'To register a listener with `on`.'], ['Rest parameter', '`...args` collects any number of arguments in a list.'], ['Entry', 'A small object for one subscription.'], ['Mutate', 'To change an existing list instead of making a new one.'], ['Memory leak', 'Something forgotten stays in the memory.'],
      ['removeAll', 'Removes all listeners of one event, or of all events.'],
      ['Pub/sub', 'Sender and receiver know only a broker in the middle, not each other.']
    ],
    big: [
      { figure: 'map' },
      'The whole task is a table: on the left the name of the event, on the right a list of functions. `on` adds something, `off` removes something, `emit` walks through it.',
      { lines: { title: 'How it should feel at the end', lang: 'js', rows: [
        ["cart.on('added', show);", 'Every time.'],
        ["cart.once('added', greet);", 'Only the first time.'],
        ["cart.emit('added', 'Pen', 2);", 'Calls `show(\'Pen\', 2)` and `greet(\'Pen\', 2)`.'],
        ["cart.off('added', show);", 'No longer.']
      ] } }
    ],
    lesson: [
      {
        title: 'on and emit',
        body: [
          { word: ['EventEmitter', 'In Node there is a ready-made class with this name. We write our own.'] },
          { word: ['Subscribe', '`on` puts the function into the list of this event. If there is no list yet, it creates one.'] },
          { word: ['Listener', '`emit` calls each function in the list, one after the other.'] },
          { word: ['Rest parameter', '`emit(name, ...args)` takes any number of values and passes them on with `fn(...args)`.'] },
          { play: { id: 'v1', title: 'Version 1', wait: 100, js: "class EventEmitter {\n  #events = new Map();\n\n  on(name, fn) {\n    const list = this.#events.get(name) ?? [];\n    this.#events.set(name, [...list, fn]);\n  }\n\n  emit(name, ...args) {\n    const list = this.#events.get(name) ?? [];\n    for (const fn of list) fn(...args);\n    return list.length > 0;\n  }\n}\n\nconst cart = new EventEmitter();\ncart.on('added', (name, amount) => console.log(amount, 'x', name));\ncart.on('added', name => console.log('thank you for', name));\n\nconsole.log(cart.emit('added', 'Pen', 2));\nconsole.log(cart.emit('emptied'));", task: 'Emit `\'added\'` before the first `on`. What do you see?' } },
          '`emit` returns whether anybody was listening. Node does the same. This is practical for a warning.',
          { think: { q: 'Why a `Map` and not a simple object `{}`?', a: 'A simple object already knows some names, such as `constructor` and `toString`. An event with such a name would cause strange errors. A `Map` is really empty.' } },
          { lines: { title: 'Line by line', lang: 'js', rows: [
            ['#events = new Map();', 'The table. The `#` makes it **private**: only this class can reach it.'],
            ['const list = this.#events.get(name) ?? [];', 'The list for this name. `??` gives an empty one if there is none yet.'],
            ['this.#events.set(name, [...list, fn]);', 'A **new** list: everything from before, and the new function at the end.'],
            ['for (const fn of list) fn(...args);', 'Call each one, in the order in which they subscribed.'],
            ['return list.length > 0;', 'Was anybody there?']
          ] } },
          '`emit` works **synchronously**. It only returns when every listener has finished. So a slow listener also holds up the one who calls `emit`, and nothing happens "in the background".'
        ]
      },
      {
        title: 'off, and what on returns',
        body: [
          '`off` must find exactly the same function again. This is where most mistakes happen when **using** it:',
          { code: { label: 'the same function', lang: 'js', src: "cart.on('added', name => show(name));\ncart.off('added', name => show(name));   // removes nothing: it is another function\n\nconst onAdded = name => show(name);\ncart.on('added', onAdded);\ncart.off('added', onAdded);              // works" } },
          'It is more convenient if `on` returns a function that ends this subscription:',
          { play: { id: 'v2', title: 'Version 2: with off', wait: 100, js: "class EventEmitter {\n  #events = new Map();\n\n  on(name, fn) {\n    this.#events.set(name, [...(this.#events.get(name) ?? []), fn]);\n    return () => this.off(name, fn);\n  }\n  off(name, fn) {\n    const list = this.#events.get(name) ?? [];\n    this.#events.set(name, list.filter(other => other !== fn));\n  }\n  emit(name, ...args) {\n    const list = this.#events.get(name) ?? [];\n    for (const fn of list) fn(...args);\n    return list.length > 0;\n  }\n}\n\nconst cart = new EventEmitter();\nconst stop = cart.on('added', name => console.log('added', name));\ncart.emit('added', 'Pen');\nstop();\nconsole.log('anybody there?', cart.emit('added', 'Bag'));", task: 'Register the same function twice, then remove it once. How many remain? Is this what you want?' } },
          { think: { q: 'Node returns the emitter itself from `on`. What is the advantage?', a: 'You can chain: `cart.on(…).on(…)`. But it is easier to forget the end of a subscription. Both are fine. Say which one you choose and why.' } }
        ]
      },
      {
        title: 'once, without a wrapper',
        body: [
          'The first idea is a wrapper: a function that unsubscribes itself and then calls yours. The disadvantage: `off(name, fn)` does not find the wrapper.',
          { word: ['Entry', 'So we no longer store the bare function, but `{ fn, once }`.'] },
          { lines: { title: 'What changes', lang: 'js', rows: [
            ['{ fn, once: true }', 'The function itself stays recognisable.'],
            ['list.filter(e => e.fn !== fn)', '`off` compares the function inside the entry.'],
            ['if (entry.once) remove(entry);', 'In `emit`: **first** remove …'],
            ['entry.fn(...args);', '… **then** call.']
          ] } },
          { demo: 0 },
          { think: { q: 'What goes wrong if you call first and remove afterwards?', a: 'If the listener emits the same event again, it is called a second time before it has been removed. In the worst case without an end.' } }
        ]
      },
      {
        title: 'Changes during an emit',
        body: [
          { word: ['Mutate', '`list.splice(i, 1)` changes the existing list. If a loop is running over it, all the following entries move up.'] },
          { stepper: 'splice' },
          { play: { id: 'skip', title: 'Try it: someone is skipped', wait: 100, js: "const list = [];\nconst a = () => { console.log('a'); list.splice(list.indexOf(a), 1); };\nconst b = () => console.log('b');\nconst c = () => console.log('c');\nlist.push(a, b, c);\n\nfor (const fn of list) fn();", task: 'Where is b? Now write `for (const fn of [...list])`.' } },
          'Our version does not have this problem. `on` and `off` never change a list. They make a **new** one and put it into the `Map`. A running loop keeps the old one.',
          { think: { q: 'In our version: listener A removes listener B during an emit. Is B still called this time?', a: 'Yes, because the loop has the old list. Node does the same. If you want it otherwise, check before each call whether the entry is still in the current list.' } },
          'This way of working has a name: the list is treated as **immutable**. "Mutate" means to change something existing, and immutable means that one never does this.'
        ]
      },
      {
        title: 'Errors, and the event "error"',
        body: [
          'If a listener throws an error, our `emit` stops. The later listeners hear nothing. Node behaves like this too. You can do it differently: a `try` around each call, and all errors go to one place.',
          'The event `error` is special in Node: if nobody listens to it, `emit(\'error\', e)` **throws** the error. The idea: an error must not be overlooked.',
          { lines: { title: 'Build it in', lang: 'js', rows: [
            ["if (name === 'error' && list.length === 0) {", 'Nobody is listening to errors.'],
            ['  throw args[0];', 'So it becomes loud.'],
            ['}', 'The end of the check.']
          ] } },
          { think: { q: 'Which behaviour do you choose for a listener that throws?', a: 'Name both. Stopping is simple and the same as in Node. With `try` for each one, the others go on, but then you need a place for the errors. Never swallow them silently.' } }
        ]
      },
      {
        title: 'Find forgotten listeners',
        body: [
          { word: ['Memory leak', 'A closed window whose listener is still registered stays in the memory completely, and keeps running.'] },
          'For this, a small method helps: `count(name)`. A test opens and closes something several times and compares the number:',
          { play: { id: 'leak', title: 'Try it: count before and after', wait: 100, js: "class EventEmitter {\n  #events = new Map();\n  on(name, fn) {\n    this.#events.set(name, [...(this.#events.get(name) ?? []), fn]);\n    return () => this.#events.set(name, this.#events.get(name).filter(f => f !== fn));\n  }\n  count(name) { return this.#events.get(name)?.length ?? 0; }\n}\n\nconst cart = new EventEmitter();\n\nfunction openPanel() {\n  const stop = cart.on('added', () => {});\n  return function close() { /* stop() was forgotten */ };\n}\n\nconst before = cart.count('added');\nfor (let i = 0; i < 5; i++) openPanel()();\nconsole.log('before', before, 'after', cart.count('added'));", task: 'Repair `close`. Afterwards both numbers must be the same.' } },
          'Node warns by itself from the eleventh listener for the same event on. This is only a hint, not a limit.',
          { think: { q: 'How do you use it in a React component without a leak?', a: '`useEffect(() => cart.on(\'added\', show), [])`. The function that `on` returns is the cleanup.' } }
        ]
      },
      {
        title: 'listenerCount and removeAll',
        body: [
          'Two more methods nearly always come as a follow-up task. The first one you know already as `count`. In Node it is called `listenerCount(name)`.',
          { word: ['removeAll', 'In Node: `removeAllListeners(name)`. With a name it removes the listeners of this event, without a name those of **all** events.'] },
          { play: { id: 'all', title: 'Try it: count and remove', wait: 100, task: 'Why does `removeAll()` ask for the number of arguments and not simply `if (name)`?', js: "class EventEmitter {\n  #events = new Map();\n  on(name, fn) {\n    this.#events.set(name, [...(this.#events.get(name) ?? []), fn]);\n    return this;\n  }\n  listenerCount(name) {\n    return this.#events.get(name)?.length ?? 0;\n  }\n  removeAll(...names) {\n    if (names.length === 0) this.#events.clear();\n    for (const name of names) this.#events.delete(name);\n    return this;\n  }\n}\n\nconst cart = new EventEmitter();\ncart.on('added', () => {}).on('added', () => {}).on('emptied', () => {});\n\nconsole.log(cart.listenerCount('added'), cart.listenerCount('emptied'), cart.listenerCount('unknown'));\ncart.removeAll('added');\nconsole.log(cart.listenerCount('added'), cart.listenerCount('emptied'));\ncart.removeAll();\nconsole.log(cart.listenerCount('emptied'));" } },
          '**The trap in it:** think of `removeAll(variable)`, where the variable is `undefined` by mistake. With `if (name)` this would delete **everything**. With the number of arguments, it only deletes the event with the name `undefined`, so nothing.',
          '**When may you use it?** Only if the emitter **belongs to you** and is no longer needed, for example at the end of a test. If you call it on an emitter that others use as well, you silently switch off **their** listeners. Everybody clears up only their own: with the function that `on` returned.',
          { think: { q: 'A listener calls `removeAll(\'added\')` during an emit of `added`. Do the ones after it still run?', a: 'In our version yes, because the running loop has the old list. The next `emit` finds nothing any more.' } }
        ]
      },
      {
        title: 'Emitter, EventTarget or pub/sub?',
        body: [
          { word: ['Pub/sub', 'Short for "publish and subscribe". With an emitter, the receiver needs the **sender**: `cart.on(…)`. With pub/sub both need only a **broker** in the middle: `broker.subscribe(\'cart.added\', …)`.'] },
          'So the question is: may the receiver know who sends? For parts of one feature yes, and that is easier to follow. For parts that must not know each other, such as two apps on one page, take the broker.',
          { table: { title: 'Three relatives', head: ['', 'Your EventEmitter', '`EventTarget` (browser)', 'Pub/sub broker'], rows: [
            ['Who do you subscribe to?', 'the sender', 'the sender', 'the broker'],
            ['What arrives?', 'any number of values', 'one event object, data in `detail`', 'topic and data'],
            ['Same function twice', 'called twice', 'called once', 'you decide'],
            ['A listener throws', '`emit` stops', 'the error is reported, the others go on', 'mostly caught for each one'],
            ['Patterns such as `order.*`', 'no', 'no', 'often']
          ] } },
          { think: { q: 'A shopping basket wants to tell the small number in the header that something was added. Emitter or broker?', a: 'If both belong to the same app, the emitter: the header knows the basket. If the header comes from another team as a separate app, the broker, because then neither has to import the other.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The same function twice', body: [
        'With an array it is called twice, as in Node. With a `Set` or in the browser with `addEventListener`, only once. Both are possible. Decide consciously.'
      ] },
      { title: 'this in a listener', body: [
        'Node calls listeners with the emitter as `this`. If you want that, write `entry.fn.apply(this, args)`. Arrow functions ignore it anyway.'
      ] },
      { title: 'Emitter or callback?', body: [
        'If there is only **one** receiver, a normal function as a parameter is simpler: `createCart({ onAdded })`. An emitter is worth it with several, changing receivers.'
      ] },
      { title: 'Late guests', body: [
        'Anyone who subscribes after the event does not get it. If the present state matters, let them read it first, and then subscribe.'
      ] }
    ],
    walk: [
      'The complete class. Each part comes from one of the steps:',
      { play: { id: 'full', title: 'The complete EventEmitter', wait: 100, js: "class EventEmitter {\n  #events = new Map();\n\n  #list(name) { return this.#events.get(name) ?? []; }\n  #save(name, list) {\n    if (list.length) this.#events.set(name, list);\n    else this.#events.delete(name);\n  }\n  #add(name, fn, once) {\n    if (typeof fn !== 'function') throw new TypeError('The listener must be a function');\n    const entry = { fn, once };\n    this.#save(name, [...this.#list(name), entry]);\n    return () => this.#remove(name, entry);\n  }\n  #remove(name, entry) {\n    this.#save(name, this.#list(name).filter(e => e !== entry));\n  }\n\n  on(name, fn) { return this.#add(name, fn, false); }\n  once(name, fn) { return this.#add(name, fn, true); }\n  off(name, fn) {\n    const entry = this.#list(name).findLast(e => e.fn === fn);\n    if (entry) this.#remove(name, entry);\n  }\n  count(name) { return this.#list(name).length; }\n\n  emit(name, ...args) {\n    const list = this.#list(name);\n    if (name === 'error' && list.length === 0) throw args[0];\n    for (const entry of list) {\n      if (entry.once) {\n        if (!this.#list(name).includes(entry)) continue;\n        this.#remove(name, entry);\n      }\n      entry.fn(...args);\n    }\n    return list.length > 0;\n  }\n}\n\nconst cart = new EventEmitter();\nconst greet = () => console.log('hello');\nconst show = name => console.log('added', name);\n\ncart.once('added', greet);\ncart.on('added', show);\ncart.emit('added', 'Pen');\ncart.emit('added', 'Bag');\n\ncart.once('added', greet);\ncart.off('added', greet);\ncart.emit('added', 'Book');\nconsole.log('listeners:', cart.count('added'));\n\ntry { cart.emit('error', new Error('no connection')); }\ncatch (e) { console.log('loud:', e.message); }", task: 'Emit `added` from inside a `once` listener. Does it run only once?' } },
      { lines: { title: 'Three places worth explaining', lang: 'js', rows: [
        ['#save', 'If the list is empty, the name disappears from the `Map`. So nothing is left behind.'],
        ['findLast', 'If the same function is registered twice, `off` removes the last one, as in Node.'],
        ['includes(entry)', 'Protects `once` if a nested emit has already used it up.']
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Unsubscribing with a new arrow function.', right: 'It must be the same function. Or use what `on` returns.' },
      { wrong: '`once` with a wrapper.', right: '`off` does not find it. Store `{ fn, once }`.' },
      { wrong: '`splice` while a loop is running.', right: 'The next listener is skipped. Make a new list.' },
      { wrong: 'A plain object as the store.', right: 'Names such as `constructor` already exist there. Take a `Map`.' },
      { wrong: 'A closed window tidies up its listeners by itself.', right: 'No. The emitter still holds it. You must unsubscribe.' },
      { wrong: 'Calling `removeAll` on an emitter that others use as well.', right: 'Remove only your own listeners. Otherwise you switch off those of the others.' }
    ],
    say: [
      'I start with a Map from the event name to a list, with on and emit, and show that it works. Then come off and once.',
      'I store entries with the function and a mark for once, so that off also finds once listeners. I remove a once entry before I call it.',
      'I treat the list as immutable: I replace it and never mutate it. So a running emit skips nobody. `on` returns an unsubscribe function, and with a count method I can test that nothing is left behind.'
    ],
    follow: [
      ['Why not simply use `EventTarget`?', 'In the browser often a good idea. With it you get an event object instead of several arguments, and a function counts only once.'],
      ['Should the listeners run later, in a microtask?', 'Then the sender would not have to wait for them. But the order is harder to follow. I leave it synchronous, like Node and the browser.'],
      ['How do you wait for an event with `await`?', '`await new Promise(done => cart.once(\'added\', done))`. In Node there is `once` from `node:events` for this.'],
      ['How would you give it types?', 'With an event map: a type that lists all names and their data. There is a guide of its own on that.'],
      ['What is the difference between an EventEmitter and pub/sub?', 'With the emitter, the receiver holds the sender. With pub/sub both know only the broker and the name of the topic. That separates them more, but it is harder to follow.']
    ],
    quiz: [
      ['What does the `Map` contain?', 'The event name as the key, and a list of entries as the value.'],
      ['Why does `off(\'x\', () => a())` remove nothing?', 'It is a new function, not the registered one.'],
      ['What does `emit` return here?', 'Whether anybody was listening.'],
      ['What happens with `splice` during a loop?', 'The next entry is skipped.'],
      ['What does Node do with `emit(\'error\')` without a listener?', 'It throws the error.'],
      ['How do you test for a leak?', 'Count the listeners before opening and after closing.'],
      ['What does `removeAllListeners()` do without a name?', 'It removes the listeners of all events.'],
      ['Whom does the receiver know with pub/sub?', 'Only the broker, not the sender.']
    ],
    takeaways: [
      'A `Map` from names to lists of entries.',
      '`{ fn, once }` instead of a wrapper.',
      'Replace lists, do not change them.',
      'Remove `once` first, then call.',
      '`on` returns the end of the subscription.',
      'Clear up your own listeners. `removeAll` only on an emitter that belongs to you.'
    ],
    figures: [
      {
        id: 'map', viewBox: '0 0 360 180', title: 'The store of the emitter',
        desc: 'added leads to show and greet. removed leads to show. emptied has no list.',
        caption: 'A table: name on the left, list on the right.',
        svg: `${T(60, 18, 'name', 'd-dim d-small d-mid')}${T(236, 18, 'list of entries', 'd-dim d-small d-mid')}${B(8, 28, 104, 44, 'f-blue', "'added'")}${A('M112 50 H142')}${B(146, 28, 98, 44, 'f-green', 'show')}${B(252, 28, 98, 44, 'f-yellow', 'greet', 'once')}${B(8, 88, 104, 44, 'f-blue', "'removed'")}${A('M112 110 H142')}${B(146, 88, 98, 44, 'f-green', 'show')}${T(180, 164, 'no entry for a name: nobody is listening', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'splice', viewBox: '0 0 360 140', title: 'Why b is skipped',
        desc: 'List a b c. The loop is at place 0 and calls a. a removes itself, b moves to place 0. The loop goes to place 1, which is c.',
        svg: frames([
          ['The loop is at place 0 and calls a.', `${[0, 1, 2].map(i => T(56 + i * 100, 18, 'place ' + i, 'd-dim d-small d-mid')).join('')}${B(8, 28, 92, 44, 'f-green', 'a', 'now')}${B(108, 28, 92, 44, 'f-grey', 'b')}${B(208, 28, 92, 44, 'f-grey', 'c')}`],
          ['a removes itself with splice. b and c move one place to the left.', `${[0, 1, 2].map(i => T(56 + i * 100, 18, 'place ' + i, 'd-dim d-small d-mid')).join('')}${B(8, 28, 92, 44, 'f-yellow', 'b', 'moved')}${B(108, 28, 92, 44, 'f-yellow', 'c', 'moved')}`],
          ['The loop goes on to place 1. There is c now. b was never called.', `${[0, 1, 2].map(i => T(56 + i * 100, 18, 'place ' + i, 'd-dim d-small d-mid')).join('')}${B(8, 28, 92, 44, 'f-red', 'b', 'skipped')}${B(108, 28, 92, 44, 'f-green', 'c', 'now')}`],
          ['With a new list, the loop keeps the old one: a, b, c. Nobody is skipped.', `${T(8, 18, 'old list, for the running loop', 'd-dim d-small d-text')}${B(8, 28, 92, 44, 'f-green', 'a')}${B(108, 28, 92, 44, 'f-green', 'b')}${B(208, 28, 92, 44, 'f-green', 'c')}${T(8, 98, 'new list, for the next emit', 'd-dim d-small d-text')}${B(8, 104, 92, 30, 'f-blue', 'b')}${B(108, 104, 92, 30, 'f-blue', 'c')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'on, once, off, emit',
        intro: 'Press the buttons and watch the list.',
        markup: `<div class="demo-controls"><button type="button" class="ee-on">on(show)</button><button type="button" class="ee-once">once(greet)</button><button type="button" class="ee-off">off(show)</button><button type="button" class="ee-emit">emit</button></div><div class="demo-stage"><p>List: <b class="ee-l"></b></p></div><p class="demo-readout ee-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let list = [];
          const draw = m => { G.put($('.ee-l'), list.length ? list.map(e => e.once ? e.n + ' (once)' : e.n).join(', ') : 'empty'); G.put($('.ee-r'), m); };
          $('.ee-on').addEventListener('click', () => { list = [...list, { n: 'show' }]; draw('show is registered.'); });
          $('.ee-once').addEventListener('click', () => { list = [...list, { n: 'greet', once: true }]; draw('greet is registered, for one time.'); });
          $('.ee-off').addEventListener('click', () => { const i = list.map(e => e.n).lastIndexOf('show'); if (i < 0) return draw('show is not in the list. Nothing happens.'); list = list.filter((e, j) => j !== i); draw('One show was removed.'); });
          $('.ee-emit').addEventListener('click', () => { const now = list; list = list.filter(e => !e.once); draw(now.length ? 'Called: ' + now.map(e => e.n).join(', ') + '. Returns true.' : 'Nobody is listening. Returns false.'); });
          draw('The list is empty.');
        },
        read: 'Register greet once and emit twice.'
      },
      {
        title: 'Which guarantee is missing?',
        intro: 'A colleague shows you a piece of code. What can go wrong?',
        markup: `<div class="demo-stage"><b class="eq-q"></b></div><div class="demo-controls"><button type="button" class="eq-a">Show the answer</button><button type="button" class="eq-n">Next</button></div><p class="demo-readout eq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['emit loops directly over a Set, and on adds to the same Set', 'A listener that adds a new listener each time can keep the loop running for ever.'], ['once calls fn first and then removes it', 'If fn emits the same event, it runs again.'], ['Every listener is in try with an empty catch', 'Errors disappear. Nobody notices that something is broken.'], ['off uses splice(list.indexOf(fn), 1)', 'If fn is not in the list, indexOf gives -1, and splice removes the last entry.']]; let at = 0;
          function draw() { G.put($('.eq-q'), Q[at][0]); G.put($('.eq-r'), 'Think first. Case ' + (at + 1) + ' of ' + Q.length); }
          $('.eq-a').addEventListener('click', () => G.put($('.eq-r'), Q[at][1])); $('.eq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The last case is a classic. Did you find it?'
      }
    ],
    prereqs: [['closures', 'why the returned function knows its entry'], ['prototypes-classes', 'classes and private fields'], ['js-dom-events', 'listeners in the browser']],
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
      good: ['A `Map` from names to arrays of `{ fn, once }`. `off` compares `fn`, so it finds `once` listeners too, and `on` returns a function that ends exactly this subscription.', 'Replace the array at each change, so that a running `emit` skips nobody. Remove a `once` entry before calling it, and throw if `error` has no listener.'],
      code: { lang: 'js', tags: ['js', 'patterns', 'memory'], src: "for (const entry of list) {\n  if (entry.once) {\n    if (!this.#list(name).includes(entry)) continue;\n    this.#remove(name, entry);   // first remove, then call\n  }\n  entry.fn(...args);\n}" }
    }
  });
})();
