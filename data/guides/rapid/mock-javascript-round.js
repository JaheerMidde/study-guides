(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-javascript-round', {
    schema: 3,
    id: 'mock-javascript-round',
    track: 'rapid',
    order: 18,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Mock round: JavaScript, 45 minutes',
    concepts: ['mock interview', 'javascript', 'revision'],
    build: { kind: 'talk', time: '45 min', needs: ['Four concept questions, aloud, about two minutes each', 'Two output questions with a reason', 'One coding task: bundle many single requests into one', 'Your own questions at the end'], hints: ['Concept questions: what it is, one example, one limit. Then stop.', 'Output questions: first name the rule (`this`, hoisting, microtasks), then the result.', 'Coding task: collect ids in an array, and plan one flush with `queueMicrotask`.'] },
    goal: 'After this round you know how a JavaScript interview runs, where you lose time, and which of your answers are not yet ready.',
    ask: ['How does an interviewer divide **45 minutes**?', 'What does a **strong** answer sound like, and what does a weak one?', 'How do you behave if you **do not know** something?', 'How do you **score** yourself honestly?'],
    plain: 'You have read the guides one by one. In a real round, all topics come in any order, with a stranger who looks at the clock. This mock round trains exactly that.',
    start: {
      know: 'You have finished the JavaScript stages: closures, `this`, the event loop, promises and the coding rounds.',
      need: 'Sit down with a clock, and speak **aloud**. Read each question, answer it completely, and only then open the model answer. If you can, record yourself. Nobody likes to listen to it, and nothing helps more.'
    },
    words: [
      ['Follow-up', 'The next question about your answer. It shows how deep your knowledge goes.'], ['Batching', 'Collecting several requests and sending them as one.'], ['Microtask', 'Work that runs directly after the present code, before a timer or a new frame.'], ['Lexical scope', 'Which variables a function sees is decided by where it was written.'], ['Edge case', 'Unusual input: empty, twice, failed.']
    ],
    big: [
      { figure: 'plan' },
      { ordered: ['**0 to 3:** say hello, one sentence about yourself.', '**3 to 13:** four concept questions.', '**13 to 18:** two output questions.', '**18 to 40:** the coding task.', '**40 to 45:** your questions.'] },
      'If you need longer for a part in this first try, note it down and go on. A real interviewer would do the same.'
    ],
    lesson: [
      { title: 'Four concept questions (10 minutes)', body: [
        { word: ['Follow-up', 'Behind each model answer stands one. Answer it too, before you go on.'] },
        { think: { q: '1. What is a closure, and where have you used one?', a: 'A function together with the variables from the place where it was written. I use it in `debounce`: the returned function keeps its own `timer`. **Follow-up: can it cause a memory leak?** Yes, if a long-lived function, for example a listener, keeps a large object alive.' } },
        { word: ['Lexical scope', 'If you use this word in the first answer, the second question becomes easier.'] },
        { think: { q: '2. How is `this` decided?', a: 'By the call: with `new` it is the new object, with `call`, `apply` or `bind` the given one, with `obj.f()` the object before the dot, otherwise `undefined` in strict mode. Arrow functions have none and take it from outside. **Follow-up: why does `setTimeout(user.greet)` lose it?** Only the function is handed over, without the object.' } },
        { think: { q: '3. Explain the event loop.', a: 'The call stack runs one thing at a time. When it is empty, all microtasks run, such as promise callbacks. Then the browser may render, and takes the next task, such as a timer or a click. **Follow-up: what does an endless chain of microtasks do?** The page freezes, because rendering never gets its turn.' } },
        { think: { q: '4. What is the difference between `Promise.all`, `allSettled`, `race` and `any`?', a: '`all` needs every one and rejects at the first failure. `allSettled` waits for all and reports each. `race` takes the first that settles, good or bad. `any` takes the first success. **Follow-up: does `all` cancel the others?** No. For that I need an `AbortController`.' } }
      ] },
      { title: 'Two output questions (5 minutes)', body: [
        { word: ['Microtask', 'Say the rule first, then the order.'] },
        { play: { id: 'out1', title: 'Question 5: what is printed?', wait: 300, task: 'Write the order down before you press Run. Say why "D" comes before "B".', js: 'console.log(\'A\');\nsetTimeout(() => console.log(\'B\'), 0);\n(async () => {\n  console.log(\'C\');\n  await null;\n  console.log(\'D\');\n})();\nconsole.log(\'E\');' } },
        { play: { id: 'out2', title: 'Question 6: what is printed?', task: 'Two different rules are at work here. Name both.', js: '\'use strict\';\nconst counter = {\n  n: 0,\n  up() { this.n++; return this; }\n};\nconsole.log(counter.up().up().n);\nconst { up } = counter;\ntry { up(); } catch (error) { console.log(error.name); }\nconsole.log([1, 2, 3].map(parseInt));' } },
        { think: { q: 'How do you explain question 6 in three sentences?', a: '`up` returns `this`, so the calls can be chained, and `n` is 2. Taken out of the object, `this` is `undefined` in strict mode, so `this.n` throws a TypeError. `map` hands over value and index, so `parseInt` gets the index as its number base: `parseInt("2", 1)` and `parseInt("3", 2)` are not valid.' } }
      ] },
      { title: 'The coding task (22 minutes)', body: [
        '"Many components on our page call `getUser(id)`. Each call is a request. Write `createBatcher(fetchMany)`, so that all calls of the same moment become **one** request. `fetchMany(ids)` returns a promise with a list of users in the same order."',
        { word: ['Batching', 'Libraries such as DataLoader do exactly this.'] },
        { ordered: ['**Ask:** May the same id come twice? *Yes, ask for it only once.* What if `fetchMany` fails? *All waiting calls reject.*', '**Say the plan:** collect, flush once in a microtask, hand out the results.', '**Write the simple version,** and test it.', '**Then the edge cases,** and the complexity.'] },
        { word: ['Edge case', 'Here: the same id twice, a failure, and calls while a request is already running.'] },
        { play: { id: 'batch', title: 'Question 7: write it here', wait: 400, task: 'Finish `createBatcher`. Expected: one request with [1, 2], and then three names.', js: 'function createBatcher(fetchMany) {\n  return function load(id) {\n    // your code\n    return fetchMany([id]).then(list => list[0]);\n  };\n}\n\nconst fetchMany = async ids => { console.log(\'request\', ids); return ids.map(id => \'user \' + id); };\nconst getUser = createBatcher(fetchMany);\nPromise.all([getUser(1), getUser(2), getUser(1)]).then(names => console.log(names));', solution: 'function createBatcher(fetchMany) {\n  let waiting = new Map();                         // id -> { promise, resolve, reject }\n  function flush() {\n    const batch = waiting;\n    waiting = new Map();                           // later calls begin a new batch\n    fetchMany([...batch.keys()]).then(\n      list => [...batch.values()].forEach((w, i) => w.resolve(list[i])),\n      error => batch.forEach(w => w.reject(error))\n    );\n  }\n  return function load(id) {\n    if (!waiting.has(id)) {\n      if (waiting.size === 0) queueMicrotask(flush);\n      waiting.set(id, Promise.withResolvers());\n    }\n    return waiting.get(id).promise;\n  };\n}\n\nconst fetchMany = async ids => { console.log(\'request\', ids); return ids.map(id => \'user \' + id); };\nconst getUser = createBatcher(fetchMany);\nPromise.all([getUser(1), getUser(2), getUser(1)]).then(names => console.log(names));' } },
        { stepper: 'batch' },
        { think: { q: 'Which follow-ups come here?', a: '"What if there are 500 ids?" Cut the list into groups. "Should results be stored?" Keep the promise in a second map, and remove it after a failure. "Why a microtask and not `setTimeout(0)`?" It runs sooner, directly after the present code. With `setTimeout`, more calls would be collected, but everybody waits longer.' } }
      ] },
      { title: 'The end (5 minutes)', body: [
        'Your questions are part of the evaluation. Prepare three that you really want answered:',
        { ordered: ['What did the last incident on the frontend look like, and what did you change afterwards?', 'How does a feature get from an idea to a release here?', 'What would I have finished after three months, if all goes well?'] },
        { think: { q: 'What do you do if you cannot answer a question at all?', a: 'Say it, and think aloud from what you know: "I have not used WeakRef. From the name I would guess that it does not keep the object alive, so it could be useful for a cache. Is that right?" This shows more than a memorised answer. Inventing something is the only really bad choice.' } }
      ] },
      { title: 'Score yourself', body: [
        { table: { title: 'What the interviewer writes down', head: ['', 'Weak', 'Strong'], rows: [['concepts', 'definition only', 'definition, example, limit'], ['output', 'guesses the order', 'names the rule first'], ['coding', 'begins to write at once', 'asks, plans, tests'], ['edge cases', 'after being asked', 'names them unasked'], ['speaking', 'long silence', 'says what is being thought']] } },
        { think: { q: 'You had 6 of 10. What now?', a: 'Do not repeat the whole round. Take the two weakest rows, read the guides that belong to them, and answer the same questions again tomorrow. Repeat the full round in a week. Answers become stable through repeating with pauses, not through one long evening.' } }
      ] }
    ],
    deeper: [
      { title: 'Five spare questions', body: [
        { ordered: ['What is the temporal dead zone?', 'How does the prototype chain work, and what does `class` add?', 'What is the difference between a shallow and a deep copy?', 'How do ES modules differ from CommonJS?', 'What is event delegation, and which events do not bubble?'] },
        'Use them for your second try, so that you do not simply know the answers by heart.'
      ] },
      { title: 'Three spare coding tasks', body: [
        '`groupBy(list, fn)` without the built-in one. A `retry(fn, times)` with growing pauses. A `LRU` cache with `get` and `set`. Each has a guide of its own. Do not read it before the try.'
      ] },
      { title: 'With a partner', body: [
        'Give the other person this page, and let them ask in a different order. They should interrupt you once per answer with "Why?". Change roles afterwards. Asking the questions teaches nearly as much as answering them.'
      ] },
      { title: 'On the telephone', body: [
        'A first screening has no shared editor. Then structure must come through your voice: "There are three cases. First …". Have paper beside you. Pauses of three seconds feel long to you, and quite normal to the other person.'
      ] }
    ],
    walk: [
      'The beginning of the coding task, as a good candidate speaks it. Compare it with your recording:',
      { code: { label: 'minutes 18 to 24', lang: 'text', src: '"Let me check that I have understood: several components call getUser\n at nearly the same time, and I should send one request for all of them.\n\n Two questions: can the same id be asked for twice? And if the request\n fails, should all of them fail?\n\n Good. My plan: load() puts the id into a map and returns a promise.\n The first call of a batch plans a flush in a microtask. The flush\n takes the map, starts a new one, calls fetchMany once, and resolves\n each promise with its result.\n\n I write the version without errors first and run it with 1, 2, 1."', notes: ['**One minute of speaking** before the first line. It feels long, and saves ten.', '**The data structure** is named: a map from id to promise.', '**The test case** exists before the code.'] } }
    ],
    mistakes: [
      { wrong: 'Reading the model answer before you have spoken.', right: 'First aloud, then compare.' },
      { wrong: 'Answers of five minutes.', right: 'At most two, then a pause for the next question.' },
      { wrong: 'Writing code in silence.', right: 'Say what the next line should do.' },
      { wrong: 'Giving up on the clock.', right: 'Let it run on, and note how much longer you needed.' }
    ],
    say: [
      'Before I start, let me repeat the task in my own words and ask two questions about edge cases.',
      'My plan is to collect the ids in a map, schedule one flush in a microtask, and resolve each caller from the shared result.',
      'This works for the simple case. Now I would test the same id twice, a failed request, and calls that arrive while a request is running.',
      'I am not sure about that one. I would guess it from what I know, and then look it up.'
    ],
    follow: [
      ['How often should I repeat this round?', 'Three times with about a week in between, each time with spare questions. More repetitions of the same questions only train your memory.'],
      ['Is it bad to use the documentation in the interview?', 'Mostly it is allowed. Ask first, and say what you are looking for: "I am checking the order of the arguments of `reduce`." Looking up a basic idea such as closures would be a bad sign.'],
      ['What if my solution is not finished?', 'Say what is missing and how you would do it. A clear plan for the rest counts. Do not hide it.'],
      ['Which part has the most weight?', 'For a frontend role usually the coding task, together with how you talk about it. Weak concept answers can still end it early in a screening.']
    ],
    quiz: [
      ['How long should a concept answer be?', 'One to two minutes at most.'],
      ['What comes first in an output question?', 'The rule, then the result.'],
      ['Which data structure does the batcher use?', 'A map from id to a promise.'],
      ['Why is a new map created in `flush`?', 'So that later calls start a new batch.'],
      ['What do you do with a question you cannot answer?', 'Say so, and think aloud from what you know.']
    ],
    takeaways: [
      'Speak aloud, with a clock.',
      'What, example, limit, stop.',
      'Ask and plan before writing.',
      'Edge cases unasked.',
      'Repeat the weak rows, not everything.'
    ],
    figures: [
      { id: 'plan', viewBox: '0 0 360 110', title: 'The 45 minutes', desc: 'Hello, concepts 10, output 5, coding 22, questions 5.', caption: 'Half of the time belongs to the coding task. Long concept answers take it away from there.',
        svg: `${[[4, 24, 'f-grey', ''], [30, 78, 'f-blue', 'concepts'], [110, 40, 'f-purple', 'out'], [152, 162, 'f-green', 'coding task'], [316, 40, 'f-yellow', 'you']].map(([x, w, c, s]) => B(x, 26, w, 46, c, s)).join('')}${[[4, '0'], [30, '3'], [110, '13'], [152, '18'], [316, '40'], [352, '45']].map(([x, s]) => T(x, 94, s, 'd-dim d-small d-mid')).join('')}` }
    ],
    steppers: [
      { id: 'batch', viewBox: '0 0 360 150', title: 'Three calls, one request', desc: 'load 1, load 2, load 1 again shares, flush, resolve.',
        svg: frames([[['1'], 0, '`getUser(1)`: the map is empty, so a flush is planned. The id goes into the map with a new promise.'], [['1', '2'], 0, '`getUser(2)`: the flush is already planned. Only the id is added.'], [['1', '2'], 0, '`getUser(1)` again: the id is known, so it gets the same promise.'], [[], 1, 'The present code is finished. The microtask runs: one request with [1, 2], and a new empty map.'], [[], 2, 'The answer arrives. Both promises are resolved, and three callers have their user.']].map(([ids, s, t]) => [t, `${B(4, 46, 130, 56, ids.length ? 'f-yellow' : 'f-grey', 'map', ids.length ? '[' + ids.join(', ') + ']' : 'empty')}${s ? A('M136 74 H176') + B(180, 46, 80, 56, s === 1 ? 'f-blue' : 'f-green', 'request', '[1, 2]') : ''}${s === 2 ? A('M262 74 H284') + B(288, 46, 68, 56, 'f-green', '3 users') : ''}`])) }
    ],
    demos: [],
    prereqs: [['js-rapid-fire', 'short answers'], ['output-promises-order', 'the order of promises'], ['output-this-prototypes', '`this`'], ['promise-all-allsettled-polyfills', 'working with promises'], ['debounce-throttle-full', 'closures with timers']],
    related: ['js-rapid-fire', 'output-scope-closures', 'promise-combinators', 'mock-react-round', 'mock-full-loop'],
    staff: ['Say how you would bring the batcher into an existing app without changing every call.', 'Ask what `fetchMany` promises about order and missing ids.', 'Mention an existing library, and when you would take it.'],
    sources: [
      ['MDN: queueMicrotask()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/queueMicrotask'],
      ['MDN: Promise.withResolvers()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/withResolvers'],
      ['DataLoader on GitHub', 'https://github.com/graphql/dataloader']
    ],
    portal: { good: ['45 minutes: 10 for four concepts, 5 for two outputs, 22 for one coding task, 5 for your questions. Concepts: what, example, limit. Outputs: the rule first. Coding: ask, plan, simple version, edge cases.', 'Speak aloud with a clock, open answers only afterwards, score five rows, and repeat the two weakest after some days.'], code: { lang: 'js', tags: ['mock interview', 'promises'], src: 'function createBatcher(fetchMany) {\n  let waiting = new Map();\n  function flush() {\n    const batch = waiting;\n    waiting = new Map();\n    fetchMany([...batch.keys()]).then(\n      list => [...batch.values()].forEach((w, i) => w.resolve(list[i])),\n      error => batch.forEach(w => w.reject(error))\n    );\n  }\n  return id => {\n    if (!waiting.has(id)) {\n      if (waiting.size === 0) queueMicrotask(flush);\n      waiting.set(id, Promise.withResolvers());\n    }\n    return waiting.get(id).promise;\n  };\n}' } }
  });
})();
