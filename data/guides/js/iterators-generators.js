(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('iterators-generators', {
    schema: 3,
    id: 'iterators-generators',
    track: 'js',
    order: 36,
    level: 'Medium',
    title: 'Iterators and generators: how for...of works, and functions that can pause',
    concepts: ['javascript', 'iteration', 'generators'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what for...of asks of an object, make your own object iterable, and write a generator that produces values one at a time.',
    ask: ['What does `for...of` need from an object?', 'What is the difference between an **iterable** and an **iterator**?', 'What does `function*` do, and what happens at `yield`?', 'Why can a generator describe an endless list without freezing the page?'],
    plain: 'Arrays, strings, Maps and Sets all work in `for...of`. A plain object does not. What is the rule behind this, and can my own objects follow it?',
    start: {
      know: 'You know functions, objects, arrays and `for` loops.',
      need: 'Everything in this guide is one small agreement: an object that can hand out its values **one at a time, when asked**. A generator is just the easiest way to write such an object.'
    },
    words: [
      ['Iterator', 'An object with a `next()` method. Each call gives one value, and says whether the list is finished.'],
      ['Iterable', 'An object that can give you an iterator. It has a method under the name `Symbol.iterator`.'],
      ['Protocol', 'An agreement about method names and return values. Any object that keeps it works with the language features that expect it.'],
      ['Generator function', 'A function written with `function*`. Calling it does not run its body. It gives back a generator object.'],
      ['yield', 'The word inside a generator that hands out one value and pauses the function right there.'],
      ['Lazy', 'Work is done only when someone asks for the next value, not all in advance.']
    ],
    big: [
      { figure: 'protocol' },
      '`for...of`, spread `[...x]` and destructuring all do the same thing behind the scenes. They ask the object for an iterator, then call `next()` again and again until it says **done**.'
    ],
    lesson: [
      {
        title: 'The iterator: one value per call',
        body: [
          { word: ['Iterator', 'Any object with a `next()` method. Each call returns `{ value, done }`. While `done` is `false`, `value` is the next item. When `done` is `true`, the list is over.'] },
          { play: { id: 'manual', title: 'Try it: ask an array for its values by hand', task: 'Call `it.next()` one more time at the end. What do you get?', js: "const list = ['a', 'b'];\nconst it = list[Symbol.iterator]();   // ask the array for an iterator\n\nconsole.log(it.next());\nconsole.log(it.next());\nconsole.log(it.next());" } },
          'This is exactly what `for...of` does for you. It calls `next()` until `done` is `true`, and gives you each `value`.',
          { think: { q: 'An iterator has given `done: true`. Can you start again from the beginning with the same iterator?', a: 'No. An iterator only moves forward. To start again, ask the array for a new iterator with `list[Symbol.iterator]()`.' } }
        ]
      },
      {
        title: 'The iterable: an object that can start a walk',
        body: [
          { word: ['Iterable', 'An object with a method under the key `Symbol.iterator`. That method returns a fresh iterator each time it is called.'] },
          { word: ['Protocol', 'Arrays, strings, Maps, Sets and the `arguments` object keep this agreement. A plain `{}` does not, so `for...of` over it throws "is not iterable".'] },
          { table: { title: 'What works with for...of', head: ['Value', 'Iterable?', 'What you get'], rows: [['`[1, 2]`', 'yes', 'the items'], ['`\'hi\'`', 'yes', 'each character'], ['`new Map()`', 'yes', '`[key, value]` pairs'], ['`new Set()`', 'yes', 'the values'], ['`{ a: 1 }`', '**no**', 'an error. Use `Object.entries(obj)`']] } },
          { think: { q: 'Why does `for...in` work on a plain object, but `for...of` does not?', a: '`for...in` walks over property names, which every object has. `for...of` asks for an iterator, and a plain object has no `Symbol.iterator` method.' } }
        ]
      },
      {
        title: 'Make your own object iterable',
        body: [
          'Say you have a range from 1 to 5. You want `for (const n of range)` to work. Give the object a `Symbol.iterator` method that returns an iterator:',
          { play: { id: 'range', title: 'Try it: a range that works in for...of', task: 'Change `to` to 8. Then try `[...range]` and `Math.max(...range)`.', js: "const range = {\n  from: 1,\n  to: 5,\n  [Symbol.iterator]() {\n    let current = this.from;\n    const last = this.to;\n    return {\n      next() {\n        if (current <= last) return { value: current++, done: false };\n        return { value: undefined, done: true };\n      }\n    };\n  }\n};\n\nfor (const n of range) console.log(n);\nconsole.log('spread:', [...range]);" } },
          'It works, but it is a lot of code for a simple idea. You have to keep `current` yourself and build `{ value, done }` by hand. Generators remove all of that.',
          { think: { q: 'Why does `Symbol.iterator` return a **new** object each time, instead of the range being its own iterator?', a: 'So that two loops over the same range do not disturb each other. Each loop gets its own `current`.' } }
        ]
      },
      {
        title: 'Generators: functions that can pause',
        body: [
          { word: ['Generator function', 'Written with a star: `function* count() { … }`. Calling `count()` runs **no** code yet. It returns a generator object, which is an iterator and an iterable at the same time.'] },
          { word: ['yield', 'Each `next()` call runs the body until the next `yield`. The value after `yield` is handed out, and the function pauses there, with all its variables kept.'] },
          { stepper: 'pause' },
          { play: { id: 'gen', title: 'Try it: watch where the function pauses', task: 'Move the line `console.log(\'B\')` below the second `yield`. When does it print now?', js: "function* steps() {\n  console.log('A');\n  yield 1;\n  console.log('B');\n  yield 2;\n  console.log('C');\n}\n\nconst g = steps();        // nothing printed yet\nconsole.log(g.next());\nconsole.log(g.next());\nconsole.log(g.next());" } },
          'The same range is now four lines:',
          { code: { label: 'range with a generator', lang: 'js', src: "function* range(from, to) {\n  for (let n = from; n <= to; n++) yield n;\n}\n\nconsole.log([...range(1, 5)]); // [1, 2, 3, 4, 5]", notes: ['The loop variable `n` survives between calls, because the function only pauses.', 'When the function ends, the generator reports `done: true` by itself.'] } },
          { think: { q: 'You call a generator function and nothing is printed. Is that a bug?', a: 'No. Calling it only creates the generator. The body starts with the first `next()`, or when a loop asks for the first value.' } }
        ]
      },
      {
        title: 'Lazy, so endless is fine',
        body: [
          { word: ['Lazy', 'A generator works out a value only when it is asked. So it can describe a list without an end, as long as you only take what you need.'] },
          { play: { id: 'ids', title: 'Try it: an endless id maker', task: 'Take 5 ids instead of 3. Why does the page not freeze, although the loop is `while (true)`?', js: "function* ids(prefix) {\n  let n = 1;\n  while (true) yield prefix + '-' + n++;\n}\n\nfunction take(iterable, count) {\n  const out = [];\n  for (const x of iterable) {\n    if (out.length === count) break;   // stop asking\n    out.push(x);\n  }\n  return out;\n}\n\nconsole.log(take(ids('order'), 3));" } },
          'Do not spread an endless generator: `[...ids(\'x\')]` asks for every value and never ends.',
          { think: { q: 'What happens to the paused generator when `take` uses `break`?', a: '`for...of` calls the generator\'s `return()` method. The generator finishes, and a `finally` block inside it would run, so it can clean up.' } }
        ]
      },
      {
        title: 'Where you meet them in real code',
        body: [
          { list: ['**Walking a tree**, such as nested comments or folders: `yield*` hands out everything from a child generator.', '**Paging through an API**: an `async function*` fetches one page per step, and `for await...of` reads them.', '**Redux-Saga** is built on generators, so `yield` appears all over saga code.', '**Interview tasks** like "flatten an array lazily" or "make this object iterable".'] },
          { code: { label: 'walk a tree with yield*', lang: 'js', src: "function* walk(node) {\n  yield node.name;\n  for (const child of node.children) yield* walk(child);\n}\n\nconst tree = { name: 'src', children: [{ name: 'app.js', children: [] }, { name: 'lib', children: [{ name: 'util.js', children: [] }] }] };\nconsole.log([...walk(tree)]); // ['src', 'app.js', 'lib', 'util.js']", notes: ['**`yield*`** passes on every value of another iterable, here the child\'s own walk.', 'The caller can stop early with `break`, and no further nodes are visited.'] } },
          { think: { q: 'A plain recursive function could also return an array of all names. When is the generator better?', a: 'When the tree is large and the caller may stop early, for example "find the first file named util.js". The generator does no work for the nodes after it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Sending values in', body: [
        '`g.next(value)` resumes the generator, and `value` becomes the result of the `yield` expression inside. The value given to the first `next()` is ignored, because no `yield` is waiting yet.'
      ] },
      { title: 'Async generators', body: [
        '`async function*` can `await` inside, and `for await (const page of pages())` reads it. This fits streams and paged APIs, where each value arrives later.'
      ] },
      { title: 'Iterator helpers', body: [
        'Newer engines add methods such as `.map()`, `.filter()` and `.take()` directly on iterators, so lazy chains need no arrays. Check the browsers you support before you use them.'
      ] }
    ],
    walk: [
      'A common interview task: make a `Playlist` class iterable, so that `for...of` gives its song titles.',
      { code: { label: 'playlist.js', lang: 'js', src: "class Playlist {\n  #songs = [];\n  add(title) { this.#songs.push(title); return this; }\n  *[Symbol.iterator]() {\n    for (const s of this.#songs) yield s;\n  }\n}\n\nconst p = new Playlist().add('Intro').add('Theme');\nfor (const title of p) console.log(title);\nconsole.log([...p].length); // 2", notes: ['**`*[Symbol.iterator]()`** is a generator method. The star makes it return a generator, which is exactly the iterator that `for...of` wants.', 'The private field `#songs` stays hidden. Callers can read the songs, but not change the array.'] } },
      { lines: { title: 'The four lines that make it work', lang: 'js', rows: [
        ['*[Symbol.iterator]() {', 'A method under the special name. The star turns it into a generator.'],
        ['  for (const s of this.#songs)', 'Walk the private array.'],
        ['    yield s;', 'Hand out one title and pause.'],
        ['}', 'When the loop ends, the generator reports done.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A plain object works in `for...of`.', right: 'It throws "is not iterable". Use `Object.keys`, `Object.values` or `Object.entries` first.' },
      { wrong: 'Calling a generator function runs it.', right: 'It only creates the generator. The body starts with the first `next()`.' },
      { wrong: 'Spreading an endless generator.', right: 'Take only what you need with a loop and `break`, or a helper such as `take`.' },
      { wrong: 'Reusing an iterator for a second loop.', right: 'An iterator is used up once `done` is true. Ask the iterable for a new one.' },
      { wrong: 'Iterables and iterators are the same thing.', right: 'An iterable can start a walk with `Symbol.iterator`. An iterator is the walk itself, with `next()`.' }
    ],
    say: [
      'for...of, spread and destructuring all use the iteration protocol. An iterable has a method under Symbol.iterator that returns an iterator, and an iterator has next(), which returns value and done.',
      'A generator function, written with function*, returns an object that is both. Each next() runs the body up to the next yield and pauses there with its variables kept, so values are produced lazily.',
      'I use generators to walk trees, to page through data, and to make my own classes iterable with a *[Symbol.iterator]() method.'
    ],
    follow: [
      ['How do you make a class iterable?', 'Add a generator method named `*[Symbol.iterator]()` that yields each item.'],
      ['What does `yield*` do?', 'It hands out every value of another iterable, as if each one was yielded here.'],
      ['How do you stop a generator early?', 'Leave the loop with `break` or `return`, or call `g.return()`. A `finally` inside the generator still runs.'],
      ['What is the difference between `for...of` and `for...in`?', '`for...of` walks values through the iteration protocol. `for...in` walks the enumerable property names of an object.'],
      ['Where are async generators useful?', 'For data that arrives in pieces, such as pages from an API or chunks from a stream, read with `for await...of`.']
    ],
    quiz: [
      ['What does `next()` return?', 'An object `{ value, done }`.'],
      ['Which method makes an object iterable?', 'A method under the key `Symbol.iterator`.'],
      ['What does calling `function* f()` give you?', 'A generator object. The body has not run yet.'],
      ['What happens at `yield`?', 'One value is handed out, and the function pauses there.'],
      ['Why can a generator be endless?', 'It is lazy: it only works out a value when asked.'],
      ['Does `for...of` work on `{ a: 1 }`?', 'No. Use `Object.entries` first.']
    ],
    takeaways: [
      'for...of, spread and destructuring ask for an iterator and call next() until done.',
      'An iterable has Symbol.iterator. An iterator has next().',
      'function* returns a generator. yield hands out a value and pauses.',
      'Generators are lazy, so endless lists are fine if you stop asking.',
      'Make a class iterable with a *[Symbol.iterator]() method.'
    ],
    figures: [
      {
        id: 'protocol', viewBox: '0 0 360 200', title: 'What for...of does',
        desc: 'for...of asks the iterable for an iterator through Symbol.iterator, then calls next again and again. Each call returns value and done, until done is true.',
        caption: 'The loop knows only two names: Symbol.iterator and next.',
        svg: `${B(10, 20, 120, 50, 'f-blue', 'for...of')}${A('M134 45 H222')}${T(178, 36, 'Symbol.iterator', 'd-dim d-small d-mid')}${B(226, 20, 124, 50, 'f-green', 'iterable', 'array, Map, Set')}${A('M288 74 V104')}${B(226, 108, 124, 50, 'f-yellow', 'iterator', 'has next()')}${A('M222 133 H134')}${T(178, 124, '{ value, done }', 'd-dim d-small d-mid')}${B(10, 108, 120, 50, 'f-blue', 'loop body', 'runs per value')}${T(180, 188, 'repeat until done is true', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'pause', viewBox: '0 0 360 130', title: 'A generator pauses at each yield',
        desc: 'The generator object is created. The first next runs to the first yield and hands out 1. The second next resumes and hands out 2. The third finishes the function and reports done.',
        svg: frames([
          ['const g = steps(). The function exists, but no line of it has run.', `${B(20, 30, 320, 64, 'f-grey', 'steps()', 'paused before line 1')}`],
          ['g.next(): it prints A, reaches yield 1, hands out 1 and pauses.', `${B(20, 30, 150, 64, 'f-blue', 'prints A', 'yield 1')}${A('M174 62 H186')}${B(190, 30, 150, 64, 'f-green', '{ value: 1 }', 'done: false')}`],
          ['g.next(): it continues after the first yield, prints B, and pauses at yield 2.', `${B(20, 30, 150, 64, 'f-blue', 'prints B', 'yield 2')}${A('M174 62 H186')}${B(190, 30, 150, 64, 'f-green', '{ value: 2 }', 'done: false')}`],
          ['g.next(): it prints C and reaches the end of the function.', `${B(20, 30, 150, 64, 'f-blue', 'prints C', 'end')}${A('M174 62 H186')}${B(190, 30, 150, 64, 'f-yellow', '{ value: undefined }', 'done: true')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['js-objects-arrays', 'objects, arrays and spread'], ['closures', 'functions that keep their variables']],
    related: ['array-flat-polyfill', 'cancellation-abort-backpressure', 'redux-middleware', 'file-explorer-tree'],
    staff: [
      'Prefer a generator over a hand-written iterator object.',
      'Expose lazy iteration for large data instead of building big arrays.',
      'Check support before using iterator helpers in shipped code.'
    ],
    sources: [
      ['MDN: Iterators and generators', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators'],
      ['MDN: Iteration protocols', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols'],
      ['MDN: function*', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*']
    ],
    portal: {
      good: ['for...of asks the iterable for an iterator via Symbol.iterator and calls next() until done. function* returns a generator that is both, pausing at each yield.', 'Generators are lazy, so endless sequences are fine if you stop early; *[Symbol.iterator]() makes a class iterable.'],
      code: { lang: 'js', tags: ['javascript', 'generators', 'iteration'], src: "function* range(from, to) {\n  for (let n = from; n <= to; n++) yield n;\n}\n[...range(1, 3)]; // [1, 2, 3]" }
    }
  });
})();
