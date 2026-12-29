(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('pubsub-broker', {
    schema: 3,
    id: 'pubsub-broker',
    track: 'vanilla',
    order: 9,
    level: 'Hard',
    title: 'Pub/Sub Broker (wildcards, priority, sticky, AbortSignal)',
    concepts: ['architecture', 'patterns', 'async', 'events'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a small message broker with wildcards, and you know the rules for order, latecomers and leaving.',
    ask: ['Which wildcards: one part (`*`) or any number (`**`)?', 'What applies if a listener sends a message itself?', 'Shall latecomers receive the last message?', 'What happens if a listener throws an error?'],
    plain: 'Write `subscribe(pattern, handler)` and `publish(topic, data)`. Someone publishes `order.17.paid`, and everybody hears it who listens to `order.*.paid`. The sender does not know who is listening.',
    start: {
      know: 'You know an event emitter: `on(name, f)` and `emit(name)`.',
      need: 'A broker can do more: patterns instead of fixed names, and it stands **between** parts that do not know each other. The code is short. What is asked in the interview are the special cases.'
    },
    words: [
      ['Broker', 'The place in the middle that distributes messages.'], ['Publish', 'Send a message.'], ['Subscribe', 'Listen from now on.'], ['Topic', 'The name of a message, for example `order.17.paid`.'], ['Wildcard', '`*` for one part, `**` for any number.'], ['Queue', 'Waiting messages, the oldest first.'], ['Priority', 'Who is called first.'], ['Sticky message', 'The last one is kept for latecomers.'], ['AbortSignal', 'A signal that ends several things at once.'], ['Leak', 'Listeners that nobody removes.'],
      ['Observable', 'A source of values over time to which you can subscribe.'],
      ['Subject with a value', 'A source that always has a current value and gives it to every newcomer.']
    ],
    big: [
      { figure: 'middle' },
      { ordered: ['A minimal version.', 'Wildcards.', 'What if a listener itself sends?', 'Priorities.', 'Latecomers.', 'How it differs from RxJS.', 'Leaving, without leaving anything behind.'] }
    ],
    lesson: [
      {
        title: 'The minimal version',
        body: [
          { word: ['Broker', 'It keeps a list of listeners. Sender and listener know only the broker, not each other.'] },
          { word: ['Subscribe', 'Puts an entry in the list, and gives back a function for **leaving**.'] },
          { word: ['Publish', 'Goes through the list and calls everybody whom it concerns:'] },
          { play: { id: 'mini', title: 'Try it: twelve lines', js: "function createBroker() {\n  let list = [];\n  return {\n    subscribe(topic, handler) {\n      const entry = { topic, handler };\n      list = [...list, entry];\n      return () => { list = list.filter(e => e !== entry); };\n    },\n    publish(topic, data) {\n      for (const e of list) if (e.topic === topic) e.handler(data, topic);\n    },\n  };\n}\n\nconst broker = createBroker();\nconst leave = broker.subscribe('order.paid', data => console.log('mail for order', data.id));\nbroker.publish('order.paid', { id: 17 });\nleave();\nbroker.publish('order.paid', { id: 18 });\nconsole.log('nobody heard 18');", task: 'Why is a new list made each time, instead of using `push` and `splice`?' } },
          { think: { q: 'So why a new list?', a: 'If someone leaves while we are just walking through the list, nobody is skipped: the loop goes on with the old one.' } },
          { lines: { title: 'Line by line', lang: 'js', rows: [
            ['let list = [];', 'All listeners. The variable is hidden in the closure, so nobody can change it from outside.'],
            ['const entry = { topic, handler };', 'One small object per subscription. It is unique, even if the same function subscribes twice.'],
            ['list = [...list, entry];', 'A new list with one entry more.'],
            ['return () => { list = list.filter(e => e !== entry); };', 'The function for leaving. It takes out exactly **this** entry.'],
            ['for (const e of list) if (e.topic === topic) e.handler(data, topic);', 'Call everybody whose topic fits. The topic is passed on, because with wildcards the listener does not know it.']
          ] } }
        ]
      },
      {
        title: 'Wildcards',
        body: [
          { word: ['Topic', 'Topics consist of parts with dots, from the general to the particular: `order.17.paid`.'] },
          { word: ['Wildcard', 'One star stands for **exactly one** part, two stars for **any number**, also none:'] },
          { table: { title: 'Does it fit order.17.paid?', head: ['Pattern', '', 'Because'], rows: [
            ['`order.*.paid`', 'yes', 'one part in the middle'],
            ['`order.*`', 'no', 'one part is left over'],
            ['`order.**`', 'yes', 'any number'],
            ['`**`', 'yes', 'everything']
          ] } },
          'Compare part by part. `**` is the only difficult place: it can take nothing, or one part and then try again.',
          { play: { id: 'match', title: 'Try it: compare', js: "function matches(pattern, topic, i = 0, j = 0) {\n  if (i === pattern.length) return j === topic.length;       // both finished?\n  if (pattern[i] === '**') {\n    return matches(pattern, topic, i + 1, j)                 // takes nothing\n      || (j < topic.length && matches(pattern, topic, i, j + 1));   // takes one part\n  }\n  if (j === topic.length) return false;\n  return (pattern[i] === '*' || pattern[i] === topic[j]) && matches(pattern, topic, i + 1, j + 1);\n}\nconst test = (p, t) => console.log(p.padEnd(14), t.padEnd(16), matches(p.split('.'), t.split('.')));\n\ntest('order.*.paid', 'order.17.paid');\ntest('order.*', 'order.17.paid');\ntest('order.**', 'order');\ntest('**.paid', 'order.17.paid');", task: 'Add `**.17.**`. Does it fit `order.17`?' } },
          { think: { q: 'Why not turn it into a regular expression?', a: 'It works if you escape every special character. But several `**` can make it extremely slow, and the code above is easier to explain.' } }
        ]
      },
      {
        title: 'A listener itself sends',
        body: [
          'Now the question interviewers wait for. A listens to `paid` and then publishes `packed` itself. B listens to both. What does B hear first?',
          { stepper: 'nested' },
          { word: ['Queue', 'If one delivers at once, B hears `packed` **before** `paid`. For B the world is upside down. So put messages in a queue, and deliver one completely before the next begins:'] },
          { play: { id: 'queue', title: 'Try it: with and without a queue', js: "function broker(withQueue) {\n  const list = [], queue = [];\n  let running = false;\n  const deliver = topic => list.forEach(handler => handler(topic));\n  return {\n    subscribe: handler => list.push(handler),\n    publish(topic) {\n      if (!withQueue) return deliver(topic);\n      queue.push(topic);\n      if (running) return;                 // someone is already delivering\n      running = true;\n      try { while (queue.length) deliver(queue.shift()); }\n      finally { running = false; }\n    },\n  };\n}\n\nfor (const withQueue of [false, true]) {\n  const b = broker(withQueue), heard = [];\n  b.subscribe(topic => { if (topic === 'paid') b.publish('packed'); });     // A\n  b.subscribe(topic => heard.push(topic));                                  // B\n  b.publish('paid');\n  console.log(withQueue ? 'with queue:   ' : 'without queue:', heard.join(', '));\n}", task: 'What is the price? Think of A, right after its call of `publish`.' } },
          { think: { q: 'So what is the price?', a: 'When `publish` returns in A, the message has **not** been delivered yet. It only waits. Anyone who relies on it is wrong.' } }
        ]
      },
      {
        title: 'Errors and priorities',
        body: [
          'If a listener throws an error, the others must not suffer. So catch it for each one separately and report it, instead of swallowing it.',
          { word: ['Priority', 'Sometimes you should come before the others, for example the log. Then `subscribe` takes a number, and the list stays sorted: higher first, with the same number anyone who came first.'] },
          { lines: { title: 'Insert in the right place', lang: 'js', rows: [
            ['const at = list.findIndex(e => e.priority < entry.priority);', 'The first one that is less important.'],
            ['list = at < 0 ? [...list, entry] : list.toSpliced(at, 0, entry);', 'In front of it, otherwise at the end.']
          ] } },
          'Use this rarely. If B only works because A came first, there is a dependency that nobody sees.',
          { think: { q: 'B needs what A has prepared. How do you solve this without priorities?', a: 'A publishes a message of its own when it is finished: `order.17.prepared`. B listens to that. Now you can read the order.' } }
        ]
      },
      {
        title: 'Latecomers',
        body: [
          { word: ['Sticky message', 'A part of the page is loaded late and asks: "Is someone signed in?" The message about it was sent long ago. With `publish(topic, data, { sticky: true })` the broker keeps the **last** message of this topic, and hands it to newcomers.'] },
          { play: { id: 'sticky', title: 'Try it: before and after', js: "const kept = new Map(), list = [];\nconst publish = (topic, data, { sticky } = {}) => {\n  if (sticky) kept.set(topic, data);\n  list.forEach(handler => handler(data));\n};\nconst subscribe = (topic, handler) => {\n  if (kept.has(topic)) handler(kept.get(topic));      // the last one, first\n  list.push(handler);\n};\n\npublish('user', 'Asha', { sticky: true });\npublish('user', 'Ravi', { sticky: true });\nsubscribe('user', name => console.log('latecomer hears', name));\npublish('user', 'Meena', { sticky: true });", task: 'Why does the latecomer not hear "Asha"?' } },
          'Three rules belong to it: the kept one comes **before** everything that is still waiting, because it is older. Only for **states** ("who is signed in"), not for events ("someone has clicked"). And with a limit, otherwise topics with numbers grow for ever.',
          { demo: 0 },
          { think: { q: 'Would you keep `order.17.paid`?', a: 'No. It is an event, and for every order something would be kept for ever.' } }
        ]
      },
      {
        title: 'Compared with RxJS',
        body: [
          'In the interview someone may say: "This exists already, it is called RxJS." RxJS is a library for values that arrive over time. Angular uses it everywhere. It helps to know how your broker relates to it.',
          { word: ['Observable', 'You `subscribe` to **one source** and get its values one after the other. There are no topics. The source is a variable that you hold in your hand.'] },
          { word: ['Subject with a value', 'In RxJS it is called `BehaviorSubject`. It is our sticky message as an object of its own. It needs a first value, remembers the newest one, and gives it to each newcomer at once.'] },
          { play: { id: 'subject', title: 'Try it: build one in a few lines', task: 'What does the second listener hear first? Then swap `map` and `changed`.', js: "function behaviorSubject(value) {\n  const listeners = new Set();\n  return {\n    get value() { return value; },\n    next(v) { value = v; listeners.forEach(f => f(v)); },\n    subscribe(f) { listeners.add(f); f(value); return () => listeners.delete(f); },\n  };\n}\n\n// operators: take a source, give back a new source\nconst map = (source, change) => ({ subscribe: f => source.subscribe(v => f(change(v))) });\nconst changed = source => ({\n  subscribe(f) {\n    let last = {};                                  // equal to nothing\n    return source.subscribe(v => { if (v !== last) f(last = v); });\n  },\n});\n\nconst cart = behaviorSubject({ items: 1, note: '' });\nconst count = changed(map(cart, c => c.items));\n\ncount.subscribe(n => console.log('header:', n));\ncart.next({ items: 1, note: 'gift' });              // the number is the same: silence\ncart.next({ items: 2, note: 'gift' });\ncount.subscribe(n => console.log('latecomer:', n));" } },
          { table: { title: 'Broker and RxJS', head: ['Question', 'Your broker', 'RxJS'], rows: [
            ['How do the two find each other?', 'by a text, the topic', 'by the object itself, which one imports'],
            ['Newcomers', 'nothing, or the sticky message', '`Subject`: nothing. `BehaviorSubject`: the newest. `ReplaySubject(3)`: the last three.'],
            ['Change values on the way', 'by hand in the handler', 'operators: `map`, `filter`, `debounceTime`, `switchMap`'],
            ['Can it end or fail?', 'no', 'yes: `complete` and `error`'],
            ['Size', 'your own 40 lines', 'a library that the team has to learn']
          ] } },
          '**When which?** The strength of RxJS is **connecting** several sources over time: "wait 300 ms after typing, then search, and forget the old search". The strength of the broker is that the two sides share nothing but a text.',
          'A frequent mistake is a `BehaviorSubject` for events. "Someone has clicked" has no current value. Each newcomer would then react to an old click.',
          { think: { q: 'A colleague writes a `BehaviorSubject` for each value of the app. What does this remind you of?', a: 'Of a store: current value, subscribe, change. Zustand and Redux do the same, with tools for looking at it. Then rather take one of them.' } }
        ]
      },
      {
        title: 'Leaving',
        body: [
          { word: ['Leak', 'A component is removed but stays in the list. The broker holds it in memory and goes on calling it.'] },
          { word: ['AbortSignal', 'It is practical if several subscriptions end together: hand over the same signal to all, and call `abort()` once.'] },
          'Three small traps:',
          { ordered: ['Is the signal **already** aborted? Then do not subscribe at all.', 'If someone leaves with the function, also remove the listener on the signal. Otherwise the signal still holds everything.', 'Calling leave twice must do no harm.'] },
          'And anyone who leaves **during** a delivery should not be called any more. That is why each entry has `active`, which is checked directly before the call.',
          { demo: 1 },
          { think: { q: 'Why is `list.splice(list.indexOf(entry), 1)` wrong when called twice?', a: 'The second time `indexOf` gives -1, and `splice(-1, 1)` removes the **last** entry. That belongs to someone else.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Async listeners', body: [
        'If a handler returns a promise, the broker does not wait for it. But it should catch its error: `Promise.resolve(result).catch(report)`.'
      ] },
      { title: 'Endless loops', body: [
        'A publishes for B, and B again for A. With a queue the page does not crash with a full stack, but it hangs. A limit such as 1000 messages in one go makes the mistake visible.'
      ] },
      { title: 'Thousands of patterns', body: [
        'If the list becomes long, sort the patterns in a tree by their parts. Then for each topic one looks only at the branches that can fit.'
      ] },
      { title: 'Several tabs', body: [
        '`BroadcastChannel` sends messages to all tabs of the same site. You can connect it to the broker. But be careful not to send a message back again.'
      ] }
    ],
    walk: [
      'All together:',
      { play: { id: 'full', title: 'createBroker', js: "function matches(p, t, i = 0, j = 0) {\n  if (i === p.length) return j === t.length;\n  if (p[i] === '**') return matches(p, t, i + 1, j) || (j < t.length && matches(p, t, i, j + 1));\n  return j < t.length && (p[i] === '*' || p[i] === t[j]) && matches(p, t, i + 1, j + 1);\n}\n\nfunction createBroker({ onError = console.error, keep = 100 } = {}) {\n  let list = [], running = false;\n  const queue = [], kept = new Map();\n\n  const call = (e, topic, data) => {\n    if (!e.active) return;\n    try { e.handler(data, topic); } catch (error) { onError(error); }\n  };\n  function run() {\n    if (running) return;\n    running = true;\n    try { while (queue.length) queue.shift()(); } finally { running = false; }\n  }\n\n  return {\n    subscribe(pattern, handler, { priority = 0, signal } = {}) {\n      if (signal?.aborted) return () => {};\n      const e = { parts: pattern.split('.'), handler, priority, active: true };\n      const leave = () => {\n        e.active = false;\n        list = list.filter(x => x !== e);\n        signal?.removeEventListener('abort', leave);\n      };\n      signal?.addEventListener('abort', leave);\n\n      const at = list.findIndex(x => x.priority < priority);\n      list = at < 0 ? [...list, e] : list.toSpliced(at, 0, e);\n\n      const old = [...kept].filter(([topic]) => matches(e.parts, topic.split('.')));\n      queue.unshift(...old.map(([topic, data]) => () => call(e, topic, data)));     // older, so to the front\n      run();\n      return leave;\n    },\n    publish(topic, data, { sticky = false } = {}) {\n      if (sticky) {\n        kept.delete(topic);\n        kept.set(topic, data);\n        if (kept.size > keep) kept.delete(kept.keys().next().value);              // drop the oldest\n      }\n      const parts = topic.split('.');\n      const receivers = list.filter(e => matches(e.parts, parts));\n      queue.push(() => receivers.forEach(e => call(e, topic, data)));\n      run();\n    },\n  };\n}\n\nconst broker = createBroker({ onError: e => console.log('reported:', e.message) });\nconst page = new AbortController();\n\nbroker.publish('user.name', 'Asha', { sticky: true });\nbroker.subscribe('user.*', name => console.log('hello', name));\nbroker.subscribe('order.**', (data, topic) => console.log('log:', topic), { priority: 10, signal: page.signal });\nbroker.subscribe('order.*.paid', () => { throw new Error('mail server gone'); });\nbroker.subscribe('order.*.paid', data => console.log('pack', data.what));\n\nbroker.publish('order.17.paid', { what: 'Pen' });\npage.abort();\nbroker.publish('order.18.paid', { what: 'Bag' });", task: 'Why does "log" appear only once, and why does "pack" appear in spite of the error before it?' } },
      { lines: { title: 'Where are the rules?', lang: 'js', rows: [
        ['if (running) return', 'Only one delivers. Everybody else puts it in the queue.'],
        ['queue.unshift(…)', 'Kept messages come first.'],
        ['const receivers = list.filter(…)', 'Fixed when publishing: anyone who comes later does not hear it.'],
        ['if (!e.active) return', 'Checked directly before the call.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Delivering a nested message at once.', right: 'Into a queue. Otherwise others hear it in the wrong order.' },
      { wrong: 'Letting an error of one listener stop the others.', right: 'Catch and report for each one separately.' },
      { wrong: 'Keeping every message.', right: 'Only states, and with a limit.' },
      { wrong: '`splice(indexOf(…), 1)` for leaving.', right: '`filter`, so that twice does no harm.' },
      { wrong: 'Using priorities for a real dependency.', right: 'A message of its own when the first part is finished.' },
      { wrong: 'A `BehaviorSubject` or a sticky message for a click.', right: 'Only for states. A newcomer would react to an old click.' }
    ],
    say: [
      'Before the code I settle the rules: one star is exactly one part, two stars are any number. Subscribers receive messages in the order of publishing.',
      'If a listener itself publishes, I put it into a queue. Otherwise the ones after it hear the new message before the old one.',
      'I keep the last message only for states, hand it to newcomers first, and limit the number.',
      'Subscribing returns an unsubscribe function, and takes an `AbortSignal`. I also remove the listener from the signal, so that nothing remains.'
    ],
    follow: [
      ['Why not use `EventTarget`?', 'It can do a lot, also `signal`. But it has no wildcards, no kept messages and no queue.'],
      ['Is this a replacement for a store such as Redux?', 'No. A broker passes on that something **happened**. A store holds what **is**. If you keep many states in the broker, you want a store.'],
      ['How do you find out who listens to what?', 'I would build in a function that returns the list of patterns, and a switch that logs each message. Otherwise such a program is hard to follow.'],
      ['When would you not use one?', 'If two parts lie directly beside each other. Then a function as a prop is clearer. A broker is for parts that must not know each other.'],
      ['How does your broker differ from RxJS?', 'With RxJS I subscribe to one source as an object and can transform its values with operators. With the broker both sides only know a topic. A sticky message does the same as a `BehaviorSubject`.']
    ],
    quiz: [
      ['Does `order.*` fit `order.17.paid`?', 'No. One star is exactly one part.'],
      ['Does `order.**` fit `order`?', 'Yes. Two stars can also be none.'],
      ['What is the queue for?', 'So that everybody hears the messages in the same order.'],
      ['Which messages do you keep?', 'States, not events.'],
      ['What do you do with an already aborted signal?', 'Do not subscribe.'],
      ['Why does `subscribe` give back a function?', 'So that you can leave without having to remember the handler.'],
      ['What does a `BehaviorSubject` give a newcomer?', 'The current value, at once.'],
      ['What are operators in RxJS?', 'Functions that make a new source out of a source, for example `map` and `debounceTime`.']
    ],
    takeaways: [
      'The broker stands between, nobody knows anybody.',
      'Compare part by part.',
      'One message after the other.',
      'Keep states, with a limit.',
      'Anyone who leaves takes everything along.'
    ],
    figures: [
      {
        id: 'middle', viewBox: '0 0 360 190', title: 'The broker in the middle',
        desc: 'Cart publishes order.17.paid. Mail listens to order.*.paid, log to order.**, search to search.*.',
        caption: 'The cart does not know who is listening. New listeners need no change to it.',
        svg: `${B(4, 68, 84, 54, 'f-blue', 'cart')}${A('M88 95 H112')}${B(116, 62, 96, 66, 'f-yellow', 'broker', 'order.17.paid')}${A('M212 78 L240 36')}${A('M212 95 H240')}${L('M212 112 L240 154')}${B(244, 8, 112, 48, 'f-green', 'mail', 'order.*.paid')}${B(244, 71, 112, 48, 'f-green', 'log', 'order.**')}${B(244, 134, 112, 48, 'f-grey d-dash', 'search', 'search.*')}`
      }
    ],
    steppers: [
      {
        id: 'nested', viewBox: '0 0 360 180', title: 'What does B hear?',
        desc: 'Without queue: A hears paid, publishes packed, B hears packed, then paid. With queue: B hears paid, then packed.',
        svg: frames([[['paid'], [], 'paid is published. A hears it first.', 0], [['paid', 'packed'], ['packed'], 'A publishes packed at once. Without a queue it is delivered immediately, also to B.', 0], [['paid', 'packed'], ['packed', 'paid'], 'Only now is it the turn of B with paid. The order is wrong.', 0], [['paid', 'packed'], ['paid', 'packed'], 'With a queue packed waits until paid has been delivered everywhere.', 1]].map(([a, b, t, q]) => [t, [['A', a, 30], ['B', b, 104]].map(([n, l, y]) => T(20, y + 26, n, 'd-bold d-mid') + l.map((m, i) => B(44 + i * 120, y, 104, 42, n === 'B' && !q && l.length === 2 ? 'f-red' : m === 'paid' ? 'f-blue' : 'f-yellow', m)).join('')).join('') + T(320, 96, q ? 'queue' : 'at once', 'd-dim d-small d-mid')]))
      }
    ],
    demos: [
      {
        title: 'Keep it or not?',
        intro: 'Someone publishes this. Should latecomers receive it?',
        markup: `<div class="demo-stage"><b class="kn-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Keep the last one</button><button type="button" data-a="1">Do not keep</button><button type="button" class="kn-n">Next</button></div><p class="demo-readout kn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['user.signedIn: Asha', 0, 'A state. A part that loads later must know it.'], ['button.buy.clicked', 1, 'An event. Otherwise a latecomer would buy once more.'], ['network.status: offline', 0, 'A state. The last one counts.'], ['order.17.paid', 1, 'An event, and a new topic for every order.'], ['theme: dark', 0, 'A state.']]; let at = 0;
          function draw() { G.put($('.kn-q'), Q[at][0]); G.put($('.kn-r'), 'Message ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.kn-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Do not keep. ' : 'Keep. ')) + w); });
          $('.kn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: "What **is** the case?" can be kept, "What has **happened**?" cannot.'
      },
      {
        title: 'Which pattern fits?',
        intro: 'Write a pattern and a topic.',
        markup: `<div class="demo-controls"><label>Pattern <input class="wp-p" value="order.*.paid"></label><label>Topic <input class="wp-t" value="order.17.paid"></label></div><div class="demo-stage"><b class="wp-o"></b></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const m = (p, t, i = 0, j = 0) => i === p.length ? j === t.length : p[i] === '**' ? m(p, t, i + 1, j) || (j < t.length && m(p, t, i, j + 1)) : j < t.length && (p[i] === '*' || p[i] === t[j]) && m(p, t, i + 1, j + 1);
          function draw() { const p = $('.wp-p').value.trim().slice(0, 60).split('.').slice(0, 8), t = $('.wp-t').value.trim().slice(0, 60).split('.').slice(0, 8); const ok = m(p, t); G.put($('.wp-o'), ok ? 'fits' : 'does not fit'); G.put($('.wp-r'), p.length + ' parts in the pattern, ' + t.length + ' in the topic.' + (!ok && !p.includes('**') && p.length !== t.length ? ' Without ** the number must be the same.' : '')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Try `**.paid`, `order.**` and `*`.'
      }
    ],
    prereqs: [['custom-event-emitter', '`on`, `off`, `once` and `emit`'], ['cancellation-abort-backpressure', '`AbortController` and `AbortSignal`'], ['event-loop', 'what runs before what']],
    related: ['custom-event-emitter', 'event-emitter', 'cancellation-abort-backpressure', 'mfe-cross-communication', 'find-memory-leak', 'typed-event-emitter'],
    staff: [
      'Use a broker between teams, and a function call inside a feature.',
      'Treat topics as a public interface: add, do not rename, and keep them in one typed list.',
      'Write the promises about order into the documentation, and test them with random runs.',
      'Add a log for development that shows receivers, times, and messages that nobody received.'
    ],
    sources: [
      ['DOM Standard: aborting ongoing activities, AbortSignal', 'https://dom.spec.whatwg.org/#aborting-ongoing-activities'],
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal'],
      ['MDN: EventTarget.addEventListener(), the signal option', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Array.prototype.splice()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice'],
      ['Node.js: Events, getEventListeners()', 'https://nodejs.org/api/events.html#eventsgeteventlistenersemitterortarget-eventname'],
      ['MDN: BroadcastChannel', 'https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel'],
      ['RxJS: Subject and its variants', 'https://rxjs.dev/guide/subject']
    ],
    portal: {
      good: ['Deliver from a **queue**, one message at a time: otherwise a handler that publishes makes later subscribers hear new before old. Match topics part by part, `*` exactly one, `**` any number.', 'Sticky messages are for states, go to the front, and need a limit. Leaving must be harmless twice, must remove the `abort` listener, and an already aborted signal must not subscribe.'],
      code: { lang: 'js', tags: ['architecture', 'patterns', 'async', 'events'], src: "function run() {\n  if (running) return;                       // a handler has published: it waits in the queue\n  running = true;\n  try { while (queue.length) queue.shift()(); } finally { running = false; }\n}\nconst publish = (topic, data) => {\n  const receivers = list.filter(e => matches(e.parts, topic.split('.')));\n  queue.push(() => receivers.forEach(e => {\n    if (!e.active) return;                   // has left in the meantime\n    try { e.handler(data, topic); } catch (error) { onError(error); }\n  }));\n  run();\n};" }
    }
  });
})();
