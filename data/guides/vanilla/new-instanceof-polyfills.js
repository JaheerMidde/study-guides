(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('new-instanceof-polyfills', {
    schema: 3,
    id: 'new-instanceof-polyfills',
    track: 'vanilla',
    order: 12,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Write new, instanceof and Object.create yourself',
    concepts: ['javascript', 'prototypes', 'new', 'polyfill', 'coding round'],
    build: { time: '25 min', needs: ['`create(Constructor, ...args)` does what `new` does', 'A constructor that returns an object is handled', '`isInstance(value, Constructor)` walks the prototype chain', '`objectCreate(proto)` without `Object.create`'], hints: ['`new` does four things: create an object, link its prototype, run the function with this object as `this`, return the object.', 'If the constructor returns an object or a function, this one is the result.', 'For `instanceof`, follow `Object.getPrototypeOf` until you find `Constructor.prototype` or reach `null`.'] },
    goal: 'After this guide you can rebuild `new`, `instanceof` and `Object.create`, and explain how objects are linked in JavaScript.',
    ask: ['What are the **four steps** of `new`?', 'What if the constructor **returns** something?', 'How does `instanceof` find its answer?', 'What about **primitives**, and objects without a prototype?'],
    plain: 'What really happens when you write `new User("Asha")`? And how does JavaScript know that the result is a `User`? The best proof that you understand it is to write both yourself.',
    start: {
      know: 'You know constructor functions, classes and prototypes.',
      need: 'Keep two things apart. `User.prototype` is an ordinary object that belongs to the **function**. The hidden link of an **object** points to it. `new` creates this link, and `instanceof` follows it.'
    },
    words: [
      ['Constructor', 'A function that sets up a new object, and is called with `new`.'], ['Prototype', 'The object to which another object is linked. Missing properties are searched there.'], ['Prototype chain', 'The links from object to object, up to `null`.'], ['Object.create', 'Creates an empty object with a prototype of your choice.'], ['instanceof', 'Asks whether `Constructor.prototype` occurs in the prototype chain of a value.'], ['Reflect.construct', 'The built-in function that does what `new` does.'],
      ['Method lookup', 'The way in which JavaScript finds a property: first in the object, then up the chain.'],
      ['new.target', 'Inside a function: the constructor that was called with `new`, or `undefined`.']
    ],
    big: [
      { stepper: 'four' },
      { table: { title: 'Two properties that are often mixed up', head: ['What you write', 'What it is'], rows: [['`User.prototype`', 'the object that all users will be linked to'], ['`Object.getPrototypeOf(asha)`', 'the object that `asha` **is** linked to'], ['`User.prototype.constructor`', 'points back to `User`'], ['`Object.getPrototypeOf(User)`', '`Function.prototype`, because `User` itself is a function']] } }
    ],
    lesson: [
      {
        title: 'The four steps of new',
        body: [
        { word: ['Constructor', 'It returns nothing itself. It only fills `this`.'] },
        { word: ['Object.create', '`Object.create(proto)` does the first two steps at once: a new object, linked to `proto`.'] },
        { lines: { title: 'new as a function', lang: 'js', rows: [
          ['function create(Constructor, ...args) {', 'The function and its arguments. We write `create(User, "Asha")`.'],
          ['  const obj = Object.create(Constructor.prototype);', '**Steps 1 and 2:** a new object, linked to `User.prototype`.'],
          ['  Constructor.apply(obj, args);', '**Step 3:** run the function. `this` is the new object.'],
          ['  return obj;', '**Step 4:** return it.']
        ] } },
        { play: { id: 'first', title: 'Try it: create instead of new', task: 'Add a method `bye` to `User.prototype` **after** `asha` was created. Does `asha` have it?', js: 'function create(Constructor, ...args) {\n  const obj = Object.create(Constructor.prototype);\n  Constructor.apply(obj, args);\n  return obj;\n}\nfunction User(name) { this.name = name; }\nUser.prototype.hi = function () { return \'Hi, \' + this.name; };\n\nconst asha = create(User, \'Asha\');\nconsole.log(asha.hi());\nconsole.log(Object.keys(asha), asha.constructor === User);' } },
        { think: { q: 'Where does `asha.constructor` come from? It is not in the keys.', a: 'From the prototype. Every function gets a `prototype` object with a property `constructor` that points back to the function. `asha` has no own `constructor`, so the search goes on along the chain.' } }
        ]
      },
      {
        title: 'What does the link do? Finding a method',
        body: [
          'Step 2 links the new object to `Constructor.prototype`. Why is this link so important? Look at what happens when you write `asha.hello()`:',
          { ordered: ['Does `asha` itself have a property `hello`? No.', 'Go to the object that `asha` is linked to, `User.prototype`. Is it there? Yes, take it.', 'If not, go one further, to `Object.prototype`. After that comes `null`, and the answer is `undefined`.'] },
          { word: ['Method lookup', 'JavaScript walks up the links until it finds the name. It does this at **every** access. So methods exist only once, no matter how many objects there are.'] },
          { play: { id: 'lookup', title: 'Try it: walk by hand', task: 'Give `asha` a property `hello` of her own. Which one is found now?', js: "function User(name) { this.name = name; }\nUser.prototype.hello = function () { return 'I am ' + this.name; };\nconst asha = new User('Asha'), ravi = new User('Ravi');\nfunction find(obj, key) {\n  let at = obj, steps = 0;\n  while (at !== null) {\n    if (Object.hasOwn(at, key)) return `${key}: found after ${steps} step(s)`;\n    at = Object.getPrototypeOf(at); steps++;\n  }\n  return `${key}: not found after ${steps} steps`;\n}\nfor (const key of ['name', 'hello', 'toString', 'age']) console.log(find(asha, key));\nconsole.log('one function for both:', asha.hello === ravi.hello, '|', asha.hello(), '|', ravi.hello());" } },
          'There is one function `hello`, and it still says two different names. That is because of `this`: it is the object **before the dot**, `asha` or `ravi`, and not the place where the function was found.',
          'Writing works differently from reading. `asha.hello = …` never changes the prototype. It creates a property on `asha`, which then covers the one above.',
          { think: { q: 'You write `this.hello = function () { … }` in the constructor instead. What is the difference?', a: 'Each object gets a function of its own. With 10,000 users there are 10,000 functions. On the prototype there is one.' } }
        ]
      },
      {
        title: 'A constructor that returns something',
        body: [
        'There is a special rule. If the constructor returns an **object**, `new` gives you this object, and the new one is dropped. Any other return value is ignored.',
        { lines: { title: 'The missing check', lang: 'js', rows: [
          ['const result = Constructor.apply(obj, args);', 'Keep what the function returns.'],
          ["const isObject = result !== null && typeof result === 'object';", '`typeof null` is also "object", so exclude it.'],
          ["return isObject || typeof result === 'function' ? result : obj;", 'Functions are objects too. Otherwise return the new object.']
        ] } },
        { think: { q: 'Where is this rule useful?', a: 'For a singleton or a cache: the constructor returns an object that exists already. It is rare, and it surprises readers. A normal function with a clear name is better. But interviewers like to ask about it, because many solutions forget it.' } }
        ]
      },
      {
        title: 'instanceof walks the chain',
        body: [
        { word: ['Prototype', '`Object.getPrototypeOf(value)` gives the next object of the chain.'] },
        { word: ['Prototype chain', 'It always ends with `null`, so the loop ends for sure.'] },
        { word: ['instanceof', 'It does not ask who created the object. It only compares objects in the chain with `Constructor.prototype`.'] },
        { play: { id: 'inst', title: 'Try it: isInstance', task: 'Which objects are compared for `isInstance([], Object)`? Print `proto` in the loop.', js: 'function isInstance(value, Constructor) {\n  const isObject = value !== null && (typeof value === \'object\' || typeof value === \'function\');\n  if (!isObject) return false;\n  let proto = Object.getPrototypeOf(value);\n  while (proto !== null) {\n    if (proto === Constructor.prototype) return true;\n    proto = Object.getPrototypeOf(proto);\n  }\n  return false;\n}\nclass Animal {}\nclass Dog extends Animal {}\nconst rex = new Dog();\nconsole.log(isInstance(rex, Dog), isInstance(rex, Animal), isInstance(rex, Object));\nconsole.log(isInstance([], Array), isInstance({}, Array));\nconsole.log(isInstance(\'text\', String), isInstance(Object.create(null), Object));' } },
        { think: { q: 'Why is `"text" instanceof String` false?', a: 'A string value is a primitive. It has no prototype chain of its own. JavaScript wraps it in an object only for a moment when you read a property such as `length`. Use `typeof x === "string"` for primitives.' } }
        ]
      },
      {
        title: 'Object.create without Object.create',
        body: [
        'The interviewer may forbid `Object.create` as well. There are two ways:',
        { lines: { title: 'Two ways to link an object', lang: 'js', rows: [
          ['function objectCreate(proto) {', 'The old way, from before 2009.'],
          ['  function Empty() {}', 'A constructor that does nothing.'],
          ['  Empty.prototype = proto;', 'Its objects shall be linked to `proto`.'],
          ['  return new Empty();', 'An empty object with the right link. It cannot create an object without a prototype.'],
          ['Object.setPrototypeOf({}, proto)', 'The short way. It also accepts `null`. It changes an object that exists already, and engines optimise such objects less well.']
        ] } },
        { think: { q: 'What happens with `Object.create(null)` and `instanceof Object`?', a: 'The object has no prototype, so its chain is empty, and the result is false. It also has no `toString`. People used it as a safe dictionary. Today a `Map` is usually better.' } }
        ]
      },
      {
        title: 'What a class does differently',
        body: [
        '`create(Dog)` fails if `Dog` is a class: "Class constructor Dog cannot be invoked without \'new\'". A class refuses a normal call, and `apply` is one.',
        { word: ['Reflect.construct', '`Reflect.construct(Dog, args)` is the way out. It runs the real construction, as `new` does, and also works for classes.'] },
        { play: { id: 'cls', title: 'Try it: classes', task: 'Replace `Reflect.construct` by our `create` from step 1. Which message do you get?', js: 'class Dog {\n  constructor(name) { this.name = name; }\n}\ntry { Dog.apply({}, [\'Rex\']); } catch (error) { console.log(error.name); }\nconst rex = Reflect.construct(Dog, [\'Rex\']);\nconsole.log(rex.name, rex instanceof Dog);' } },
        { think: { q: 'Why does a class refuse a normal call?', a: 'A forgotten `new` was a common mistake with constructor functions: `this` became the global object, and properties landed on `window`. The language prevents it for classes. For functions you can check it yourself with `if (!new.target) throw …`.' } }
        ]
      },
      {
        title: 'Forgetting new',
        body: [
          "What happens if someone writes `User('Asha')` without `new`? None of the four steps happens. `this` is then not a new object:",
          { table: { title: 'Without `new`', head: ['Code', '`this` is', 'Result'], rows: [
            ['ordinary script', '`window`', 'a global variable `name` appears, and the result is `undefined`'],
            ['strict mode, modules', '`undefined`', '"Cannot set properties of undefined"'],
            ['class', '(is not run at all)', "\"Class constructor cannot be invoked without 'new'\""]
          ] } },
          'The second and third are better, because you notice the mistake at once. How can a function find out whether it was called with `new`?',
          { word: ['new.target', 'With `new User()` it is `User`. In a normal call it is `undefined`.'] },
          { play: { id: 'target', title: 'Try it: protect a constructor', task: 'Remove the first line of `User`. What does the second call give now?', js: "function User(name) {\n  'use strict';\n  if (!new.target) return new User(name);        // called without new: do it properly\n  this.name = name;\n}\nconsole.log(new User('Asha'));\nconsole.log(User('Ravi'));\nfunction Shape() { if (new.target === Shape) throw new TypeError('Shape is only a base. Use Circle.'); }\nclass Circle { }\ntry { new Shape(); } catch (e) { console.log(e.message); }" } },
          'With `new.target` you can also build an "abstract" base: a class that nobody may create directly, only through a child class. In TypeScript there is a word for this, `abstract`. In JavaScript you check it yourself.',
          'And our `create` function? It calls the constructor with `apply`, so `new.target` is `undefined` inside. `Reflect.construct(User, args)` sets it correctly. This is one more reason why the real `new` cannot be copied completely by hand. Say this in the interview: it shows that you know the limit of your own solution.',
          { think: { q: 'How does an old library behave the same with and without `new`, for example `Date` or `Array`?', a: '`Array(3)` and `new Array(3)` give the same. `Date()` without `new` gives a **text** instead of an object. So always write `new`.' } }
        ]
      }
    ],
    after: [{ figure: 'links' }],
    deeper: [
      { title: 'Symbol.hasInstance', body: [
        'The real `instanceof` first looks for a method `Constructor[Symbol.hasInstance]`. A class can define it and answer in its own way: `static [Symbol.hasInstance](x) { return x % 2 === 0; }`. If there is none, the walk along the chain happens. The built-in one also looks through bound functions.'
      ] },
      { title: 'instanceof and iframes', body: [
        'Each iframe has its own `Array` with its own prototype. So an array from an iframe is not an `instanceof Array` in your page. `Array.isArray` works across windows, because it checks an internal mark and not the chain.'
      ] },
      { title: 'What extends really links', body: [
        '`class Dog extends Animal` creates two links. `Dog.prototype` is linked to `Animal.prototype`, so that objects inherit methods. `Dog` itself is linked to `Animal`, so that static methods are inherited too. With functions you had to write the first link yourself: `Dog.prototype = Object.create(Animal.prototype)`.'
      ] },
      { title: 'Who creates the object in a subclass', body: [
        'With constructor functions, the object is created first and then passed up. With classes it is the other way round: the base class creates the object, and `super()` returns it. That is why `this` cannot be used before `super()`. It also lets you extend `Array` and `Error` properly.'
      ] }
    ],
    walk: [
      'All three together, with every special case:',
      { code: { label: 'objects.js', lang: 'js', src: 'const isObject = v => v !== null && (typeof v === \'object\' || typeof v === \'function\');\n\nfunction create(Constructor, ...args) {\n  if (typeof Constructor !== \'function\') throw new TypeError(\'not a constructor\');\n  const proto = isObject(Constructor.prototype) ? Constructor.prototype : Object.prototype;\n  const obj = Object.create(proto);\n  const result = Constructor.apply(obj, args);\n  return isObject(result) ? result : obj;\n}\n\nfunction isInstance(value, Constructor) {\n  if (typeof Constructor !== \'function\') throw new TypeError(\'right side is not callable\');\n  if (!isObject(value)) return false;\n  for (let p = Object.getPrototypeOf(value); p !== null; p = Object.getPrototypeOf(p)) {\n    if (p === Constructor.prototype) return true;\n  }\n  return false;\n}', notes: ['**`isObject`** is used twice: for the return value and for the left side of `instanceof`.', '**`Object.prototype`** is the fallback if somebody has set `Constructor.prototype` to a primitive. The real `new` does the same.', '**The `for` loop** starts at the first link and goes on until `null`. The value itself is not compared.'] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `create`. The last test checks a constructor that returns an object.', js: 'function create(Constructor, ...args) {\n\n}\n\nfunction Point(x) { this.x = x; }\nPoint.prototype.double = function () { return this.x * 2; };\nfunction Odd() { this.a = 1; return { a: 2 }; }\nfunction Num() { this.a = 1; return 5; }\n\nconst tests = [\n  () => create(Point, 4).x === 4,\n  () => create(Point, 4).double() === 8,\n  () => create(Point, 4) instanceof Point,\n  () => create(Num).a === 1,\n  () => create(Odd).a === 2\n];\ntests.forEach((t, i) => { let ok; try { ok = t(); } catch { ok = false; } console.log(i + 1, ok ? \'ok\' : \'not yet\'); });', solution: 'function create(Constructor, ...args) {\n  const obj = Object.create(Constructor.prototype);\n  const result = Constructor.apply(obj, args);\n  return result !== null && (typeof result === \'object\' || typeof result === \'function\') ? result : obj;\n}\n\nfunction Point(x) { this.x = x; }\nPoint.prototype.double = function () { return this.x * 2; };\nfunction Odd() { this.a = 1; return { a: 2 }; }\nfunction Num() { this.a = 1; return 5; }\n\nconst tests = [\n  () => create(Point, 4).x === 4,\n  () => create(Point, 4).double() === 8,\n  () => create(Point, 4) instanceof Point,\n  () => create(Num).a === 1,\n  () => create(Odd).a === 2\n];\ntests.forEach((t, i) => { let ok; try { ok = t(); } catch { ok = false; } console.log(i + 1, ok ? \'ok\' : \'not yet\'); });' } }
    ],
    mistakes: [
      { wrong: 'Copying the methods from the prototype to the new object.', right: 'Link the object to the prototype. The methods exist only once.' },
      { wrong: 'Ignoring the return value of the constructor.', right: 'If it is an object, it is the result.' },
      { wrong: 'Forgetting that `typeof null` is "object".', right: 'Check `value !== null` first.' },
      { wrong: 'Comparing `value.constructor === Constructor` for `instanceof`.', right: 'Walk the chain. `constructor` finds no parent classes and can be overwritten.' },
      { wrong: 'Putting methods into the constructor with `this.hello = …`.', right: 'Each object then gets its own copy. Put them on the prototype, or write a class.' }
    ],
    say: [
      'New does four things: it creates an object, links it to the constructor’s prototype, runs the constructor with this set to that object, and returns it. If the constructor returns an object itself, that one wins.',
      'Instanceof walks the prototype chain of the left side and compares each link with the prototype property of the constructor. Primitives are always false.',
      'I would mention two limits: a class cannot be invoked with apply, so there I use Reflect.construct, and instanceof fails across iframes, where Array.isArray still works.'
    ],
    follow: [
      ['What happens if somebody forgets `new` with a constructor function?', 'It is a normal call. In strict mode `this` is `undefined`, and the first assignment throws. Without strict mode the properties land on `window`. A class always throws, so I prefer classes.'],
      ['Can `instanceof` give a different answer later?', 'Yes. If somebody assigns a new object to `Constructor.prototype`, old objects still point to the previous one and are no longer instances.'],
      ['How do you check a type without `instanceof`?', '`typeof` for primitives, `Array.isArray` for arrays. For my own data I check the shape or a `type` field, because objects from a server have no class anyway.'],
      ['What is the difference between `Object.create(proto)` and `{ __proto__: proto }`?', 'Both create a linked object. `Object.create` also accepts property descriptors as a second argument. `__proto__` in a literal is standard, but fewer people know it.'],
      ['How does JavaScript find a method?', 'First in the object itself, then in the object it is linked to, and so on until `null`. `this` stays the object before the dot.'],
      ['What is `new.target`?', 'The constructor that was called with `new`. In a normal call it is `undefined`. So a function can find out how it was called.']
    ],
    quiz: [
      ['To what is a new object linked?', 'To `Constructor.prototype`.'],
      ['`function F() { return 7; }`. What is `new F()`?', 'The new empty object. The 7 is ignored.'],
      ['Where does the prototype chain end?', 'At `null`, usually after `Object.prototype`.'],
      ['Why does `Dog.apply(obj)` fail for a class?', 'A class can only be called with `new`.'],
      ['Which check for arrays works across iframes?', '`Array.isArray`.'],
      ['Does `asha.hello = fn` change `User.prototype`?', 'No. It creates a property on `asha`, which covers the one on the prototype.']
    ],
    takeaways: [
      'Create, link, run, return.',
      'A returned object replaces the new one.',
      '`instanceof` compares links, not creators.',
      'Primitives are never instances.',
      'Classes need `new` or `Reflect.construct`.'
    ],
    figures: [
      { id: 'links', viewBox: '0 0 360 190', title: 'Who is linked to whom', desc: 'rex links to Dog.prototype, which links to Animal.prototype, then Object.prototype, then null. Dog has a property prototype pointing to Dog.prototype.', caption: '`rex instanceof Animal` follows the arrows downwards until it finds `Animal.prototype`.',
        svg: `${B(130, 4, 140, 34, 'f-blue', 'rex')}${A('M200 40 V52')}${B(130, 54, 140, 34, 'f-green', 'Dog.prototype')}${A('M200 90 V102')}${B(130, 104, 140, 34, 'f-green', 'Animal.prototype')}${A('M200 140 V152')}${B(130, 154, 140, 34, 'f-grey', 'Object.prototype')}${B(4, 54, 84, 34, 'f-yellow', 'Dog')}${A('M90 71 H126')}${B(4, 104, 84, 34, 'f-yellow', 'Animal')}${A('M90 121 H126')}${A('M272 171 H300')}${T(328, 176, 'null', 'd-text d-mid')}` }
    ],
    steppers: [
      { id: 'four', viewBox: '0 0 360 140', title: 'new User("Asha") in four steps', desc: 'Create an empty object, link it, run the constructor, return the object.',
        svg: frames([['{ }', 0, 'Step 1: a new empty object.'], ['{ }', 1, 'Step 2: it is linked to User.prototype. Now it can use the method hi.'], ['name: Asha', 1, 'Step 3: User runs with this as the new object, and fills it.'], ['name: Asha', 2, 'Step 4: the object is returned, and asha points to it.']].map(([s, l, t]) => [t, `${B(100, 20, 120, 52, 'f-blue', 'object', s)}${l ? A('M222 46 H246') + B(250, 20, 106, 52, 'f-green', 'prototype', 'hi()') : ''}${l > 1 ? B(4, 20, 64, 52, 'f-yellow', 'asha') + A('M70 46 H96') : ''}`])) }
    ],
    demos: [],
    prereqs: [['prototypes-classes', 'prototypes and classes'], ['call-apply-bind-polyfills', 'running a function with a given `this`']],
    related: ['prototypes-classes', 'output-this-prototypes', 'call-apply-bind-polyfills', 'deep-clone-full'],
    staff: ['Draw the links before you write code.', 'Say why you prefer composition and plain objects in most frontend code.', 'Know the cost of `Object.setPrototypeOf` on hot objects.'],
    sources: [
      ['MDN: new operator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new'],
      ['MDN: instanceof', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof'],
      ['MDN: Object.create()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create'],
      ['MDN: Reflect.construct()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/construct']
    ],
    portal: { good: ['`new`: create an object linked to `Constructor.prototype`, run the constructor with it as `this`, return it, unless the constructor returned an object.', '`instanceof` walks the prototype chain and compares each link with `Constructor.prototype`; primitives are false. Classes need `Reflect.construct`.'], code: { lang: 'js', tags: ['prototypes', 'polyfill'], src: 'function create(Constructor, ...args) {\n  const obj = Object.create(Constructor.prototype);\n  const result = Constructor.apply(obj, args);\n  return Object(result) === result ? result : obj;\n}\nfunction isInstance(value, Constructor) {\n  if (Object(value) !== value) return false;\n  for (let p = Object.getPrototypeOf(value); p; p = Object.getPrototypeOf(p))\n    if (p === Constructor.prototype) return true;\n  return false;\n}' } }
  });
})();
