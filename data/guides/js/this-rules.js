(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('this-rules', {
    schema: 3,
    id: 'this-rules',
    track: 'js',
    order: 3,
    level: 'Easy',
    title: 'How this is determined: call site rules, call/apply/bind and arrow functions',
    concepts: ['javascript', 'this', 'bind', 'arrows'],
    verified: '2026-12-29',
    goal: 'After this guide you can say what `this` is in any line of code, and repair a method that has lost its `this`.',
    ask: ['How is `this` chosen for an ordinary function, and for an **arrow** function?', 'What do `call`, `apply` and `bind` do, and which rule wins when they clash?', 'Why does a method **lose** its `this` when you pass it to a timer or a listener?', 'How does `this` differ in strict mode, classes and modules?'],
    plain: 'What does the word `this` mean in JavaScript, and why is it sometimes suddenly undefined?',
    start: {
      know: 'You know objects, functions, arrow functions and callbacks.',
      need: 'Forget the question "where is the function written?". For nearly all functions, only one question counts: **how is it called?**'
    },
    words: [
      ['this', 'A word that stands for an object, usually the one before the dot.'], ['Method', 'A function that belongs to an object.'], ['Call', 'The place where the function runs: the name with brackets.'], ['Arrow function', 'A short function without a `this` of its own.'], ['bind', 'Makes a new function with a fixed `this`.'], ['Strict mode', 'A setting with stricter rules. It is always on in modules and classes.'], ['Class', 'A plan for creating objects of the same kind.'],
      ['Default binding', 'No object, no new, no call: this is undefined, or window in loose code.'],
      ['Implicit binding', 'The object before the dot.'],
      ['Explicit binding', 'The object that you pass with call, apply or bind.'],
      ['new binding', 'The object that new has just created.'],
      ['Partial application', 'Fixing the first arguments of a function in advance.']
    ],
    big: [
      'An object can have functions. Such a function often needs the other values of the same object. It finds them with `this`:',
      { lines: { lang: 'js', rows: [
        ['const user = {', 'An object.'],
        ["  name: 'Asha',", 'A value in it.'],
        ['  hello() { console.log(this.name); }', '`this` should be the object `user`.'],
        ['};', 'The end.'],
        ['user.hello();', 'Shows `Asha`. The object stands **before the dot**.']
      ] } },
      'The important point: `this` is not fixed when you write the function. It is decided **anew at every call**. So the same function can have a different `this` each time.',
      { figure: 'rules' }
    ],
    lesson: [
      {
        title: 'The object before the dot',
        body: [
          { word: ['this', 'In a method, it is the object before the dot at the call.'] },
          { word: ['Method', '`hello` is a method of `user`.'] },
          { word: ['Call', '`user.hello()` is a call. `user.hello` without brackets is not. It is only the function itself.'] },
          { play: { id: 'dot', title: 'Try it', task: 'Two objects share one function. Guess the two outputs.', js: "function hello() {\n  console.log('I am ' + this.name);\n}\n\nconst asha = { name: 'Asha', hello: hello };\nconst ravi = { name: 'Ravi', hello: hello };\n\nasha.hello();\nravi.hello();" } },
          'It is the same function both times. Only the object before the dot is different.',
          { think: { q: 'What is `this` in `shop.owner.hello()`?', a: '`shop.owner`. Only the part directly before the last dot counts.' } }
        ]
      },
      {
        title: 'When this gets lost',
        body: [
          'Now store the method in a variable and call it:',
          { lines: { lang: 'js', rows: [
            ['const f = user.hello;', 'No call! Only the function is copied. The object `user` is not copied with it.'],
            ['f();', 'There is no dot, so there is no object. `this` is not `user`.']
          ] } },
          { word: ['Strict mode', 'With it, `this` is `undefined` here, and `this.name` is an error. Without it, `this` is `window`, and you get a wrong value.'] },
          'You rarely write it like this. But exactly the same happens when you **pass** a method to somebody else:',
          { lines: { lang: 'js', rows: [
            ['setTimeout(user.hello, 1000);', 'You give only the function to the timer. Later it calls the function, without your object.'],
            ["button.addEventListener('click', user.hello);", 'Here the browser sets `this` to the button.']
          ] } },
          { figure: 'lost' },
          { play: { id: 'lost', title: 'Try it', task: 'Run it and read the error. Then repair the last line: put `() => user.hello()` in place of `user.hello`.', wait: 200, js: "'use strict';\n\nconst user = {\n  name: 'Asha',\n  hello() {\n    console.log('I am ' + this.name);\n  }\n};\n\nfunction run(callback) {\n  callback();\n}\n\nuser.hello();\nrun(user.hello);", solution: "'use strict';\n\nconst user = {\n  name: 'Asha',\n  hello() {\n    console.log('I am ' + this.name);\n  }\n};\n\nfunction run(callback) {\n  callback();\n}\n\nuser.hello();\nrun(() => user.hello());" } },
          { think: { q: 'Why does the arrow function repair it?', a: 'Now `run` calls the arrow function, and inside it stands `user.hello()`. There is the dot again, with the object before it.' } }
        ]
      },
      {
        title: 'call, apply and bind',
        body: [
          'You can also say yourself what `this` should be:',
          { lines: { lang: 'js', rows: [
            ['hello.call(user);', 'Calls the function **now**, with `this = user`.'],
            ['hello.call(user, 1, 2);', 'More values are passed on as arguments.'],
            ['hello.apply(user, [1, 2]);', 'The same, but the arguments are in an array.'],
            ['const f = hello.bind(user);', 'Does **not** call it. It gives you a new function, whose `this` is always `user`.']
          ] } },
          { word: ['bind', 'Useful when somebody else calls the function later.'] },
          { play: { id: 'bind', title: 'Try it', task: 'Guess the three outputs. Look closely at the last one.', js: "function hello(word) {\n  console.log(word + ', ' + this.name);\n}\n\nconst asha = { name: 'Asha' };\nconst ravi = { name: 'Ravi' };\n\nhello.call(asha, 'Hello');\n\nconst fixed = hello.bind(asha);\nfixed('Hi');\nfixed.call(ravi, 'Hey');" } },
          'The last line shows: a function that was bound once keeps its `this`. `call` cannot change it any more.',
          { think: { q: 'When do you use `call`, and when `bind`?', a: '`call` when the function should run now. `bind` when you give the function away, and it runs later.' } },
          { word: ['Partial application', '`bind` can fix more than `this`. The values after it are fixed too, and later calls add the rest.'] },
          { play: { id: 'partial', title: 'Try it', task: 'Guess the two outputs. Then create a function `dollars` in the same way.', js: "function price(currency, amount) {\n  return currency + ' ' + amount.toFixed(2);\n}\n\nconst rupees = price.bind(null, 'Rs');\n\nconsole.log(rupees(20));\nconsole.log(rupees(99.5));", solution: "function price(currency, amount) {\n  return currency + ' ' + amount.toFixed(2);\n}\n\nconst rupees = price.bind(null, 'Rs');\nconst dollars = price.bind(null, '$');\n\nconsole.log(rupees(20));\nconsole.log(dollars(99.5));" } },
          'The first argument is `null`, because this function does not use `this` at all. Today most people write `amount => price(\'Rs\', amount)`. It does the same, and everybody can read it.'
        ]
      },
      {
        title: 'Arrow functions',
        body: [
          { word: ['Arrow function', 'It has no `this` of its own. It takes the `this` of the code **around it**, at the place where it is written.'] },
          'So this is the one exception: for arrow functions, the place counts and not the call. This is very useful inside a method:',
          { lines: { lang: 'js', rows: [
            ['hello() {', 'A normal method. `this` is the object before the dot.'],
            ['  setTimeout(() => {', 'An arrow function in the method.'],
            ['    console.log(this.name);', 'The same `this` as in the method. It works.'],
            ['  }, 1000);', 'With `function () { … }` it would be lost.'],
            ['}', 'The end.']
          ] } },
          'But do **not** write a method of an object as an arrow function. Around it there is no method, so `this` is not the object:',
          { play: { id: 'arrow', title: 'Try it', task: 'Which of the two methods works?', js: "'use strict';\n\nconst user = {\n  name: 'Asha',\n  good() { return this?.name; },\n  bad: () => this?.name\n};\n\nconsole.log('good:', user.good());\nconsole.log('bad:', user.bad());" } },
          'The second one shows an empty text. Outside the object, `this` is `window`, and `window.name` is empty.',
          { think: { q: 'Can you repair an arrow function with `bind` or `call`?', a: 'No. It has no `this` of its own, so there is nothing to set. Write it as a normal method.' } },
          '**A function inside a method.** Before arrow functions existed, this was the most common mistake of all:',
          { play: { id: 'nested', title: 'Try it', task: 'Run it and read the error. Then turn `function (item)` into an arrow function.', js: "'use strict';\n\nconst cart = {\n  tax: 2,\n  items: [10, 20],\n  total() {\n    return this.items.map(function (item) {\n      return item + this.tax;\n    });\n  }\n};\n\nconsole.log(cart.total());", solution: "'use strict';\n\nconst cart = {\n  tax: 2,\n  items: [10, 20],\n  total() {\n    return this.items.map(item => item + this.tax);\n  }\n};\n\nconsole.log(cart.total());" } },
          '`total` is called with a dot, so its `this` is the cart. But the inner function is called by `map`, without any object. So **each normal function has its own** `this`, and the inner one does not inherit the outer one.',
          'In old code you see two repairs: `const self = this;` before the inner function, or `.bind(this)` after it. `map`, `forEach` and `filter` also take the wanted `this` as a second argument. The arrow function made all of this unnecessary.'
        ]
      },
      {
        title: 'new and classes',
        body: [
          { word: ['Class', 'With `new` you create an object from it. In the constructor, `this` is the new object.'] },
          { lines: { lang: 'js', rows: [
            ['class User {', 'The plan for a user.'],
            ['  constructor(name) {', 'Runs at `new User(…)`.'],
            ['    this.name = name;', '`this` is the new, still empty object.'],
            ['  }', 'The end of the constructor.'],
            ['  hello() { console.log(this.name); }', 'A method. Here the rule with the dot applies again.'],
            ['}', 'The end of the class.'],
            ["const asha = new User('Asha');", 'Creates an object.'],
            ['asha.hello();', 'Shows `Asha`.']
          ] } },
          'In a class, the code is always in strict mode. So a lost `this` gives you an error at once and not a wrong value.',
          'If a method is often passed on, you can write it as a field with an arrow function: `hello = () => { … }`. Then `this` is always the right object. The price: every object gets its own copy of the function.',
          { think: { q: 'What happens with `const h = asha.hello; h();`?', a: 'An error: Cannot read properties of undefined. The dot is missing, and a class is always strict.' } }
        ]
      },
      {
        title: 'Finding the answer in four questions',
        body: [
          'Now you know all the rules. Ask these questions in this order and stop at the first yes:',
          { ordered: ['Is it an **arrow function**? Then take `this` from the code around it.', 'Is it called with **`new`**? Then it is the new object.', 'Is there **`call`, `apply` or `bind`**? Then it is the object that was passed.', 'Is there an **object before the dot**? Then it is this object.'] },
          'If there is no yes, it is `undefined` in strict mode, and otherwise `window`.',
          { demo: 0 },
          { think: { q: 'What is `this` in `[1, 2].forEach(function () { console.log(this); })`?', a: '`forEach` calls the function without an object. So it is `undefined` in strict mode, and otherwise `window`.' } },
          '**The names of the rules.** In interviews and books, the four rules for normal functions have names. You know them all already:',
          { table: { title: 'The four binding rules, strongest first', head: ['Name', 'How it is called', '`this` is'], rows: [['`new` binding', '`new User()`', 'the new object'], ['Explicit binding', '`f.call(user)`, `f.apply(user)`, `f.bind(user)`', 'the object that you passed'], ['Implicit binding', '`user.f()`', 'the object before the dot'], ['Default binding', '`f()`', '`undefined`, or `window` in loose code']] } },
          { word: ['new binding', 'The strongest rule. Even a function made with `bind` gets the new object, if you call it with `new`.'] },
          { word: ['Explicit binding', 'You say it yourself. It wins against the dot: `a.f.call(b)` uses `b`.'] },
          { word: ['Implicit binding', 'Only the last object before the dot counts. In `a.b.f()`, `this` is `b`.'] },
          { word: ['Default binding', 'What is left if no other rule fits.'] },
          'Arrow functions are outside this table. They have no binding of their own.',
          { play: { id: 'order', title: 'Try it', task: 'Guess who wins in each line. The table above has the answer.', js: "function who() { return this.name; }\n\nconst a = { name: 'a', who };\nconst b = { name: 'b' };\n\nconsole.log(a.who());\nconsole.log(a.who.call(b));\n\nconst fixed = who.bind(a);\nb.who = fixed;\nconsole.log(b.who());\n\nfunction User() { this.kind = 'new object'; }\nconst Bound = User.bind(a);\nconsole.log(new Bound().kind, a.kind);" } }
        ]
      }
    ],
    deeper: [
      { title: 'this in an event listener', body: [
        'With a normal function, the browser sets `this` to the element with the listener. It is the same as `event.currentTarget`. With an arrow function it is not. Use `event.currentTarget`, and you never have to think about it.'
      ] },
      { title: 'Removing a bound listener', body: [
        '`bind` creates a **new** function each time. So `removeEventListener(\'click\', this.save.bind(this))` removes nothing. Store the bound function once, or use a field with an arrow function.'
      ] },
      { title: 'this at the top level', body: [
        'In a normal script, `this` outside of all functions is `window`. In a module it is `undefined`. When you want the global object in every case, write `globalThis`.'
      ] },
      { title: 'Do you still need this today?', body: [
        'Less than before. React components are functions and do not use `this`. But you meet it in classes, web components, older code and libraries. And interviewers ask about it.'
      ] }
    ],
    walk: [
      'A counter that is connected to a button. The first version has the typical mistake:',
      { code: { label: 'counter.js', lang: 'js', src: "class Counter {\n  constructor(button) {\n    this.count = 0;\n    button.addEventListener('click', this.add); // wrong\n  }\n  add() {\n    this.count++;\n    console.log(this.count);\n  }\n}\n\n// three ways to repair the marked line\nbutton.addEventListener('click', () => this.add());\nbutton.addEventListener('click', this.add.bind(this));\n// or write the method as a field: add = () => { … }", notes: [
        '**The mistake:** only the function `add` is passed. At the click, the browser sets `this` to the button. The button has no `count`, so the result is `NaN`.',
        '**Way 1:** an arrow function around it. In it stands `this.add()`, with a dot.',
        '**Way 2:** `bind` fixes `this`.',
        '**Way 3:** a field with an arrow function. It takes `this` from the constructor.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 130, task: 'Press Run, then click the button. It shows `NaN`. Repair one line, so that it counts 1, 2, 3.', html: "<button>Add</button>\n\n<script>\nclass Counter {\n  constructor(button) {\n    this.count = 0;\n    button.addEventListener('click', this.add);\n  }\n  add() {\n    this.count++;\n    console.log(this.count);\n  }\n}\n\nnew Counter(document.querySelector('button'));\n</script>", solution: "<button>Add</button>\n\n<script>\nclass Counter {\n  constructor(button) {\n    this.count = 0;\n    button.addEventListener('click', () => this.add());\n  }\n  add() {\n    this.count++;\n    console.log(this.count);\n  }\n}\n\nnew Counter(document.querySelector('button'));\n</script>" } }
    ],
    mistakes: [
      { wrong: '`this` is the object in which the function was written.', right: 'It depends on the call: on the object before the dot.' },
      { wrong: '`setTimeout(user.hello, 1000)`', right: 'The object is lost. Write `setTimeout(() => user.hello(), 1000)`.' },
      { wrong: 'Writing a method of an object as an arrow function.', right: 'Then `this` is not the object. Use `hello() { … }`.' },
      { wrong: '`button.addEventListener(\'click\', this.add())`', right: 'The brackets call it at once. Pass a function.' },
      { wrong: 'Removing a listener with a new `bind`.', right: '`bind` creates a new function. Store it, and use the same one for removing.' },
      { wrong: 'A function inside a method has the same `this` as the method.', right: 'Every normal function gets its own `this` at its own call. Only an arrow function takes it from outside.' }
    ],
    say: [
      'For a normal function, this depends on how it is called. The order is: new, then call, apply and bind, then the object before the dot. Without any of these it is undefined in strict mode, and otherwise the global object.',
      'An arrow function has no this of its own. It uses the one from the code around it. That is useful for callbacks inside a method, but wrong for the method itself.',
      'When I pass a method on, for example to a timer or a listener, it loses its object. I repair it with an arrow function around it, with bind, or with a class field.'
    ],
    follow: [
      ['Why does `const { hello } = user; hello()` not work?', 'Destructuring copies only the function into a variable. At the call there is no object before the dot.'],
      ['What is the difference between `call` and `apply`?', 'Only the form of the arguments: `call` takes them one by one, `apply` takes an array.'],
      ['Can you use `new` with an arrow function?', 'No, this gives a `TypeError`. An arrow function has no `this` that `new` could fill.'],
      ['What is `this` in a module, outside of functions?', '`undefined`. In a normal script it is `window`.'],
      ['Name the four binding rules and their order.', '`new` binding, explicit binding with `call`, `apply` or `bind`, implicit binding with the dot, and default binding. The first one that fits wins. Arrow functions follow none of them.'],
      ['What is partial application with `bind`?', '`f.bind(null, 1)` gives a function whose first argument is always 1. The arguments of the later call come after it.'],
      ['Which is stronger, `bind` or `new`?', '`new`. A bound function that is called with `new` works on the new object. The fixed arguments stay.']
    ],
    quiz: [
      ['What decides the `this` of a normal function?', 'The call, usually the object before the dot.'],
      ['What decides the `this` of an arrow function?', 'The place where it is written. It takes the `this` from around it.'],
      ['`const f = user.hello; f();` What is `this` in strict mode?', '`undefined`.'],
      ['Which method gives you a new function with a fixed `this`?', '`bind`.'],
      ['What is `this` in a constructor that is called with `new`?', 'The new object.'],
      ['How do you pass `user.hello` to `setTimeout` safely?', '`setTimeout(() => user.hello(), 1000)`.'],
      ['What is `this` in `shop.cart.add()`?', '`shop.cart`. Only the last object before the dot counts.'],
      ['What does `add.bind(null, 5)(3)` calculate, if `add` adds two numbers?', '8.']
    ],
    takeaways: [
      'Ask how the function is called, not where it is written.',
      'Normally `this` is the object before the dot.',
      'A method that is passed on loses its object.',
      '`call` and `apply` call it now, `bind` makes a function for later.',
      'Arrow functions take `this` from around them.',
      'Repair a lost `this` with `() => user.hello()`.',
      'The order is: new, explicit, implicit, default.',
      'A normal function inside a method has its own `this`. Use an arrow function there.'
    ],
    figures: [
      {
        id: 'rules', viewBox: '0 0 360 200', title: 'The call decides',
        desc: 'Four calls on the left and the value of this on the right. user.hello() gives user. hello.call(ravi) gives ravi. new User() gives the new object. hello() gives undefined.',
        caption: 'Look at the call, and you know this.',
        svg: [['user.hello()', 'user', 'f-blue'], ['hello.call(ravi)', 'ravi', 'f-purple'], ['new User()', 'the new object', 'f-green'], ['hello()', 'undefined', 'f-red']].map(([a, b, c], i) => B(6, 6 + i * 48, 164, 40, 'f-grey', a) + A(`M174 ${26 + i * 48} H202`) + B(206, 6 + i * 48, 148, 40, c, b)).join('')
      },
      {
        id: 'lost', viewBox: '0 0 360 170', title: 'What is passed on',
        desc: 'Above: user.hello is passed, but only the function hello arrives at the timer. The object user stays behind. Below: an arrow function is passed, and it contains the whole call.',
        caption: 'Above, only the function arrives. Below, the whole call is inside the arrow function.',
        svg: `${B(6, 14, 130, 52, 'f-blue', 'user.hello')}${A('M140 40 H196')}${B(200, 14, 150, 52, 'f-red', 'only hello', 'without user')}${B(6, 100, 130, 52, 'f-blue', '() => …')}${A('M140 126 H196')}${B(200, 100, 150, 52, 'f-green', 'user.hello()', 'with the dot')}`
      }
    ],
    demos: [
      {
        title: 'What is this?',
        intro: 'Choose a line. First answer for yourself, then press the button.',
        markup: `<div class="demo-controls"><label>Line <select class="th-s"></select></label><button type="button" class="th-b">Show the answer</button></div><p class="demo-readout th-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['asha.hello()', 'asha. Question 4: the object before the dot.'], ['asha.friend.hello()', 'asha.friend. Only the part directly before the last dot counts.'], ['const f = asha.hello; f()', 'undefined in strict mode. There is no dot at the call.'], ['asha.hello.call(ravi)', 'ravi. Question 3 comes before question 4, so call wins over the dot.'], ['const f = asha.hello.bind(asha); f()', 'asha. bind has fixed it, so the dot is not needed.'], ["new User('Meena')", 'The new object. Question 2.'], ['asha.items.forEach(() => this)', 'The this of the code around it. Question 1: it is an arrow function, and the dot does not count.'], ["button.onclick = function () { this }", 'The button. For a normal function, the browser sets this to the element with the listener.']];
          Q.forEach(([t], i) => { const o = document.createElement('option'); o.value = i; o.textContent = t; $('.th-s').append(o); });
          const ask = () => G.put($('.th-r'), 'What is this in: ' + Q[$('.th-s').value][0] + ' ?');
          $('.th-s').addEventListener('change', ask); $('.th-b').addEventListener('click', () => G.put($('.th-r'), Q[$('.th-s').value][1])); $('.th-s').value = '0'; ask();
        },
        read: 'Always go through the four questions in the same order. After a few days you will do it without thinking.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects and methods'], ['js-basics', 'functions and arrow functions'], ['dom-events', 'listeners and callbacks']],
    related: ['var-let-const', 'closures', 'prototypes-classes', 'js-dom-events', 'equality-coercion'],
    staff: [
      'Prefer plain functions and arguments when `this` adds nothing.',
      'Pick one team default for callbacks, and use `signal` to remove listeners.',
      'Turn on checks such as `unbound-method`, and still test the clicks.',
      'Remember that field arrows are invisible to prototype spies and to `super`.'
    ],
    sources: [
      ['MDN: this', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this'],
      ['MDN: Arrow functions', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions'],
      ['MDN: Function.prototype.bind()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind'],
      ['MDN: setTimeout and the this problem', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: addEventListener and the value of this', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Public class fields', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields'],
      ['ECMAScript: function calls', 'https://tc39.es/ecma262/#sec-function-calls']
    ],
    portal: {
      good: ['For ordinary functions `this` comes from the call: `new`, then `call`/`apply`/`bind`, then the object before the dot, then a plain call.', 'Arrows take `this` from outside. A method passed on loses its object; wrap it, bind it or use a class field.'],
      code: { lang: 'js', tags: ['javascript', 'this', 'bind'], src: "const f = user.hello;\nf();                       // this is lost\nsetTimeout(() => user.hello(), 1000); // kept" }
    }
  });
})();
