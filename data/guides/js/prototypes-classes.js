(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('prototypes-classes', {
    schema: 3,
    id: 'prototypes-classes',
    track: 'js',
    order: 5,
    level: 'Easy',
    title: 'Prototypal inheritance and what the class keyword really creates',
    concepts: ['javascript', 'prototypes', 'classes', 'inheritance'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a class, explain how JavaScript finds a method, and say what `new` and `extends` do behind the scenes.',
    ask: ['How does JavaScript find a property that an object does **not have itself**?', 'What does **`new`** do, step by step, and what is the difference between `prototype` and `[[Prototype]]`?', 'What does **`class`** really create, and how is it different from a plain function?', 'When would you use **composition** instead of `extends`?'],
    plain: 'Why does an array have a method `map`, although I never wrote one?',
    start: {
      know: 'You know objects, and you know what `this` is in a method.',
      need: 'First learn to use classes. Then look at what is behind them. This guide goes in exactly this order.'
    },
    words: [
      ['Class', 'A plan for creating objects of the same kind.'], ['Instance', 'An object that was created from a class.'], ['Constructor', 'The function that sets up a new object.'], ['Prototype', 'Another object in which JavaScript looks when a property is missing.'], ['Prototype chain', 'The way from one prototype to the next.'], ['Inheritance', 'A class takes over the methods of another one.'], ['Private field', 'A field with `#` that only the class itself can use.'], ['Composition', 'Building an object from small parts, without inheritance.'],
      ['Static method', 'A method that belongs to the class itself and not to its instances.'],
      ['Setter', 'A method that runs when somebody assigns a value to a property.']
    ],
    big: [
      'You write `[1, 2].map(…)`. The array has the items 1 and 2, but where does `map` come from? JavaScript looks in the array and finds nothing. Then it looks in a **second object** that is connected to the array. There it finds `map`.',
      { figure: 'chain' },
      'This second object is called the **prototype**. All arrays share the same one. So `map` exists only once in memory, no matter how many arrays you have.',
      'Classes are a comfortable way to use exactly this mechanism for your own objects.'
    ],
    lesson: [
      {
        title: 'Writing a class',
        body: [
          { word: ['Class', 'By convention, its name begins with a capital letter.'] },
          { word: ['Instance', '`new User(\'Asha\')` creates one. You can create as many as you like.'] },
          { word: ['Constructor', 'It runs at `new` and stores the values in the new object.'] },
          { lines: { lang: 'js', rows: [
            ['class User {', 'The plan.'],
            ['  constructor(name) {', 'Gets the values from the brackets at `new`.'],
            ['    this.name = name;', '`this` is the new object.'],
            ['  }', 'The end of the constructor.'],
            ['  hello() {', 'A method for all users.'],
            ["    return 'I am ' + this.name;", 'Uses the values of this one user.'],
            ['  }', 'The end of the method.'],
            ['}', 'The end of the class.']
          ] } },
          { play: { id: 'class', title: 'Try it', task: 'Add a second user, and a method `rename(name)` that changes the name.', js: "class User {\n  constructor(name) {\n    this.name = name;\n  }\n  hello() {\n    return 'I am ' + this.name;\n  }\n}\n\nconst asha = new User('Asha');\nconsole.log(asha.hello());\nconsole.log(asha instanceof User);", solution: "class User {\n  constructor(name) {\n    this.name = name;\n  }\n  hello() {\n    return 'I am ' + this.name;\n  }\n  rename(name) {\n    this.name = name;\n  }\n}\n\nconst asha = new User('Asha');\nconst ravi = new User('Ravi');\nravi.rename('Meena');\n\nconsole.log(asha.hello());\nconsole.log(ravi.hello());" } },
          { think: { q: 'What happens if you forget `new` and write `User(\'Asha\')`?', a: 'An error. A class can only be called with `new`.' } }
        ]
      },
      {
        title: 'Where are the methods?',
        body: [
          'You created a hundred users. Does each of them have its own function `hello`? No. It is stored only once, in the prototype:',
          { word: ['Prototype', 'The object `User.prototype`. All instances of `User` are connected to it.'] },
          { play: { id: 'where', title: 'Try it', task: 'Guess the four results.', js: "class User {\n  constructor(name) { this.name = name; }\n  hello() { return 'I am ' + this.name; }\n}\n\nconst asha = new User('Asha');\nconst ravi = new User('Ravi');\n\nconsole.log(Object.hasOwn(asha, 'name'));\nconsole.log(Object.hasOwn(asha, 'hello'));\nconsole.log(asha.hello === ravi.hello);\nconsole.log(Object.getPrototypeOf(asha) === User.prototype);" } },
          '`name` belongs to the object itself. `hello` belongs to the prototype, and both users share it.',
          { word: ['Prototype chain', 'The prototype is an object too, so it can have a prototype of its own. JavaScript goes from one to the next until it finds the name, or until there is no more. Then you get `undefined`.'] },
          { think: { q: 'Where does `asha.toString()` come from? You never wrote it.', a: 'From `Object.prototype`. It stands at the end of the chain of nearly every object.' } }
        ]
      },
      {
        title: 'Reading goes up, writing stays',
        body: [
          'JavaScript searches the chain only when you **read**. When you **write**, the value is stored directly in the object:',
          { play: { id: 'write', title: 'Try it', task: 'Guess the three outputs. Does Ravi get the new role too?', js: "class User {}\nUser.prototype.role = 'guest';\n\nconst asha = new User();\nconst ravi = new User();\n\nasha.role = 'admin';\n\nconsole.log(asha.role);\nconsole.log(ravi.role);\n\ndelete asha.role;\nconsole.log(asha.role);" } },
          { stepper: 'search' },
          'Asha got a property of her own. It hides the one in the prototype. When it is deleted, the one from the prototype is visible again.',
          { think: { q: 'Why is it a bad idea to put an array into the prototype?', a: 'All instances share the same array. `asha.items.push(1)` reads the array and changes it, so Ravi sees the 1 too. Create arrays in the constructor.' } }
        ]
      },
      {
        title: 'What does new do?',
        body: [
          'Four things happen at `new User(\'Asha\')`. You should be able to list them in an interview:',
          { ordered: ['A new, empty object is created.', 'Its prototype is set to `User.prototype`.', 'The constructor runs, and `this` is the new object.', 'The new object is returned.'] },
          'Two names are easy to mix up here. `User.prototype` is a property of the **class**: the object with the methods. `[[Prototype]]` is the hidden connection of each **instance**. You read it with `Object.getPrototypeOf(asha)`.',
          { figure: 'names' },
          { think: { q: 'What if the constructor returns an object of its own with `return { … }`?', a: 'Then you get this object and not the new one. This is hardly ever useful, but it is asked in interviews.' } },
          'You really understand these steps when you write them yourself. This is a popular task:',
          { play: { id: 'mynew', title: 'Try it', task: 'Read the function and find the four steps. Then delete the line with `Object.create` and use `const obj = {};`. What is missing now?', js: "function User(name) {\n  this.name = name;\n}\nUser.prototype.hello = function () {\n  return 'I am ' + this.name;\n};\n\nfunction myNew(Class, ...args) {\n  const obj = Object.create(Class.prototype);\n  const result = Class.apply(obj, args);\n  const isObject = result !== null && typeof result === 'object';\n  return isObject ? result : obj;\n}\n\nconst asha = myNew(User, 'Asha');\nconsole.log(asha.hello?.());\nconsole.log(asha instanceof User);" } },
          '`Object.create(x)` makes an empty object whose prototype is `x`. That is step 1 and step 2 together. `apply` runs the constructor with `this = obj`. The last lines handle the rare case that the constructor returns an object itself.',
          'It works only with functions of the old kind. A `class` refuses to be called without the real `new`.'
        ]
      },
      {
        title: 'Inheritance with extends',
        body: [
          { word: ['Inheritance', 'An admin is a user with something more. So `Admin` takes everything from `User` and adds its own part.'] },
          { lines: { lang: 'js', rows: [
            ['class Admin extends User {', '`Admin` takes over the methods of `User`.'],
            ['  constructor(name, area) {', 'It needs one more value.'],
            ['    super(name);', 'Calls the constructor of `User`. This must come **before** the first `this`.'],
            ['    this.area = area;', 'Then its own value.'],
            ['  }', 'The end.'],
            ['  hello() {', 'The same name as in `User`. This one is found first.'],
            ["    return super.hello() + ', admin for ' + this.area;", '`super.hello()` calls the method of `User`.'],
            ['  }', 'The end.'],
            ['}', 'The end of the class.']
          ] } },
          { play: { id: 'extends', title: 'Try it', task: 'Run it. Then remove the line with `super(name)` and read the error.', js: "class User {\n  constructor(name) { this.name = name; }\n  hello() { return 'I am ' + this.name; }\n}\n\nclass Admin extends User {\n  constructor(name, area) {\n    super(name);\n    this.area = area;\n  }\n  hello() {\n    return super.hello() + ', admin for ' + this.area;\n  }\n}\n\nconst meena = new Admin('Meena', 'sales');\nconsole.log(meena.hello());\nconsole.log(meena instanceof User);" } },
          { think: { q: 'In which order does JavaScript look for `hello` in `meena`?', a: 'In the object itself, in `Admin.prototype`, in `User.prototype`, and then in `Object.prototype`. The first one that is found wins.' } }
        ]
      },
      {
        title: 'Private fields',
        body: [
          { word: ['Private field', 'It begins with `#`. Outside of the class, it is a syntax error to use it.'] },
          { play: { id: 'private', title: 'Try it', task: 'Run it. Then add `console.log(account.#balance);` as the last line. What happens?', js: "class Account {\n  #balance = 0;\n\n  add(amount) {\n    if (amount > 0) this.#balance += amount;\n  }\n  get balance() {\n    return this.#balance;\n  }\n}\n\nconst account = new Account();\naccount.add(50);\naccount.add(-500);\nconsole.log(account.balance);" } },
          '`get balance()` is a **getter**. You read it like a property, without brackets. There is no setter here, so nobody can change the balance from outside.',
          'In older code you see a name with an underscore, such as `_balance`. That is only a request: please do not touch. Nothing prevents it.',
          { think: { q: 'Why did nothing at all run after you added the line?', a: 'It is a syntax error. The browser finds it while reading the code, before the first line runs.' } },
          { word: ['Setter', '`set balance(value) { … }` runs at `account.balance = 5`. There you can check the value first.'] },
          'Getters and setters are methods too, so they stand in the prototype. A getter without a setter makes a property read-only: in strict mode, assigning to it is a `TypeError`.'
        ]
      },
      {
        title: 'Static methods: they belong to the class',
        body: [
          'Some functions have to do with users, but not with **one** user. For example: create a user from the data of the server. For whom would you call this method? There is no user yet.',
          { word: ['Static method', 'It is written with `static` and is called on the class: `User.fromJson(…)`. An instance does not have it.'] },
          { lines: { lang: 'js', rows: [
            ['class User {', 'The class.'],
            ['  static count = 0;', 'A static field. It exists once, not once per user.'],
            ['  constructor(name) {', 'Runs for each new user.'],
            ['    this.name = name;', 'Belongs to this user.'],
            ['    User.count++;', 'Belongs to the class. You use its name and not `this`.'],
            ['  }', 'The end of the constructor.'],
            ['  static fromJson(text) {', 'A second way to create a user.'],
            ['    return new this(JSON.parse(text).name);', 'In a static method, `this` is the **class**.'],
            ['  }', 'The end of the method.'],
            ['}', 'The end of the class.']
          ] } },
          { play: { id: 'static', title: 'Try it', task: 'Guess the three outputs. Then call `ravi.fromJson` and read the error.', js: "class User {\n  static count = 0;\n  constructor(name) {\n    this.name = name;\n    User.count++;\n  }\n  static fromJson(text) {\n    return new this(JSON.parse(text).name);\n  }\n}\n\nconst asha = new User('Asha');\nconst ravi = User.fromJson('{\"name\":\"Ravi\"}');\n\nconsole.log(ravi.name);\nconsole.log(User.count);\nconsole.log(ravi.count);" } },
          '**Where are they stored?** A class is a function, and a function is an object. Static members are simply its own properties. Instances are connected to `User.prototype` and not to `User`. That is why `ravi.count` is `undefined`.',
          'With `extends`, static methods are inherited too. `Admin.fromJson(…)` works, and because of `new this(…)` it creates an `Admin`.',
          'You use static methods of the language every day: `Object.keys`, `Array.from`, `Number.isNaN`, `Promise.all`. Compare them with methods of an instance, such as `list.map`.',
          { think: { q: 'Should a function `formatPrice(n)` be a static method of a class `Tools`?', a: 'Not necessarily. If the class has no instances and only collects functions, a normal file with exports is simpler. And a bundler can leave out what nobody uses.' } }
        ]
      },
      {
        title: 'Composition',
        body: [
          'With `extends` you say: a B **is** an A. This often fits at the beginning and not later. What if an admin should also be able to write, and an editor too, but not a guest? With classes, the tree gets more and more complicated.',
          { word: ['Composition', 'You say: this object **has** these abilities. You put it together from small functions.'] },
          { lines: { lang: 'js', rows: [
            ['const canWrite = user => ({ write: text => `${user.name}: ${text}` });', 'One ability.'],
            ['const canDelete = user => ({ remove: id => `${user.name} deleted ${id}` });', 'Another one.'],
            ['const makeEditor = user => ({ ...user, ...canWrite(user) });', 'An editor can write.'],
            ['const makeAdmin = user => ({ ...user, ...canWrite(user), ...canDelete(user) });', 'An admin can do both.']
          ] } },
          'A good rule: inherit at most one level. For everything else, put small parts together. React works like this too: components use other components, and they do not inherit from them.',
          { think: { q: 'Is a square a rectangle? Should `Square extends Rectangle`?', a: 'In mathematics yes, but in code it causes trouble. If you change the width of the square, the height must change too. A user of `Rectangle` does not expect that.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How is a class different from a function?', body: [
        'A class is built from a function and its prototype. But it has stricter rules: it only works with `new`, the code in it is always in strict mode, its methods do not appear in a `for…in` loop, and you cannot use it before its line.'
      ] },
      { title: 'How it was written before', body: [
        { code: { label: 'without class', lang: 'js', src: "function User(name) {\n  this.name = name;\n}\nUser.prototype.hello = function () {\n  return 'I am ' + this.name;\n};" } },
        'This does nearly the same thing. You still find it in older code.'
      ] },
      { title: 'Fields are created for each instance', body: [
        'A field such as `hello = () => { … }` belongs to each instance, so there are a hundred functions for a hundred users. A normal method exists once. With a few objects this does not matter.'
      ] },
      { title: 'Keys from outside', body: [
        'If you copy keys from foreign data into an object, a key such as `__proto__` can change the prototype. This attack is called **prototype pollution**. Use a `Map`, or an object without a prototype: `Object.create(null)`.'
      ] }
    ],
    walk: [
      'A complete example: a base class for shapes and two classes that use it.',
      { code: { label: 'shapes.js', lang: 'js', src: "class Shape {\n  constructor(name) {\n    this.name = name;\n  }\n  describe() {\n    return `${this.name}: ${this.area()}`;\n  }\n}\n\nclass Rectangle extends Shape {\n  constructor(width, height) {\n    super('rectangle');\n    this.width = width;\n    this.height = height;\n  }\n  area() {\n    return this.width * this.height;\n  }\n}\n\nclass Circle extends Shape {\n  constructor(radius) {\n    super('circle');\n    this.radius = radius;\n  }\n  area() {\n    return Math.round(Math.PI * this.radius ** 2);\n  }\n}\n\nfor (const shape of [new Rectangle(4, 5), new Circle(3)]) {\n  console.log(shape.describe());\n}", notes: [
        '**`describe`** exists only once, in `Shape`. It uses `this.area()`.',
        '**`area`** is different in each class. At `this.area()`, JavaScript starts to search in the object itself, so it finds the right one.',
        '**The loop** does not have to know which shape it has. The output is `rectangle: 20` and `circle: 28`.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write a class `Stack` with a private field `#items`, the methods `push(x)` and `pop()`, and a getter `size`.', js: "class Stack {\n  \n}\n\nconst s = new Stack();\ns.push?.('a');\ns.push?.('b');\nconsole.log(s.size);\nconsole.log(s.pop?.());\nconsole.log(s.size);", solution: "class Stack {\n  #items = [];\n  push(x) { this.#items.push(x); }\n  pop() { return this.#items.pop(); }\n  get size() { return this.#items.length; }\n}\n\nconst s = new Stack();\ns.push('a');\ns.push('b');\nconsole.log(s.size);\nconsole.log(s.pop());\nconsole.log(s.size);" } }
    ],
    mistakes: [
      { wrong: 'Every object has its own copy of the methods.', right: 'They exist once, in the prototype. The objects are connected to it.' },
      { wrong: 'Using `this` before `super()`.', right: 'In a class with `extends`, `super()` must come first.' },
      { wrong: '`User.prototype` is the prototype of `User`.', right: 'It is the prototype of the **instances** of `User`.' },
      { wrong: 'A name with an underscore is private.', right: 'It is only an agreement. Really private is `#name`.' },
      { wrong: 'Inheriting over many levels to share code.', right: 'Put small functions together. That is easier to change.' },
      { wrong: 'Calling a static method on an instance: `asha.fromJson(…)`.', right: 'It belongs to the class: `User.fromJson(…)`.' }
    ],
    say: [
      'When an object does not have a property itself, JavaScript looks in its prototype, then in the prototype of that one, until it finds it or the chain ends. Writing always creates the property on the object itself.',
      'new creates an object, connects it with the prototype of the class, runs the constructor with this as the new object, and returns it. The methods of a class are stored once in the prototype and shared by all instances.',
      'With extends I inherit, and super calls the parent. I use at most one level and otherwise prefer composition, because small parts are easier to combine and to change. For private data I use fields with a hash.'
    ],
    follow: [
      ['How do you find out whether a property belongs to the object itself?', 'With `Object.hasOwn(obj, key)`. The operator `in` is also true for inherited properties.'],
      ['Can `instanceof` be wrong?', 'It only checks the chain. For an array from another frame it says false. So use `Array.isArray` for arrays.'],
      ['When do you use a function with a closure in place of a class?', 'When I need only a few objects and want to pass the functions on without thinking about `this`.'],
      ['Is `class` only a nicer form of prototypes?', 'The mechanism is the same. But a class also has its own rules, for example private fields, and it does not work without `new`.'],
      ['What is a static method?', 'A method of the class itself, for example `Array.from`. It is called without an instance, and `this` in it is the class. I use it for creating objects and for things that all instances share.'],
      ['How would you write `new` yourself?', '`Object.create(Class.prototype)`, then `Class.apply(obj, args)`, and return the object, unless the constructor returned one of its own.']
    ],
    quiz: [
      ['Where are the methods of a class stored?', 'Once, in the `prototype` of the class.'],
      ['What are the four steps of `new`?', 'Create an object, connect the prototype, run the constructor, return the object.'],
      ['What does `super(name)` do?', 'It calls the constructor of the parent class.'],
      ['`asha.role = \'admin\'` when `role` is in the prototype. What changes?', 'Only Asha. She gets a property of her own, and the prototype stays the same.'],
      ['How do you write a private field?', 'With a hash: `#balance`.'],
      ['What is composition?', 'Building an object from small abilities, without inheritance.'],
      ['On what do you call a static method?', 'On the class: `User.fromJson(…)`.'],
      ['What does `Object.create(User.prototype)` give you?', 'An empty object whose prototype is `User.prototype`. The constructor does not run.']
    ],
    takeaways: [
      'If a property is missing, JavaScript looks in the prototype.',
      'Methods exist once and are shared by all instances.',
      'Reading searches the chain, writing stays in the object.',
      '`new` creates, connects, runs the constructor and returns.',
      '`extends` inherits, and `super` calls the parent.',
      'Prefer composition over many levels of inheritance.',
      'Static members belong to the class, and instances do not have them.'
    ],
    figures: [
      {
        id: 'chain', viewBox: '0 0 360 210', title: 'The search for map',
        desc: 'Three boxes one below the other: the array with 1 and 2, then Array.prototype with map and filter, then Object.prototype with toString. Arrows lead from one to the next.',
        caption: 'JavaScript goes from box to box until it finds the name.',
        svg: `${B(60, 8, 240, 48, 'f-blue', '[1, 2]', 'has 0, 1 and length')}${A('M180 58 V80')}${B(60, 84, 240, 48, 'f-green', 'Array.prototype', 'has map, filter, …')}${A('M180 134 V156')}${B(60, 160, 240, 46, 'f-grey', 'Object.prototype', 'has toString, …')}`
      },
      {
        id: 'names', viewBox: '0 0 360 170', title: 'Two connections to the same object',
        desc: 'The class User points with prototype to the object User.prototype. The instance asha points to the same object with its hidden connection.',
        caption: 'The class and its instances lead to the same object with the methods.',
        svg: `${B(8, 14, 110, 48, 'f-purple', 'class User')}${B(8, 106, 110, 48, 'f-blue', 'asha', 'an instance')}${B(218, 56, 134, 56, 'f-green', 'hello()', 'User.prototype')}${A('M122 38 L212 74')}${A('M122 130 L212 96')}${T(186, 36, '.prototype', 'd-small d-text d-mid')}${T(186, 142, '[[Prototype]]', 'd-small d-text d-mid')}`
      }
    ],
    steppers: [{
      id: 'search', viewBox: '0 0 360 150', title: 'Reading and writing role',
      desc: 'Four pictures: the role is only in the prototype, then asha gets her own, then ravi still reads the one in the prototype, then the own one is deleted.',
      svg: frames([
        ['At the start, role is only in the prototype. Both users find it there.', ['no role', 'no role', 'f-grey', 'f-grey']],
        ['asha.role = "admin" writes into asha herself. The prototype stays the same.', ['admin', 'no role', 'f-green', 'f-grey']],
        ['Reading asha.role stops in the object. Reading ravi.role goes on to the prototype.', ['admin', 'no role', 'f-yellow', 'f-grey']],
        ['delete asha.role removes the own property. Now the one from the prototype is visible again.', ['no role', 'no role', 'f-grey', 'f-grey']]
      ].map(([c, [a, r, x, y]]) => [c, B(10, 90, 150, 52, x, 'asha', a) + B(200, 90, 150, 52, y, 'ravi', r) + B(90, 6, 180, 48, 'f-blue', 'User.prototype', 'role: guest') + A('M90 86 L140 58') + A('M270 86 L220 58')]))
    }],
    demos: [
      {
        title: 'Where is it found?',
        intro: 'The object is `meena = new Admin(\'Meena\', \'sales\')`. Choose a name and follow the search.',
        markup: `<div class="demo-controls"><label>meena. <select class="pc-s"><option>name</option><option>hello</option><option>rename</option><option>toString</option><option>salary</option></select></label></div><div class="demo-stage"><ol class="pc-l"></ol></div><p class="demo-readout pc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const C = [['meena herself', ['name', 'area']], ['Admin.prototype', ['constructor', 'hello']], ['User.prototype', ['constructor', 'hello', 'rename']], ['Object.prototype', ['toString', 'hasOwnProperty']]];
          function draw() {
            const n = $('.pc-s').value, at = C.findIndex(c => c[1].includes(n)), L = C.slice(0, at < 0 ? 4 : at + 1);
            $('.pc-l').replaceChildren(...L.map(([t], i) => { const li = document.createElement('li'); li.textContent = t + ': ' + (i === at ? 'found!' : 'not here'); return li; }));
            G.put($('.pc-r'), at < 0 ? 'The chain has ended. The result is undefined, and there is no error.' : 'Found after ' + (at + 1) + (at ? ' steps.' : ' step.') + (n === 'hello' ? ' User.prototype has a hello too, but the search has already stopped.' : ''));
          }
          $('.pc-s').addEventListener('change', draw); draw();
        },
        read: 'The search always begins in the object itself. That is why a method in `Admin` can replace the one in `User`.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects and references'], ['this-rules', '`this` in a method'], ['closures', 'another way to hide data']],
    related: ['this-rules', 'js-objects-arrays', 'closures', 'deep-equal', 'shallow-deep-copy'],
    staff: [
      'Keep inheritance trees shallow and pass varying behaviour in.',
      'Do not modify built-in prototypes except with a standard polyfill.',
      'Validate incoming keys at the boundary, not in every reader.',
      'Treat `#` fields as design protection, not as secrecy from the user.'
    ],
    sources: [
      ['MDN: Inheritance and the prototype chain', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain'],
      ['MDN: new operator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new'],
      ['MDN: Classes', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes'],
      ['MDN: Private elements', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements'],
      ['MDN: JavaScript prototype pollution', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution'],
      ['ECMAScript specification: class definitions', 'https://tc39.es/ecma262/#sec-class-definitions'],
      ['MDN: static', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static'],
      ['MDN: new operator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new']
    ],
    portal: {
      good: ['Property reads walk the prototype chain to null; writes usually create own properties.', 'A class is built on constructor functions and prototypes, but is strict, needs new, has non-enumerable methods and a temporal dead zone.'],
      code: { lang: 'js', tags: ['javascript', 'prototypes', 'classes'], src: "class Admin extends User {\n  constructor(name, area) { super(name); this.area = area; }\n  hello() { return super.hello() + ', admin for ' + this.area; }\n}\nnew Admin('Meena', 'sales').hello();" }
    }
  });
})();
