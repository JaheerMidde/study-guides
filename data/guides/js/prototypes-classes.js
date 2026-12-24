(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the four links of the chain of violin V-07, with the box being searched lit up.
  const LINKS = [['violin07', 'code, weekly, size'], ['Violin.prototype', 'price'], ['Instrument.prototype', 'price, lend'], ['Object.prototype', 'toString, ...']];
  const fr = (ask, at, found, note, k = 'd-dim') => `${T(360, 24, ask, 'd-mono d-mid')}${LINKS.map(([name, has], i) => {
    const c = i === at ? (found ? 'f-green' : 'f-yellow') : 'f-grey';
    return B(12 + i * 172, 58, 152, 76, c, [name, 'd-mono d-small d-text'], [has, S]) + (i < 3 ? A(`M${164 + i * 172} 96 H${182 + i * 172}`) : '');
  }).join('')}${T(360, 164, at === 4 ? 'then null: the end of the chain' : '', 'd-warn d-mid')}${T(360, 198, note, k + ' d-mid')}`;

  registerGuide('prototypes-classes', {
    schema: 2,
    id: 'prototypes-classes', track: 'js', order: 5, level: 'Easy',
    title: 'Prototypal inheritance and what the class keyword really creates',
    concepts: ['javascript', 'prototypes', 'classes', 'inheritance'],
    verified: '2026-12-24',
    goal: 'A shop hires out musical instruments. Violin V-07 costs €18 a week, and three weeks cost €57, because a bow is added. The object for this violin has only its own few facts, yet it can calculate its price and print itself. Where do those abilities come from? By the end of this guide you will be able to follow the prototype chain, explain what `new` and `class` really do, and avoid the mistakes that shared objects cause.',
    question: ['Prototypal inheritance and what the class keyword really creates.'],
    ask: [
      'How does JavaScript find a property that an object does **not have itself**?',
      'What does **`new`** do, step by step, and what is the difference between `prototype` and `[[Prototype]]`?',
      'What does **`class`** really create, and how is it different from a plain function?',
      'When would you use **composition** instead of `extends`?'
    ],
    plain: 'Objects can borrow from other objects. How does that borrowing work, what does the word `class` add on top of it, and where does it surprise people?',
    expects: [
      'That you explain the **prototype chain** as a search from object to object, not a copy of methods.',
      'That you know a write usually creates a property on the **object itself**.',
      'That you can list the four things `new` does.',
      'That you say a class is **built on functions and prototypes**, and name the real differences.',
      'That you know how to check for your own properties, and why keys from outside can be dangerous.'
    ],
    words: [
      ['Object', 'A collection of named values, called properties, such as `{ code: "V-07" }`.'],
      ['Property', 'One named value in an object.'],
      ['Method', 'A property whose value is a function.'],
      ['Prototype', 'Another object that an object borrows from when a property is missing.'],
      ['[[Prototype]]', 'The hidden link of an object to its prototype. You read it with `Object.getPrototypeOf`.'],
      ['Prototype chain', 'The object, its prototype, the prototype of that one, and so on, until `null`.'],
      ['Own property', 'A property that lives directly on the object, not borrowed.'],
      ['Shadowing', 'An own property that hides a borrowed one with the same name.'],
      ['Constructor', 'A function that sets up a new object, usually called with `new`.'],
      ['Instance', 'One object made from a constructor or a class.'],
      ['Class', 'A syntax for writing a constructor and its methods together.'],
      ['Static', 'Something that belongs to the class itself and not to each instance.'],
      ['Private field', 'A property written with `#` that only code inside the class body can reach.'],
      ['Composition', 'Building a thing by giving it other small objects, instead of inheriting from them.']
    ],
    prereqs: [['js-objects-arrays', 'how objects, properties and references work'], ['this-rules', 'what `this` points to in a method'], ['closures', 'functions that remember their variables']],
    analogy: {
      title: 'the shop binder',
      paras: [
        'The shop keeps a card for each instrument. The card for violin V-07 says only what is special about it: its code, its weekly price and its size. It does not copy the rules of the shop onto every card. On the shelf there is a binder for violins, and behind it a thicker binder for all instruments, and behind that a general handbook. An assistant who needs a rule looks on the card first, then in the violin binder, then in the next one, and stops at the first place that has it.',
        'This is the prototype chain. The card is the object, and the binders are its prototypes. If the shop changes a page in the instrument binder, every instrument follows at once, because nothing was copied. But if the assistant writes a new note, it goes on the **card**, never into the binder. So the rule of thumb is: reading travels up the chain, writing stays at home.'
      ]
    },
    figures: [
      {
        id: 'chain', viewBox: '0 0 720 210', title: 'The chain behind violin V-07',
        desc: 'Four boxes in a row. violin07 holds code, weekly and size. Its prototype is Violin.prototype, which holds price. That prototype is Instrument.prototype, which holds price and lend. That prototype is Object.prototype, which holds toString. After it comes null.',
        caption: 'The object holds only its own facts. The methods are **borrowed** from the prototypes, one link at a time.',
        svg: `${[['violin07', 'code, weekly, size', 'f-green'], ['Violin.prototype', 'price', 'f-blue'], ['Instrument.prototype', 'price, lend', 'f-blue'], ['Object.prototype', 'toString, ...', 'f-grey']].map(([a, b, k], i) => B(12 + i * 172, 54, 152, 80, k, [a, 'd-mono d-small d-text'], [b, S]) + (i < 3 ? A(`M${164 + i * 172} 94 H${182 + i * 172}`) : '')).join('')}${A('M604 134 V160')}${T(604, 180, 'null', 'd-mono d-mid')}${T(88, 34, 'own facts', 'd-good d-mid')}${T(346, 34, 'borrowed methods', 'd-accent d-mid')}`
      },
      {
        id: 'shadow', viewBox: '0 0 720 250', title: 'Reading goes up, writing stays',
        desc: 'Left: reading violin07.deposit finds nothing on violin07 and goes to stringRules, which says 50. Right: writing 80 creates a property on violin07 itself. stringRules still says 50.',
        caption: 'Assigning a value does **not** change the prototype. It creates an own property that hides the borrowed one.',
        svg: `${T(180, 24, 'violin07.deposit', 'd-mono d-mid')}${T(540, 24, 'violin07.deposit = 80', 'd-mono d-mid')}${L('M360 12 V238')}${B(60, 46, 240, 56, 'f-blue', ['stringRules', M], ['deposit: 50', M])}${B(60, 160, 240, 56, 'f-grey', ['violin07', M], ['no deposit here', S])}${A('M180 160 V110', '-good')}${T(196, 138, 'look up', 'd-good')}${B(420, 46, 240, 56, 'f-grey', ['stringRules', M], ['deposit: 50', M])}${B(420, 160, 240, 56, 'f-green', ['violin07', M], ['deposit: 80 (own)', M])}${L('M540 102 V160', ' d-dash')}${T(556, 138, 'untouched', 'd-dim')}${T(540, 238, 'reads now give 80', 'd-good d-mid')}${T(180, 238, 'answer: 50', 'd-good d-mid')}`
      },
      {
        id: 'new', viewBox: '0 0 720 190', title: 'The four things new does',
        desc: 'Four boxes in order. One: make an empty object. Two: set its prototype to Instrument.prototype. Three: run the constructor with this pointing to the object. Four: return the object, unless the constructor returns a different object.',
        caption: '`new` is a short way of doing **four** things. Nothing is copied from the prototype.',
        svg: `${[['empty object', '{ }'], ['set prototype', 'Ctor.prototype'], ['run constructor', 'this = object'], ['return it', 'or own result']].map(([a, b], i) => B(12 + i * 180, 56, 150, 76, ['f-grey', 'f-blue', 'f-orange', 'f-green'][i], [a, 'd-bold d-small d-text'], [b, 'd-mono d-small']) + (i < 3 ? A(`M${162 + i * 180} 94 H${188 + i * 180}`) : '') + T(87 + i * 180, 40, 'step ' + (i + 1), 'd-dim d-mid')).join('')}${T(360, 168, 'new Instrument("C-02", 30)', 'd-mono d-mid')}`
      },
      {
        id: 'extends', viewBox: '0 0 720 250', title: 'extends links two chains',
        desc: 'Left column: the instances. violin07 links to Violin.prototype, which links to Instrument.prototype. Right column: the classes themselves. Violin links to Instrument. A dashed line shows that each class has a property called prototype pointing to the object in the left column.',
        caption: 'Instances borrow from `.prototype` objects. The **classes** are linked too, which is how static things are inherited.',
        svg: `${T(160, 24, 'what instances borrow', 'd-dim d-mid')}${T(560, 24, 'the classes', 'd-dim d-mid')}${B(60, 40, 200, 44, 'f-blue', ['Instrument.prototype', 'd-mono d-small d-text'])}${B(60, 118, 200, 44, 'f-blue', ['Violin.prototype', 'd-mono d-small d-text'])}${B(60, 196, 200, 44, 'f-green', ['violin07', M])}${A('M160 118 V90', '-good')}${A('M160 196 V168', '-good')}${B(480, 40, 160, 44, 'f-orange', ['Instrument', M])}${B(480, 118, 160, 44, 'f-orange', ['Violin', M])}${A('M560 118 V90', '-good')}${L('M480 62 H268', ' d-dash')}${L('M480 140 H268', ' d-dash')}${T(374, 52, '.prototype', 'd-mono d-small d-dim d-mid')}${T(374, 130, '.prototype', 'd-mono d-small d-dim d-mid')}`
      },
      {
        id: 'fields', viewBox: '0 0 720 224', title: 'One shared method, or one function each',
        desc: 'Left: the method label is one function on Loan.prototype, and two loans both borrow it. Right: the arrow function labelArrow is a field, so each of the two loans has its own function.',
        caption: 'A method is **shared**. An arrow function in a field is made again for **every** instance.',
        svg: `${T(176, 24, 'method on the prototype', 'd-dim d-mid')}${T(544, 24, 'arrow function in a field', 'd-dim d-mid')}${L('M360 12 V190')}${B(96, 40, 160, 46, 'f-blue', ['label', M], ['one function', S])}${B(30, 140, 130, 46, 'f-green', ['loan a', 'd-text'])}${B(196, 140, 130, 46, 'f-green', ['loan b', 'd-text'])}${A('M95 140 L140 90', '-good')}${A('M261 140 L212 90', '-good')}${B(398, 140, 130, 46, 'f-green', ['loan a', 'd-text'])}${B(564, 140, 130, 46, 'f-green', ['loan b', 'd-text'])}${B(398, 40, 130, 46, 'f-orange', ['labelArrow', 'd-mono d-small d-text'])}${B(564, 40, 130, 46, 'f-orange', ['labelArrow', 'd-mono d-small d-text'])}${A('M463 140 V92')}${A('M629 140 V92')}${T(360, 210, 'a.label === b.label is true, a.labelArrow === b.labelArrow is false', 'd-mono d-small d-text d-mid')}`
      }
    ],
    steppers: [{
      id: 'lookup', viewBox: '0 0 720 214', title: 'How a lookup travels up the chain',
      desc: 'Seven frames showing the four objects of the chain of violin V-07. The lit box is the one being searched. weekly is found on the object itself. price is found on Violin.prototype, and its super call goes to Instrument.prototype. toString is found on Object.prototype. colour is not found anywhere and gives undefined.',
      svg: `<g class="step-frame" data-caption="Step 1: you read violin07.weekly. The object has it itself, so the search stops at once and gives 18.">${fr('violin07.weekly', 0, true, 'found on the object itself: 18', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: now you read violin07.price. The object has no property of that name, so the search moves to its prototype.">${fr('violin07.price(3)', 0, false, 'not here, go up one link', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: Violin.prototype has price. It is found, and it runs with this pointing to violin07, although it lives one link away.">${fr('violin07.price(3)', 1, true, 'found: it runs with this = violin07', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: inside it, super.price(weeks) asks for price from Instrument.prototype. That returns 18 times 3, which is 54. Violin adds 3 for the bow and returns 57.">${fr('super.price(3)', 2, true, '54 from Instrument, plus 3 = 57', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: you read violin07.toString. None of the first three objects has it, so the search goes on.">${fr('violin07.toString', 2, false, 'not here either', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: Object.prototype has toString. Almost every ordinary object can borrow it from there.">${fr('violin07.toString', 3, true, 'found on Object.prototype', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: you read violin07.colour. No object in the chain has it. After Object.prototype comes null, and the result is undefined.">${fr('violin07.colour', 4, false, 'result: undefined, no error', 'd-bad')}</g>`
    }],
    bigPicture: [
      'Every ordinary object has a hidden link to another object, its **prototype**. When you read a property that the object does not have, JavaScript follows the link and looks there. It goes on until it finds the property, or until the link is `null`. This list of links is the **prototype chain**.',
      { figure: 'chain' },
      'This is different from languages where a class copies everything into each object. Here the object **borrows** at the moment you read. So one method can serve a thousand instances, and a change to the prototype is visible to all of them.'
    ],
    stepsIntro: ['The story is a shop that hires out instruments. Violin V-07 costs €18 a week, cello C-02 €30 and trumpet T-04 €12. Each step adds one idea.'],
    steps: [
      {
        title: 'follow the chain to find a property',
        body: [
          { stepper: 'lookup' },
          'Reading a property always starts at the object itself. If the name is there, the search is over. If not, JavaScript asks the prototype, then the prototype of the prototype, and so on. The first match wins.',
          'If nothing matches, you get `undefined`, not an error. An error only appears if you then **use** that `undefined` as something else, for example call it as a function: `violin07.colour()` throws a `TypeError`.',
          'You can ask where a property lives. `Object.hasOwn(violin07, \'price\')` is `false`, because `price` is borrowed. The older form `violin07.hasOwnProperty(...)` also works for most objects, but fails for an object without a prototype, so `Object.hasOwn` is the safer habit.',
          'Listing is different from reading. `Object.keys(violin07)` gives only the own, listable names: `code`, `weekly` and `size`. A `for...in` loop also visits borrowed properties that are listable, and `\'price\' in violin07` answers `true` for a borrowed name. Choose the check that matches your question: "is it on this object?" or "can this object use it?"'
        ]
      },
      {
        title: 'remember that writing stays at home',
        body: [
          { figure: 'shadow' },
          'All string instruments share the rules object `{ deposit: 50 }`. `Object.create(stringRules)` makes an empty object whose prototype is that rules object. `violin07.deposit` then reads 50, borrowed.',
          'Now write `violin07.deposit = 80`. The rules do not change. A new own property appears on `violin07`, and from then on it **shadows** the borrowed one. Delete it, and 50 shows again.',
          'There are two exceptions. If the prototype has a setter for that name, the setter runs. If the prototype\'s property is read-only, you cannot shadow it by assigning: in strict code you get a `TypeError`.',
          'The surprise in the other direction is a **shared array or object**. If the rules had `accessories: []` and you ran `violin07.accessories.push(\'rosin\')`, nothing is assigned. You read the shared array and change it, so every instrument now has rosin. Give each instance its own array in the constructor or in a class field.'
        ]
      },
      {
        title: 'know what new does',
        body: [
          { figure: 'new' },
          'A constructor is an ordinary function meant to be called with `new`. `new Instrument(\'C-02\', 30)` does four things. It creates an empty object. It sets the prototype of that object to `Instrument.prototype`. It runs the function with `this` pointing to the object. And it gives you the object back, unless the function itself returned a different object.',
          'The walk code writes this out as `myNew`, and it shows that nothing magical happens. `trumpet`, made with `myNew`, works like `cello`, made with `new`.',
          'What if you forget `new` with a plain constructor function? The function runs like any other. In sloppy code `this` is then the global object, so `code` and `weekly` are written there by mistake, and the call returns `undefined`. In strict code `this` is `undefined` and you get a `TypeError`. A class protects you from this, because it refuses the call.',
          'Watch two names that sound alike. `Instrument.prototype` is a **property of the function**: the object that new instances will borrow from. `[[Prototype]]` is the **hidden link of an object**, which you read with `Object.getPrototypeOf(cello)`. So `Object.getPrototypeOf(cello) === Instrument.prototype` is `true`, while `cello.prototype` is `undefined`, because instances do not have such a property.',
          { callout: { kind: 'warn', paras: ['You may see `cello.__proto__`. It is an old way to reach the same link. Use `Object.getPrototypeOf` instead, and avoid changing the prototype of an object after it exists, which engines optimise poorly.'] } }
        ]
      },
      {
        title: 'see what class really creates',
        body: [
          'The `class` syntax is mostly a tidier way of writing what you have just seen. `typeof Instrument` is still `\'function\'`, and the methods are still placed on `Instrument.prototype`. But it is not only a new coat of paint. The differences matter in interviews.',
          { table: { title: 'A class compared with a plain constructor function', head: ['', 'class', 'plain function'], rows: [['Call without new', 'throws a TypeError', 'runs, and `this` may be wrong'], ['Code in the body', 'always strict', 'strict only if you say so'], ['Methods on the prototype', 'not listed by `Object.keys` or `for...in`', 'assigned methods are listed'], ['Use before the line', 'ReferenceError (temporal dead zone)', 'a function declaration can be used early']] } },
          'A class can also have getters and setters, such as `get label()`, which look like properties when you read them but run code. They live on the prototype like methods.',
          'In the walk, `Object.keys(Instrument.prototype)` gives `[]`, because class methods are **not enumerable**. And `Instrument(\'X\', 1)` fails with a message that tells you to use `new`.',
          'Like `let` and `const`, a class name is in the **temporal dead zone** until its line has run. Code that uses it earlier throws a `ReferenceError`.'
        ]
      },
      {
        title: 'extend a class and call super',
        body: [
          { figure: 'extends' },
          '`class Violin extends Instrument` does two links at once. `Violin.prototype` borrows from `Instrument.prototype`, so violins get the instrument methods. And `Violin` itself borrows from `Instrument`, so **static** things such as `Instrument.currency` are visible as `Violin.currency`.',
          'In the constructor of a child class you must call `super(...)` **before** you use `this`. It is `super` that creates and sets up the object. Forget it, and you get a `ReferenceError`.',
          'Inside a method, `super.price(weeks)` calls the parent\'s version of `price`, with `this` still pointing to the violin. That is how `Violin` can reuse the calculation and add its €3 for the bow: 54 plus 3 is 57.',
          'A method in the child with the same name **overrides** the parent\'s method: it is found first, because it sits lower in the chain. The parent method still exists and can be reached with `super`. A child without its own constructor gets one that passes all arguments to the parent.'
        ]
      },
      {
        title: 'choose between fields, private fields and arrow functions',
        body: [
          '**Fields** written in the class body, such as `who = \'Iris\'`, create an own property on every instance. A field written with `#`, such as `#loans`, is **private**. Only code inside the class body can touch it. Writing `violin07.#loans` outside the class is a syntax error, and calling a method that reads it on a foreign object throws a `TypeError`.',
          '**Static** members belong to the class: `Instrument.currency` exists once, and instances do not have it.',
          { figure: 'fields' },
          'A method written the usual way lives on the prototype and is shared. If you pull it off the object and call it alone, `this` is `undefined` in class code, and you get a `TypeError`. An arrow function stored in a field keeps the instance as its `this`, so you can pass it as a callback safely. The price is one new function per instance, and it is not on the prototype: a subclass cannot call it with `super`.',
          'Choose the arrow field for a handler that you hand to other code, such as a button click. Choose the ordinary method for everything else, or use `bind` at the place where you pass it.'
        ]
      },
      {
        title: 'check types and handle keys from outside',
        body: [
          '`a instanceof Loan` asks one question: is `Loan.prototype` somewhere in the chain of `a`? It is also `true` for `Object`, because `Object.prototype` is at the end of the chain. It tells you about the chain, not about the data.',
          '`Object.create(null)` makes an object with **no** prototype. It borrows nothing, so it has no `toString` and `instanceof Object` is `false`. It is a clean place for keys that come from users. A `Map` is often even better.',
          'This brings up a security problem called **prototype pollution**. If code copies keys from outside data into objects, a key such as `__proto__` or `constructor` can lead it to write onto `Object.prototype`. Then every ordinary object in the program suddenly seems to have that property. The defence is: do not merge untrusted data deeply without a check, skip those keys, use `Object.hasOwn` when you read, or keep the data in a `Map`.',
          'The walk copies keys from a JSON text and skips the dangerous names, so `user.admin` stays `undefined`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Composition as another way' },
      'Inheritance says "a violin **is an** instrument". It works well for one clear family. It gets hard when two features do not fit one tree: some instruments need a case, some need insurance, and some need both.',
      'With **composition** you give an object the parts it needs, for example `{ code, pricing, addOns: [bowFee, caseFee] }`, and each part is a small object or function. Adding a new combination is just a new list, not a new subclass. Use `extends` when the relation is truly "is a" and will stay so, and composition when you are mixing features.',
      'Imagine a cello that needs a case and insurance. With subclasses you would need something like `InsuredCasedCello`. With composition you pass `[caseFee, insuranceFee]`, and `price` adds up what each part returns. You can test each fee on its own, and remove one without touching the others.'
    ],
    staffIntro: 'A staff-level answer adds four points: when inheritance becomes a burden, why shared objects need care, what privacy actually guarantees, and how to defend against hostile keys.',
    staffPoints: [
      { title: 'Deep trees are hard to change', body: [
        'A method call in a tree of four classes can jump between several files. A change in the base class reaches every child, including ones that the author never saw. This is often called the fragile base class problem.',
        { callout: { kind: 'staff', paras: ['Keep trees shallow. If a subclass overrides most of the parent, or needs to switch behaviour off, the relation is not really "is a". Move the varying parts into objects that are passed in.'] } }
      ] },
      { title: 'Do not add methods to built-in prototypes', body: [
        'Writing `Array.prototype.last = ...` gives every array in the program a new method. It can collide with a method that a later version of JavaScript adds, or with another library that does the same.',
        'The one accepted case is a **polyfill**, which adds a standard method to an old engine and follows the standard behaviour. Otherwise write a normal function that takes the array.'
      ] },
      { title: 'Private means private to the language, not secret', body: [
        'A `#` field cannot be reached by other code in the program. But anyone with the developer tools can inspect objects on their own machine. It protects your design from accidental use, not secrets from a user.',
        { callout: { kind: 'version', paras: ['Private fields, private methods and static blocks are available in current browsers and in Node. Check the support of older targets before you use them, and transpile if needed.'] } }
      ] },
      { title: 'Guard the boundary where data comes in', body: [
        'Pollution usually starts with a function that merges a user\'s JSON into an object, deeply. Put the check there, at the edge, and do not rely on every later reader being careful.',
        'Validate the shape of incoming data against a list of allowed keys. A schema check is better than a list of forbidden words, because it also rejects what you did not think of.'
      ] }
    ],
    walks: [
      { label: 'chain.js: shared rules and one exception', lang: 'js',
        code: `// chain.js: rules that instruments share, and one exception
'use strict';
const stringRules = { deposit: 50 };
const violin07 = Object.create(stringRules);
violin07.code = 'V-07';

console.log(violin07.deposit);                   // 50, found on stringRules
console.log(Object.hasOwn(violin07, 'deposit')); // false

violin07.deposit = 80;                           // writes on violin07 itself
console.log(violin07.deposit, stringRules.deposit); // 80 50

delete violin07.deposit;
console.log(violin07.deposit);                   // 50 again

console.log(Object.getPrototypeOf(violin07) === stringRules); // true
console.log(Object.getPrototypeOf(stringRules) === Object.prototype); // true
console.log(Object.getPrototypeOf(Object.prototype)); // null`,
        notes: [
          '`Object.create(stringRules)` builds an object with `stringRules` as its prototype. No property is copied.',
          '`hasOwn` answers `false` while the value is only borrowed.',
          'The assignment creates an own property. The shared rules keep 50.',
          'The last three lines walk the chain to its end, which is `null`.'
        ] },
      { label: 'new.js: the four steps written out', lang: 'js',
        code: `// new.js: what \`new\` does, written out by hand
function Instrument(code, weekly) {
  this.code = code;
  this.weekly = weekly;
}
Instrument.prototype.price = function (weeks) {
  return this.weekly * weeks;
};

function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);   // steps 1 and 2
  const result = Ctor.apply(obj, args);        // step 3
  const isObject = result !== null &&
    (typeof result === 'object' || typeof result === 'function');
  return isObject ? result : obj;              // step 4
}

const cello = new Instrument('C-02', 30);
const trumpet = myNew(Instrument, 'T-04', 12);
console.log(cello.price(2), trumpet.price(3));         // 60 36
console.log(Object.getPrototypeOf(cello) === Instrument.prototype); // true
console.log(cello.prototype);                          // undefined
console.log(Object.hasOwn(cello, 'price'));            // false`,
        notes: [
          '`this` inside the constructor is the new object, which gets `code` and `weekly`.',
          '`price` is written once, on the prototype, and both objects borrow it.',
          '`apply` calls the function with `this` set to `obj` and passes the arguments as a list.',
          'This simple `myNew` works for ordinary functions. It cannot call a `class`, which refuses a call without `new`.'
        ] },
      { label: 'hire.js: the class version', lang: 'js',
        code: `// hire.js: the same ideas with class syntax
class Instrument {
  static currency = '€';
  #loans = 0;
  constructor(code, weekly) {
    this.code = code;
    this.weekly = weekly;
  }
  price(weeks) {
    return this.weekly * weeks;
  }
  lend() {
    this.#loans += 1;
    return this.#loans;
  }
}

class Violin extends Instrument {
  constructor(code) {
    super(code, 18);
    this.size = '3/4';
  }
  price(weeks) {
    return super.price(weeks) + 3; // 3 for the bow
  }
}

const violin07 = new Violin('V-07');
console.log(Instrument.currency + violin07.price(3));    // €57
console.log(violin07.lend(), violin07.lend());           // 1 2
console.log(typeof Instrument);                          // function
console.log(Object.keys(violin07));                      // [ 'code', 'weekly', 'size' ]
console.log(Object.keys(Instrument.prototype));          // []
console.log(Violin.currency, Object.getPrototypeOf(Violin) === Instrument); // € true
try { Instrument('X', 1); } catch (e) { console.log(e.message); }
// Class constructor Instrument cannot be invoked without 'new'`,
        notes: [
          '`static currency` sits on the class, and `Violin` can see it through the link between the classes.',
          '`#loans` does not appear in `Object.keys`, and code outside cannot read it.',
          '`super(code, 18)` runs the parent constructor first. Only after that may `this` be used.',
          'The last line shows one difference from a plain function. The message is the one Node prints.'
        ] },
      { label: 'safe.js: callbacks, checks and hostile keys', lang: 'js',
        code: `// safe.js: callbacks, checks and keys from outside
class Loan {
  who = 'Iris';
  label() { return 'loan of ' + this.who; }
  labelArrow = () => 'loan of ' + this.who;
}
const a = new Loan(), b = new Loan();
console.log(a.label === b.label, a.labelArrow === b.labelArrow); // true false
const loose = a.label, bound = a.labelArrow;
console.log(bound()); // loan of Iris
try { loose(); } catch (e) { console.log(e.constructor.name); } // TypeError

console.log(a instanceof Loan, a instanceof Object); // true true
const bare = Object.create(null);
console.log(bare instanceof Object, bare.toString);  // false undefined

const settings = JSON.parse('{"__proto__": {"admin": true}}');
function copyInto(target, source) {
  for (const key of Object.keys(source)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    target[key] = source[key];
  }
  return target;
}
const user = copyInto({}, settings);
console.log(user.admin, Object.hasOwn(settings, '__proto__')); // undefined true`,
        notes: [
          '`label` is one function shared through the prototype. `labelArrow` is made again for each loan.',
          '`loose()` has no object in front of it, so `this` is `undefined` and reading `this.who` fails.',
          '`JSON.parse` creates a real own property with the name `__proto__`, which the loop must not copy.',
          '`copyInto` copies only one level. A deep merge needs the same check at every level.'
        ] }
    ],
    demos: [
      {
        title: 'Look up a property in a real chain',
        intro: 'These are real objects in your browser, made from two classes like the ones above, with a shared deposit of 50 added to `Instrument.prototype`. Look for a name on violin V-07, watch which object answers, then write a deposit and look again.',
        markup: `<div class="demo-controls"><label>Property <select class="pl-name"><option>weekly</option><option>deposit</option><option>price</option><option>toString</option><option>colour</option></select></label><button type="button" class="pl-look">Look up</button><button type="button" class="pl-write">Write deposit = 80</button><button type="button" class="pl-delete">Delete own deposit</button></div>
          <div class="demo-stage"><ol class="pl-list"></ol></div><p class="demo-readout pl-read" aria-live="polite"></p>`,
        css: '.pl-list .is-hit{color:#86efac;font-weight:700}:root[data-theme="light"] .pl-list .is-hit{color:#166534}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          class Instrument { price(weeks) { return this.weekly * weeks; } }
          Instrument.prototype.deposit = 50;
          class Violin extends Instrument { price(weeks) { return super.price(weeks) + 3; } }
          const violin07 = new Violin(); violin07.code = 'V-07'; violin07.weekly = 18;
          const names = new Map([[violin07, 'violin07'], [Violin.prototype, 'Violin.prototype'], [Instrument.prototype, 'Instrument.prototype'], [Object.prototype, 'Object.prototype']]);
          function look(prefix) {
            const key = $('.pl-name').value, seen = []; let at = violin07, found = null;
            while (at !== null) { const has = Object.hasOwn(at, key); seen.push([names.get(at), has]); if (has) { found = at; break; } at = Object.getPrototypeOf(at); }
            G.put($('.pl-list'), seen.map(([n, has]) => G.el('li', { class: has ? 'is-hit' : null }, n + (has ? ' has ' + key : ' does not have ' + key))));
            const value = violin07[key];
            G.put($('.pl-read'), prefix + (found ? key + ' was found on ' + names.get(found) + (typeof value === 'function' ? ' and is a function.' : ' and is ' + value + '.') : key + ' was not found anywhere, so the result is undefined.'));
          }
          $('.pl-look').addEventListener('click', () => look(''));
          $('.pl-write').addEventListener('click', () => { violin07.deposit = 80; $('.pl-name').value = 'deposit'; look('Written on violin07. '); });
          $('.pl-delete').addEventListener('click', () => { delete violin07.deposit; $('.pl-name').value = 'deposit'; look('Own property removed. '); });
          look('');
        },
        read: 'weekly is found on violin07 itself, price one link up on Violin.prototype, and deposit two links up. Writing deposit puts 80 on violin07 and leaves 50 on Instrument.prototype. Deleting shows 50 again.'
      },
      {
        title: 'A method or an arrow field',
        intro: 'Here two loans come from one class. Call each function on the loan and then on its own, as a callback would.',
        markup: `<div class="demo-controls"><label>Function <select class="pa-kind"><option value="method">label (method)</option><option value="arrow">labelArrow (field)</option></select></label><button type="button" class="pa-on">Call on the loan</button><button type="button" class="pa-alone">Call on its own</button><button type="button" class="pa-patch">Change the prototype method</button></div>
          <div class="demo-stage"><p>Same function on both loans: <strong class="pa-same"></strong></p><p>Result: <strong class="pa-out">not called yet</strong></p></div><p class="demo-readout pa-read" aria-live="polite"></p>`,
        css: '.pa-out{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          class Loan { constructor(who) { this.who = who; this.labelArrow = () => 'loan of ' + this.who; } label() { return 'loan of ' + this.who; } }
          const iris = new Loan('Iris'), ben = new Loan('Ben'), original = Loan.prototype.label;
          const key = () => $('.pa-kind').value === 'method' ? 'label' : 'labelArrow';
          function same() { G.put($('.pa-same'), String(iris[key()] === ben[key()])); }
          function call(alone) {
            let out, text;
            try {
              const fn = iris[key()];
              out = alone ? fn() : iris[key()]();
              text = alone ? 'It worked alone, because the arrow function kept its this.' : 'Called on the loan, so this is Iris.';
            } catch (e) { out = e.name; text = 'Alone, this is undefined inside the method, so reading who fails.'; }
            G.put($('.pa-out'), out); G.put($('.pa-read'), text); same();
          }
          $('.pa-on').addEventListener('click', () => call(false)); $('.pa-alone').addEventListener('click', () => call(true));
          $('.pa-patch').addEventListener('click', () => {
            Loan.prototype.label = Loan.prototype.label === original ? function () { return 'hire for ' + this.who; } : original;
            G.put($('.pa-out'), iris.label() + ' | ' + ben.label()); G.put($('.pa-read'), 'Both loans borrow label, so both changed at once. The arrow fields are their own and did not change.'); same();
          });
          $('.pa-kind').addEventListener('change', () => { G.put($('.pa-out'), 'not called yet'); G.put($('.pa-read'), 'Choose a call.'); same(); });
          same(); G.put($('.pa-read'), 'Choose a call.');
        },
        read: 'The method gives one shared function, so the comparison is true, and calling it alone throws a TypeError. The arrow field is a different function on each loan and works alone. Changing the prototype method changes both loans; the button switches it back and forth.'
      }
    ],
    mistakes: [
      { wrong: 'A new object gets a copy of all the methods.', right: 'It gets a link to the prototype and borrows the methods when you read them.' },
      { wrong: '`violin07.deposit = 80` changes the rules for all violins.', right: 'It creates an own property on `violin07`. The shared object stays the same.' },
      { wrong: '`cello.prototype` is the prototype of `cello`.', right: 'Use `Object.getPrototypeOf(cello)`. `prototype` is a property of the function or class, not of instances.' },
      { wrong: 'A class is completely the same as a function with a prototype.', right: 'It is built on them, but it is strict, needs `new`, hides its methods from enumeration and has a temporal dead zone.' },
      { wrong: 'I can use `this` before `super()` if I am careful.', right: 'The child constructor has no object until `super()` has run. It throws a `ReferenceError`.' },
      { wrong: 'Arrow functions in fields are always better than methods.', right: 'They make one function per instance and cannot be called with `super`. Use them for callbacks, and methods otherwise.' },
      { wrong: 'Copying any JSON into my object is harmless.', right: 'Keys such as `__proto__` can pollute prototypes in a careless deep merge. Check the keys or use a `Map`.' }
    ],
    say: [
      'JavaScript objects borrow from other objects. When I read a property that is not there, the engine follows the prototype link until it finds it or reaches null. When I write, the property usually lands on the object itself and hides the borrowed one.',
      'new creates an empty object, links it to the constructor\'s prototype, runs the constructor with this pointing to it, and returns it unless the constructor returns another object. A class is built on the same parts, but its body is strict, it cannot be called without new, its methods are not enumerable, and it has a temporal dead zone. extends links both the prototypes and the classes, and super calls the parent.',
      'I use inheritance for a clear is-a relation and composition when features have to be mixed. I also avoid editing built-in prototypes and check keys from outside, so that nobody can pollute Object.prototype.'
    ],
    follow: [
      ['How can you tell whether a property is own or inherited?', '`Object.hasOwn(obj, key)` is true only for an own property. The `in` operator is true for own and inherited ones. I would use `hasOwn` when reading keys from data that might not be trusted. `Object.keys` lists only own enumerable string keys, which is often what I want for a loop.'],
      ['Why do methods on the prototype save memory?', 'They exist once per class, and every instance borrows them. A function created in a field or in the constructor is a new object for each instance. For a few objects this does not matter. For many thousands it can, so I would measure before changing anything.'],
      ['What is the difference between `super` and `this`?', '`this` is the object the method was called on. `super.price` looks for `price` starting from the parent of the class where the method is written, but still runs it with the same `this`. So the parent code sees the violin\'s fields.'],
      ['Can `instanceof` be wrong?', 'It only checks the prototype chain, so an object made with `Object.create(Violin.prototype)` passes although no constructor ran. Across two frames or windows, each has its own `Array`, so use `Array.isArray` for arrays. For your own data, check the fields you actually need.'],
      ['When would you prefer a factory function over a class?', 'When I want true privacy through closures, no `this` worries, and simple composition. I pay with new functions per object. A class is better when many instances share behaviour and the team reads class syntax easily.']
    ],
    quiz: [
      ['`const o = Object.create({ a: 1 }); o.a = 2; delete o.a;` What is `o.a`?', '1. The write made an own property, the delete removed it, and the borrowed value is visible again.'],
      ['What does `Object.getPrototypeOf(violin07) === Violin.prototype` give for `violin07 = new Violin(\'V-07\')`?', 'true. `new` linked the instance to `Violin.prototype`.'],
      ['`stringRules.accessories = []` and you call `violin07.accessories.push(\'rosin\')`. Which instruments have rosin?', 'All that borrow that array, because nothing was assigned on `violin07`. The shared array itself changed.'],
      ['A class `Instrument` is used on the line above its declaration. What happens?', 'A `ReferenceError`, because of the temporal dead zone.'],
      ['A child constructor reads `this.size` before calling `super()`. Result?', 'A `ReferenceError`. `super()` must come first.'],
      ['`const f = loan.label; f();` in class code. What happens and why?', 'A `TypeError`. There is no object in front of the call, so `this` is `undefined`.'],
      ['Why does `Object.create(null)` help when keys come from users?', 'The object has no prototype, so there is nothing to borrow or to shadow. A key such as `toString` is just data.']
    ],
    takeaways: [
      'Reading a property follows the prototype chain until a match or `null`.',
      'Writing usually creates an own property on the object you write to.',
      '`new` creates, links, runs and returns.',
      '`Ctor.prototype` is for new instances; `Object.getPrototypeOf(obj)` is the link of one object.',
      'A class is built on functions and prototypes, with stricter rules.',
      'Methods are shared; arrow fields are made per instance and keep `this`.',
      'Treat keys from outside with care, and prefer composition when features mix.'
    ],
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
      ['ECMAScript specification: class definitions', 'https://tc39.es/ecma262/#sec-class-definitions']
    ],
    portal: {
      good: [
        'Property reads walk the prototype chain to null; writes usually create own properties.',
        'A class is built on constructor functions and prototypes, but is strict, needs new, has non-enumerable methods and a temporal dead zone.'
      ],
      code: { lang: 'js', tags: ['javascript', 'prototypes', 'classes'], src: "class Violin extends Instrument {\n  constructor(code) { super(code, 18); }\n  price(weeks) { return super.price(weeks) + 3; }\n}\nnew Violin('V-07').price(3); // 57" }
    }
  });
})();
