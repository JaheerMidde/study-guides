(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('closures', {
    schema: 3,
    id: 'closures',
    track: 'js',
    order: 4,
    level: 'Easy',
    title: 'What a closure is, with three practical uses',
    concepts: ['javascript', 'closures', 'scope', 'functions'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what a closure is, use it in three practical ways, and avoid its typical traps.',
    ask: ['What is a **closure**, in words a beginner can follow?', 'Does a closure keep a **copy** of a value, or the **variable** itself?', 'Show **three practical uses**: private state, a function prepared with settings, and remembering something between calls.', 'What goes wrong with closures in **loops**, with **old values** and with **memory**?'],
    plain: 'How can a function remember something, although the code around it finished long ago?',
    start: {
      know: 'You know functions, `let` and `const`, and what scope means.',
      need: 'You have used closures already, without knowing the name. Every callback that uses a variable from outside is one.'
    },
    words: [
      ['Scope', 'The part of the code in which a variable is valid.'], ['Outer function', 'A function in which another function is written.'], ['Inner function', 'The function inside. It can use the variables of the outer one.'], ['Closure', 'A function together with the variables of the place where it was written.'], ['Private', 'Not reachable from outside.'], ['Factory function', 'A function that creates and returns something, for example another function.'], ['Stale closure', 'A closure that still sees an old value.'],
      ['Higher-order function', 'A function that takes a function or returns one.'],
      ['Memoize', 'Storing the result for each input, so it is calculated only once.'],
      ['Module pattern', 'A function that runs once and returns only what others may use.'],
      ['IIFE', 'A function that is called directly where it is written.'],
      ['Garbage collection', 'The engine frees memory that nothing can reach any more.']
    ],
    big: [
      'Normally, the variables of a function are gone when the function ends. But there is an exception. If an inner function still needs them, they stay alive:',
      { lines: { lang: 'js', rows: [
        ['function makeCounter() {', 'The outer function.'],
        ['  let count = 0;', 'Its variable.'],
        ['  return () => ++count;', 'It returns an inner function that uses `count`.'],
        ['}', 'The outer function is finished here.'],
        ['const next = makeCounter();', '`next` is the inner function.'],
        ['next(); next();', '1, then 2. So `count` is still there!']
      ] } },
      { figure: 'bag' },
      'The function carries the variables that it needs with it. A function plus these variables is called a **closure**.'
    ],
    lesson: [
      {
        title: 'Where does a function look for a name?',
        body: [
          { word: ['Scope', 'If a function uses a name, it looks first in itself. Then it looks in the function around it, and so on, up to the global scope.'] },
          { word: ['Outer function', 'The function on the outside.'] },
          { word: ['Inner function', 'It can see everything outside. The outer one cannot see into the inner one.'] },
          { play: { id: 'look', title: 'Try it', task: 'Guess the output. Then delete the line `const word = \'inside\';` and run it again.', js: "const word = 'global';\n\nfunction outer() {\n  const word = 'outside';\n\n  function inner() {\n    const word = 'inside';\n    console.log(word);\n  }\n\n  inner();\n}\n\nouter();", solution: "const word = 'global';\n\nfunction outer() {\n  const word = 'outside';\n\n  function inner() {\n    console.log(word);\n  }\n\n  inner();\n}\n\nouter();" } },
          'What counts is the place where the function is **written**, not the place where it is called. This is called lexical scope.',
          { think: { q: 'What does it show when you also delete `const word = \'outside\'`?', a: '`global`. The function finds nothing inside and nothing in `outer`, so it looks one step further out.' } }
        ]
      },
      {
        title: 'The function remembers',
        body: [
          { word: ['Closure', 'The inner function keeps its connection to the variables around it, also when the outer function has ended.'] },
          { play: { id: 'counter', title: 'Try it', task: 'Guess all four outputs. Do the two counters influence each other?', js: "function makeCounter() {\n  let count = 0;\n  return () => {\n    count = count + 1;\n    return count;\n  };\n}\n\nconst a = makeCounter();\nconst b = makeCounter();\n\nconsole.log(a());\nconsole.log(a());\nconsole.log(a());\nconsole.log(b());" } },
          'Every call of `makeCounter` creates a **new** variable `count`. So `a` and `b` each have their own. They know nothing about each other.',
          { figure: 'two' },
          { demo: 0 },
          { think: { q: 'Can you set `count` to 100 from outside?', a: 'No. The name `count` exists only inside `makeCounter`. Only the returned function can reach it.' } }
        ]
      },
      {
        title: 'The variable, not a copy',
        body: [
          'This is the most important point, and a popular question. A closure does not store the **value**. It keeps the **variable**. If the variable changes later, the closure sees the new value:',
          { play: { id: 'live', title: 'Try it', task: 'Guess: does it show Asha or Ravi?', js: "let name = 'Asha';\n\nconst hello = () => console.log('Hello ' + name);\n\nname = 'Ravi';\n\nhello();" } },
          'It shows Ravi. The function reads the variable only when it **runs**, and at that time there is another value in it.',
          { think: { q: 'How can you make sure that the function always shows the value from now?', a: 'Store it in its own variable that never changes: `const current = name;`, and use `current` in the function.' } }
        ]
      },
      {
        title: 'First use: private data',
        body: [
          { word: ['Private', 'Others can change the data only through the functions that you give them.'] },
          { lines: { lang: 'js', rows: [
            ['function makeAccount() {', 'The outer function.'],
            ['  let balance = 0;', 'Private. Nobody can reach it directly.'],
            ['  return {', 'It returns an object with two functions.'],
            ['    add(amount) { if (amount > 0) balance += amount; },', 'Changes the balance, but only with a check.'],
            ['    get() { return balance; }', 'Reads it.'],
            ['  };', 'Both functions share the same `balance`.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'private', title: 'Try it', task: 'Try to cheat: the line with `account.balance = 1000` runs without an error. Does it help?', js: "function makeAccount() {\n  let balance = 0;\n  return {\n    add(amount) { if (amount > 0) balance += amount; },\n    get() { return balance; }\n  };\n}\n\nconst account = makeAccount();\naccount.add(50);\naccount.add(-500);\naccount.balance = 1000;\n\nconsole.log(account.get());" } },
          { think: { q: 'What did `account.balance = 1000` really do?', a: 'It created a new property on the object. This has nothing to do with the variable `balance` inside.' } },
          { word: ['Module pattern', 'The same idea for a whole file: a function runs once, keeps its helpers inside, and returns only the public functions.'] },
          { lines: { title: 'How libraries were written before import and export', lang: 'js', rows: [
            ['const cart = (function () {', 'A function that starts at once. The brackets around it make it a value.'],
            ['  const items = [];', 'Private.'],
            ['  function check(item) { return item.price > 0; }', 'A private helper. Nobody outside can call it.'],
            ['  return {', 'Only this becomes public.'],
            ['    add(item) { if (check(item)) items.push(item); },', 'Uses the private parts.'],
            ['    count: () => items.length', 'Reads them.'],
            ['  };', 'The end of the public part.'],
            ['})();', 'The last brackets call the function.']
          ] } },
          { word: ['IIFE', 'The letters stand for Immediately Invoked Function Expression: a function that is called directly where it is written.'] },
          'Today a file with `export` does this for you. Everything that you do not export is private. But you still find the old form in built files and older libraries.'
        ]
      },
      {
        title: 'Second use: prepared functions',
        body: [
          { word: ['Factory function', 'You give it a setting, and it gives you a function in which this setting is built in.'] },
          { lines: { lang: 'js', rows: [
            ['function multiplyBy(factor) {', 'The parameter `factor` is a variable too.'],
            ['  return n => n * factor;', 'The inner function remembers it.'],
            ['}', 'The end.'],
            ['const double = multiplyBy(2);', 'A function that always takes 2.'],
            ['const triple = multiplyBy(3);', 'A function that always takes 3.'],
            ['double(5);', '10.']
          ] } },
          'You use this when a function needs a value that the caller does not have. An example is a click function for each row of a list: `button.onclick = makeDelete(item.id)`.',
          { play: { id: 'factory', title: 'Try it', task: 'Write `makeGreeting(word)`, which returns a function. `makeGreeting(\'Hi\')(\'Asha\')` should give "Hi, Asha!".', js: "function makeGreeting(word) {\n  \n}\n\nconst hi = makeGreeting('Hi');\nconst hello = makeGreeting('Hello');\n\nconsole.log(hi('Asha'));\nconsole.log(hello('Ravi'));", solution: "function makeGreeting(word) {\n  return name => `${word}, ${name}!`;\n}\n\nconst hi = makeGreeting('Hi');\nconst hello = makeGreeting('Hello');\n\nconsole.log(hi('Asha'));\nconsole.log(hello('Ravi'));" } },
          { think: { q: 'How many variables with the name `factor` exist after `double` and `triple` were created?', a: 'Two. Each call of `multiplyBy` has its own: one with 2 and one with 3.' } }
        ]
      },
      {
        title: 'Third use: remembering between calls',
        body: [
          'Some functions need to know what happened before. This one runs another function only the first time:',
          { lines: { lang: 'js', rows: [
            ['function once(fn) {', 'Gets a function.'],
            ['  let done = false;', 'The memory.'],
            ['  return () => {', 'The new function.'],
            ['    if (done) return;', 'Did it already run? Then do nothing.'],
            ['    done = true;', 'Remember it.'],
            ['    fn();', 'Run it.'],
            ['  };', 'The end of the inner function.'],
            ['}', 'The end.']
          ] } },
          'The well-known helpers **debounce** and **memoize** work in the same way. `debounce` remembers a timer, and `memoize` remembers results. Interviewers like to ask you to write them.',
          { think: { q: 'Why not use a global variable `done`?', a: 'Then all functions made with `once` would share it. After the first one, none of the others would run. With a closure, each has its own.' } },
          { word: ['Higher-order function', 'A function that takes a function as an argument, or returns one. `map`, `once`, `debounce` and `multiplyBy` are all of this kind.'] },
          { word: ['Memoize', 'The new function keeps the results in a `Map`. For an input that it knows, it returns the stored result.'] },
          { play: { id: 'memo', title: 'Try it', task: 'Run it. How often does "calculating" appear? Then add a third call with 5 and look again.', js: "function memoize(fn) {\n  const results = new Map();\n  return n => {\n    if (results.has(n)) return results.get(n);\n    const result = fn(n);\n    results.set(n, result);\n    return result;\n  };\n}\n\nconst square = memoize(n => {\n  console.log('calculating', n);\n  return n * n;\n});\n\nconsole.log(square(4));\nconsole.log(square(4));", solution: "function memoize(fn) {\n  const results = new Map();\n  return n => {\n    if (results.has(n)) return results.get(n);\n    const result = fn(n);\n    results.set(n, result);\n    return result;\n  };\n}\n\nconst square = memoize(n => {\n  console.log('calculating', n);\n  return n * n;\n});\n\nconsole.log(square(4));\nconsole.log(square(4));\nconsole.log(square(5));" } },
          '**Why `has` and not `if (results.get(n))`?** A stored result could be 0 or `false`.',
          '**Which functions may you memoize?** Only pure ones: the same input must always give the same result.',
          '**What does it cost?** Memory. The `Map` grows with every new input, so a function with endless different inputs needs a limit.',
          'This version works for **one** simple argument. With several arguments, you would need a key made of all of them, for example `JSON.stringify(args)`. Objects as arguments are difficult: two equal objects are two different keys in a `Map`.'
        ]
      },
      {
        title: 'Three traps',
        body: [
          '**Trap 1: the loop with `var`.** All functions share one variable and see its last value. With `let`, each round has its own.',
          { play: { id: 'loop', title: 'Try it', task: 'Guess the output, then change `var` to `let`.', js: "const list = [];\n\nfor (var i = 0; i < 3; i++) {\n  list.push(() => i);\n}\n\nconsole.log(list[0](), list[1](), list[2]());", solution: "const list = [];\n\nfor (let i = 0; i < 3; i++) {\n  list.push(() => i);\n}\n\nconsole.log(list[0](), list[1](), list[2]());" } },
          { word: ['Stale closure', '**Trap 2.** In React, every render creates new variables. An old function still sees the old ones. You learn the repair in the guides about React.'] },
          '**Trap 3: memory.** As long as a function exists, its variables exist too.',
          { word: ['Garbage collection', 'The engine regularly looks for values that no code can reach any more, and frees their memory. You never do this yourself.'] },
          '**When is a captured variable freed?** When the last function that uses it is gone. In `const next = makeCounter()`, `count` lives as long as `next`. Set `next = null`, and nothing leads to `count` any more. Then the engine may free it at its next opportunity.',
          'What counts is whether something can still **reach** the function: a variable, a listener on an element, a running timer, a `Map`. A listener that is never removed can keep large data alive. So remove listeners and timers that you no longer need.',
          { think: { q: 'A function uses only a small number, but next to it there is an array with a million items. Is the array kept?', a: 'Usually not, because the engine keeps only what the inner functions use. But if **another** function from the same place uses the array, it stays for both.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Does every function have a closure?', body: [
        'Strictly speaking, yes. Every function has a connection to the scope where it was written. In conversation, people use the word when a function uses variables from outside **after** the outer code has finished.'
      ] },
      { title: 'Closure or class?', body: [
        'Both can hide data. A class with `#balance` shares its methods between all objects. A closure creates new functions for each object, but it needs no `this`, so you can pass the functions on without a problem.'
      ] },
      { title: 'Closure and this', body: [
        'These are two different things. A closure finds **names** by the place where the function is written. `this` depends on the **call**. Only an arrow function takes its `this` from outside, similar to a variable.'
      ] },
      { title: 'Finding what keeps memory alive', body: [
        'Take two heap snapshots in the DevTools, in the panel Memory: one before and one after an action. Compare them. The tool shows which function or listener still holds the data.'
      ] }
    ],
    walk: [
      'Here is a complete `debounce`. It waits until the user has stopped typing, and only then runs a function:',
      { code: { label: 'debounce.js', lang: 'js', src: "function debounce(fn, ms) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), ms);\n  };\n}\n\nconst search = debounce(text => console.log('search', text), 300);\n\ninput.addEventListener('input', event => search(event.target.value));", notes: [
        '**`timer`** is the memory between the calls. It is private and belongs only to this one function.',
        '**`fn` and `ms`** are remembered too. They are the settings of the prepared function.',
        '**`...args`** collects all values of the call in an array. `fn.apply(this, args)` calls `fn` with the same `this` and the same values.',
        '**`function`, and not an arrow, for the returned function.** Only a `function` gets a `this` of its own from the call, so `debounce` also works for a method of an object. The arrow inside it takes over that `this`.',
        '**At every key**, the old timer is stopped and a new one is started. Only after a pause of 300 ms does the search run.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `once(fn)`. The returned function runs `fn` only at the first call. After that it returns the same result again.', js: "function once(fn) {\n  \n}\n\nconst start = once(() => {\n  console.log('started');\n  return 42;\n});\n\nconsole.log(start());\nconsole.log(start());", solution: "function once(fn) {\n  let done = false;\n  let result;\n  return (...args) => {\n    if (!done) {\n      done = true;\n      result = fn(...args);\n    }\n    return result;\n  };\n}\n\nconst start = once(() => {\n  console.log('started');\n  return 42;\n});\n\nconsole.log(start());\nconsole.log(start());" } }
    ],
    mistakes: [
      { wrong: 'A closure stores a copy of the value.', right: 'It keeps the variable. If the variable changes, the closure sees it.' },
      { wrong: 'All counters share the same `count`.', right: 'Every call of the outer function creates a new variable.' },
      { wrong: 'Writing the loop with `var` and wondering about the same number.', right: 'Use `let`. Then each round has its own variable.' },
      { wrong: 'A closure is a special kind of function that you must create.', right: 'Every function that uses variables from outside is one.' },
      { wrong: 'Forgetting to remove listeners.', right: 'They keep their variables alive. Remove them when you no longer need them.' },
      { wrong: 'Memoizing a function that reads the time or asks a server.', right: 'It would give the old answer for ever. Memoize only pure functions.' }
    ],
    say: [
      'A closure is a function together with the variables of the place where it was written. It can use them even when the outer function has already ended.',
      'It keeps the variable itself and not a copy, so it sees later changes. Each call of the outer function creates new variables. That is why two counters are independent of each other.',
      'I use closures for private data, for functions with built-in settings, and for remembering something between calls, as in debounce. I watch out for var in loops, for old values in React, and for listeners that keep memory alive.'
    ],
    follow: [
      ['Why does a React effect sometimes see an old state?', 'Each render creates new variables. An effect that does not run again keeps the function from an old render. I add the value to the dependency list or use `setCount(c => c + 1)`.'],
      ['Closure or class for private data?', 'Both work. A class shares its methods, which saves memory with many objects. A closure needs no `this`.'],
      ['Is a callback always a closure?', 'If it uses variables from outside, yes. That is nearly always the case.'],
      ['How would you explain it in one sentence?', 'A function remembers the variables from the place where it was written.'],
      ['When is a variable in a closure freed from memory?', 'When no function that uses it can be reached any more. A listener that is still registered, or a timer that still runs, keeps the function alive, and with it the variable.'],
      ['What is a higher-order function?', 'One that takes a function or returns one, such as `map` or `debounce`. The returned function is usually a closure.'],
      ['What was the module pattern?', 'A function that runs once, keeps its variables private and returns an object with the public functions. Today files with `import` and `export` do this.']
    ],
    quiz: [
      ['What are the two parts of a closure?', 'The function, and the variables of the place where it was written.'],
      ['`const a = makeCounter(); const b = makeCounter();` Do they share `count`?', 'No. Each call creates a new variable.'],
      ['The variable changes after the function was created. Which value does the function see?', 'The new one, when it runs.'],
      ['How do you make data private with a closure?', 'Create it in a function, and return only the functions that may use it.'],
      ['Which helper remembers a timer between the calls?', '`debounce`.'],
      ['Why does the loop with `var` give 3, 3, 3?', 'All functions share the same variable, and at the end it is 3.'],
      ['Why does `memoize` check with `has`?', 'A stored result can be 0, `false` or `undefined`. `has` asks only whether there is an entry.'],
      ['Which functions may be memoized?', 'Pure ones: the same input always gives the same result, and nothing else happens.']
    ],
    takeaways: [
      'A closure is a function plus the variables around it.',
      'It keeps the variable, not a copy.',
      'Each call of the outer function creates new variables.',
      'Three uses: private data, prepared functions, memory between calls.',
      'Traps: `var` in loops, old values, and listeners that are never removed.',
      'A captured variable lives as long as a function that uses it can be reached.',
      '`once`, `debounce` and `memoize` are higher-order functions with a private memory.'
    ],
    figures: [
      {
        id: 'bag', viewBox: '0 0 360 180', title: 'The function keeps its variable',
        desc: 'Left the call makeCounter, which is finished. Right the function next, and inside its box the variable count with the value 2.',
        caption: 'makeCounter is finished, but count stays, because next needs it.',
        svg: `${B(8, 54, 132, 66, 'f-grey d-dash', 'makeCounter()', 'finished')}${A('M144 88 H188')}<rect class="f-blue" x="192" y="14" width="160" height="150" rx="10"/>${T(272, 44, 'next', 'd-bold d-mid')}${T(272, 66, 'the function', 'd-dim d-small d-mid')}${B(212, 86, 120, 58, 'f-yellow', 'count', '2')}`
      },
      {
        id: 'two', viewBox: '0 0 360 120', title: 'Two calls, two variables',
        desc: 'The function a has its own count with 3. The function b has its own count with 1.',
        caption: 'a and b come from the same code, but each has its own variable.',
        svg: `${B(10, 14, 70, 40, 'f-blue', 'a')}${A('M84 34 H136')}${B(140, 14, 200, 40, 'f-yellow', 'count = 3')}${B(10, 68, 70, 40, 'f-blue', 'b')}${A('M84 88 H136')}${B(140, 68, 200, 40, 'f-yellow', 'count = 1')}`
      }
    ],
    demos: [
      {
        title: 'Two counters',
        intro: 'Both buttons come from the same function `makeCounter`.',
        markup: `<div class="demo-controls"><button type="button" class="co-a">call a()</button><button type="button" class="co-b">call b()</button><button type="button" class="co-n">b = makeCounter()</button></div><div class="demo-stage"><p>count of a: <b class="co-av">0</b></p><p>count of b: <b class="co-bv">0</b></p></div><p class="demo-readout co-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), make = () => { let c = 0; return () => ++c; };
          const a = make(); let b = make();
          $('.co-a').addEventListener('click', () => { const v = a(); G.put($('.co-av'), v); G.put($('.co-r'), 'a() returned ' + v + '. The count of b did not change.'); });
          $('.co-b').addEventListener('click', () => { const v = b(); G.put($('.co-bv'), v); G.put($('.co-r'), 'b() returned ' + v + '. The count of a did not change.'); });
          $('.co-n').addEventListener('click', () => { b = make(); G.put($('.co-bv'), 0); G.put($('.co-r'), 'A new call, so a new variable. b starts at 0 again.'); });
          G.put($('.co-r'), 'Call a a few times, then b.');
        },
        read: 'The last button shows it best: a new call of the outer function creates a new variable. The old one is no longer needed and disappears.'
      }
    ],
    prereqs: [['js-basics', 'functions'], ['var-let-const', 'scope, and `let` in loops'], ['js-objects-arrays', 'objects with methods']],
    related: ['var-let-const', 'this-rules', 'closures-loops-sibling-leak', 'stale-closure-countdown', 'debounce'],
    staff: [
      'Treat what an engine keeps as an implementation detail, and measure with heap snapshots.',
      'Return a cleanup function from any setup that registers something long-lived.',
      'Give a cache a size limit or a way to empty it.',
      'Do not rely on closures for security against someone who controls the page.'
    ],
    sources: [
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management'],
      ['MDN: for statement', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for'],
      ['MDN: the Function constructor', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function'],
      ['ECMAScript specification: function objects', 'https://tc39.es/ecma262/#sec-ecmascript-function-objects']
    ],
    portal: {
      good: ['A closure is a function plus the variables of the place where it was written. It keeps the variables, not copies, and each outer call makes new ones.', 'Uses: private state, prepared functions, memory between calls. Watch `var` in loops, stale copies, and listeners that keep data alive.'],
      code: { lang: 'js', tags: ['javascript', 'closures'], src: 'function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = makeCounter();\nnext(); // 1\nnext(); // 2' }
    }
  });
})();
