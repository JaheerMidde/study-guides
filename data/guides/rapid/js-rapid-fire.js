(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('js-rapid-fire', {
    schema: 3,
    id: 'js-rapid-fire',
    track: 'rapid',
    order: 4,
    level: 'Medium',
    title: 'JS rapid-fire: 15 quick questions (WeakMap, generators, Proxy, Symbol, bind and more)',
    concepts: ['javascript', 'language', 'revision'],
    verified: '2026-12-29',
    goal: 'After this guide you can answer 15 short JavaScript questions, each in about twenty seconds, and give a use for each one.',
    ask: ['**Collections:** Map or object? What is a Set, what is a WeakMap?', '**Functions:** `call`, `apply`, `bind`? Currying? Generators and iterables?', '**Objects:** What is a prototype, a Symbol, a Proxy? How deep do copying and freezing go?', '**Values:** `==` or `===`? `??` or `||`? `null` or `undefined`?', '**Waiting:** `all`, `allSettled`, `race` or `any`?'],
    plain: 'Quick questions about the language come at the beginning of many interviews. How do you answer them briefly, and still so that one notices that you have used it?',
    start: {
      know: 'You know objects, lists, functions and promises. Some of the words here may be new to you.',
      need: 'Each answer has the same form: **what it is, one use, stop.** A use shows more than a perfect definition.'
    },
    words: [
      ['Map', 'Pairs of key and value. The key may be anything.'], ['Set', 'A collection in which each thing occurs only once.'], ['WeakMap', 'Notes on objects that do not keep the objects alive.'], ['bind', 'Makes a new function with a fixed `this`.'], ['Currying', 'A function that takes its arguments one after the other.'], ['Generator', 'A function that can pause.'], ['Iterable', 'Something that one can walk through with `for … of`.'], ['Prototype', 'The object in which JavaScript goes on looking.'], ['Symbol', 'A name that exists only once.'], ['Proxy', 'A guard in front of an object.'], ['Nullish', '`null` or `undefined`.'],
      ['WeakRef', 'A reference to an object that does not keep it alive.'],
      ['Tagged template', 'A function that is given a template text in pieces.'],
      ['Microtask', 'A small task that runs directly after the present code, for example `then`.'],
      ['Module', 'A file with its own room for names, and `import` and `export`.'],
      ['Debounce', 'Wait until it is quiet, then run once.'],
      ['Throttle', 'Run at most once in a certain time.'],
      ['Pure function', 'Same input, same output, and it changes nothing outside.'],
      ['IIFE', 'A function that is called immediately after it is written.']
    ],
    big: [
      { figure: 'answer' },
      { table: { title: 'The 15 questions', head: ['Collections and functions', 'Objects', 'Values and waiting'], rows: [['1. Map or object', '8. Prototype', '12. `==` or `===`'], ['2. Set', '9. Symbol', '13. `??` or `||`'], ['3. WeakMap', '10. Proxy', '14. `null` or `undefined`'], ['4. `call`, `apply`, `bind`', '11. Copy and freeze', '15. Four ways to wait'], ['5. Currying', '', ''], ['6. Generator', '', ''], ['7. Iterable', '', '']] } },
      'Read each question, answer aloud, and only then read on.'
    ],
    lesson: [
      {
        title: 'Collections: questions 1 to 3',
        body: [
          { word: ['Map', '**1. Map or object?** An object for a fixed shape (`{ name, price }`). A `Map` for a table that grows: keys of any kind, `size`, and no foreign names in it.'] },
          { word: ['Set', '**2. What is a Set?** Each value once. For removing duplicates and for the quick question "is it already in there?".'] },
          { word: ['WeakMap', '**3. What is a WeakMap?** Its keys are objects. If nobody else uses the object any more, the entry disappears by itself. For notes on things that do not belong to you, for example DOM elements.'] },
          { play: { id: 'coll', title: 'Try it: Map and Set', js: "const stock = new Map([['Pen', 12]]);\nstock.set('Bag', 3);\nconsole.log(stock.get('Pen'), stock.size, stock.has('constructor'));\nconsole.log('constructor' in {});          // an object already knows this name\n\nconst cities = ['Pune', 'Delhi', 'Pune'];\nconsole.log([...new Set(cities)]);\n\nconst notes = new WeakMap();\nconst element = { id: 'box' };\nnotes.set(element, 'was clicked');\nconsole.log(notes.get(element), notes.size);", task: 'A WeakMap has no `size`. Can you think of the reason?' } },
          { think: { q: 'Why can one not walk through a WeakMap?', a: 'Because entries may disappear at any time, depending on when memory is tidied up. The result would be a different one each time.' } }
        ]
      },
      {
        title: 'Functions: questions 4 to 7',
        body: [
          { word: ['bind', '**4. call, apply, bind?** All three set `this`. `call` runs at once with single arguments, `apply` at once with a list, `bind` does **not** run but returns a new function.'] },
          { word: ['Currying', '**5. What is currying?** `f(a, b)` becomes `f(a)(b)`. So one can fix the first argument and use the rest later, for example as a filter.'] },
          { word: ['Generator', '**6. What is a generator?** `function*` pauses at each `yield` and goes on at `next()`. Good for long or endless sequences of which one needs only a part.'] },
          { word: ['Iterable', '**7. What is an iterable?** An object with `[Symbol.iterator]`. Then `for … of`, `[...x]` and `Array.from` work with it.'] },
          { play: { id: 'func', title: 'Try it: all four', js: "function greet(hello, end) { return hello + ' ' + this.name + end; }\nconst asha = { name: 'Asha' };\nconsole.log(greet.call(asha, 'Hi', '!'));\nconsole.log(greet.apply(asha, ['Hi', '!']));\nconst later = greet.bind(asha, 'Good evening');\nconsole.log(later('.'));\n\nconst cheaperThan = limit => price => price < limit;\nconsole.log([5, 50, 500].filter(cheaperThan(100)));\n\nfunction* ids() { let n = 1; while (true) yield 'id-' + n++; }\nconst id = ids();\nconsole.log(id.next().value, id.next().value);\n\nconst week = { from: 1, to: 3, *[Symbol.iterator]() { for (let d = this.from; d <= this.to; d++) yield d; } };\nconsole.log([...week]);", task: 'The generator has a `while (true)`. Why does the page not hang?' } },
          { think: { q: 'What happens with `[...ids()]`?', a: 'It never ends, because the spread wants everything. With an endless generator always take only as many as you need.' } }
        ]
      },
      {
        title: 'More functions: 16 to 19',
        body: [
          { word: ['Debounce', '"Wait until nobody has called for 300 ms, then run **once**." For a search field.'] },
          { word: ['Throttle', '"At most once every 100 ms, but **regularly**." For scrolling.'] },
          { word: ['Pure function', 'The same input always gives the same output, and nothing else in the world changes. So it is easy to test, and one can remember the result.'] },
          { word: ['IIFE', '"Immediately Invoked Function Expression", `(() => { … })()`. Formerly the only way to keep names to oneself. Today modules do this.'] },
          { play: { id: 'timing', title: 'Try it: debounce or throttle?', task: 'Close the gap between 250 and 600. How often does debounce run then?', js: "const times = [0, 50, 100, 150, 200, 250, 600, 650];   // when somebody presses a key, in ms\nfunction debounce(times, wait) { return times.filter((t, i) => i === times.length - 1 || times[i + 1] - t >= wait).map(t => t + wait); }\nfunction throttle(times, wait) { const runs = []; for (const t of times) if (!runs.length || t - runs.at(-1) >= wait) runs.push(t); return runs; }\nconsole.log('pressed: ', times.join(' '));\nconsole.log('debounce:', debounce(times, 200).join(' '), '(after the quiet)');\nconsole.log('throttle:', throttle(times, 200).join(' '), '(regularly)');" } },
          { lines: { title: 'debounce, the version to write yourself', lang: 'js', rows: [
            ['function debounce(fn, wait) {', 'Takes a function and gives back a calmer one.'],
            ['  let timer;', 'Remembered in the closure, one for each debounced function.'],
            ['  return (...args) => {', 'This is what the page calls, on each key.'],
            ['    clearTimeout(timer);', 'Forget the last appointment.'],
            ['    timer = setTimeout(() => fn(...args), wait);', 'Make a new one.'],
            ['  };', 'The end of the calmer function.'],
            ['}', 'The end.']
          ] } },
          { think: { q: '`Math.random()` and `list.sort()`: are they pure?', a: 'Neither. The first gives something else each time. The second changes the list. `list.toSorted()` is pure.' } }
        ]
      },
      {
        title: 'Objects: questions 8 to 11',
        body: [
          { word: ['Prototype', '**8. What is a prototype?** If an object does not have a property, JavaScript looks in its prototype, then in the next one, up to `null`. This is how all lists share the one `map` function.'] },
          { word: ['Symbol', '**9. What is a Symbol?** A key that never collides with another, even if the description is the same. Not secret, only unique.'] },
          { word: ['Proxy', '**10. What is a Proxy?** It stands in front of an object and is told of each reading and writing. Libraries like Immer and Vue are built on it.'] },
          '**11. How deep do copying and freezing go?** `{ ...x }` and `Object.freeze(x)`: one level. `structuredClone(x)`: everything, but no functions.',
          { play: { id: 'obj', title: 'Try it: Proxy, copy, freeze', js: "const cart = new Proxy({}, {\n  set(target, key, value) {\n    if (typeof value !== 'number') throw new TypeError(key + ' must be a number');\n    target[key] = value;\n    return true;\n  },\n});\ncart.pens = 3;\ntry { cart.bags = 'two'; } catch (error) { console.log(error.message); }\n\nconst order = { city: 'Pune', items: ['Pen'] };\nconst flat = { ...order };\nconst deep = structuredClone(order);\norder.items.push('Bag');\nconsole.log(flat.items.length, deep.items.length);\n\nconst fixed = Object.freeze({ city: 'Pune', items: [] });\nfixed.items.push('still possible');\nconsole.log(fixed.items);\n\nconsole.log(Symbol('id') === Symbol('id'));\nconsole.log([].map === Array.prototype.map);", task: 'Which three answers here surprised you? Those are the ones to practise.' } },
          { think: { q: 'What is the difference between `const` and `Object.freeze`?', a: '`const` fixes the **name**: it may not get another value. `freeze` fixes the **object**: its properties may not be changed.' } }
        ]
      },
      {
        title: 'Rarer things: 20 to 22',
        body: [
          { word: ['WeakRef', '`new WeakRef(obj)`. With `.deref()` you get the object or `undefined`, if it has been cleared away meanwhile. One needs it only for caches, and even there rarely.'] },
          { word: ['Tagged template', 'A function name directly in front of a text in backticks. The function gets the fixed pieces and the values **separately** and can do something with them.'] },
          { word: ['Module', 'A file with `import` and `export`. It has its own names, is always strict, runs only **once**, and all importers see the same values.'] },
          { play: { id: 'tag', title: 'Try it: a tagged template', task: 'Write `<b>` into the name without the tag. What is the difference?', js: "function safe(pieces, ...values) {\n  const clean = v => String(v).replace(/[&<>\"']/g, c => `&#${c.charCodeAt(0)};`);\n  return pieces.reduce((out, piece, i) => out + piece + (i < values.length ? clean(values[i]) : ''), '');\n}\nconst name = '<img src=x onerror=alert(1)>';\nconsole.log(safe`<p>Hello ${name}</p>`);\nconsole.log('pieces only:', ((pieces) => pieces)`a${1}b${2}c`);" } },
          'You see why this is useful: the function knows which part the programmer wrote and which part comes from outside. styled-components, GraphQL (`gql`) and safe SQL texts work in this way.',
          { think: { q: 'Two files import the same module with `let count = 0`. Do they share the number?', a: 'Yes. A module runs once, and both see the same variable. But only the module itself may change it. `count++` in the importing file throws an error.' } }
        ]
      },
      {
        title: 'Values: questions 12 to 14',
        body: [
          '**12. == or ===?** Always `===`. `==` changes types before comparing, with rules that hardly anybody knows by heart. The only common exception: `x == null` means "null or undefined".',
          { word: ['Nullish', '**13. ?? or ||?** `??` replaces only `null` and `undefined`. `||` replaces everything that counts as false: also `0`, `\'\'` and `false`.'] },
          '**14. null or undefined?** `undefined`: nobody has set anything. `null`: somebody deliberately says "nothing".',
          { demo: 0 },
          { play: { id: 'val', title: 'Try it: the 0 that disappears', js: "const settings = { volume: 0, name: '', theme: null };\n\nconsole.log(settings.volume || 50, settings.volume ?? 50);\nconsole.log(settings.name || 'no name', '|', settings.name ?? 'no name');\nconsole.log(settings.theme ?? 'light');\nconsole.log(settings.size?.width);\nconsole.log(null == undefined, null === undefined, null == 0);", task: 'Somebody has turned the sound off. What does `||` make out of it?' } },
          { think: { q: 'When is `||` nevertheless right?', a: 'When an empty text or 0 should be replaced as well: `name || \'Guest\'` for an empty input field.' } }
        ]
      },
      {
        title: 'Waiting: question 15',
        body: [
          '**15. all, allSettled, race or any?** All four get several promises. What differs is when they are finished:',
          { table: { title: 'Four ways to wait', head: ['', 'Finished when', 'Use'], rows: [['`all`', 'all succeeded, or **one** failed', 'the page needs all parts'], ['`allSettled`', 'all ended, no matter how', 'ten uploads, then a report'], ['`race`', 'the **first** ended, no matter how', 'time limit'], ['`any`', 'the first **success**', 'several servers with the same data']] } },
          { demo: 1 },
          'And the sentence that hardly anybody says: **none of them stops the others.** They go on running. Whoever wants to stop something needs an `AbortController`.',
          { think: { q: 'What does `any` do if all fail?', a: 'It throws an `AggregateError`, in which all single errors are listed under `errors`.' } }
        ]
      },
      {
        title: 'The order: 23',
        body: [
          '**23. Explain the event loop.** Three sentences are enough. "JavaScript does one thing at a time. When the present task is finished, all microtasks run, such as `then` and what comes after `await`. Then the browser may draw, and takes the next task, for example a timer or a click."',
          { word: ['Microtask', 'Runs directly after the present code and **before** the next drawing. If a microtask makes new ones, those also run at once.'] },
          { play: { id: 'loop', title: 'Try it: predict it', task: "Put `await null` before `log('B')`. What moves?", js: "const log = m => console.log(m);\nsetTimeout(() => log('5 timer'), 0);\n(async () => { log('1 A'); await null; log('3 after await'); })();\nqueueMicrotask(() => log('4 microtask'));\nlog('2 B');" } },
          'The follow-up is often: "Can microtasks freeze the page?" Yes. If each one starts a new one, the browser never gets to drawing. With timers this does not happen, because it may draw in between.',
          { think: { q: 'Why does "loading …" not appear if you calculate for a long time directly after it?', a: 'The change is noted, but drawing comes only after the task. So let the browser draw first, for example calculate in a later task or in a worker.' } }
        ]
      },
      {
        title: 'Practise it like a round',
        body: [
          'Have somebody read the 15 questions to you in any order. Twenty seconds each. Rules:',
          { ordered: ['First sentence: what it is.', 'Second sentence: for what I would use it.', 'Then **stop**, even if you know more.', 'If you do not know it: "I have not used that yet. I would guess …" and go on.'] },
          { stepper: 'round' },
          'Mark the ones at which you hesitated, and repeat only those the next day.',
          { think: { q: 'The interviewer looks at you in silence after your answer. What do you do?', a: 'Nothing. Many write something down. If you begin to talk again, you mostly say something you are not sure about.' } }
        ]
      }
    ],
    deeper: [
      { title: 'New functions of Set', body: [
        '`a.union(b)`, `a.intersection(b)` and `a.difference(b)` calculate with two sets. They are in all current browsers.'
      ] },
      { title: 'What structuredClone cannot do', body: [
        'Functions and DOM elements throw an error. Objects of your own classes become plain objects and lose their methods.'
      ] },
      { title: 'Where one meets generators', body: [
        'Rarely in daily work, but often under the surface: in Redux-Saga, when reading a stream with `for await`, and when one makes one\'s own object iterable.'
      ] },
      { title: 'Private fields', body: [
        'Whoever wants something really private in a class takes `#name`. A Symbol can still be found from outside with `Object.getOwnPropertySymbols`.'
      ] }
    ],
    walk: [
      'Three questions as in a real conversation. Notice how short the answers are:',
      { lines: { title: 'A round', lang: 'text', rows: [
        ['"What is a WeakMap?"', '"A Map whose keys are objects, and it does not keep them alive. I would use it to remember something about a DOM element without causing a memory leak."'],
        ['"?? or ||?"', '"The double question mark replaces only null and undefined. The bar also replaces zero, so with a volume of zero that would be a mistake."'],
        ['"What does bind do?"', '"It returns a new function with a fixed this. It does not call it. I needed it for handlers in class components, today I mostly take an arrow function."']
      ] } },
      'A typical follow-up task: "Write `once`, a function that runs only the first time." It uses three of the topics, namely closures, `apply` and `this`:',
      { code: { label: 'once', lang: 'js', src: "function once(fn) {\n  let called = false;\n  let result;\n  return function (...args) {\n    if (!called) {\n      called = true;\n      result = fn.apply(this, args);\n    }\n    return result;\n  };\n}" } },
      { lines: { title: 'Line by line', lang: 'js', rows: [
        ['let called = false;', 'Remembered by the closure, for each `once` separately.'],
        ['return function (...args) {', 'No arrow function, so that it gets its own `this`.'],
        ['called = true;', 'Before the call. If `fn` calls itself, it does not go round in circles.'],
        ['fn.apply(this, args)', 'Passes on `this` and all arguments.']
      ] } },
      { play: { id: 'once', title: 'Check it', js: "function once(fn) {\n  let called = false, result;\n  return function (...args) {\n    if (!called) { called = true; result = fn.apply(this, args); }\n    return result;\n  };\n}\n\nlet runs = 0;\nconst start = once(name => { runs++; return 'started by ' + name; });\nconsole.log(start('Asha'));\nconsole.log(start('Ravi'));\nconsole.log('runs:', runs);", task: 'What should happen if `fn` throws the first time? Try it, and say whether you like it.' } }
    ],
    mistakes: [
      { wrong: 'Talking for three minutes about closures.', right: 'Two sentences, and then stop.' },
      { wrong: '"A WeakMap is a smaller Map."', right: 'It does not keep its keys alive.' },
      { wrong: '"Symbols are private."', right: 'They do not collide. `#field` is private.' },
      { wrong: '"bind calls the function."', right: 'It returns a new one.' },
      { wrong: '"race stops the slower ones."', right: 'They go on. Only an `AbortController` stops them.' },
      { wrong: '`volume || 50`', right: '`volume ?? 50`, otherwise 0 becomes 50.' }
    ],
    say: [
      'A WeakMap holds notes on objects without keeping them alive. I would use it for data about DOM elements.',
      'A generator pauses at each yield and goes on when I call next. Good for sequences without an end.',
      'The double question mark replaces only null and undefined. The double bar also replaces zero and the empty text.',
      'all needs everybody, allSettled wants all the endings, race takes the first, any takes the first success. None of them stops the others.'
    ],
    follow: [
      ['When would you really take a Proxy?', 'In application code almost never. It is useful in libraries, for example to notice which fields a component reads.'],
      ['Why is `typeof null` "object"?', 'An old mistake that was never repaired, because too much relies on it. For checking I write `x === null`.'],
      ['When a Map with objects as keys, and when a WeakMap?', 'A Map if I want to count or walk through it. A WeakMap if the objects should be allowed to disappear.'],
      ['What if you do not know an answer?', '"I have not used that yet. From the name I would guess …" That is a good answer. Inventing something is the bad one.'],
      ['Debounce or throttle for a search field?', 'Debounce: only when nobody has typed for 300 ms is it worth asking. Throttle for scrolling, where one regularly wants a value.'],
      ['What are tagged templates good for?', 'The function gets fixed text and values separately. So it can clean the values, for example for HTML or SQL.']
    ],
    quiz: [
      ['What does a WeakMap have for keys?', 'Objects, and it does not keep them alive.'],
      ['Which of `call`, `apply`, `bind` does not run the function?', '`bind`.'],
      ['What does a generator do at `yield`?', 'It hands out a value and pauses.'],
      ['How deep does `{ ...x }` copy?', 'One level.'],
      ['What does `0 ?? 10` give?', '0.'],
      ['Which one waits for all endings, no matter how?', '`allSettled`.'],
      ['How often does an imported module run if five files import it?', 'Once. All five share its values.'],
      ['What is a pure function?', 'Same input, same output, and it changes nothing outside.']
    ],
    takeaways: [
      'What it is, one use, stop.',
      '`bind` returns, `call` and `apply` run.',
      'Spread and freeze go one level deep.',
      '`??` only for null and undefined.',
      'No way of waiting stops the others.',
      'Debounce waits for quiet, throttle runs regularly.',
      'One task, then all microtasks, then perhaps drawing, then the next task.'
    ],
    figures: [
      {
        id: 'answer', viewBox: '0 0 360 90', title: 'The form of a good answer',
        desc: 'What it is, then one use, then stop.',
        caption: 'About twenty seconds. The third part is the most difficult one.',
        svg: `${B(6, 18, 104, 52, 'f-blue', 'what it is', '1 sentence')}${A('M110 44 H128')}${B(132, 18, 104, 52, 'f-green', 'one use', '1 sentence')}${A('M236 44 H254')}${B(258, 18, 96, 52, 'f-yellow', 'stop')}`
      }
    ],
    steppers: [
      {
        id: 'round', viewBox: '0 0 360 150', title: 'Three days, always fewer',
        desc: 'Day 1: 15 questions, 6 uncertain. Day 2: only the 6, 2 left. Day 3: only 2. On the last day all once more.',
        svg: frames([[15, 6, 'Day 1', 'All 15 questions. At six you hesitated.'], [6, 2, 'Day 2', 'Only these six. Two are still difficult.'], [2, 0, 'Day 3', 'Only these two, and make up a use of your own for each.'], [15, 0, 'The day before', 'All of them once more, in a different order. This takes five minutes.']].map(([n, u, d, t]) => [t, `${T(180, 20, d, 'd-bold d-mid')}${Array.from({ length: n }, (_, i) => `<rect class="${i < u ? 'f-red' : 'f-green'}" x="${30 + (i % 8) * 38}" y="${40 + Math.floor(i / 8) * 40}" width="32" height="32" rx="6"/>`).join('')}${T(180, 140, u ? u + ' of ' + n + ' uncertain' : 'all right', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: '?? and || side by side',
        intro: 'Choose a value.',
        markup: `<div class="demo-controls"><label>value <select class="nn-s"><option value="0">0</option><option value="1">empty text</option><option value="2">false</option><option value="3">null</option><option value="4">undefined</option><option value="5">7</option></select></label></div><div class="demo-stage"><p>value || 'replaced': <b class="nn-1"></b></p><p>value ?? 'replaced': <b class="nn-2"></b></p></div><p class="demo-readout nn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const V = [0, '', false, null, undefined, 7]; const show = v => v === '' ? '(empty text)' : String(v);
          function draw() { const v = V[+$('.nn-s').value], a = v || 'replaced', b = v ?? 'replaced'; G.put($('.nn-1'), show(a)); G.put($('.nn-2'), show(b)); G.put($('.nn-r'), Object.is(a, b) ? 'Here both do the same.' : 'Different! || has replaced a value that somebody had really chosen.'); }
          $('.nn-s').addEventListener('change', draw); draw();
        },
        read: 'With three of the six values they differ: 0, empty text and false.'
      },
      {
        title: 'Four ways to wait',
        intro: 'Three requests: A succeeds after 3 seconds, B fails after 1, C succeeds after 2.',
        markup: `<div class="demo-controls"><label>Wait with <select class="fw-s"><option value="0">all</option><option value="1">allSettled</option><option value="2">race</option><option value="3">any</option></select></label><label><input type="checkbox" class="fw-c"> B succeeds as well</label></div><div class="demo-stage"><b class="fw-o"></b></div><p class="demo-readout fw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const m = +$('.fw-s').value, ok = $('.fw-c').checked; const D = ok ? [['after 3 seconds: A, B, C', 'Everybody succeeded, the slowest one decides.'], ['after 3 seconds: a report on all three', 'Here almost the same as all.'], ['after 1 second: B', 'B was the first.'], ['after 1 second: B', 'The first success is B.']] : [['after 1 second: the error of B', 'One failure is enough. A and C go on running, but nobody looks at them.'], ['after 3 seconds: A yes, B no, C yes', 'It never throws. You look at the status yourself.'], ['after 1 second: the error of B', 'The first ending counts, even a failure.'], ['after 2 seconds: C', 'The failure of B is skipped.']]; G.put($('.fw-o'), D[m][0]); G.put($('.fw-r'), D[m][1]); }
          $('.fw-s').addEventListener('change', draw); $('.fw-c').addEventListener('change', draw); draw();
        },
        read: 'race and any differ only when the first one fails.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects, lists and references'], ['async-js', 'promises'], ['js-output-prediction', 'this, closures and the order']],
    related: ['js-output-prediction', 'react-rapid-fire', 'promise-combinators', 'shallow-deep-copy', 'prototypes-classes', 'mock-javascript-round'],
    staff: [
      'A reason beside each rare tool.',
      'Use the round to warm up, not to sieve.',
      'Once a year, tidy up the utils folder.',
      'The second stumble becomes a lint rule.'
    ],
    sources: [
      ['MDN: WeakMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap'],
      ['MDN: Generator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator'],
      ['MDN: Proxy', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy'],
      ['MDN: Nullish coalescing operator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing'],
      ['MDN: Promise', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise'],
      ['MDN: Set, composition methods', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set']
    ],
    portal: {
      good: ['Shape of an answer: what it is, one use, stop. Map any key + size; Set once each (union/difference); WeakMap does not keep keys alive (no size, no loop); bind returns, call/apply run; generator pauses at yield; iterable = Symbol.iterator; prototype = where the search goes on; Symbol unique, not private; Proxy is told of every access.', '{...x} and freeze go one level, structuredClone deep (no functions). === always, x == null as the exception; ?? only null/undefined, || also 0, "" and false. all: everybody or first failure; allSettled: every ending; race: first ending; any: first success; none stops the others.'],
      code: { lang: 'js', tags: ['javascript', 'language'], src: "const notes = new WeakMap(); notes.set(element, 'clicked');    // gone when element is gone\n[...new Set(['Pune', 'Delhi', 'Pune'])];                      // ['Pune', 'Delhi']\n\ngreet.call(asha, 'Hi', '!'); greet.apply(asha, ['Hi', '!']); const later = greet.bind(asha, 'Hi');\nconst cheaperThan = limit => price => price < limit;          // prices.filter(cheaperThan(100))\n\nfunction* ids() { let n = 1; while (true) yield 'id-' + n++; }\nconst week = { from: 1, to: 3, *[Symbol.iterator]() { for (let d = this.from; d <= this.to; d++) yield d; } };  // [...week]\n\nconst cart = new Proxy({}, { set(t, k, v) { if (typeof v !== 'number') throw new TypeError(k + ' must be a number'); t[k] = v; return true; } });\n\n0 || 10;  /* 10 */   0 ?? 10;  /* 0 */   x == null;           // null or undefined\n\nawait Promise.all(ps);         // everybody, or the first failure\nawait Promise.allSettled(ps);  // [{ status, value | reason }]\nawait Promise.race(ps);        // the first ending\nawait Promise.any(ps);         // the first success, else AggregateError\n\nfunction once(fn) { let called = false, result; return function (...a) { if (!called) { called = true; result = fn.apply(this, a); } return result; }; }" }
    }
  });
})();
