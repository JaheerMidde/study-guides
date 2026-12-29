(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('typed-event-emitter', {
    schema: 3,
    id: 'typed-event-emitter',
    track: 'js',
    order: 17,
    level: 'Medium',
    title: 'Implement a typed EventEmitter with on, off, once and safe emit',
    concepts: ['javascript', 'typescript', 'patterns', 'events'],
    verified: '2026-12-29',
    goal: 'After this guide you can build an event emitter step by step, give it exact types, and explain what happens when a listener fails or leaves in the middle.',
    ask: ['Write an emitter with `on`, `off`, `once` and `emit`, and **types** for event names and data.', 'What happens if a listener is added or removed **during** an emit?', 'What happens to the others if **one listener throws**, or if it is `async` and fails later?', 'How do you make sure that no listener is left behind?'],
    plain: 'How can you part of the program say "something happened" without knowing who is interested?',
    start: {
      know: 'You know `button.addEventListener(\'click\', …)` from the browser, and the basics of TypeScript.',
      need: 'We build the same thing for our **own** events, such as `cart:added`. First it works, then it gets types, then it becomes safe.'
    },
    words: [
      ['Event', 'A message: something has happened.'], ['Listener', 'A function that wants to be told about it.'], ['Emitter', 'The object that knows the listeners and calls them.'], ['Emit', 'To send out an event.'], ['Payload', 'The data that travels with an event.'], ['Event map', 'A type that lists all events and their data.'], ['keyof', 'TypeScript: all keys of a type.'], ['Snapshot', 'A copy of the list at one moment.'], ['AbortSignal', 'A signal that says "stop" to everybody at once.'],
      ['Wildcard', 'A listener for all events, usually written *.'],
      ['Priority', 'A number that decides who is called first.']
    ],
    big: [
      { figure: 'idea' },
      'The sender does not know the receivers. It only says: "a product was added". Who does what with it is decided somewhere else.',
      { table: { title: 'Four methods', head: ['Method', 'Meaning'], rows: [['`on(name, fn)`', 'Tell me every time.'], ['`once(name, fn)`', 'Tell me only the next time.'], ['`off(name, fn)`', 'Do not tell me any more.'], ['`emit(name, …data)`', 'It has happened. Tell everybody.']] } }
    ],
    lesson: [
      {
        title: 'The smallest version',
        body: [
          { word: ['Event', 'It has a name, for example `added`.'] },
          { word: ['Listener', 'For each name there is a list of functions.'] },
          { word: ['Emit', 'Look up the list, and call each function with the data.'] },
          { play: { id: 'small', title: 'Try it: the smallest emitter', wait: 100, js: "class Emitter {\n  #lists = new Map();\n\n  on(name, fn) {\n    if (!this.#lists.has(name)) this.#lists.set(name, new Set());\n    this.#lists.get(name).add(fn);\n    return () => this.off(name, fn);\n  }\n  off(name, fn) {\n    this.#lists.get(name)?.delete(fn);\n  }\n  emit(name, ...data) {\n    for (const fn of this.#lists.get(name) ?? []) fn(...data);\n  }\n}\n\nconst cart = new Emitter();\nconst stop = cart.on('added', product => console.log('badge:', product));\ncart.on('added', product => console.log('message:', product));\n\ncart.emit('added', 'Pen');\nstop();\ncart.emit('added', 'Bag');\ncart.emit('nobody listens');", task: 'Add a second event `cleared` without data.' } },
          { lines: { title: 'What is stored', lang: 'text', rows: [
            ['Map', 'From the name to a list.'],
            ['Set', 'The list of the functions. Deleting is easy.'],
            ['#lists', 'Private. Nobody outside can change it.'],
            ['return () => …', '`on` returns a function that ends the subscription. Convenient for `useEffect`.']
          ] } },
          { think: { q: 'Why does `emit` need `?? []`?', a: 'If nobody has ever listened to this name, `get` gives `undefined`, and you cannot loop over that.' } }
        ]
      },
      {
        title: 'Give it types',
        body: [
          'Without types nobody notices a typo: `emit(\'aded\')` is simply sent into the void. So we write down **all** events in one place:',
          { word: ['Event map', 'The key is the name of the event, the value is the list of the arguments.'] },
          { word: ['Payload', '`[product: string, amount: number]` means two values. `[]` means: an event without data.'] },
          { lines: { title: 'Emitter.ts', lang: 'ts', rows: [
            ['interface CartEvents {', 'A list of all events, with the data that belongs to each one.'],
            ['  added: [product: string, amount: number];', '`added` brings two values. The names `product` and `amount` are only there for the editor.'],
            ['  cleared: [];', '`cleared` brings nothing.'],
            ['}', ''],
            ['class Emitter<E extends Record<keyof E, unknown[]>> {', '`E` is the list of events. The part after `extends` demands: for every event there must be a list of data.'],
            ['  on<K extends keyof E>(name: K, fn: (...data: E[K]) => void): () => void { … }', '`K` is **one** event name. `E[K]` looks up its data, so `fn` gets exactly the right parameters. It returns a function for unsubscribing.'],
            ['  off<K extends keyof E>(name: K, fn: (...data: E[K]) => void): void { … }', 'Removes a listener again. The types are the same.'],
            ['  emit<K extends keyof E>(name: K, ...data: E[K]): void { … }', '`...data: E[K]` demands exactly the values that this event needs.'],
            ['}', ''],
            ['const cart = new Emitter<CartEvents>();', 'Here we insert our list. From now on, the emitter knows these two events.'],
            ['cart.emit(\'added\', \'Pen\', 2);', 'Correct: the name exists, and text and number fit.'],
            ['cart.emit(\'aded\', \'Pen\', 2);', 'A typing mistake in the name. TypeScript reports it while you write.'],
            ['cart.emit(\'added\', \'Pen\');', 'The amount is missing. This is an error too.'],
            ['cart.emit(\'cleared\');', 'Correct, because `cleared` has no data.']
          ] } },
          { word: ['keyof', '`keyof CartEvents` is `\'added\' | \'cleared\'`. Other names are not allowed.'] },
          { lines: { title: 'Read slowly', lang: 'ts', rows: [
            ['K extends keyof E', '`K` is exactly the name that you pass, for example `\'added\'`.'],
            ['E[K]', 'Look it up in the map: the data that belongs to this name.'],
            ['...data: E[K]', 'So the number and types of the arguments depend on the name.']
          ] } },
          { think: { q: 'Why `Record<keyof E, unknown[]>` and not simply `Record<string, unknown[]>`?', a: 'An `interface` does not fit the second one, because it has no general rule for all strings. The first one only says: whatever keys there are, their values must be lists.' } }
        ]
      },
      {
        title: 'once',
        body: [
          'The obvious solution: wrap the function in another one that first unsubscribes itself. But then `off(name, fn)` no longer finds it, because the **wrapper** is in the list.',
          'It is better to store a small **entry** for each subscription: the function and a mark.',
          { lines: { title: 'Entries instead of functions', lang: 'js', rows: [
            ['const entry = { fn, once: true };', 'The original function remains visible.'],
            ['list.add(entry);', ''],
            ['if (entry.once) list.delete(entry);', 'In `emit`, **before** the call.'],
            ['entry.fn(...data);', '']
          ] } },
          { think: { q: 'Why remove it before the call and not after it?', a: 'The listener could itself emit the same event. If it were still in the list, it would be called a second time, perhaps without an end.' } }
        ]
      },
      {
        title: 'Changes in the middle of an emit',
        body: [
          'A listener may add or remove others while the loop is running. What should happen? We set two simple rules:',
          { ordered: ['Anyone who is **added** hears only the next event.', 'Anyone who is **removed** hears nothing any more, not even this event.'] },
          { word: ['Snapshot', 'For rule 1 we loop over a copy: `[...list]`. For rule 2 we ask before each call: `list.has(entry)`.'] },
          { stepper: 'copy' },
          { think: { q: 'What could happen without a copy if a listener adds a new one in each call?', a: 'A loop over a `Set` also visits entries that are added during the loop. So it might never end.' } }
        ]
      },
      {
        title: 'In which order, and who hears everything?',
        body: [
          'Our listeners run in the order in which they were added, because a `Set` keeps this order. The browser and Node do the same. But should others **rely** on it?',
          'Better not. If the message must come after the badge, then the two depend on each other. This rule is then hidden in the order of two lines somewhere in the program. When someone moves a file, it breaks. Say it openly: one listener does both, or the first one emits a new event `badge:shown`.',
          { word: ['Priority', 'Some emitters accept a number: the higher one runs first. This solves the problem visibly, but soon there are numbers such as 100, 101 and 9999.'] },
          { lines: { title: 'If you really need it', lang: 'js', rows: [
            ["cart.on('added', check, { priority: 10 });", 'Should run before the others.'],
            ['const sorted = [...list].sort((a, b) => b.priority - a.priority);', 'In `emit`: the higher number first. `sort` keeps the order of equal ones.'],
            ['for (const entry of sorted) { … }', 'Then the same loop as before.']
          ] } },
          { word: ['Wildcard', '`on(\'*\', fn)` hears every event. `fn` gets the name as its first argument, because otherwise it would not know what has happened.'] },
          { play: { id: 'star', title: 'Try it: a listener for everything', wait: 100, task: 'Add a normal listener for `cleared`. Who is called first, the normal one or the one with the star?', js: "class Emitter {\n  #lists = new Map();\n  on(name, fn) {\n    if (!this.#lists.has(name)) this.#lists.set(name, new Set());\n    this.#lists.get(name).add(fn);\n  }\n  emit(name, ...data) {\n    for (const fn of [...(this.#lists.get(name) ?? [])]) fn(...data);\n    for (const fn of [...(this.#lists.get('*') ?? [])]) fn(name, ...data);\n  }\n}\n\nconst cart = new Emitter();\ncart.on('*', (name, ...data) => console.log('log:', name, data));\ncart.on('added', product => console.log('badge:', product));\n\ncart.emit('added', 'Pen');\ncart.emit('cleared');" } },
          'It is useful for logging and for finding mistakes. For normal work it is not: a listener for everything gets data of every kind, so the types help much less.',
          { think: { q: 'What should `emit(\'*\')` do?', a: 'It should be forbidden. The star is not an event but a wish to hear all events. In the event map there is no key `*`, so TypeScript reports it.' } }
        ]
      },
      {
        title: 'When a listener fails',
        body: [
          'With the simple loop, the first error stops everything: the later listeners hear nothing. And the error lands at the **sender**, who cannot help it.',
          { play: { id: 'error', title: 'Try it: one fails, the others go on', wait: 200, js: "function emit(listeners, data, onError) {\n  for (const fn of [...listeners]) {\n    try {\n      const result = fn(data);\n      if (typeof result?.then === 'function') result.then(null, onError);\n    } catch (error) {\n      onError(error);\n    }\n  }\n}\n\nconst listeners = [\n  () => { throw new Error('badge is broken'); },\n  async () => { throw new Error('saving failed'); },\n  product => console.log('message:', product)\n];\n\nemit(listeners, 'Pen', error => console.log('reported:', error.message));\nconsole.log('the sender goes on');", task: 'Remove `try` and `catch`. What do you still see?' } },
          { lines: { title: 'Two kinds of errors', lang: 'text', rows: [
            ['throw', '`try … catch` around each single call.'],
            ['async', 'The function returns a promise. `catch` does not see its error, so we attach a handler to the promise.'],
            ['onError', 'One place for all errors. **Never** simply swallow them.']
          ] } },
          { think: { q: 'Why does the message of the `async` listener come last, although it is second in the list?', a: 'Errors in a promise are reported in a microtask. This runs only when the normal code is finished.' } }
        ]
      },
      {
        title: 'Clean up',
        body: [
          'Each `on` needs an end. A forgotten listener keeps running, and everything it knows stays in the memory.',
          { word: ['AbortSignal', 'You know it from `fetch`. One signal can end many listeners at once.'] },
          { code: { label: 'with a signal', lang: 'js', src: "const controller = new AbortController();\nconst { signal } = controller;\n\ncart.on('added', showBadge, { signal });\ncart.on('cleared', hideBadge, { signal });\n\ncontroller.abort();   // both are gone" } },
          { word: ['Emitter', 'In React you do not even need this: `useEffect(() => cart.on(\'added\', show), [])`. The function returned by `on` is the cleanup.'] },
          { demo: 0 },
          { think: { q: 'What must `on` do if the signal is already aborted?', a: 'Nothing: do not subscribe at all. The `abort` event has already happened and will not come again.' } },
          '**How do you notice a forgotten listener?** Node has a simple idea: if more than 10 listeners are added for the same event, it prints a warning, `MaxListenersExceededWarning`. Nothing stops, it is only a hint.',
          { lines: { title: 'The same for our emitter', lang: 'js', rows: [
            ['list.add(entry);', 'As before.'],
            ['if (list.size > 10 && !this.#warned.has(name)) {', 'More than we expect, and not yet reported.'],
            ['  this.#warned.add(name);', 'Warn once per event and not at each call.'],
            ['  console.warn(`${list.size} listeners for ${String(name)}. A leak?`);', 'The number and the name help you to find the place.'],
            ['}', 'The end.']
          ] } },
          'Do not simply raise the limit when the warning comes. First look at **who** adds the listeners. A typical picture: each time a dialog opens, one more is added, and none is ever removed.'
        ]
      }
    ],
    deeper: [
      { title: 'Is there something ready-made?', body: [
        'Yes. `EventTarget` exists in every browser and in Node, and it knows `once` and `signal`. But event names are any text, and the data is in `event.detail`, without a type that belongs to the name.'
      ] },
      { title: 'Who may emit?', body: [
        'Everybody who has the emitter can call `emit`. So keep it private in a class and offer only `on`. Then only the cart itself can say that something was added.'
      ] },
      { title: 'Event or state?', body: [
        'An emitter says what **has just happened**. Anyone who subscribes later knows nothing about it. If you want to know what **is** (such as the number in the cart), use a store.'
      ] },
      { title: 'emit does not wait', body: [
        '`emit` calls the listeners at once, one after the other, and returns nothing. If you need an answer, an event is the wrong tool: call a function.'
      ] }
    ],
    walk: [
      'The complete version in TypeScript. It has all the decisions from the steps:',
      { code: { label: 'emitter.ts', lang: 'ts', src: "type Listener<A extends unknown[]> = (...data: A) => unknown;\ntype Entry = { fn: Listener<any[]>; once: boolean };\ntype Options = { once?: boolean; signal?: AbortSignal };\n\nexport class Emitter<E extends Record<keyof E, unknown[]>> {\n  #lists = new Map<keyof E, Set<Entry>>();\n  #onError: (error: unknown) => void;\n\n  constructor(onError: (error: unknown) => void = console.error) {\n    this.#onError = onError;\n  }\n\n  on<K extends keyof E>(name: K, fn: Listener<E[K]>, { once = false, signal }: Options = {}) {\n    if (signal?.aborted) return () => {};\n    const entry: Entry = { fn, once };\n    let list = this.#lists.get(name);\n    if (!list) this.#lists.set(name, list = new Set());\n    list.add(entry);\n\n    const stop = () => {\n      list.delete(entry);\n      signal?.removeEventListener('abort', stop);\n    };\n    signal?.addEventListener('abort', stop, { once: true });\n    return stop;\n  }\n\n  once<K extends keyof E>(name: K, fn: Listener<E[K]>) {\n    return this.on(name, fn, { once: true });\n  }\n\n  off<K extends keyof E>(name: K, fn: Listener<E[K]>) {\n    const list = this.#lists.get(name);\n    for (const entry of list ?? []) if (entry.fn === fn) list?.delete(entry);\n  }\n\n  emit<K extends keyof E>(name: K, ...data: E[K]) {\n    const list = this.#lists.get(name);\n    if (!list) return;\n    for (const entry of [...list]) {\n      if (!list.has(entry)) continue;\n      if (entry.once) list.delete(entry);\n      try {\n        const result = entry.fn(...data);\n        if (result instanceof Promise) result.catch(this.#onError);\n      } catch (error) {\n        this.#onError(error);\n      }\n    }\n  }\n}", notes: [
        '**`any[]` in `Entry`:** inside, the types are mixed. Outside, `on` and `emit` guarantee that everything fits.',
        '**`stop`** ends exactly this one subscription, and also tidies up at the signal.',
        '**`off`** finds `once` listeners as well, because the original function is stored.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Any text as an event name.', right: 'One event map. Then TypeScript finds every typo.' },
      { wrong: '`once` with a wrapper.', right: 'Then `off` does not find it. Store an entry with a mark.' },
      { wrong: 'Looping over the original list.', right: 'Loop over a copy, and check whether the entry is still there.' },
      { wrong: 'An empty `catch {}`.', right: 'Errors disappear. Give them to a handler.' },
      { wrong: '`try` also catches errors of `async` listeners.', right: 'No. Attach a `catch` to the returned promise.' },
      { wrong: 'Raising the limit when a warning about too many listeners comes.', right: 'First find out who adds them and never removes them. It is often a real leak.' }
    ],
    say: [
      'I begin with the types: one interface with all events, and for each one the list of its arguments. With `K extends keyof E` and `E[K]`, name and data always belong together.',
      'I store an entry per subscription, with the function and a mark for once. Emit goes through a copy and asks whether the entry is still there. New listeners hear only the next event.',
      'Each call has its own try, and rejected promises also go to the error handler. `on` returns a function for the cleanup and accepts an AbortSignal.'
    ],
    follow: [
      ['Why not take `EventTarget`?', 'Often I would. A version of my own is worth it because of the types and my own error handler.'],
      ['How do you test that nothing is left behind?', 'Count the listeners before opening and after closing. The number must be the same.'],
      ['Would you support `*` for all events?', 'Only if someone really needs it, for example for logging. The types become weaker.'],
      ['What about the same function twice?', 'With entries it is called twice. With a set of functions only once, like in the browser. Say which rule you choose.'],
      ['May listeners rely on their order?', 'They run in the order in which they were added. But I do not build on it. If one step needs the other, I write them into one listener or emit a second event.'],
      ['What does `MaxListenersExceededWarning` mean in Node?', 'More than 10 listeners were added for one event. It is only a hint, but often someone forgets to remove them.']
    ],
    quiz: [
      ['What is stored in the `Map`?', 'For each event name the list of its listeners.'],
      ['How do you write an event without data in the event map?', '`cleared: []`'],
      ['What does `E[K]` mean?', 'The data that belongs to the event name `K`.'],
      ['When is a `once` entry removed?', 'Before its call.'],
      ['Why loop over a copy?', 'So that listeners added during the emit wait for the next event.'],
      ['Which two kinds of errors can a listener have?', 'A normal one, thrown at once, and a rejected promise later.'],
      ['What does a listener for `*` get as its first argument?', 'The name of the event.'],
      ['From how many listeners does Node warn?', 'From the eleventh for the same event.']
    ],
    takeaways: [
      'An emitter: a map from names to lists.',
      'One event map gives types to the name and the data.',
      'Store entries, loop over a copy, remove `once` first.',
      'One error must not stop the others, and must not disappear.',
      'Every `on` needs an end.',
      'Listeners run in the order in which they were added, but do not build on it.',
      'A warning about too many listeners is a hint at a leak.'
    ],
    figures: [
      {
        id: 'idea', viewBox: '0 0 360 180', title: 'One sender, many receivers',
        desc: 'The cart emits added. The emitter calls badge, message and analytics.',
        caption: 'The cart does not know any of the three.',
        svg: `${B(8, 68, 80, 44, 'f-blue', 'cart', 'emit')}${A('M88 90 H122')}${B(126, 62, 96, 56, 'f-yellow', 'emitter', 'added')}${A('M222 78 L256 34')}${A('M222 90 H256')}${A('M222 102 L256 146')}${B(260, 10, 92, 40, 'f-green', 'badge')}${B(260, 70, 92, 40, 'f-green', 'message')}${B(260, 130, 92, 40, 'f-green', 'counter')}`
      }
    ],
    steppers: [
      {
        id: 'copy', viewBox: '0 0 360 180', title: 'A listener changes the list',
        desc: 'The list has A, B and C. A copy is made. A removes B and adds D. B is skipped, C is called, D waits.',
        svg: frames([
          ['emit begins. The copy contains A, B and C.', `${T(8, 32, 'list', 'd-bold')}${['A', 'B', 'C'].map((n, i) => B(80 + i * 66, 10, 58, 36, 'f-grey', n)).join('')}${T(8, 102, 'copy', 'd-bold')}${['A', 'B', 'C'].map((n, i) => B(80 + i * 66, 80, 58, 36, 'f-blue', n)).join('')}`],
          ['A is called. It removes B and adds D. The copy stays as it is.', `${T(8, 32, 'list', 'd-bold')}${B(80, 10, 58, 36, 'f-grey', 'A')}${B(146, 10, 58, 36, 'f-grey', 'C')}${B(212, 10, 58, 36, 'f-yellow', 'D', 'new')}${T(8, 102, 'copy', 'd-bold')}${B(80, 80, 58, 36, 'f-green', 'A')}${B(146, 80, 58, 36, 'f-blue', 'B')}${B(212, 80, 58, 36, 'f-blue', 'C')}`],
          ['B is next in the copy, but no longer in the list. So it is skipped.', `${T(8, 32, 'list', 'd-bold')}${B(80, 10, 58, 36, 'f-grey', 'A')}${B(146, 10, 58, 36, 'f-grey', 'C')}${B(212, 10, 58, 36, 'f-yellow', 'D')}${T(8, 102, 'copy', 'd-bold')}${B(80, 80, 58, 36, 'f-green', 'A')}${B(146, 80, 58, 36, 'f-red', 'B', 'skip')}${B(212, 80, 58, 36, 'f-blue', 'C')}`],
          ['C is called. The copy is at its end. D hears only the next event.', `${T(8, 32, 'list', 'd-bold')}${B(80, 10, 58, 36, 'f-grey', 'A')}${B(146, 10, 58, 36, 'f-grey', 'C')}${B(212, 10, 58, 36, 'f-yellow', 'D', 'waits')}${T(8, 102, 'copy', 'd-bold')}${B(80, 80, 58, 36, 'f-green', 'A')}${B(146, 80, 58, 36, 'f-red', 'B', 'skip')}${B(212, 80, 58, 36, 'f-green', 'C')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Open and close a window',
        intro: 'Each opening subscribes one listener. Does closing remove it?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="lk-c" checked> Clean up when closing</label><button type="button" class="lk-o">Open and close</button><button type="button" class="lk-e">Emit once</button></div><div class="demo-stage"><p>Listeners: <b class="lk-n">0</b></p></div><p class="demo-readout lk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), list = new Set();
          const n = () => { $('.lk-n').textContent = list.size; };
          $('.lk-o').addEventListener('click', () => { const e = {}; list.add(e); if ($('.lk-c').checked) list.delete(e); n(); G.put($('.lk-r'), list.size ? 'The window is closed, but its listener is still there.' : 'Closed and tidied up.'); });
          $('.lk-e').addEventListener('click', () => G.put($('.lk-r'), list.size + ' forgotten ' + (list.size === 1 ? 'listener runs' : 'listeners run') + '.'));
          G.put($('.lk-r'), 'Try it with and without cleaning up.');
        },
        read: 'Without cleaning up, the number grows with each opening. This is a memory leak.'
      },
      {
        title: 'Does it fit the event map?',
        intro: 'added: [product: string, amount: number]; cleared: []. What does TypeScript say?',
        markup: `<div class="demo-stage"><code class="em-q"></code></div><div class="demo-controls"><button type="button" data-a="ok">Fine</button><button type="button" data-a="no">Error</button><button type="button" class="em-n">Next</button></div><p class="demo-readout em-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [["emit('added', 'Pen', 2)", 'ok', 'Name, text and number fit.'], ["emit('added', 2, 'Pen')", 'no', 'The order is wrong.'], ["emit('cleared')", 'ok', 'An empty list means no data.'], ["emit('cleared', true)", 'no', 'This event has no data.'], ["on('added', product => …)", 'ok', 'A listener may ignore arguments that it does not need.'], ["on('add', product => …)", 'no', 'There is no event with this name.']]; let at = 0;
          function draw() { G.put($('.em-q'), Q[at][0]); G.put($('.em-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.em-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.em-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'A listener may take fewer arguments, but an emit must pass all of them.'
      }
    ],
    prereqs: [['ts-basics', 'interfaces and a first generic'], ['closures', 'why the returned function remembers its entry'], ['js-dom-events', 'listeners in the browser']],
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
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal'],
      ['Node.js: emitter.setMaxListeners', 'https://nodejs.org/api/events.html']
    ],
    portal: {
      good: ['One interface maps each event to a tuple of arguments. `on` and `emit` take `K extends keyof E`, and an empty tuple means no payload.', '`emit` works through a copy, asks whether each entry is still subscribed, removes `once` entries first, and sends every error (also a rejection) to a handler.'],
      code: { lang: 'ts', tags: ['javascript', 'typescript', 'patterns', 'events'], src: "interface CartEvents {\n  added: [product: string, amount: number];\n  cleared: [];\n}\n\nconst cart = new Emitter<CartEvents>();\nconst stop = cart.on('added', product => console.log(product));\nstop(); // ends exactly this subscription" }
    }
  });
})();
