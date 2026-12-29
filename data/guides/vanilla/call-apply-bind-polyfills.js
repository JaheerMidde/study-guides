(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('call-apply-bind-polyfills', {
    schema: 3,
    id: 'call-apply-bind-polyfills',
    track: 'vanilla',
    order: 11,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Write call, apply and bind yourself',
    concepts: ['javascript', 'this', 'bind', 'polyfill', 'coding round'],
    build: { time: '30 min', needs: ['`myCall` and `myApply` run a function with a given `this`', '`myBind` returns a new function with fixed `this` and first arguments', 'A bound function also works with `new`', 'No property is left behind on the object'], hints: ['A function gets an object as `this` if it is called as a method of this object. So make it a method for a moment.', 'Use a `Symbol` as the key, so that no existing property is overwritten. Delete it in `finally`.', '`bind` returns a function that remembers `fn`, `thisArg` and the first arguments in a closure. `new.target` tells you whether it was called with `new`.'] },
    goal: 'After this guide you can write `call`, `apply` and `bind` without using them, and explain how a function gets its `this`.',
    ask: ['How can you set `this` **without** `call` or `apply`?', 'What if `thisArg` is `null`, or a **number**?', 'How does `bind` remember arguments, and where do later arguments go?', 'What happens when a bound function is called with **`new`**?'],
    plain: 'JavaScript has three built-in methods that run a function with a `this` of your choice. The interviewer asks you to build them yourself. The task shows whether you know where `this` comes from.',
    start: {
      know: 'You know the rules for `this`, closures, and the rest parameter `...args`.',
      need: 'There is one idea behind all three: in `obj.fn()`, the object before the dot becomes `this`. So put the function on the object, call it with a dot, and remove it again.'
    },
    words: [
      ['Polyfill', 'Code that rebuilds a built-in feature of the language or the browser.'], ['thisArg', 'The value that should become `this` in the call.'], ['Boxing', 'Wrapping a primitive value in an object, for example the number 5 in a `Number` object.'], ['Symbol', 'A value that is guaranteed to be unique. As a property key, it can never clash with another key.'], ['Partial application', 'Fixing the first arguments of a function now, and giving the rest later.'], ['new.target', 'Inside a function: the constructor that was called with `new`, or `undefined` for a normal call.'], ['Function.prototype', 'The object from which every function inherits its methods, such as `call` and `bind`.']
    ],
    big: [
      { table: { title: 'The three methods', head: ['Method', 'Runs the function?', 'Arguments'], rows: [['`fn.call(obj, 1, 2)`', 'at once', 'one by one'], ['`fn.apply(obj, [1, 2])`', 'at once', 'as one array'], ['`fn.bind(obj, 1)`', 'later: returns a new function', 'the first ones now, the rest later']] } },
      { stepper: 'borrow' },
      { word: ['Polyfill', 'Browsers without a feature get it from such code. In an interview, it is a test: can you rebuild the feature, so do you know how it works?'] },
      'All functions inherit from one object. If you add a method there, every function has it. That is how the built-in ones work, and it is what we do in this exercise.'
    ],
    lesson: [
      { title: 'The idea: a method for a moment', body: [
        { word: ['Function.prototype', 'We write `Function.prototype.myCall = …`. Inside `myCall`, `this` is the function on which it was called, because of the dot in `hi.myCall(…)`.'] },
        { word: ['thisArg', 'It is the first parameter. We put the function on it as a property, and call it with a dot.'] },
        { play: { id: 'first', title: 'Try it: the first version', task: 'What goes wrong if the object already has a property `fn`? Add one and look at it afterwards.', js: 'Function.prototype.myCall = function (thisArg, ...args) {\n  thisArg.fn = this;               // this is the function hi\n  const result = thisArg.fn(...args);\n  delete thisArg.fn;\n  return result;\n};\n\nfunction hi(greeting) { return greeting + \', \' + this.name; }\nconst asha = { name: \'Asha\' };\nconsole.log(hi.myCall(asha, \'Hello\'));\nconsole.log(Object.keys(asha));' } },
        { think: { q: 'Why does `thisArg.fn(...args)` set `this` to `thisArg`?', a: 'Because the call has the form `object.method()`. For a normal function, the object before the dot becomes `this`. We did not find a new rule. We only created a situation in which the known rule gives the result that we want.' } }
      ] },
      { title: 'No clash and no trace', body: [
        'The first version has two mistakes. It overwrites an existing `fn`, and if the function throws an error, the property stays on the object.',
        { word: ['Symbol', '`Symbol()` creates a new unique key each time. So it cannot be the same as any key that the object already has.'] },
        { lines: { title: 'The safe core', lang: 'js', rows: [
          ['const key = Symbol();', 'A key that nobody else has.'],
          ['target[key] = this;', 'The function becomes a method for a moment.'],
          ['try {', 'The function may throw an error.'],
          ['  return target[key](...args);', 'Call it with the object before the brackets. `obj[key]()` sets `this` like `obj.key()`.'],
          ['} finally {', 'This block runs after a `return` and also after an error.'],
          ['  delete target[key];', 'Remove the property again, so that the object is unchanged.']
        ] } },
        { think: { q: 'Why `finally`, and not simply a line after the call?', a: 'If the function throws, the lines after the call are skipped, and the object keeps the extra property. `finally` runs in both cases. The error then goes on to the caller, as it should.' } }
      ] },
      { title: 'null and primitives', body: [
        { word: ['Boxing', '`Object(5)` creates a `Number` object. We need it because a primitive cannot hold a property.'] },
        { ordered: ['`null` or `undefined`: without strict mode, `this` becomes the global object. We use `globalThis`, which is `window` in a browser.', 'A primitive such as 5 or "text": wrap it with `Object(value)`.', 'An object: `Object(obj)` returns the same object, so we can use one line for both.'] },
        { play: { id: 'edge', title: 'Try it: the finished call', task: 'Call it with the string "pen" as `thisArg`, and print `typeof this` in the function.', js: 'Function.prototype.myCall = function (thisArg, ...args) {\n  const target = thisArg == null ? globalThis : Object(thisArg);\n  const key = Symbol();\n  target[key] = this;\n  try {\n    return target[key](...args);\n  } finally {\n    delete target[key];\n  }\n};\n\nfunction type() { return typeof this; }\nfunction sum(a, b) { return this.base + a + b; }\nconsole.log(sum.myCall({ base: 10, fn: \'mine\' }, 1, 2));\nconsole.log(type.myCall(5), type.call(5));\nconsole.log(type.myCall(null), type.call(null));' } },
        'There is one difference that a polyfill cannot copy. In strict mode, the built-in `call` hands over 5 or `null` unchanged. We cannot, because we need an object to hang the function on. Say this in the interview, because it shows that you know the limits.',
        { think: { q: 'What happens with a frozen object?', a: 'A frozen object accepts no new property, so our trick fails, while the built-in `call` works. A repair would be a new object with `Object.create(thisArg)` as the target. But then `this` is not the same object any more, and writing to it has no effect outside.' } }
      ] },
      { title: 'apply is call with an array', body: [
        '`apply` takes the arguments as one array. The array may be missing. That is the only difference.',
        { lines: { title: 'apply in one step', lang: 'js', rows: [
          ['Function.prototype.myApply = function (thisArg, args) {', 'Two parameters, no rest parameter.'],
          ['  return this.myCall(thisArg, ...(args ?? []));', 'Spread the array into single arguments. `?? []` covers a missing array.'],
          ['};', 'Everything else is done by `myCall`.']
        ] } },
        { think: { q: 'Do you still need `apply` in modern code?', a: 'Rarely. `Math.max.apply(null, numbers)` is now `Math.max(...numbers)`. You still meet it in wrappers such as `debounce`: `fn.apply(this, args)` passes on `this` and all arguments without looking at them.' } }
      ] },
      { title: 'bind returns a function', body: [
        '`bind` does not run anything. It returns a new function that remembers three things in a closure: the original function, `thisArg` and the first arguments.',
        { word: ['Partial application', 'The fixed arguments come first, and the arguments of the later call are added behind them.'] },
        { play: { id: 'bind', title: 'Try it: bind with first arguments', task: 'Bind `price` to the shop and to the amount 100. Then call it with a tax rate.', js: 'Function.prototype.myBind = function (thisArg, ...first) {\n  const fn = this;\n  return function (...rest) {\n    return fn.apply(thisArg, [...first, ...rest]);\n  };\n};\n\nconst shop = { currency: \'INR\' };\nfunction price(amount, tax) { return this.currency + \' \' + amount * (1 + tax); }\nconst bound = price.myBind(shop, 200);\nconsole.log(bound(0.5));\nconsole.log(bound.call({ currency: \'EUR\' }, 0));' } },
        { think: { q: 'Why does `bound.call({ currency: "EUR" })` change nothing?', a: '`call` sets the `this` of the **outer** function. But the outer function never uses its `this`. It passes `thisArg` from the closure on to `fn`. That is why a bound function cannot be bound again.' } }
      ] },
      { title: 'bind and new', body: [
        { word: ['new.target', 'It tells us how our returned function was called. With `new`, it is the function itself.'] },
        'The specification says: if a bound function is called with `new`, the fixed `this` is ignored, and the new object is used. The fixed arguments still count.',
        { lines: { title: 'The missing case', lang: 'js', rows: [
          ['return function bound(...rest) {', 'A normal function, because an arrow function cannot be called with `new`.'],
          ['  const args = [...first, ...rest];', 'The fixed arguments first.'],
          ['  if (new.target) return new fn(...args);', 'Called with `new`: create an object with the original function.'],
          ['  return fn.apply(thisArg, args);', 'A normal call: use the fixed `this`.']
        ] } },
        { think: { q: 'Is `new Bound() instanceof Original` true?', a: 'Yes. `new fn(...args)` creates an object with the prototype of the original function. With the built-in `bind`, `new Bound() instanceof Bound` is true as well, because `instanceof` looks through a bound function to its original. In our version it is false.' } }
      ] }
    ],
    after: [{ figure: 'closure' }],
    deeper: [
      { title: 'Without spread', body: [
        'Some interviewers ask for a version for old browsers, without `...`. Then the arguments come from the object `arguments`: `Array.prototype.slice.call(arguments, 1)`. It is not a real array, so `slice` has to be borrowed. For the call itself, people used `new Function` or a `switch` over the number of arguments.'
      ] },
      { title: 'name and length', body: [
        'The built-in `bind` sets two more things. `name` becomes "bound price", which helps in error messages. `length`, the number of expected parameters, is reduced by the number of fixed arguments. You can add both with `Object.defineProperty(bound, "name", { value: … })`.'
      ] },
      { title: 'Why you should not do this in a real project', body: [
        'Changing `Function.prototype` changes it for all code on the page, also for libraries. If the language later gets a method with the same name but another behaviour, the page breaks. A real polyfill first checks whether the method is missing. For your own helpers, write an ordinary function: `call(fn, thisArg, ...args)`.'
      ] },
      { title: 'Arrow functions', body: [
        '`arrow.myCall(obj)` runs the arrow function, but its `this` does not change. An arrow function reads `this` from the scope around it, so the dot has no influence. The built-in `call` behaves in the same way.'
      ] }
    ],
    walk: [
      'The complete solution. It is short, so you can write it on a whiteboard:',
      { code: { label: 'function-methods.js', lang: 'js', src: 'Function.prototype.myCall = function (thisArg, ...args) {\n  if (typeof this !== \'function\') throw new TypeError(\'not a function\');\n  const target = thisArg == null ? globalThis : Object(thisArg);\n  const key = Symbol();\n  target[key] = this;\n  try {\n    return target[key](...args);\n  } finally {\n    delete target[key];\n  }\n};\n\nFunction.prototype.myApply = function (thisArg, args) {\n  return this.myCall(thisArg, ...(args ?? []));\n};\n\nFunction.prototype.myBind = function (thisArg, ...first) {\n  if (typeof this !== \'function\') throw new TypeError(\'not a function\');\n  const fn = this;\n  return function bound(...rest) {\n    const args = [...first, ...rest];\n    if (new.target) return new fn(...args);\n    return fn.myApply(thisArg, args);\n  };\n};', notes: ['**`this` in `myCall`** is the function itself, because it is called as `fn.myCall(…)`.', '**`thisArg == null`** is true for `null` and `undefined`, and for nothing else.', '**`const fn = this`** is needed because the inner function has a `this` of its own.', '**`new.target`** separates `new bound()` from `bound()`.'] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `myBind` so that all four lines are right. Use the built-in `apply` if you like.', js: 'Function.prototype.myBind = function (thisArg, ...first) {\n\n};\n\nfunction Point(x, y) { this.x = x; this.y = y; }\nfunction name() { return this.name; }\n\nconst tests = [\n  () => name.myBind({ name: \'Asha\' })() === \'Asha\',\n  () => name.myBind({ name: \'Asha\' }).call({ name: \'Ravi\' }) === \'Asha\',\n  () => Math.max.myBind(null, 5)(3, 9) === 9,\n  () => { const p = new (Point.myBind({}, 1))(2); return p.x === 1 && p.y === 2; }\n];\ntests.forEach((t, i) => { let ok; try { ok = t(); } catch { ok = false; } console.log(i + 1, ok ? \'ok\' : \'not yet\'); });', solution: 'Function.prototype.myBind = function (thisArg, ...first) {\n  const fn = this;\n  return function (...rest) {\n    const args = [...first, ...rest];\n    return new.target ? new fn(...args) : fn.apply(thisArg, args);\n  };\n};\n\nfunction Point(x, y) { this.x = x; this.y = y; }\nfunction name() { return this.name; }\n\nconst tests = [\n  () => name.myBind({ name: \'Asha\' })() === \'Asha\',\n  () => name.myBind({ name: \'Asha\' }).call({ name: \'Ravi\' }) === \'Asha\',\n  () => Math.max.myBind(null, 5)(3, 9) === 9,\n  () => { const p = new (Point.myBind({}, 1))(2); return p.x === 1 && p.y === 2; }\n];\ntests.forEach((t, i) => { let ok; try { ok = t(); } catch { ok = false; } console.log(i + 1, ok ? \'ok\' : \'not yet\'); });' } }
    ],
    mistakes: [
      { wrong: 'Writing the polyfill as an arrow function.', right: 'Use `function`. An arrow function would not get the called function as `this`.' },
      { wrong: 'A fixed key such as `thisArg.fn`.', right: '`Symbol()`, so that no property is overwritten.' },
      { wrong: 'Forgetting to remove the property after an error.', right: '`delete` in `finally`.' },
      { wrong: '`bind` that calls the function.', right: 'It returns a new function and calls nothing.' },
      { wrong: 'Forgetting the return value.', right: '`return` in both the outer and the inner function.' }
    ],
    say: [
      'A normal function gets this from its call site. So for call I attach the function to the target object under a unique symbol key, invoke it as a method, and delete the key in a finally block.',
      'Null and undefined become globalThis, and primitives are boxed with Object. In strict mode the native version passes them through unchanged, and that is something a polyfill cannot reproduce.',
      'Apply is the same with an array of arguments. Bind returns a closure over the function, this and the first arguments. If new.target is set, it was called with new, so I construct the original function and ignore the bound this.'
    ],
    follow: [
      ['Why can a bound function not be bound again?', 'The second `bind` fixes the `this` of the wrapper, and the wrapper ignores it. It always uses the value from its closure. The additional arguments of the second `bind` do count.'],
      ['What is the difference between `bind` and an arrow function wrapper?', '`() => user.hi()` looks up `user.hi` at each call, so it sees a method that was replaced later. `user.hi.bind(user)` keeps the function that it had at the time of binding.'],
      ['Why do React class components bind methods in the constructor?', 'React calls the handler as a bare function, so the method would lose its `this`. Binding once in the constructor also keeps the same reference in every render.'],
      ['How would you test this?', 'With pairs: the same call with the built-in method and with mine, for objects, `null`, numbers, functions that throw, and `new`. The results must be equal, and the object must have the same keys as before.']
    ],
    quiz: [
      ['What does `this` mean inside `myCall`?', 'The function on which `myCall` was called.'],
      ['Why is the key a `Symbol`?', 'It is unique, so it cannot overwrite a property.'],
      ['What does `apply` do differently from `call`?', 'It takes the arguments as one array.'],
      ['Where does `bind` keep its values?', 'In the closure of the returned function.'],
      ['When is `new.target` not `undefined`?', 'When the function was called with `new`.'],
      ['Does `call` change the `this` of an arrow function?', 'No.']
    ],
    takeaways: [
      'Make the function a method, call it, remove it.',
      '`Symbol` as the key, `finally` for the removal.',
      '`null` becomes `globalThis`, primitives are boxed.',
      '`bind` is a closure.',
      '`new` wins over a bound `this`.'
    ],
    figures: [
      { id: 'closure', viewBox: '0 0 360 150', title: 'What a bound function remembers', desc: 'bound keeps fn, thisArg and first arguments. A call adds the rest and runs fn.', caption: 'The three values on the left are fixed when `bind` is called.',
        svg: `${B(4, 8, 110, 36, 'f-green', 'fn')}${B(4, 54, 110, 36, 'f-green', 'thisArg')}${B(4, 100, 110, 36, 'f-green', 'first: 200')}${A('M116 26 L150 58')}${A('M116 72 H150')}${A('M116 118 L150 86')}${B(154, 46, 88, 52, 'f-blue', 'bound', '(0.5)')}${A('M244 72 H262')}${B(264, 46, 92, 52, 'f-yellow', 'fn runs', '200, 0.5')}` }
    ],
    steppers: [
      { id: 'borrow', viewBox: '0 0 360 130', title: 'myCall in four steps', desc: 'The object gets the function under a symbol key, it is called with a dot, and the key is removed.',
        svg: frames([['name: Asha', 0, 'The object asha has a name. The function hi stands alone.'], ['name, [key]: hi', 0, 'hi is stored on the object under a unique key.'], ['name, [key]: hi', 1, 'asha[key]("Hello") is a method call, so this is asha.'], ['name: Asha', 1, 'The key is deleted. The object looks as before, and the result is returned.']].map(([s, r, t]) => [t, `${B(20, 24, 190, 60, 'f-blue', 'asha', s)}${r ? B(230, 24, 116, 60, 'f-green', 'result', 'Hello, Asha') : B(230, 24, 116, 60, 'f-grey', 'hi', 'function')}`])) }
    ],
    demos: [],
    prereqs: [['this-rules', 'where `this` comes from'], ['closures', 'what the returned function remembers'], ['prototypes-classes', 'methods on a prototype']],
    related: ['this-rules', 'output-this-prototypes', 'new-instanceof-polyfills', 'curry-compose-pipe', 'debounce'],
    staff: ['Name the differences to the built-in version yourself, before you are asked.', 'Say that you would not change a built-in prototype in a product.', 'Write the tests first: they show that you know the edge cases.'],
    sources: [
      ['MDN: Function.prototype.call()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/call'],
      ['MDN: Function.prototype.bind()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind'],
      ['MDN: new.target', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new.target'],
      ['ECMAScript: Function.prototype.bind', 'https://tc39.es/ecma262/#sec-function.prototype.bind']
    ],
    portal: { good: ['`call`: attach the function to `Object(thisArg)` (or `globalThis`) under a `Symbol`, invoke it as a method, delete the key in `finally`. `apply` is the same with an array.', '`bind` returns a closure over the function, `this` and the first arguments; with `new.target` it constructs the original and ignores the bound `this`.'], code: { lang: 'js', tags: ['this', 'polyfill'], src: 'Function.prototype.myCall = function (thisArg, ...args) {\n  const target = thisArg == null ? globalThis : Object(thisArg);\n  const key = Symbol();\n  target[key] = this;\n  try { return target[key](...args); } finally { delete target[key]; }\n};\nFunction.prototype.myBind = function (thisArg, ...first) {\n  const fn = this;\n  return function (...rest) {\n    return new.target ? new fn(...first, ...rest) : fn.myCall(thisArg, ...first, ...rest);\n  };\n};' } }
  });
})();
