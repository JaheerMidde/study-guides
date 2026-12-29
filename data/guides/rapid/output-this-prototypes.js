(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('output-this-prototypes', {
    schema: 3,
    id: 'output-this-prototypes',
    track: 'rapid',
    order: 7,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Output questions 2: this, new and prototypes (12 snippets)',
    concepts: ['javascript', 'this', 'prototypes', 'classes', 'output questions'],
    goal: 'After this guide you can predict 12 snippets about `this`, `new`, `bind` and prototypes, and say which rule sets `this` in each call.',
    ask: ['How is this function **called**: with a dot, bare, with `new`, or with `call`?', 'Is it an **arrow function**?', 'Is the property on the object **itself** or on its **prototype**?', 'Is the prototype **shared** by several objects?'],
    plain: 'The same function prints something different, depending on how it is called. And a property appears on an object although nobody put it there. How do I know the result without running the code?',
    start: {
      know: 'You know objects, methods, classes, and the four rules for `this`.',
      need: 'For `this`, look at the **call** and not at the function. For a property, look at the object first, and then follow its prototype. With these two habits you can solve all 12.'
    },
    words: [
      ['this', 'A value that a normal function gets at each call. The form of the call decides what it is.'], ['Strict mode', 'Stricter rules. A bare call then has `this` as `undefined`. It is always on in modules and classes.'], ['Arrow function', 'Has no `this` of its own. It uses the `this` of the scope around it.'], ['Prototype', 'The object in which JavaScript goes on searching if a property is missing.'], ['Prototype chain', 'The whole way: object, its prototype, the prototype of that one, and so on until `null`.'], ['Own property', 'A property that is stored on the object itself.'], ['Constructor', 'A function that is called with `new` to create an object.']
    ],
    big: [
      'Two lookups are behind all questions here. The first one finds `this`:',
      { figure: 'rules' },
      'The second one finds a property: own properties first, then along the prototype chain. **Writing** is different from reading. An assignment `obj.x = 1` normally creates an own property and leaves the prototype alone.'
    ],
    lesson: [
      { title: 'With a dot, and without', body: [
        { word: ['this', 'In `shop.hello()`, `this` is what stands to the left of the dot. In a bare `hello()` nothing stands there.'] },
        { word: ['Strict mode', 'In a bare call, `this` is `undefined` in strict mode. Without it, `this` is the global object, in a browser `window`.'] },
        { play: { id: 'q1', title: 'Question 1', task: 'It is the same function three times. What stands to the left of the dot?', js: '\'use strict\';\nconst user = {\n  name: \'Asha\',\n  hi() { return this === undefined ? \'no this\' : this.name; }\n};\nconst hi = user.hi;\nconst other = { name: \'Ravi\', hi };\nconsole.log(user.hi());\nconsole.log(hi());\nconsole.log(other.hi());' } },
        { think: { q: 'Does `const hi = user.hi` remember `user`?', a: 'No. `user.hi` only reads a function out of the object. A function does not know in which object it was stored. The connection exists only in the call `user.hi()`.' } },
        { play: { id: 'q2', title: 'Question 2', task: 'Two dots in one call. Which object is `this`?', js: 'const app = {\n  name: \'app\',\n  page: { name: \'page\', show() { return this.name; } }\n};\nconsole.log(app.page.show());\nconsole.log((app.page.show)());\nconsole.log((0, app.page.show).name);' } },
        { think: { q: 'Would `(0, app.page.show)()` also print "page"?', a: 'No. The comma operator returns only the function value, without the object in front of it. So the call is a bare one. Round brackets alone, as in line 2, change nothing.' } }
      ] },
      { title: 'Arrow functions', body: [
        { word: ['Arrow function', 'When it reads `this`, JavaScript looks in the scope around it, as with any other variable. The call has no influence.'] },
        { play: { id: 'q3', title: 'Question 3', task: 'One callback is an arrow function and the other is not. Which one still finds the prefix?', js: '\'use strict\';\nconst list = {\n  prefix: \'#\',\n  items: [\'a\', \'b\'],\n  arrow() { return this.items.map(x => this.prefix + x); },\n  normal() { return this.items.map(function (x) { return this === undefined ? x : this.prefix + x; }); }\n};\nconsole.log(list.arrow());\nconsole.log(list.normal());' } },
        { think: { q: 'Who calls the function that you give to `map`?', a: '`map` itself, as a bare call `callback(x, i, array)`. A normal function therefore gets `undefined` in strict mode. The arrow function uses the `this` of the method `arrow`, and that one was called as `list.arrow()`.' } },
        { play: { id: 'q4', title: 'Question 4', task: 'Here the **method itself** is an arrow function. What is around it?', js: 'const box = {\n  size: 3,\n  bad: () => typeof this.size,\n  good() { return typeof this.size; }\n};\nconsole.log(box.bad());\nconsole.log(box.good());' } },
        { think: { q: 'The arrow stands inside the braces of `box`. Why does it not use `box`?', a: 'The braces of an object literal are not a scope. The scope around the arrow is the script, and there `this` is `window`. `window.size` does not exist, so `typeof` gives "undefined". For methods, use the short form `good() {}`.' } }
      ] },
      { title: 'call, apply and bind', body: [
        '`call` and `apply` run the function at once with the `this` that you give. `bind` returns a **new** function in which `this` is fixed.',
        { play: { id: 'q5', title: 'Question 5', task: 'Can a bound function be bound again?', js: 'function who(greeting) { return greeting + \' \' + this.name; }\nconst a = { name: \'A\' }, b = { name: \'B\' };\nconst bound = who.bind(a, \'Hello\');\nconsole.log(bound());\nconsole.log(bound.call(b));\nconsole.log(bound.bind(b)());\nconsole.log({ name: \'C\', bound }.bound(\'Bye\'));' } },
        { think: { q: 'Why does "Bye" not appear in the last line?', a: '`bind` also fixed the first argument. Arguments of a later call come **after** the fixed ones, so "Bye" becomes the second argument. `who` has only one parameter and ignores it.' } },
        { play: { id: 'q6', title: 'Question 6', task: 'What does `call` do to an arrow function?', js: 'const outer = {\n  id: \'outer\',\n  make() { return () => this.id; }\n};\nconst arrow = outer.make();\nconsole.log(arrow());\nconsole.log(arrow.call({ id: \'other\' }));' } },
        { think: { q: 'Which call decided the `this` of the arrow function?', a: 'The call `outer.make()`. In this call, `this` was `outer`, and the arrow function closes over it. `call`, `apply` and `bind` cannot change it, because an arrow function has no `this` that could be set.' } }
      ] },
      { title: 'new', body: [
        { word: ['Constructor', '`new F()` does four things: it creates an empty object, sets its prototype to `F.prototype`, runs `F` with `this` as this object, and returns it.'] },
        { play: { id: 'q7', title: 'Question 7', task: 'Two constructors have a `return`. When does it count?', js: 'function One() { this.v = 1; return { v: \'object\' }; }\nfunction Two() { this.v = 2; return \'text\'; }\nconsole.log(new One().v);\nconsole.log(new Two().v);\nconsole.log(new One() instanceof One, new Two() instanceof Two);' } },
        { think: { q: 'Which rule does `new` follow for the return value?', a: 'If the function returns an **object**, `new` gives you that object, and the one that it had created is lost. Any other return value is ignored. So `new One()` is an ordinary object without the prototype of `One`.' } },
        { play: { id: 'q8', title: 'Question 8', task: 'A method is taken out of a class. Does the class help?', js: 'class Counter {\n  n = 0;\n  up() { return this === undefined ? \'lost\' : ++this.n; }\n  safe = () => ++this.n;\n}\nconst c = new Counter();\nconst { up, safe } = c;\nconsole.log(up());\nconsole.log(safe());\nconsole.log(c.n);' } },
        { think: { q: 'Why is `this` `undefined` in `up`, although the script has no `"use strict"`?', a: 'The code of a class is always in strict mode. `up` lies on the prototype and loses its object like any method. `safe` is a field: an arrow function that is created for each object, inside the constructor, where `this` is the new object.' } }
      ] },
      { title: 'The prototype chain', body: [
        { word: ['Prototype', 'Every object has a hidden link to another object. `Object.getPrototypeOf(obj)` shows it.'] },
        { word: ['Own property', '`Object.hasOwn(obj, key)` asks only the object itself. The operator `in` also asks the whole chain.'] },
        { stepper: 'write' },
        { play: { id: 'q9', title: 'Question 9', task: 'Where is `legs` read, and where is it written?', js: 'const animal = { legs: 4 };\nconst bird = Object.create(animal);\nconsole.log(bird.legs, Object.hasOwn(bird, \'legs\'), \'legs\' in bird);\nbird.legs = 2;\nconsole.log(bird.legs, animal.legs);\ndelete bird.legs;\nconsole.log(bird.legs);' } },
        { think: { q: 'Why does the 4 come back after `delete`?', a: '`bird.legs = 2` created an own property that hid the one of the prototype. `delete` removes only own properties. After that, the lookup goes on to `animal` again and finds 4.' } },
        { play: { id: 'q10', title: 'Question 10', task: 'One line assigns, the other one changes an array. Why is the result different?', js: 'function Cart() {}\nCart.prototype.items = [];\nCart.prototype.total = 0;\nconst a = new Cart(), b = new Cart();\na.items.push(\'pen\');\na.total = 5;\nconsole.log(b.items, b.total);' } },
        { think: { q: 'How should the constructor look?', a: '`function Cart() { this.items = []; this.total = 0; }`. Then each cart has its own array. `a.items.push` does not assign anything. It reads the array from the prototype and changes it, and all carts share this array.' } }
      ] },
      { title: 'Two harder ones', body: [
        { word: ['Prototype chain', 'The search ends at `null`. For a normal object the last stop before it is `Object.prototype`.'] },
        { play: { id: 'q11', title: 'Question 11', task: 'A subclass calls a method of the parent class. Which `name` is used?', js: 'class A {\n  constructor() { this.hello(); }\n  hello() { console.log(\'A\'); }\n}\nclass B extends A {\n  label = \'set\';\n  hello() { console.log(\'B\', this.label); }\n}\nconst b = new B();\nb.hello();' } },
        { think: { q: 'Why is `label` missing at the first call?', a: '`new B()` first runs the constructor of `A`. It calls `this.hello()`, and the lookup starts at the new object, so it finds the method of `B`. The fields of `B` are set only after the parent constructor has finished.' } },
        { play: { id: 'q12', title: 'Question 12', task: 'The prototype is replaced after the first object was created.', js: 'function Dog() {}\nDog.prototype.sound = \'wuff\';\nconst old = new Dog();\nDog.prototype = { sound: \'miau\' };\nconst young = new Dog();\nconsole.log(old.sound, young.sound);\nconsole.log(old instanceof Dog, young instanceof Dog);' } },
        { think: { q: 'What does `instanceof` check?', a: 'Whether the object in `Dog.prototype` **now** occurs in the prototype chain. `old` still points to the first object, which `Dog` no longer uses. So it is not an instance any more, although `new Dog()` created it.' } }
      ] }
    ],
    deeper: [
      { title: 'The order of the four rules', body: [
        'If several rules could apply, this order decides: `new` first, then `bind`, `call` and `apply`, then the object in front of the dot, then the bare call. An arrow function stands outside this list, because it has no `this`.',
        'You can test the first two: `new (who.bind(a))()` creates a new object and ignores `a`. But the arguments that `bind` fixed are still used.'
      ] },
      { title: 'Who calls your callback?', body: [
        '`addEventListener` calls a normal function with `this` as the element on which the listener was registered. `setTimeout` calls it with `this` as `window`, also in strict mode. `map` and `forEach` make a bare call, unless you give `thisArg`.'
      ] },
      { title: 'Setters change the rule for writing', body: [
        'An assignment creates an own property only if the chain has no setter with this name. If the prototype has `set total(v)`, then `obj.total = 5` runs the setter, with `this` as `obj`. A read-only property on the prototype also stops the assignment.'
      ] },
      { title: 'Why methods lie on the prototype', body: [
        'With 1,000 objects, a method on the prototype exists once. An arrow function as a class field exists 1,000 times. That is rarely a problem, but it explains why `safe` costs memory and why `super.safe()` does not work: a field is not on the prototype.'
      ] }
    ],
    walk: [
      'A mix. Write one line of output for each `console.log`:',
      { play: { id: 'mix', title: 'All together', task: 'For each line, name the rule: dot, bare, bind, new or arrow.', js: '\'use strict\';\nfunction Timer(name) {\n  this.name = name;\n  this.normal = function () { return this === undefined ? \'lost\' : this.name; };\n  this.arrow = () => this.name;\n}\nconst t = new Timer(\'first\');\nconst { normal, arrow } = t;\nconsole.log(t.normal(), t.arrow());\nconsole.log(normal(), arrow());\nconst copy = { name: \'copy\', normal, arrow };\nconsole.log(copy.normal(), copy.arrow());' } },
      { lines: { title: 'Line by line', lang: 'js', rows: [
        ["const t = new Timer('first');", '`new`: inside `Timer`, `this` is the new object.'],
        ['t.normal(), t.arrow()', 'With a dot: `t`. The arrow function uses the `this` of the constructor call, which is also `t`.'],
        ['normal(), arrow()', 'A bare call in strict mode: `undefined`. The arrow function is not affected.'],
        ['copy.normal(), copy.arrow()', 'With a dot: `copy`. The arrow function still belongs to `t`.']
      ] } }
    ],
    mistakes: [
      { wrong: '"`this` is the object in which the function is written."', right: 'The call decides. For an arrow function, the scope around it decides.' },
      { wrong: 'Using an arrow function as a method of an object literal.', right: 'Use the short form `name() {}`.' },
      { wrong: 'An array or object as a property on the prototype.', right: 'Create it in the constructor, so that each object has its own.' },
      { wrong: '"`return` in a constructor is always ignored."', right: 'If it returns an object, `new` gives you that object.' },
      { wrong: '"`bind` can be changed by a second `bind`."', right: 'The first `bind` stays.' }
    ],
    say: [
      'For this I look at the call site. New creates a fresh object, bind, call and apply set it explicitly, a call with a dot uses the object before the dot, and a bare call gives undefined in strict mode. Arrow functions take this from the enclosing scope.',
      'For a property I check the object itself first and then walk up the prototype chain. Reading goes up the chain, writing creates an own property on the object.',
      'So a mutable value on the prototype is shared by all instances. I create arrays and objects in the constructor.'
    ],
    follow: [
      ['How do you pass a method as a callback without losing `this`?', 'I wrap it: `() => user.hi()`. Or I use `user.hi.bind(user)`, or an arrow function as a class field. The wrapper has the advantage that it always calls the current method.'],
      ['What is the difference between `__proto__` and `prototype`?', '`prototype` is a property of a function. `new` uses it as the prototype of the objects that it creates. `__proto__` is an old way to read the prototype of any object. I use `Object.getPrototypeOf`.'],
      ['What does `Object.create(null)` give?', 'An object without a prototype. It has no `toString` and no `constructor`, so keys from users cannot clash with inherited names. A `Map` is usually the clearer choice.'],
      ['What is `this` at the top level?', 'In a classic script it is `window`. In a module it is `undefined`. In a CommonJS file in Node it is `module.exports`.']
    ],
    quiz: [
      ['What is `this` in `obj.a.b.f()`?', '`obj.a.b`, the object directly before the last dot.'],
      ['Can `call` change the `this` of an arrow function?', 'No. It has none of its own.'],
      ['What does `new F()` give if `F` returns the number 5?', 'The new object. Only a returned object replaces it.'],
      ['`child.x = 1`, and the prototype also has an `x`. What happens?', '`child` gets an own `x`. The prototype stays as it is.'],
      ['What does `"x" in obj` check that `Object.hasOwn` does not?', 'The whole prototype chain.'],
      ['When are the fields of a subclass set?', 'After the parent constructor has finished.']
    ],
    takeaways: [
      'Look at the call, not at the function.',
      'Order: `new`, `bind`, `call` and `apply`, dot, bare.',
      'Arrow functions use the `this` of the scope around them.',
      'Read along the chain, write on the object.',
      'Never keep arrays on a prototype.'
    ],
    figures: [
      { id: 'rules', viewBox: '0 0 360 250', title: 'How this is found', desc: 'Arrow function: this of the scope around. new: the new object. bind, call, apply: the given object. Dot: object before the dot. Bare: undefined in strict mode.', caption: 'Go from top to bottom. The first row that fits is the answer.',
        svg: `${[['arrow function?', 'this of the scope around it'], ['called with new?', 'the new object'], ['bind, call, apply?', 'the object you give'], ['with a dot?', 'the object before the dot'], ['bare call', 'undefined (strict mode)']].map(([a, b], i) => B(4, 6 + i * 48, 136, 40, 'f-yellow', a) + A(`M142 ${26 + i * 48} H158`) + B(162, 6 + i * 48, 194, 40, 'f-green', b)).join('')}` }
    ],
    steppers: [
      { id: 'write', viewBox: '0 0 360 150', title: 'Read along the chain, write on the object', desc: 'bird has no legs and reads 4 from animal. After writing, bird has its own legs 2. After delete, 4 is read again.',
        svg: frames([['', '4', 'bird has no legs of its own. Reading goes on to the prototype and finds 4.'], ['legs: 2', '2', 'bird.legs = 2 creates an own property. The prototype keeps its 4.'], ['', '4', 'delete removes the own property. Reading finds the 4 of the prototype again.']].map(([own, r, t]) => [t, `${B(14, 30, 130, 56, own ? 'f-green' : 'f-grey', 'bird', own || 'no own legs')}${A('M146 58 H206')}${T(176, 48, 'prototype', 'd-dim d-small d-mid')}${B(210, 30, 136, 56, own ? 'f-grey' : 'f-green', 'animal', 'legs: 4')}${T(180, 124, 'bird.legs is ' + r, 'd-bold d-mid')}`])) }
    ],
    demos: [],
    prereqs: [['this-rules', 'the four rules'], ['prototypes-classes', 'prototypes and classes'], ['output-scope-closures', 'the way to answer']],
    related: ['this-rules', 'prototypes-classes', 'js-output-prediction', 'output-scope-closures', 'output-types-equality', 'call-apply-bind-polyfills', 'new-instanceof-polyfills'],
    staff: ['Say which mode you assume, because a bare call differs.', 'Prefer functions and closures where nobody needs `this`.', 'Name the lint rule `no-invalid-this`, and TypeScript\'s `noImplicitThis`.'],
    sources: [
      ['MDN: this', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this'],
      ['MDN: new', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new'],
      ['MDN: Inheritance and the prototype chain', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain'],
      ['MDN: Function.prototype.bind()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind']
    ],
    portal: { good: ['The call site sets `this`: `new`, then `bind`, `call` or `apply`, then the object before the dot, then a bare call (`undefined` in strict mode). Arrow functions use the enclosing scope.', 'Reading goes up the prototype chain, writing creates an own property. A mutable value on the prototype is shared by all instances.'], code: { lang: 'js', tags: ['this', 'prototype', 'output'], src: 'const user = { name: \'Asha\', hi() { return this?.name; } };\nconst hi = user.hi;\nuser.hi();                 // \'Asha\': the object before the dot\nhi();                      // undefined in strict mode: bare call\nhi.call({ name: \'Ravi\' }); // \'Ravi\': given explicitly' } }
  });
})();
