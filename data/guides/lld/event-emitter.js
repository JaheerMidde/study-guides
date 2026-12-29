(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('event-emitter', {
    schema: 3,
    id: 'event-emitter',
    track: 'lld',
    order: 1,
    level: 'Medium',
    title: 'Design an event emitter',
    concepts: ['low-level design', 'events', 'observer pattern', 'memory leaks'],
    verified: '2026-12-29',
    goal: 'After this guide you can design an event emitter in a design round: ask the right questions first, decide the difficult cases, and give reasons for them.',
    ask: ['Which **questions** do you ask before you write?', 'What happens if a listener **throws**?', 'What applies if the list **changes** while it is being called?', 'In which **order** do the listeners hear two events, if one triggers the other?', 'How do you prevent it from **leaking**?'],
    plain: 'In the coding round you write `on`, `off` and `emit` in ten minutes. In a **design round** something else is wanted: which decisions are hidden in it, and why do you make them like this?',
    start: {
      know: 'You have written an event emitter before: a `Map` from the name to a list of functions. Three earlier guides built one. This one is about the design questions around it, as asked in a senior round.',
      need: 'The simple version works as long as nothing special happens. Here it is about the special cases. For each one there are several correct answers. What counts is that you **notice** and **decide**.'
    },
    words: [
      ['Low-level design', 'Designing one small part in detail: data, functions, special cases.'], ['Event', 'The message that something has happened.'], ['Listener', 'A function that is called at an event.'], ['Emit', 'To send out an event.'], ['Observer pattern', 'The general name for this idea: one tells, many listen.'], ['Coupling', 'How much one part must know about another.'], ['Entry', 'Our record of one single subscription.'], ['Isolation', 'The error of one listener does not hit the others.'], ['Nested event', 'An event that is triggered during another one.'], ['Memory leak', 'Memory that is never freed.'], ['AbortSignal', 'A sign with which you can end many things at once.']
    ],
    big: [
      { figure: 'coupling' },
      { word: ['Observer pattern', 'The name from the textbook: one side tells, any number of others listen.'] },
      'With this the shopping cart does not have to know who is interested in it. New listeners are added without changing the cart. That is the benefit.',
      { ordered: ['Clarify the open questions.', 'Choose the data.', 'Decide what happens during a call.', 'Decide what happens on errors.', 'Make cleaning up easy.', 'Say when events are the wrong tool.'] }
    ],
    lesson: [
      {
        title: 'Five questions first',
        body: [
          { word: ['Low-level design', 'Do not start to type. Ask, and write the answers down. This takes two minutes and shows most of what the interviewer wants to see.'] },
          { word: ['Emit', 'Almost all questions are about this one moment: `emit` is running, and something special happens.'] },
          { table: { title: 'The questions', head: ['Question', 'Our decision'], rows: [['May the same function be there twice?', 'Yes, each subscription counts by itself.'], ['Is the order promised?', 'Yes, in the order of subscribing.'], ['What if one throws?', 'The others go on, the error is reported.'], ['What if someone comes or goes during the call?', 'New ones wait for the next event, gone ones hear nothing more.'], ['Who lives longer, the emitter or the listener?', 'The emitter. So one must be able to clean up.']] } },
          { think: { q: 'The interviewer says: "Decide yourself." Was the question wrong?', a: 'No. Decide aloud, give one reason, and go on. That is exactly what they wanted to see.' } }
        ]
      },
      {
        title: 'Entries instead of functions',
        body: [
          { word: ['Listener', 'A `Set` of functions looks elegant. But it throws the second subscription of the same function away.'] },
          { play: { id: 'setbug', title: 'Try it: who disappears?', js: "const list = new Set();\nconst show = name => console.log('show', name);\n\nfunction on(fn) {\n  list.add(fn);\n  return () => list.delete(fn);\n}\n\nconst offHeader = on(show);      // the header subscribes\nconst offSidebar = on(show);     // the sidebar takes the same function\nconsole.log('subscriptions:', list.size);\n\noffHeader();                     // the header leaves the page\nfor (const fn of list) fn('Pen');\nconsole.log('left:', list.size);", task: 'The sidebar never hears anything again, although it has not unsubscribed. Put `{ fn }` into the set instead of `fn`, and repair it.' } },
          { word: ['Entry', 'So for each subscription we make an object of its own: `{ fn, live: true }`. Two entries are different, even if the same function is inside.'] },
          'The word `live` will soon help us: it says whether this subscription still counts.',
          { think: { q: 'Why does the outside not get the entry, but a function `off`?', a: 'Then nobody can change our data from the outside. `off` knows its own entry through the closure.' } }
        ]
      },
      {
        title: 'The small version first',
        body: [
          'Before all the special cases, write the version that you must be able to write in five minutes. In the interview it is worth a lot to have something that **runs** early:',
          { play: { id: 'small', title: 'Try it: on, off, emit, once', task: 'Subscribe the same function twice, and unsubscribe once. How often is it called?', js: "function createHub() {\n  const lists = new Map();                                       // name -> Set of entries\n  function on(name, fn) {\n    const entry = { fn };\n    if (!lists.has(name)) lists.set(name, new Set());\n    lists.get(name).add(entry);\n    return () => lists.get(name)?.delete(entry);                 // the function for unsubscribing\n  }\n  function once(name, fn) {\n    const off = on(name, data => { off(); fn(data); });          // first unsubscribe, then call\n    return off;\n  }\n  function emit(name, data) {\n    for (const entry of [...(lists.get(name) ?? [])]) entry.fn(data);\n  }\n  return { on, once, emit };\n}\nconst cart = createHub();\nconst off = cart.on('added', p => console.log('badge:', p));\ncart.once('added', p => console.log('hint only once:', p));\ncart.emit('added', 'Pen');\ncart.emit('added', 'Bag');\noff();\ncart.emit('added', 'Ink');\nconsole.log('nobody is listening any more');" } },
          'Why does `once` unsubscribe **first** and call afterwards? Imagine the function itself emits `added` again. If it were still registered, it would call itself for ever.',
          { table: { title: 'Which structure for the lists?', head: ['Structure', 'Good', 'Not so good'], rows: [
            ['`{ added: [ … ] }`', 'easy to read', 'names such as `constructor` are already there. Removing from an array while going through it skips one.'],
            ['`Map` with arrays', 'any name', 'removing must search'],
            ['`Map` with `Set`', 'removing in one step, the order is kept', 'the same function only once, unless you use entries']
          ] } },
          'Say these three aloud, and why you take the last one. Then go on to the difficult questions.',
          { think: { q: 'What does `emit` return?', a: 'Nothing, or how many listeners were called. Never the answers of the listeners: then someone would begin to rely on them, and the parts would be tied together again.' } }
        ]
      },
      {
        title: 'Coming and going during the call',
        body: [
          { word: ['Event', 'While `emit` walks through the list, a listener may unsubscribe another one, or subscribe a new one. What then?'] },
          'We decide: **the event goes to those who were there when it began, and who are still there**. In code these are two small things:',
          { lines: { title: 'emit', lang: 'js', rows: [
            ['for (const entry of [...list]) {', 'A **copy**: anyone who comes now waits for the next event.'],
            ['  if (!entry.live) continue;', 'Anyone who has left in the meantime is skipped.'],
            ['  entry.fn(data);', 'Call the listener with the data of the event.'],
            ['}', 'The end of `for (const entry of [...list])`.']
          ] } },
          { stepper: 'during' },
          { think: { q: 'What could happen without the copy?', a: 'A listener that subscribes a new one at each event would lengthen the list while it is being walked through. In a `Set` this goes on without an end.' } }
        ]
      },
      {
        title: 'Errors: isolate and report',
        body: [
          { word: ['Isolation', 'Without protection, the first listener that throws ends the whole loop. Then the cart does not update because the statistics are broken.'] },
          { play: { id: 'iso', title: 'Try it: one falls, the others go on', js: "const listeners = [\n  () => { throw new Error('statistics are broken'); },\n  name => console.log('cart shows', name),\n];\n\nfunction emit(data, onError) {\n  for (const fn of listeners) {\n    try {\n      fn(data);\n    } catch (error) {\n      onError(error);\n    }\n  }\n}\n\nemit('Pen', error => console.log('REPORTED:', error.message));", task: 'Replace `onError(error)` by nothing. Everything seems fine now. Why is this the worst version?' } },
          'So: catch, but **never swallow**. Anyone who creates the emitter may hand in `onError`. If nobody does, we throw the error again a moment later with `setTimeout(() => { throw error; })`. Then it appears in the console and in the error monitoring, but does not disturb the others.',
          { think: { q: 'Node does it differently: there an error ends the loop. Is that wrong?', a: 'No, just another decision. It is stricter, you notice errors at once. In an interface it matters more that the rest goes on working.' } }
        ]
      },
      {
        title: 'Events in events',
        body: [
          { word: ['Nested event', 'A listener for "item added" emits "discount reached". When do the others hear it?'] },
          'If `emit` calls directly, the inner event runs **in the middle** of the outer one. The second listener hears first of the discount and only then of the article:',
          { play: { id: 'order', title: 'Try it: in which order?', js: "function createHub({ queued }) {\n  const map = new Map(), queue = [];\n  let running = false;\n  const call = (name, data) => (map.get(name) ?? []).forEach(fn => fn(data));\n  return {\n    on(name, fn) { map.set(name, [...(map.get(name) ?? []), fn]); },\n    emit(name, data) {\n      if (!queued) return call(name, data);\n      queue.push([name, data]);\n      if (running) return;                  // someone is already working through the queue\n      running = true;\n      while (queue.length) call(...queue.shift());\n      running = false;\n    },\n  };\n}\n\nfor (const queued of [false, true]) {\n  const hub = createHub({ queued });\n  hub.on('added', () => hub.emit('discount', '10 %'));\n  hub.on('added', name => console.log('  log: added', name));\n  hub.on('discount', d => console.log('  log: discount', d));\n  console.log(queued ? 'with a queue' : 'direct');\n  hub.emit('added', 'Pen');\n}", task: 'Which order would you expect in a log? What is the disadvantage of the queue for the one who calls `emit`?' } },
          'Both are allowed. **Direct** is simple, and after `emit` everything is done. **With a queue** the order is right for everybody. Say which one you choose.',
          { think: { q: 'Two events trigger each other. What happens?', a: 'It never ends: when called directly until the memory for calls is full, with a queue without an end. No design protects against this. Such circles should not exist.' } }
        ]
      },
      {
        title: 'Cleaning up, and the limits',
        body: [
          { word: ['Memory leak', 'The emitter lives as long as the app. If a component subscribes and never leaves, its function stays in the list with everything it knows.'] },
          { word: ['AbortSignal', 'Besides the returned `off`, we accept a `signal`, just as `addEventListener` does. One `abort()` ends all subscriptions of a component:'] },
          { code: { label: 'in a component', lang: 'js', src: "useEffect(() => {\n  const controller = new AbortController();\n  cart.on('added', showHint, { signal: controller.signal });\n  cart.on('emptied', hideHint, { signal: controller.signal });\n  return () => controller.abort();      // both gone\n}, []);" } },
          'A method `count(name)` helps in tests: after closing, the number must be the same as before.',
          { word: ['Coupling', 'And now the honest part. Events make parts independent. But one can no longer see **what happens when**: you would have to search the whole project for `on(\'added\'`.'] },
          { demo: 0 },
          { think: { q: 'You emit `getPrice` and wait for the answer of a listener. What is wrong?', a: 'You need an answer. Then it is a function call. An event says "this has happened" and expects nothing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Asynchronous listeners', body: [
        'If a listener is `async`, `try/catch` around the call does not catch its error. So look at the returned value: `Promise.resolve(result).catch(onError)`. But do not wait for it, otherwise a slow listener stops everybody.'
      ] },
      { title: 'Types for the names', body: [
        'With TypeScript a table describes which event brings what: `{ added: Product; emptied: void }`. A typing mistake in the name is then noticed while writing.'
      ] },
      { title: 'Is there not something ready?', body: [
        'Yes: `EventTarget` is in the browser and in Node. It is enough for many cases, but sends `Event` objects and not bare values. In a project also consider small finished packages.'
      ] }
    ],
    walk: [
      'The whole design with all decisions, in TypeScript:',
      { code: { label: 'hub.ts', lang: 'ts', src: "type Entry = { fn: (data: any) => void; once: boolean; live: boolean; off: () => void };\ntype Options = { once?: boolean; signal?: AbortSignal };\n\nconst rethrowLater = (error: unknown) => { setTimeout(() => { throw error; }); };\n\nexport function createHub<Events extends Record<string, unknown>>(\n  { onError = rethrowLater }: { onError?: (error: unknown, name: string) => void } = {},\n) {\n  const lists = new Map<string, Set<Entry>>();\n\n  function on<N extends keyof Events & string>(\n    name: N, fn: (data: Events[N]) => void, { once = false, signal }: Options = {},\n  ) {\n    if (signal?.aborted) return () => {};\n    const list = lists.get(name) ?? new Set<Entry>();\n    lists.set(name, list);\n\n    const entry: Entry = {\n      fn, once, live: true,\n      off() {\n        entry.live = false;\n        list.delete(entry);\n        signal?.removeEventListener('abort', entry.off);\n      },\n    };\n    list.add(entry);\n    signal?.addEventListener('abort', entry.off, { once: true });\n    return entry.off;\n  }\n\n  function emit<N extends keyof Events & string>(name: N, data: Events[N]) {\n    for (const entry of [...(lists.get(name) ?? [])]) {\n      if (!entry.live) continue;\n      if (entry.once) entry.off();\n      try {\n        entry.fn(data);\n      } catch (error) {\n        onError(error, name);\n      }\n    }\n  }\n\n  const count = (name: keyof Events & string) => lists.get(name)?.size ?? 0;\n  return { on, emit, count };\n}" } },
      { lines: { title: 'Each line is a decision', lang: 'ts', rows: [
        ['Set<Entry>', 'Entries: the same function may be there twice.'],
        ['[...(lists.get(name) ?? [])]', 'A copy: new ones wait for the next event.'],
        ['if (!entry.live) continue;', 'Anyone who leaves hears nothing more, not even this event.'],
        ['if (entry.once) entry.off();', '**First** unsubscribe, then call. Otherwise it could be called twice.'],
        ['onError(error, name);', 'Isolated, but reported, and with the name.'],
        ['signal?.addEventListener(…)', 'Many subscriptions end with one sign.']
      ] } },
      { code: { label: 'use', lang: 'ts', src: "const cart = createHub<{ added: { name: string }; emptied: void }>({\n  onError: (error, name) => console.error('Listener for ' + name, error),\n});\n\nconst off = cart.on('added', product => console.log(product.name));\ncart.emit('added', { name: 'Pen' });\noff();\n// cart.on('aded', …)      -> error while writing: there is no such event" } }
    ],
    mistakes: [
      { wrong: 'Writing at once, without a question.', right: 'Twice? Order? Errors? During the call? Lifetime?' },
      { wrong: 'A `Set` of functions.', right: 'One entry for each subscription.' },
      { wrong: 'Walking through the real list during the call.', right: 'Through a copy, and look at `live`.' },
      { wrong: '`catch {}`', right: 'Report it, with the name of the event.' },
      { wrong: 'Waiting for the answer of an event.', right: 'Then it is a function call.' }
    ],
    say: [
      'First I would like to clarify: may the same function be there twice, is the order promised, what happens if one throws, what applies during a call, and who lives longer?',
      'I take a Map from the name to entries. Each subscription is an entry of its own. I emit over a copy, so new ones wait for the next event, and anyone who has left is skipped.',
      'Each listener has its own try. Errors go to a handler, and without one they are thrown again a little later. They are never swallowed.',
      'For cleaning up there is a returned function and an AbortSignal. And I would ask whether it has to be an event at all.'
    ],
    follow: [
      ['How do you make sure that one listener comes before another?', 'Better not at all. If the order matters, it is one process and belongs in one function that calls both, one after the other.'],
      ['How fast is it?', 'Calling a hundred functions takes hardly any time. What costs time is in the listeners. With scrolling or mouse events I limit how often I emit.'],
      ['What would you test?', 'The five decisions: the same function twice, order, errors, coming and going during the call, and `count` after cleaning up.'],
      ['When have you regretted events?', 'An honest example: a form with eleven events between its steps. Nobody knew any more what happens after "Next". One function with the whole process was longer, but everybody understood it.'],
      ['Write `once` with the help of `on`.', 'Subscribe a small function that first unsubscribes itself and then calls the real one. First unsubscribing prevents that it calls itself again.']
    ],
    quiz: [
      ['What do you do before you write?', 'Ask about duplicates, order, errors, changes during the call, and lifetime.'],
      ['Why entries and not functions?', 'So that the same function can be subscribed twice, and each subscription ends by itself.'],
      ['Why a copy of the list?', 'So that new listeners do not get into the running event.'],
      ['What happens to an error?', 'It is caught, reported, and the others go on.'],
      ['Why does `once` unsubscribe before the call?', 'So that a nested event does not call it again.'],
      ['When is an event the wrong tool?', 'When you need an answer or a fixed order.'],
      ['Why is the list copied before going through it?', 'Listeners may come or go during the call. The copy holds those who were there at the beginning.']
    ],
    takeaways: [
      'First questions, then code.',
      'One entry for each subscription.',
      'Copy and `live` settle the call.',
      'Isolate errors, but never swallow them.',
      'An event tells. Anyone who needs an answer calls a function.'
    ],
    figures: [
      {
        id: 'coupling', viewBox: '0 0 360 200', title: 'The cart does not know its listeners',
        desc: 'The cart emits "added" to the hub. Header, message and statistics listen.',
        caption: 'If a fourth listener is added, nothing changes in the cart.',
        svg: `${B(6, 76, 92, 48, 'f-blue', 'cart')}${A('M98 100 H128')}${B(132, 76, 88, 48, 'f-yellow', 'hub', 'added')}${['header', 'message', 'statistics'].map((n, i) => B(254, 10 + i * 66, 100, 44, 'f-green', n) + A(`M220 ${90 + i * 10} L250 ${34 + i * 66}`)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'during', viewBox: '0 0 360 190', title: 'During one event',
        desc: 'List A, B, C. A runs, removes C and adds D. B runs. C is skipped. D waits for the next event.',
        svg: frames([['The event begins. We walk through a copy: A, B, C.', 0], ['A is called. It unsubscribes C and subscribes D.', 1], ['B is called, as normal.', 2], ['C is in the copy, but no longer live. It is skipped.', 3], ['D is not in the copy. It hears only the next event.', 4]].map(([t, n]) => [t, `${T(6, 24, 'copy', 'd-dim d-small')}${['A', 'B', 'C'].map((s, i) => B(70 + i * 74, 8, 64, 52, i === 2 && n >= 1 ? (n === 3 ? 'f-red' : 'f-grey d-dash') : n === i + 1 ? 'f-yellow' : n > i ? 'f-green' : 'f-blue', s, ...(i === 2 && n >= 1 ? ['left'] : n > i ? ['called'] : []))).join('')}${T(6, 124, 'real list', 'd-dim d-small')}${(n ? ['A', 'B', 'D'] : ['A', 'B', 'C']).map((s, i) => B(70 + i * 74, 100, 64, 46, s === 'D' ? (n === 4 ? 'f-yellow' : 'f-green') : 'f-blue', s, ...(s === 'D' ? ['new'] : []))).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Event, call or state?',
        intro: 'What would you take?',
        markup: `<div class="demo-stage"><b class="ec-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Event</button><button type="button" data-a="1">Function call</button><button type="button" data-a="2">State</button><button type="button" class="ec-n">Next</button></div><p class="demo-readout ec-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['an event', 'a function call', 'state']; const Q = [['"Tell the statistics that an article was added."', 0, 'The cart does not care whether anybody listens.'], ['"Calculate the shipping costs for this address."', 1, 'You need the answer now.'], ['"How many articles are in the cart?"', 2, 'Anyone who comes later must also be able to see it. An event would be over by then.'], ['"First pay, then create the order, then send the mail."', 1, 'A fixed order belongs in one function.'], ['"The user has signed out, several parts must tidy up."', 0, 'It has happened, and each part knows by itself what to do.']]; let at = 0;
          function draw() { G.put($('.ec-q'), Q[at][0]); G.put($('.ec-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ec-r'), (+b.dataset.a === a ? 'Yes, ' : 'I would take ') + N[a] + '. ' + w); });
          $('.ec-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Three questions help: do I need an answer? Does the order matter? Must latecomers know it, too?'
      },
      {
        title: 'Forgotten subscriptions',
        intro: 'Open and close a window several times.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fl-c"> unsubscribe on closing</label><button type="button" class="fl-g">Open and close</button><button type="button" class="fl-e">Emit an event</button></div><div class="demo-stage"><p>subscriptions: <b class="fl-n">0</b></p></div><p class="demo-readout fl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0;
          $('.fl-g').addEventListener('click', () => { if (!$('.fl-c').checked) n++; G.put($('.fl-n'), n); G.put($('.fl-r'), $('.fl-c').checked ? 'One came, one went. Nothing is left over.' : 'The window is closed, but its listener is still there.'); });
          $('.fl-e').addEventListener('click', () => G.put($('.fl-r'), n ? n + (n === 1 ? ' closed window works' : ' closed windows work') + ' in the background, and nobody sees it.' : 'Nobody is listening. That is fine.'));
        },
        read: 'This is why `count` belongs in a test.'
      }
    ],
    prereqs: [['custom-event-emitter', 'writing on, off, once and emit line by line'], ['js-objects-arrays', 'Map, Set and arrays'], ['ts-basics', 'reading simple types']],
    related: ['custom-event-emitter', 'plugin-pipeline', 'state-store-design', 'solid-patterns', 'cancellation-abort-backpressure', 'typed-event-emitter', 'pubsub-broker'],
    staff: [
      'One file with all names, data and owners.',
      'Hand out on, and keep emit.',
      'A switch that writes down each event.',
      'Several small hubs, not one big one.'
    ],
    sources: [
      ['MDN: EventTarget', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget'],
      ['MDN: EventTarget.addEventListener()', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal'],
      ['Node.js: Events', 'https://nodejs.org/api/events.html'],
      ['DOM Standard: Dispatching events', 'https://dom.spec.whatwg.org/#dispatching-events'],
      ['Refactoring.Guru: Observer', 'https://refactoring.guru/design-patterns/observer']
    ],
    portal: { good: ['Ask first: same function twice? order? errors? changes during emit? who lives longer? Map name → Set of ENTRIES {fn, live, off}: a Set of functions loses the second signing-on. Emit over a copy (newcomers wait), skip live=false (leavers are silent at once), once = off first, then call.', 'try per listener, onError with event name, otherwise rethrow later; never swallow. Nested events run in the middle (record before time) unless queued. on() returns off, AbortSignal ends many, count() finds leaks. Need an answer → call; need the present value → store.'], code: { lang: 'ts', tags: ['low-level design', 'events', 'observer pattern'], src: 'export function createHub<E extends Record<string, unknown>>({ onError = (e: unknown) => { setTimeout(() => { throw e; }); } } = {}) {\n  type Entry = { fn: (d: any) => void; live: boolean; once: boolean; off: () => void };\n  const lists = new Map<string, Set<Entry>>();\n  function on<N extends keyof E & string>(name: N, fn: (d: E[N]) => void,\n    { once = false, signal }: { once?: boolean; signal?: AbortSignal } = {}) {\n    if (signal?.aborted) return () => {};\n    const list = lists.get(name) ?? lists.set(name, new Set()).get(name)!;\n    const entry: Entry = { fn, once, live: true, off() {\n      if (!entry.live) return;\n      entry.live = false; list.delete(entry); signal?.removeEventListener(\'abort\', entry.off);\n      if (!list.size && lists.get(name) === list) lists.delete(name);\n    } };\n    list.add(entry); signal?.addEventListener(\'abort\', entry.off, { once: true });\n    return entry.off;\n  }\n  function emit<N extends keyof E & string>(name: N, data: E[N]) {\n    for (const entry of [...(lists.get(name) ?? [])]) {        // a copy: newcomers hear the next one\n      if (!entry.live) continue;                               // leavers hear nothing any more\n      if (entry.once) entry.off();\n      try { entry.fn(data); } catch (e) { onError(e); }        // one falls, the others go on\n    }\n  }\n  return { on, emit, count: (n: keyof E & string) => lists.get(n)?.size ?? 0 };\n}' } },
  });
})();
