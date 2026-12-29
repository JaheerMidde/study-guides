(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('memoize', {
    schema: 3,
    id: 'memoize',
    track: 'extras',
    order: 3,
    level: 'Easy',
    title: 'memoize: cache keys, limits and when memoising backfires',
    concepts: ['javascript', 'caching', 'closures', 'performance', 'utility functions'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a function that remembers results, and you know when this makes a program slower or even wrong.',
    ask: ['Write `memoize(fn)` for a function with **one argument**.', 'How do you build a **cache key** for several arguments, or for objects?', 'What happens to **memory** if the function sees millions of different inputs?', 'How do you memoise an **async** function safely, and when should you not memoise at all?'],
    plain: 'A function calculates for a long time. If somebody asks the same thing again, it should remember the answer. How do I build this?',
    start: {
      know: 'You know closures: a function can remember variables from outside.',
      need: 'The first version has six lines. Most of the guide is about the question behind it: **how do I recognise that it is the same question?**'
    },
    words: [
      ['Memoise', 'To remember the result for an input.'], ['Cache', 'The memory with the finished results.'], ['Cache key', 'By this you find a result again.'], ['Hit and miss', 'Found in the cache, or not.'], ['Pure function', 'The same input always gives the same result, and nothing else happens.'], ['LRU', 'If the memory is full, throw out what was not used for the longest time.'], ['Higher-order function', 'A function that takes a function or gives one back.']
    ],
    big: [
      '`memoize` takes your function and gives back a new one that can remember:',
      { figure: 'way' },
      { lines: { title: 'How you use it', lang: 'js', rows: [
        ['const fast = memoize(slow);', 'Make a new function out of the slow one.'],
        ['fast(5);', 'Calculates. Takes long.'],
        ['fast(5);', 'The same question: the answer is there at once.'],
        ['fast(6);', 'Another question: calculates again.']
      ] } }
    ],
    lesson: [
      {
        title: 'The simplest version',
        body: [
          { word: ['Memoise', 'It has no letter r. It comes from "memo", a note.'] },
          { word: ['Higher-order function', '`memoize` gets a function and returns one.'] },
          { word: ['Cache', 'A `Map` from input to result. It lives in the closure, so it survives between the calls.'] },
          { lines: { lang: 'js', rows: [
            ['function memoize(fn) {', 'Gets your function.'],
            ['  const cache = new Map();', 'Is created once, and not at every call.'],
            ['  return function (x) {', 'The new function.'],
            ['    if (cache.has(x)) return cache.get(x);', 'Already known: give it back at once.'],
            ['    const result = fn(x);', 'Otherwise calculate,'],
            ['    cache.set(x, result);', 'remember it,'],
            ['    return result;', 'and give it back.'],
            ['  };', 'The end of the new function. It is what `memoize` gives back.'],
            ['}', 'The end.']
          ] } },
          { word: ['Hit and miss', 'If the key is there, it is a hit. Otherwise it is a miss.'] },
          { play: { id: 'first', title: 'Try it', task: 'How often does "calculating" appear? Then change `has(x)` to `get(x)` and add a function that returns 0. What happens?', js: "function memoize(fn) {\n  const cache = new Map();\n  return function (x) {\n    if (cache.has(x)) return cache.get(x);\n    const result = fn(x);\n    cache.set(x, result);\n    return result;\n  };\n}\n\nconst square = memoize(n => {\n  console.log('calculating', n);\n  return n * n;\n});\n\nconsole.log(square(4));\nconsole.log(square(4));\nconsole.log(square(5));" } },
          { think: { q: 'Why `has` and not `if (cache.get(x))`?', a: 'A result can be `0`, `false` or `undefined`. With `get`, this would count as "not there", and it would be calculated again each time.' } }
        ]
      },
      {
        title: 'Where does the memory live?',
        body: [
          '`memoize` has long finished. How can the new function still see `cache`? This is a **closure**. A function keeps access to the variables of the place where it was made.',
          'Each call of `memoize` makes a new `cache`. So two remembering functions never disturb each other:',
          { play: { id: 'closure', title: 'Try it: two separate memories', task: 'Create `cache` outside of `memoize`. What goes wrong with `double` and `square`?', js: "function memoize(fn) {\n  const cache = new Map();                      // a new one for each call of memoize\n  const fast = x => {\n    if (!cache.has(x)) cache.set(x, fn(x));\n    return cache.get(x);\n  };\n  fast.size = () => cache.size;                 // a small window, only for looking\n  return fast;\n}\nconst double = memoize(n => n * 2);\nconst square = memoize(n => n * n);\nconsole.log(double(5), double(5), square(5));\nconsole.log('entries in double:', double.size(), '| in square:', square.size());" } },
          'The memory lives as long as the function. If the function is made at the top of a file, it lives until the page is closed. If it is made inside of a component, a **new** one with an empty memory comes at each drawing. It never remembers anything:',
          { table: { title: 'Where is `memoize` called?', head: ['Place', 'Memory', 'Useful?'], rows: [
            ['at the top of the file', 'one for the whole page', 'yes'],
            ['in the component, at each drawing', 'always new and empty', '**no**, only extra work'],
            ['in the component with `useMemo(() => memoize(fn), [])`', 'one per component', 'yes']
          ] } },
          { think: { q: 'Two components use the same memoised function from a file. Do they share the memory?', a: 'Yes. A file is run only once, so there is only one function and one cache. Often this is wanted. On a server it can be dangerous.' } }
        ]
      },
      {
        title: 'Only for pure functions',
        body: [
          { word: ['Pure function', 'It depends only on its input.'] },
          { table: { title: 'May I memoise it?', head: ['Function', 'Answer'], rows: [['`n => n * n`', 'Yes'], ['`() => new Date()`', 'No, the time is different each time'], ['`() => Math.random()`', 'No'], ['`id => users[id].name`', 'Careful: the name can change'], ['`text => { save(text); }`', 'No, the second time nothing is saved']] } },
          'The rule: imagine writing all answers on paper and never calling the function again. Is everything still right? Then you may memoise it.',
          { think: { q: '`price => price * taxRate`, and `taxRate` is a variable outside. May you memoise this?', a: 'Only if `taxRate` never changes. Otherwise the cache gives old answers. Better: pass the rate as an input, so it belongs to the key.' } }
        ]
      },
      {
        title: 'Several arguments',
        body: [
          { word: ['Cache key', 'It must contain **everything** that changes the answer.'] },
          'With `add(2, 3)` we need a key from both numbers. A first idea is to join them as text:',
          { play: { id: 'key', title: 'Try it: a bad key', task: 'Both calls get the same key, although they are different. Then use `JSON.stringify(args)`.', js: "const key = (...args) => args.join('');\n\nconsole.log(key(1, 23));\nconsole.log(key(12, 3));\nconsole.log(key(1, 23) === key(12, 3));", solution: "const key = (...args) => JSON.stringify(args);\n\nconsole.log(key(1, 23));\nconsole.log(key(12, 3));\nconsole.log(key(1, 23) === key(12, 3));" } },
          { lines: { title: 'The user says what the key is', lang: 'js', rows: [
            ['function memoize(fn, keyOf = (...args) => JSON.stringify(args)) {', 'A second function builds the key. If there is none, use JSON.'],
            ['  const cache = new Map();', 'As before.'],
            ['  return function (...args) {', 'Now any number of arguments.'],
            ['    const key = keyOf(...args);', 'Build the key.'],
            ['    if (!cache.has(key)) cache.set(key, fn(...args));', 'Not there: calculate and store.'],
            ['    return cache.get(key);', 'Now it is there in any case.'],
            ['  };', 'The end of the new function.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'What are the limits of `JSON.stringify` as a key?', a: 'Functions and `undefined` get lost, `{a:1, b:2}` and `{b:2, a:1}` give different keys, and with large objects it takes long itself. For known data, build your own key: `user => user.id`.' } }
        ]
      },
      {
        title: 'Another way: only the last call',
        body: [
          'Making a key from all arguments has a price. `JSON.stringify` of a list with 10,000 entries can take longer than the function itself. There is a much simpler idea: remember **only the last call**, and compare each argument with `Object.is`.',
          { play: { id: 'last', title: 'Try it: remember only one', task: 'Call it alternately with `a` and `b`. How often is it calculated now?', js: "function memoizeLast(fn) {\n  let lastArgs = null, lastResult;\n  return (...args) => {\n    const same = lastArgs && args.length === lastArgs.length && args.every((a, i) => Object.is(a, lastArgs[i]));\n    if (!same) { lastResult = fn(...args); lastArgs = args; }     // something is different: calculate\n    return lastResult;\n  };\n}\nlet count = 0;\nconst total = memoizeLast((items, tax) => { count++; return items.reduce((a, b) => a + b, 0) * (1 + tax); });\n\nconst items = Array(10_000).fill(1);\ntotal(items, 0.1); total(items, 0.1); total(items, 0.1);\nconsole.log('calculated:', count);                       // the same list, the same tax\ntotal([...items], 0.1);\nconsole.log('after a copy of the list:', count);         // same content, but another object" } },
          'This is exactly what `useMemo`, `React.memo` and the selectors of Redux do. In them, too, only the last value counts, and objects are compared by their identity.',
          { table: { title: 'Which kind of memory?', head: ['', 'Map with a key', 'Only the last one'], rows: [
            ['memory needed', 'grows, needs a limit', 'always one entry'],
            ['price of a look-up', 'make the key', 'compare a few values'],
            ['the same few inputs again and again', '**good**', 'bad, if they alternate'],
            ['one input that rarely changes', 'works', '**good**']
          ] } },
          { think: { q: 'Why does the copy with the same content count as new?', a: '`Object.is` asks: is it the same object in memory? Looking into 10,000 entries would cost more than the sum itself.' } }
        ]
      },
      {
        title: 'Objects as input',
        body: [
          'If an object itself is the key in the `Map`, only the address counts:',
          { play: { id: 'obj', title: 'Try it', task: 'Guess: how often is it calculated? And is the last answer right?', js: "function memoize(fn) {\n  const cache = new Map();\n  return x => {\n    if (!cache.has(x)) cache.set(x, fn(x));\n    return cache.get(x);\n  };\n}\n\nconst total = memoize(cart => {\n  console.log('calculating');\n  return cart.items.length;\n});\n\nconst cart = { items: ['Pen'] };\nconsole.log(total(cart));\nconsole.log(total({ items: ['Pen'] }));\n\ncart.items.push('Bag');\nconsole.log(total(cart));" } },
          'You see both problems: the same content in a **new** object is not recognised. And if you **change** the same object, you get the old answer.',
          'The second one is more dangerous. It does not happen if you never change objects but make new ones, as in React.',
          'If objects are the keys, take a `WeakMap`. It forgets an entry by itself when nobody needs the object any more.',
          { think: { q: 'Why does `useMemo` in React work so well with this?', a: 'In React you make new objects at each change. So "another object" means "other content", and comparing the address is enough.' } }
        ]
      },
      {
        title: 'The memory must not grow for ever',
        body: [
          'A `Map` forgets nothing. If the function gets a different input each time, for example the text of a search field, it grows until the page is slow.',
          { word: ['LRU', '"Least recently used": the entry that has not been used for the longest time goes out.'] },
          { lines: { title: 'A simple limit', lang: 'js', rows: [
            ['if (cache.size > 100) {', 'Too many entries:'],
            ['  const oldest = cache.keys().next().value;', 'A `Map` keeps the order. The first key is the oldest one.'],
            ['  cache.delete(oldest);', 'Out with it.'],
            ['}', 'The end.']
          ] } },
          { figure: 'grow' },
          'For real LRU, you also move an entry to the end at each hit: `delete` and `set` again.',
          { demo: 0 },
          { think: { q: 'What do you do if the answers get old, for example exchange rates?', a: 'Store the time with each result, and calculate again when it is older than, for example, five minutes.' } }
        ]
      },
      {
        title: 'Functions that load something',
        body: [
          'With async functions you store the **promise** and not the result. This has a nice effect: if two places ask at the same time, only one request goes out.',
          { lines: { lang: 'js', rows: [
            ['function memoizeAsync(fn) {', 'For functions that return a promise.'],
            ['  const cache = new Map();', 'From the id to the promise.'],
            ['  return function (id) {', 'The new function. It remembers.'],
            ['    if (!cache.has(id)) {', 'Not yet asked:'],
            ['      const promise = fn(id);', 'Start it.'],
            ['      cache.set(id, promise);', 'Store the promise **at once**, not after waiting.'],
            ['      promise.catch(() => cache.delete(id));', 'If it fails: forget it. Otherwise the error would stay for ever.'],
            ['    }', 'The end of the check. From here on the promise is surely in the Map.'],
            ['    return cache.get(id);', 'All get the same promise.'],
            ['  };', 'The end of the new function.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'async', title: 'Try it: two questions at once', wait: 500, task: 'How often is "loading" shown? Then remove the line with `catch` and watch the second try.', js: "function memoizeAsync(fn) {\n  const cache = new Map();\n  return id => {\n    if (!cache.has(id)) {\n      const promise = fn(id);\n      cache.set(id, promise);\n      promise.catch(() => cache.delete(id));\n    }\n    return cache.get(id);\n  };\n}\n\nlet tries = 0;\nconst load = memoizeAsync(async id => {\n  console.log('loading', id);\n  await new Promise(r => setTimeout(r, 50));\n  if (id === 'bad' && ++tries === 1) throw new Error('network');\n  return 'user ' + id;\n});\n\nasync function main() {\n  const [a, b] = await Promise.all([load(1), load(1)]);\n  console.log(a, b);\n\n  try { await load('bad'); } catch (err) { console.log(err.message); }\n  console.log(await load('bad'));\n}\n\nmain();" } },
          { think: { q: 'Is this a good replacement for TanStack Query?', a: 'For a small case, yes. A library can also refresh, throw away old data, try again and tell the components about it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When not to do it', body: [
        { list: ['The function is fast. Then looking up the key takes longer than calculating.', 'The input is different nearly every time. Then the cache only costs memory.', 'The answer depends on something outside.'] },
        'So measure first: how long does the function take, and how often is it called with the same input?'
      ] },
      { title: 'this', body: [
        'If you memoise a method, `this` must be passed on: `fn.apply(this, args)`. And if the answer depends on `this`, it belongs to the key. Usually it is better to pass the data as an argument.'
      ] },
      { title: 'Recursion', body: [
        'Fibonacci is the classic example. It becomes fast only if the function calls the **memoised** version inside: `const fib = memoize(n => n < 2 ? n : fib(n - 1) + fib(n - 2));`'
      ] },
      { title: 'On the server', body: [
        'A cache in a module is shared by **all** users there. If the result contains something personal, one user could get the data of another. The user must then be in the key, or the cache may live only for one request.'
      ] }
    ],
    walk: [
      'A version with your own key and a limit. This is a very good answer:',
      { code: { label: 'memoize.js', lang: 'js', src: "function memoize(fn, { keyOf = (...args) => JSON.stringify(args), max = 100 } = {}) {\n  const cache = new Map();\n\n  return function (...args) {\n    const key = keyOf(...args);\n\n    if (cache.has(key)) {\n      const value = cache.get(key);\n      cache.delete(key);\n      cache.set(key, value);\n      return value;\n    }\n\n    const value = fn.apply(this, args);\n    cache.set(key, value);\n    if (cache.size > max) cache.delete(cache.keys().next().value);\n    return value;\n  };\n}", notes: [
        '**`keyOf`**: the user knows best what makes an input unique, for example `{ keyOf: user => user.id }`.',
        '**`delete` and `set` at a hit** move the entry to the end. So the first one is always the one that was not used for the longest time.',
        '**`fn.apply(this, args)`** passes on `this`, so it also works for methods.',
        '**If `fn` throws an error**, nothing is stored. That is right.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `memoize` for one argument. The four lines at the end should show: calculating, 9, 9, true.', js: "function memoize(fn) {\n  // your code\n  return fn;\n}\n\nlet calls = 0;\nconst square = memoize(n => { calls++; console.log('calculating'); return n * n; });\n\nconsole.log(square(3));\nconsole.log(square(3));\nconsole.log(calls === 1);", solution: "function memoize(fn) {\n  const cache = new Map();\n  return x => {\n    if (!cache.has(x)) cache.set(x, fn(x));\n    return cache.get(x);\n  };\n}\n\nlet calls = 0;\nconst square = memoize(n => { calls++; console.log('calculating'); return n * n; });\n\nconsole.log(square(3));\nconsole.log(square(3));\nconsole.log(calls === 1);" } }
    ],
    mistakes: [
      { wrong: '`if (cache.get(x)) …`', right: 'A stored 0 or `false` would count as missing. Use `has`.' },
      { wrong: 'A key that leaves something out.', right: 'Everything that changes the answer belongs to the key.' },
      { wrong: 'A cache without a limit.', right: 'Set a largest size, or use a `WeakMap` for objects.' },
      { wrong: 'Storing a failed promise.', right: 'Delete it from the cache at an error.' },
      { wrong: 'Memoising everything.', right: 'Only slow, pure functions that get the same input often.' }
    ],
    say: [
      'memoize returns a function with a Map in its closure. At a call I build a key. If it is in the Map, I return the stored result, otherwise I calculate, store and return it.',
      'The most important decision is the key. It must contain everything that changes the answer. For one simple argument I take the value itself, for several an own key function. Objects are compared by reference.',
      'I limit the size, for example with LRU, store the promise for async functions and delete it if it fails. And I do this only for pure and slow functions that are called with the same input often.'
    ],
    follow: [
      ['What is the difference between `memoize` and `useMemo`?', '`memoize` remembers many results for many inputs. `useMemo` remembers only the last one, and only for this component.'],
      ['How do you empty the cache?', 'I give the returned function a method: `memoized.clear = () => cache.clear();`.'],
      ['Why a `Map` and not an object?', 'A `Map` keeps the type of the key, has no inherited names, knows its size and keeps the order.'],
      ['How do you test it?', 'With a function that counts its calls: twice the same input, once a different one, an input whose result is 0, and more inputs than fit in.'],
      ['How does the returned function still know its cache?', 'Through a closure. It keeps access to the variables of the call of `memoize` in which it was made. Each call has its own cache.'],
      ['Do you know a version without a key?', 'Remember only the last arguments and compare each with `Object.is`. This is how `useMemo` works. It fits if one input rarely changes.']
    ],
    quiz: [
      ['Where does the cache live?', 'In the closure of the returned function.'],
      ['May you memoise `() => Date.now()`?', 'No. The result is different each time.'],
      ['Why is `args.join(\'\')` a bad key?', '`(1, 23)` and `(12, 3)` both give "123".'],
      ['What do you store with an async function?', 'The promise.'],
      ['What does LRU throw out?', 'What has not been used for the longest time.'],
      ['The function takes 0.001 ms. Should you memoise it?', 'No. Looking it up costs just as much.'],
      ['Why is `memoize(fn)` directly in a component useless?', 'At each drawing a new function with an empty cache comes into being.']
    ],
    takeaways: [
      'A `Map` in a closure, `has` before `get`.',
      'The key must contain everything that changes the answer.',
      'Only pure functions.',
      'Give the cache a limit.',
      'Async: store the promise, delete it at an error.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 210', title: 'Known or not?',
        desc: 'A call comes in. Is the key in the cache? Yes: give the result back at once. No: calculate, store, give back.',
        caption: 'Only on the right side is there real work.',
        svg: `${B(110, 6, 140, 40, 'f-blue', 'fast(5)')}${A('M180 48 V68')}${B(80, 72, 200, 44, 'f-yellow', 'in the cache?')}${A('M130 118 L90 146')}${A('M230 118 L270 146')}${B(16, 150, 150, 50, 'f-green', 'yes', 'give it back')}${B(194, 150, 150, 50, 'f-purple', 'no', 'calculate, store')}`
      },
      {
        id: 'grow', viewBox: '0 0 360 120', title: 'LRU: who has to go?',
        desc: 'Three places: a, b, c. a is used again and moves to the end. Then d comes, and b is thrown out.',
        caption: 'a was just used, so it is safe. b has waited longest and goes out.',
        svg: `${B(6, 12, 70, 42, 'f-red', 'b', 'out')}${A('M80 33 H112')}${B(116, 12, 70, 42, 'f-grey', 'c')}${B(194, 12, 70, 42, 'f-green', 'a', 'used')}${B(272, 12, 82, 42, 'f-blue', 'd', 'new')}${T(116, 84, 'oldest', 'd-dim d-small')}${T(354, 84, 'newest', 'd-dim d-small d-end')}${A('M170 80 H300')}`
      }
    ],
    demos: [
      {
        title: 'A cache with three places',
        intro: 'Press the numbers. Each calculation takes half a second. The cache holds only three results.',
        markup: `<div class="demo-controls"><button type="button" data-n="1">1</button><button type="button" data-n="2">2</button><button type="button" data-n="3">3</button><button type="button" data-n="4">4</button><button type="button" data-n="5">5</button></div><div class="demo-stage"><p>Cache, oldest first: <b class="mz-c"></b></p><p>Hits: <b class="mz-h">0</b>, misses: <b class="mz-m">0</b></p></div><p class="demo-readout mz-r" aria-live="polite">Press a number, and then the same one again.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), cache = new Map(); let h = 0, m = 0;
          function draw() { $('.mz-c').textContent = cache.size ? [...cache].map(([k, v]) => k + '→' + v).join(', ') : 'empty'; $('.mz-h').textContent = h; $('.mz-m').textContent = m; }
          for (const b of root.querySelectorAll('[data-n]')) b.addEventListener('click', () => {
            const n = +b.dataset.n;
            if (cache.has(n)) { const v = cache.get(n); cache.delete(n); cache.set(n, v); h++; draw(); G.put($('.mz-r'), 'Hit: ' + n + ' gives ' + v + ' at once. It moved to the end.'); return; }
            m++; G.put($('.mz-r'), 'Miss: calculating ' + n + '…'); draw();
            setTimeout(() => { cache.set(n, n * n); let out = null; if (cache.size > 3) { out = cache.keys().next().value; cache.delete(out); } draw(); G.put($('.mz-r'), n + ' gives ' + n * n + '.' + (out === null ? '' : ' The cache was full, so ' + out + ' was thrown out.')); }, 500);
          }); draw();
        },
        read: 'Press 1, 2, 3, then 1 again, then 4. Which one is thrown out, and why not the 1?'
      }
    ],
    prereqs: [['closures', 'why a returned function can remember a variable'], ['js-objects-arrays', 'objects, arrays and comparing them'], ['big-o-basics', 'why a `Map` finds things quickly']],
    related: ['memo-usememo-usecallback', 'lru-cache', 'closures', 'debounce', 'zustand-cross-user-ssr-leak'],
    staff: [
      'Choose where the cache lives and how long, before writing the code.',
      'On a server, keys must include the user, and caches need a limit.',
      'Record the hit rate and the size, and remove a cache that does not help.',
      'Make the clock a parameter so that expiry can be tested.'
    ],
    sources: [
      ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: WeakMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap'],
      ['MDN: JSON.stringify', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify'],
      ['Lodash documentation: memoize', 'https://lodash.com/docs/4.18.1#memoize'],
      ['React: useMemo', 'https://react.dev/reference/react/useMemo'],
      ['React: cache', 'https://react.dev/reference/react/cache'],
      ['React: React Compiler', 'https://react.dev/learn/react-compiler/introduction'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management']
    ],
    portal: { good: ['A closure over a `Map`, a key that covers everything that changes the answer, a size limit, and a promise cache that drops failures.', 'Only pure functions, and a measurement: cheap work or new inputs make memoising slower.'], code: { lang: 'js', tags: ['javascript', 'caching'], src: 'function memoize(fn, key = first => first) {\n  const cache = new Map();\n  return function (...args) {\n    const k = key.apply(this, args);\n    if (!cache.has(k)) cache.set(k, fn.apply(this, args));\n    return cache.get(k);\n  };\n}' } },
  });
})();
