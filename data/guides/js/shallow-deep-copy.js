(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: plan on the left, draft on the right, the seat lists in the middle.
  // draft: null, 'shared' (same tables list as plan) or 'own' (its own tables list).
  const fr = (title, draft, draftTitle, t2, t2c, t3, note, k = 'd-dim') => `${T(360, 20, title, 'd-mono d-mid')}
    ${B(20, 40, 180, 50, 'f-blue', ['plan', 'd-bold'], ['"Plan A"', S])}${draft ? B(520, 40, 180, 50, 'f-purple', ['draft', 'd-bold'], [draftTitle, S]) : ''}
    ${B(20, 120, 180, 50, 'f-grey', ['tables of plan', 'd-small d-text'])}${A('M110 90 V112')}
    ${B(270, 150, 180, 50, 'f-green', ['Table 1', 'd-small d-text'], ['Nadia, Tom, Omar', S])}${B(270, 220, 180, 50, t2c, ['Table 2', 'd-small d-text'], [t2, S])}
    ${A('M200 150 L262 168')}${A('M200 160 L262 236')}
    ${draft === 'shared' ? A('M520 70 L208 122', '-bad') : ''}
    ${draft === 'own' ? B(520, 120, 180, 50, 'f-purple', ['tables of draft', 'd-small d-text']) + A('M610 90 V112') + A('M520 155 L458 168', '-good') : ''}
    ${t3 ? B(520, 220, 180, 50, 'f-yellow', ['new Table 2', 'd-small d-text'], [t3, S]) + A('M610 170 V212', '-good') : (draft === 'own' ? A('M520 165 L458 232', '-good') : '')}${T(360, 298, note, k + ' d-mid')}`;

  registerGuide('shallow-deep-copy', {
    schema: 2,
    id: 'shallow-deep-copy', track: 'js', order: 6, level: 'Easy',
    title: 'Shallow vs deep copy: spread, Object.assign, JSON and structuredClone',
    concepts: ['javascript', 'immutability', 'copying', 'structuredclone'],
    verified: '2026-12-24',
    goal: 'Nadia and Tom are planning their wedding. They have a seating plan, Plan A, and they want to try another one without losing the first. Then Aunt Rosa replies late. They copy the plan, seat her at Table 2 in the copy, and find that she has appeared in the original too. By the end of this guide you will know why, which copy to use when, what each method loses, and how to copy only the part you change.',
    question: ['Shallow vs deep copy: spread, Object.assign, JSON and structuredClone.'],
    ask: [
      'What is the difference between a **reference**, a **shallow copy** and a **deep copy**?',
      'Which level do **spread**, `Object.assign`, `slice` and `Array.from` share?',
      'What does **`structuredClone`** keep, and what does it refuse or lose?',
      'What exactly does the **JSON** round trip change, and when is **no copy** needed?'
    ],
    plain: 'When you copy an object, how much of it is really new? Which method gives a fully independent copy, what does each one damage on the way, and when should you not copy at all?',
    expects: [
      'That you know assignment gives a **second name**, not a second object.',
      'That you can say spread copies **one level**, and show the bug this causes.',
      'That you pick `structuredClone` for deep copies and know its limits.',
      'That you list what the JSON trick changes.',
      'That you can update nested data by copying **only the changed path**.'
    ],
    words: [
      ['Value', 'A piece of data such as a number, a string or an object.'],
      ['Primitive', 'A simple value: string, number, boolean, `undefined`, `null`, bigint or symbol. It is copied as a whole.'],
      ['Object', 'A collection of properties. Arrays, dates and maps are objects too.'],
      ['Reference', 'What a variable holds for an object: a way to find it, not the object itself.'],
      ['Alias', 'A second name for the very same object.'],
      ['Nested', 'Inside another object, such as a list inside a list.'],
      ['Shallow copy', 'A new outer object whose properties still point to the same inner objects.'],
      ['Deep copy', 'A copy in which every nested object is new too.'],
      ['Mutation', 'Changing an existing object, for example with `push`.'],
      ['Spread', 'The `...` syntax that puts the items of one thing into a new one.'],
      ['JSON', 'A text format for data. It can hold only a few kinds of value.'],
      ['Cycle', 'An object that contains itself, directly or through other objects.'],
      ['Structural sharing', 'Making new objects only along the changed path and reusing the rest.'],
      ['Freeze', 'To make an object refuse changes to its own properties.']
    ],
    prereqs: [['js-basics', 'variables, arrays and functions'], ['js-objects-arrays', 'objects, spread and references'], ['prototypes-classes', 'what a class instance borrows from its prototype']],
    analogy: {
      title: 'the seating plan on the kitchen table',
      paras: [
        'Nadia writes the seating plan on paper: a cover sheet with the title, and for each table a card with the names. The cover sheet does not hold the cards. It only says where they are. If she photocopies **only the cover sheet**, the new sheet still points to the same cards. Writing a name on the card of Table 2 changes it for both plans.',
        'That is a **shallow copy**: a new outer sheet, the same cards inside. A **deep copy** photocopies every card too. Then she can scribble freely. It costs more paper, and often she needs only one new card: copy the cover sheet and the card she is about to change, and keep using the other cards. The fix is to know which parts your copy shares.'
      ]
    },
    figures: [
      {
        id: 'alias', viewBox: '0 0 720 184', title: 'Two names, one object',
        desc: 'The variables plan and alias both point to one object, the plan titled Plan A. No new object was made.',
        caption: '`const alias = plan` copies the **reference**. There is still only one plan.',
        svg: `${B(60, 36, 150, 46, 'f-blue', ['plan', M])}${B(60, 112, 150, 46, 'f-purple', ['alias', M])}${B(420, 50, 240, 94, 'f-green', ['one object', 'd-bold'], ['title: "Plan A"', M], ['tables: [...]', M])}${A('M210 59 L410 82')}${A('M210 135 L410 112')}`
      },
      {
        id: 'shallow', viewBox: '0 0 720 230', title: 'What a shallow copy shares',
        desc: 'Two outer objects, plan and draft, are separate. Their tables properties point to the same array, and that array holds the same two table objects.',
        caption: '`{ ...plan }` makes **one** new object. Everything inside it is the same as before.',
        svg: `${B(60, 24, 170, 62, 'f-blue', ['plan', 'd-bold'], ['title, tables', S])}${B(490, 24, 170, 62, 'f-purple', ['draft', 'd-bold'], ['title, tables', S])}${B(260, 100, 200, 46, 'f-red', ['the same tables array', 'd-small d-text'])}${A('M145 86 L260 112', '-bad')}${A('M575 86 L460 112', '-bad')}${B(150, 172, 180, 46, 'f-grey', ['Table 1', 'd-small d-text'])}${B(390, 172, 180, 46, 'f-grey', ['Table 2', 'd-small d-text'])}${A('M300 146 L250 164')}${A('M420 146 L470 164')}`
      },
      {
        id: 'deep', viewBox: '0 0 720 230', title: 'A deep copy shares nothing',
        desc: 'Plan and draft each have their own tables array and their own table objects. There is no arrow from one side to the other.',
        caption: '`structuredClone(plan)` makes **every** object new, so a change to the draft cannot reach the plan.',
        svg: `${['plan', 'draft'].map((n, i) => { const x = 20 + i * 364, k = i ? 'f-purple' : 'f-blue'; return `${B(x + 76, 20, 180, 46, k, [n, 'd-bold'])}${B(x + 76, 100, 180, 46, k, ['its own tables', 'd-small d-text'])}${A(`M${x + 166} 66 V92`, '-good')}${B(x, 178, 156, 42, k, ['Table 1', 'd-small d-text'])}${B(x + 176, 178, 156, 42, k, ['Table 2', 'd-small d-text'])}${A(`M${x + 130} 146 L${x + 90} 170`, '-good')}${A(`M${x + 200} 146 L${x + 240} 170`, '-good')}`; }).join('')}${L('M360 12 V222')}`
      },
      {
        id: 'json', viewBox: '0 0 720 264', title: 'What the JSON round trip changes',
        desc: 'A table of five values before and after. A Date becomes a string. A Map becomes an empty object. undefined and functions disappear from objects. NaN becomes null. A BigInt and a cycle make it throw an error.',
        caption: 'JSON has only **a few** kinds of value. Everything else is changed, dropped or refused.',
        svg: `${T(130, 22, 'in the plan', 'd-dim d-mid')}${T(520, 22, 'after JSON.parse(JSON.stringify())', 'd-dim d-mid')}${[['a Date', 'a string', 'f-orange'], ['a Map with a diet', '{ }', 'f-orange'], ['undefined or a function', 'the property is gone', 'f-red'], ['NaN or Infinity', 'null', 'f-orange'], ['a BigInt or a cycle', 'TypeError', 'f-red']].map(([a, b, k], i) => `${B(20, 36 + i * 44, 220, 36, 'f-grey', [a, 'd-small d-text'])}${A(`M240 ${54 + i * 44} H392`)}${B(400, 36 + i * 44, 240, 36, k, [b, M])}`).join('')}`
      },
      {
        id: 'path', viewBox: '0 0 720 244', title: 'Copy only the path you change',
        desc: 'The draft gets a new outer object, a new tables array and a new Table 2 with a new seat list. Table 1 is shared with the plan.',
        caption: 'Only the objects **on the way** to the change are new. Table 1 is shared, which is safe while nobody mutates it.',
        svg: `${B(40, 30, 160, 46, 'f-blue', ['plan', M])}${B(520, 30, 160, 46, 'f-yellow', ['draft (new)', M])}${B(40, 110, 160, 46, 'f-blue', ['tables', M])}${B(520, 110, 160, 46, 'f-yellow', ['tables (new)', M])}${A('M120 76 V102')}${A('M600 76 V102', '-good')}${B(270, 110, 180, 46, 'f-green', ['Table 1, shared', 'd-small d-text'])}${B(40, 190, 160, 46, 'f-blue', ['Table 2', 'd-small d-text'], ['Ben, Iris', S])}${B(520, 190, 160, 46, 'f-yellow', ['Table 2 (new)', 'd-small d-text'], ['Ben, Iris, Rosa', S])}${A('M120 156 V182')}${A('M600 156 V182', '-good')}${A('M200 133 H262')}${A('M520 133 H458', '-good')}`
      }
    ],
    steppers: [{
      id: 'seats', viewBox: '0 0 720 310', title: 'Seating Rosa in the draft',
      desc: 'Seven frames. First only the plan exists. A shallow copy points to the same tables. Changing the title affects only the draft. Pushing Rosa into Table 2 changes the plan too. Then the draft is made again by copying the path: a new tables array, a new Table 2, while Table 1 stays shared. Pushing Rosa now changes only the draft.',
      svg: `<g class="step-frame" data-caption="Step 1: there is one plan. Its tables list holds Table 1 and Table 2. Table 2 has Ben and Iris.">${fr('const plan = { ... }', null, '', 'Ben, Iris', 'f-grey', '', 'one plan, two tables')}</g>
        <g class="step-frame" data-caption="Step 2: const draft = { ...plan } makes a new outer object. Its tables property points to the very same list as the plan.">${fr('const draft = { ...plan }', 'shared', '"Plan A"', 'Ben, Iris', 'f-grey', '', 'the tables list is shared', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: draft.title = 'Plan B' changes only the draft. The title is a property of the new outer object.">${fr("draft.title = 'Plan B'", 'shared', '"Plan B"', 'Ben, Iris', 'f-grey', '', 'the title is safe: it lives on the new object', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: draft.tables[1].seats.push('Rosa') changes an object that both plans reach. Rosa appears at Table 2 in the original too.">${fr("draft.tables[1].seats.push('Rosa')", 'shared', '"Plan B"', 'Ben, Iris, Rosa', 'f-red', '', 'the original has changed: this is the bug', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: we start again and copy the path instead. The draft gets its own tables list, made with map, which still points to the same two tables.">${fr('tables: plan.tables.map(...)', 'own', '"Plan A"', 'Ben, Iris', 'f-grey', '', 'new list, same tables inside')}</g>
        <g class="step-frame" data-caption="Step 6: for Table 2, map returns a new object with a new seats array. Table 1 is returned as it was, so it is shared.">${fr('{ ...t, seats: [...t.seats, "Rosa"] }', 'own', '"Plan A"', 'Ben, Iris', 'f-grey', 'Ben, Iris, Rosa', 'only Table 2 is new', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the plan still has Ben and Iris at Table 2. The draft has Rosa. Table 1 is one object that neither side changed.">${fr('plan stays, draft differs', 'own', '"Plan A"', 'Ben, Iris', 'f-green', 'Ben, Iris, Rosa', 'two plans, and only the path was copied', 'd-good')}</g>`
    }],
    bigPicture: [
      'A variable that holds an object holds a **reference** to it, not the object itself. Copying the reference gives a second name for the same thing. To get a separate object you have to build a new one, and you decide how deep the new part goes.',
      { figure: 'alias' },
      'There are three levels: **alias** (nothing new), **shallow copy** (the outer object is new) and **deep copy** (everything is new). Most bugs come from believing you have the third when you have the second.'
    ],
    stepsIntro: ['The wedding is on 12 June 2027. Table 1 seats Nadia, Tom and Omar, and Table 2 seats Ben and Iris. Iris is vegan. Aunt Rosa has just replied, and Nadia wants to try seating her at Table 2.'],
    steps: [
      {
        title: 'know what assignment does',
        body: [
          'With a primitive, such as a number or a string, `let b = a` gives `b` the value. Changing `b` later cannot change `a`. With an object, `const alias = plan` gives a second reference to the same object.',
          'So `alias === plan` is `true`. The operator `===` asks whether both sides are the **same object**, not whether they look alike. Two separate objects with the same content give `false`.',
          '`const` does not help here. It stops you from pointing the name somewhere else. It does not stop anyone from changing what the name points to. Function arguments work the same way: a function receives a reference and can change your object.',
          'Picture a function `seatGuest(plan, name)` that runs `plan.tables[1].seats.push(name)`. It returns nothing and still changes your plan, because the parameter is one more name for the same object. That can be what you want. It becomes a bug when the caller did not expect it. A function that promises a new plan should return a new one and leave the input alone.',
          'Primitives can never surprise you like this, because no operation changes a string or a number in place. Every operation gives a new value.'
        ]
      },
      {
        title: 'make a shallow copy and see what it shares',
        body: [
          { figure: 'shallow' },
          'Spread, `{ ...plan }`, makes a new object and puts the same property values into it. A property value that is an object is a reference, so the reference is copied. So `draft.tables === plan.tables` is `true`.',
          'The same is true of the other common methods. For arrays, `list.slice()`, `[...list]`, `Array.from(list)` and `Object.assign([], list)` all make a new array, and each item is the same value as before. `Object.assign({}, plan)` does the same for objects.',
          { stepper: 'seats' },
          'Assigning to a **top-level** property is safe. `draft.title = \'Plan B\'` changes only the draft. Reaching **inside** and mutating is not: `draft.tables[1].seats.push(\'Rosa\')` changes the list that both plans use.',
          { table: { title: 'How far does each copy go?', head: ['Method', 'Outer object new?', 'Inner objects new?'], rows: [['`const b = a`', 'No', 'No'], ['spread, `Object.assign`', 'Yes', 'No'], ['`slice`, `Array.from`, `[...a]`', 'Yes', 'No'], ['`structuredClone(a)`', 'Yes', 'Yes'], ['JSON round trip', 'Yes', 'Yes, but changed']] } },
          '`Object.assign` differs from spread in one way: it **assigns** to an existing target, so a setter on the target runs, and it changes its first argument. Spread always builds a new object. Both read getters and keep the **result**, not the getter.',
          'Neither keeps the prototype: spread of a class instance gives a plain object, so its methods are gone.',
          'A list of objects is the most common trap. `const copy = guests.slice()` gives a new list, so `copy.push(...)` and `copy.sort()` leave the original alone. But `copy[0].diet = \'vegan\'` changes the guest that both lists hold.',
          'The same holds for `filter`, `concat` and `toSorted`: they return new arrays that contain the old objects.'
        ]
      },
      {
        title: 'make a deep copy with structuredClone',
        body: [
          { figure: 'deep' },
          '`structuredClone(plan)` walks through the whole object and builds new copies of everything inside. After that, pushing Rosa into the draft changes nothing in the plan. It is built into current browsers, and into Node.',
          'It keeps many types that JSON cannot: a `Date` stays a `Date`, a `Map` stays a `Map`, a `Set` stays a `Set`, and `undefined`, `NaN` and `BigInt` survive. It also handles **cycles**: if the plan contains itself, the copy contains itself, not the original.',
          'It **refuses** functions and DOM nodes, with a `DataCloneError`. Symbols on their own cannot be cloned either.',
          'It **loses** some things without any error. The prototype is not kept, so a `Table` instance comes back as a plain object without `count`. Getters and setters are not copied: the getter is read once and its value is stored. Private fields of classes are not copied, and property settings such as read-only are dropped.',
          'Two objects that are one and the same inside the plan stay one and the same in the copy. If Table 1 and a `headTable` property point to the same object, then in the clone they again point to one shared new object. That is the same memory that makes cycles work.',
          'So `structuredClone` suits plain data with rich types, for example a form that the user may cancel. It does not suit a model with classes and methods.',
          { callout: { kind: 'warn', paras: ['A function somewhere deep inside stops the whole clone. If your objects carry methods or class instances, write a copy method for them or keep data and behaviour apart.'] } }
        ]
      },
      {
        title: 'know what the JSON way changes',
        body: [
          { figure: 'json' },
          'An old trick is `JSON.parse(JSON.stringify(plan))`. It turns the object into text and builds new objects from the text. It is deep, but JSON allows only strings, numbers, booleans, `null`, arrays and plain objects, so other things are changed.',
          'A `Date` turns into a string and **stays** a string. A `Map` and a `Set` become `{}`, with their contents gone. A property whose value is `undefined`, a function or a symbol is dropped. In an array it becomes `null`. `NaN` and `Infinity` become `null`. A `BigInt` or a cycle throws a `TypeError`.',
          'None of this except the last two produces an error, so the damage shows up much later. In the walk, the date is a string afterwards, and calling `getTime()` on it would fail. JSON is still the right tool for **sending** data, where you want text.',
          'An object can choose its own JSON form with a `toJSON` method. `Date` has one, which is why a date becomes a string such as `2027-06-12T14:00:00.000Z`. To get a date back you have to convert it yourself, with `new Date(text)` for the fields that you know are dates.',
          'Many programs do this conversion in one place, right where the data arrives. That is better than guessing later whether a value is a date or a string.'
        ]
      },
      {
        title: 'copy only the path you change',
        body: [
          { figure: 'path' },
          'Often a full deep copy is not needed. To seat Rosa, only Table 2 changes. So make a new outer object, a new tables array and a new Table 2 with a new seat list, and keep everything else. This is called **structural sharing**.',
          'In the code, `map` builds the new array. For the table that changes, return a spread copy with a new list. For every other table, return the table itself. After this, `draft.tables[0] === plan.tables[0]` is `true`.',
          'The shared parts are safe **only while nobody mutates them**. That is why this style goes together with never changing objects in place. In React, state is updated in exactly this way, so that React can see which parts changed. Libraries such as Immer let you write the change as if you were mutating, and do the path copy for you.',
          'The rule for any depth is the same: every object that you pass through on the way to the change must be new, including the outer one. If you skip one, the old object changes, and you are back at the bug from the start. For example, spreading `plan` and `tables` but pushing into the old `seats` array still changes the original.'
        ]
      },
      {
        title: 'do not rely on freeze to protect the inside',
        body: [
          '`Object.freeze(obj)` stops changes to the object\'s own properties: you cannot add, remove or replace them. In strict code and modules an attempt throws a `TypeError`; in other code it silently does nothing.',
          'But freeze is **shallow**. A frozen plan still has a changeable tables array, so `frozen.tables[0].seats.push(\'Ben\')` works. In the walk the list grows from 3 to 4.',
          'To freeze everything you have to walk the object and freeze each part, as `deepFreeze` does in the walk. It is useful in tests and development, where it turns a silent mutation into a loud error. It does not make a copy.'
        ]
      },
      {
        title: 'decide whether you need a copy at all',
        body: [
          'A copy costs time and memory in proportion to what is copied. For a small plan you will not notice. For a large list copied on every keystroke you may.',
          'Ask three questions. Will anybody **change** this data? If not, share it. Do you change only a small part? Then copy that path. Do you need a fully independent version, such as a draft that the user can cancel? Then `structuredClone`, if the data allows it.',
          'Also check where the data came from. A fresh result from `JSON.parse` has no other owner, so copying it again buys nothing.',
          'If two parts of a program both need to change their own version, copy once at the border between them and say who owns which. This is simpler than copying defensively at every step, and it is easier to review.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which copy, in one look' },
      { ordered: ['Only reading it? Do not copy.', 'Changing a top-level property? Spread is enough.', 'Changing something nested? Copy every object on the path.', 'Need a full independent draft of plain data? `structuredClone`.', 'Need text to send or store? JSON, and check which values survive.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how copying relates to change detection, how to handle class instances, how performance depends on size, and how to stop the bug from coming back.',
    staffPoints: [
      { title: 'Sharing is how change detection works', body: [
        'Many tools decide whether something changed by comparing references with `===`. If you mutate an object in place, the reference stays the same and they think nothing happened. A new object along the changed path makes the change visible, and unchanged parts keep their reference.',
        { callout: { kind: 'staff', paras: ['A deep clone on every update breaks this: every reference is new, so everything looks changed. Copy the path, not the world.'] } }
      ] },
      { title: 'Class instances need their own copy', body: [
        'Neither spread nor `structuredClone` keeps the class. A method on the class can create a proper new instance, for example `withSeats(seats)` that returns a new `Table`.',
        'This keeps the rules for copying next to the data they protect, and it survives when someone adds a new field.',
        'If you receive such data from a server or from storage, you only have plain objects. Build the instances from that data in one place, and do not expect a copy function to bring the class back.'
      ] },
      { title: 'Measure before choosing for speed', body: [
        'Claims that one method is always fastest depend on the engine, the shape of the data and its size. Do not repeat a ranking from memory. Time your own data with `performance.now()`.',
        'More important than the speed of one copy is **how often** it runs and **how much** it copies.',
        'Very large binary data is a special case. `structuredClone` can also **transfer** some objects, such as an `ArrayBuffer`, instead of copying them. The original is then emptied and can no longer be used.'
      ] },
      { title: 'Make the mistake hard to make', body: [
        'Type the data as read-only in TypeScript, so that `push` on it is a compile error. Freeze test fixtures, so that a function that mutates its input fails a test.',
        'And give the shared update a name, such as `moveGuest(plan, name, table)`, so that the path copy is written once and reviewed once.'
      ] }
    ],
    walks: [
      { label: 'refs.js: a second name is not a second plan', lang: 'js',
        code: `// refs.js: a second name is not a second plan
const plan = {
  title: 'Plan A',
  tables: [
    { name: 'Table 1', seats: ['Nadia', 'Tom', 'Omar'] },
    { name: 'Table 2', seats: ['Ben', 'Iris'] }
  ]
};

const alias = plan;
const draft = { ...plan };
console.log(alias === plan, draft === plan);       // true false
console.log(draft.tables === plan.tables);         // true

draft.title = 'Plan B';
draft.tables[1].seats.push('Rosa');
console.log(plan.title);                            // Plan A
console.log(plan.tables[1].seats.join(', '));       // Ben, Iris, Rosa

const list = ['Ben', 'Iris'];
const copies = [list.slice(), [...list], Array.from(list), Object.assign([], list)];
console.log(copies.every(c => c !== list));         // true`,
        notes: [
          'The alias is the same object. The draft is a new outer object.',
          'The `tables` property of both holds the same reference.',
          'The title stayed `Plan A`, but the seat list of Table 2 changed in the original.',
          'The last lines show four ways to copy an array. All make a new array, none copies the items.'
        ] },
      { label: 'clone.js: what structuredClone keeps and loses', lang: 'js',
        code: `// clone.js: a deep copy with structuredClone
const plan = {
  day: new Date('2027-06-12T14:00:00Z'),
  diet: new Map([['Iris', 'vegan']]),
  guests: new Set(['Ben', 'Iris']),
  tables: [{ name: 'Table 2', seats: ['Ben', 'Iris'] }]
};
plan.self = plan; // a cycle

const draft = structuredClone(plan);
draft.tables[0].seats.push('Rosa');
console.log(plan.tables[0].seats.join(', '));        // Ben, Iris
console.log(draft.day instanceof Date, draft.diet.get('Iris')); // true vegan
console.log(draft.guests.has('Ben'), draft.self === draft);     // true true

try { structuredClone({ print: () => 1 }); }
catch (e) { console.log(e.name); }                   // DataCloneError

class Table {
  constructor() { this.seats = []; }
  count() { return this.seats.length; }
}
const copy = structuredClone(new Table());
console.log(copy instanceof Table, copy.count);      // false undefined

const withGetter = structuredClone({ a: 2, get twice() { return this.a * 2; } });
console.log(Object.getOwnPropertyDescriptor(withGetter, 'twice').value); // 4`,
        notes: [
          'The plan contains itself. The copy contains itself, so the cycle is kept.',
          'The date, map and set keep their types.',
          'A function cannot be cloned, and the error says so.',
          'The `Table` comes back as a plain object, and the getter as a plain value of 4.'
        ] },
      { label: 'json.js: the round trip changes things', lang: 'js',
        code: `// json.js: what the JSON round trip changes
const plan = {
  day: new Date('2027-06-12T14:00:00Z'),
  diet: new Map([['Iris', 'vegan']]),
  note: undefined,
  print() { return 'ok'; },
  price: NaN,
  seats: [undefined, Infinity]
};

const draft = JSON.parse(JSON.stringify(plan));
console.log(draft.day);          // 2027-06-12T14:00:00.000Z
console.log(typeof draft.day);   // string
console.log(draft.diet);         // {}
console.log(Object.keys(draft)); // [ 'day', 'diet', 'price', 'seats' ]
console.log(draft.price, draft.seats); // null [ null, null ]

try { JSON.stringify({ n: 1n }); }
catch (e) { console.log(e.constructor.name); } // TypeError
const loop = {}; loop.self = loop;
try { JSON.stringify(loop); }
catch (e) { console.log(e.constructor.name); } // TypeError`,
        notes: [
          'The date is now only text.',
          '`note` and `print` are gone, so the keys list has four names.',
          '`NaN` and `Infinity` became `null`, and so did the `undefined` in the array.',
          'BigInt and a cycle are the loud cases. The rest is silent.'
        ] },
      { label: 'path.js: copy only the change, and freeze', lang: 'js',
        code: `// path.js: copy only what you change, and freeze is shallow
const plan = {
  tables: [
    { name: 'Table 1', seats: ['Nadia', 'Tom', 'Omar'] },
    { name: 'Table 2', seats: ['Ben', 'Iris'] }
  ]
};

const draft = {
  ...plan,
  tables: plan.tables.map((t, i) =>
    i === 1 ? { ...t, seats: [...t.seats, 'Rosa'] } : t
  )
};
console.log(plan.tables[1].seats.length, draft.tables[1].seats.length); // 2 3
console.log(draft.tables[0] === plan.tables[0]);  // true, shared and unchanged
console.log(draft.tables[1] === plan.tables[1]);  // false

const frozen = Object.freeze(structuredClone(plan));
frozen.tables[0].seats.push('Ben');               // still allowed
console.log(frozen.tables[0].seats.length);       // 4
console.log(Object.isFrozen(frozen), Object.isFrozen(frozen.tables)); // true false

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}
deepFreeze(plan);
try { plan.tables[0].seats.push('x'); }
catch (e) { console.log(e.constructor.name); }    // TypeError`,
        notes: [
          'Only Table 2 is rebuilt. `map` passes Table 1 through.',
          'Moving a guest from one table to another would rebuild both tables, with a second case in `map`.',
          'The frozen object still has a list you can change.',
          '`deepFreeze` skips anything already frozen. It is a small helper for tests, not for sets or maps.'
        ] }
    ],
    demos: [
      {
        title: 'Seat Rosa in a draft',
        intro: 'Pick how to make the draft, then add Rosa to Table 2 of the draft. These are real JavaScript copies, so the original changes exactly when the method shares it.',
        markup: `<div class="demo-controls"><label>Make the draft with <select class="cp-how"><option value="alias">const draft = plan</option><option value="spread">{ ...plan }</option><option value="clone">structuredClone(plan)</option><option value="path">copy the path</option></select></label><button type="button" class="cp-move">Add Rosa to Table 2 of the draft</button><button type="button" class="cp-reset">Start again</button></div>
          <div class="demo-stage"><p>Table 2 of the plan: <strong class="cp-plan"></strong></p><p>Table 2 of the draft: <strong class="cp-draft"></strong></p><p class="cp-same"></p></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-same{font-family:ui-monospace,monospace;font-size:.9em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let plan, draft, moved;
          const fresh = () => ({ title: 'Plan A', tables: [{ name: 'Table 1', seats: ['Nadia', 'Tom', 'Omar'] }, { name: 'Table 2', seats: ['Ben', 'Iris'] }] });
          function make() {
            const how = $('.cp-how').value;
            if (how === 'alias') return plan;
            if (how === 'spread') return { ...plan };
            if (how === 'clone') return structuredClone(plan);
            return { ...plan, tables: plan.tables.map((t, i) => i === 1 ? { ...t, seats: [...t.seats] } : t) };
          }
          function show(text) {
            G.put($('.cp-plan'), plan.tables[1].seats.join(', ')); G.put($('.cp-draft'), draft.tables[1].seats.join(', '));
            G.put($('.cp-same'), 'same object? outer ' + (draft === plan) + ', Table 1 ' + (draft.tables[0] === plan.tables[0]) + ', Table 2 ' + (draft.tables[1] === plan.tables[1]));
            G.put($('.cp-read'), text);
          }
          function reset() { plan = fresh(); draft = make(); moved = false; show('A fresh plan and draft. Add Rosa.'); }
          $('.cp-move').addEventListener('click', () => {
            if (moved) { show('Rosa is already there. Start again to try another method.'); return; }
            draft.tables[1].seats.push('Rosa'); moved = true;
            show(plan.tables[1].seats.includes('Rosa') ? 'The original plan changed too. The draft shares that list.' : 'The original is safe. Only the draft has Rosa at Table 2.');
          });
          $('.cp-how').addEventListener('change', reset); $('.cp-reset').addEventListener('click', reset);
          reset();
        },
        read: 'The first two methods change the original. structuredClone copies every object, so both "same" answers for the tables are false. Copying the path leaves Table 1 shared (true) while Table 2 is new (false).'
      },
      {
        title: 'What survives the copy?',
        intro: 'This sample plan holds a date, a map, a set, `undefined` and `NaN`. Choose a method and see what the copy really contains. You can add a function or a cycle.',
        markup: `<div class="demo-controls"><label>Method <select class="cv-how"><option value="spread">spread</option><option value="clone">structuredClone</option><option value="json">JSON round trip</option></select></label><label><input type="checkbox" class="cv-fn"> include a function</label><label><input type="checkbox" class="cv-loop"> include a cycle</label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Property</th><th scope="col">Original</th><th scope="col">Copy</th></tr></thead><tbody class="cv-rows"></tbody></table></div><p class="demo-readout cv-read" aria-live="polite"></p>`,
        css: '.cv-rows .is-diff{color:#f87171;font-weight:700}:root[data-theme="light"] .cv-rows .is-diff{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function kind(obj, key) {
            if (!Object.hasOwn(obj, key)) return 'missing';
            const v = obj[key];
            if (v === undefined) return 'undefined';
            if (v === null) return 'null';
            if (Number.isNaN(v)) return 'NaN';
            if (v instanceof Date) return 'Date';
            if (v instanceof Map) return 'Map of ' + v.size;
            if (v instanceof Set) return 'Set of ' + v.size;
            if (typeof v === 'function') return 'function';
            if (v === obj) return 'itself';
            if (typeof v === 'object') return Object.keys(v).length ? 'object' : 'empty object {}';
            return typeof v;
          }
          function draw() {
            const original = { day: new Date('2027-06-12T14:00:00Z'), diet: new Map([['Iris', 'vegan']]), guests: new Set(['Ben', 'Iris']), note: undefined, price: NaN };
            if ($('.cv-fn').checked) original.print = () => 'plan';
            if ($('.cv-loop').checked) original.self = original;
            const how = $('.cv-how').value; let copy = null, error = null;
            try { copy = how === 'spread' ? { ...original } : how === 'clone' ? structuredClone(original) : JSON.parse(JSON.stringify(original)); }
            catch (e) { error = e; }
            let changed = 0;
            G.put($('.cv-rows'), Object.keys(original).map(key => {
              const a = kind(original, key), b = copy ? kind(copy, key) : 'no copy';
              const diff = a !== b; if (diff) changed += 1;
              return G.el('tr', {}, G.el('th', { scope: 'row' }, key), G.el('td', {}, a), G.el('td', { class: diff ? 'is-diff' : null }, b));
            }));
            G.put($('.cv-read'), error ? 'It threw ' + error.name + ', so there is no copy at all.' : how === 'spread' ? 'Spread keeps every kind, but the date, map and set are the same objects as in the original.' : changed ? changed + ' of the properties came out different.' : 'Every kind came through, as new objects.');
          }
          ['.cv-how', '.cv-fn', '.cv-loop'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'With JSON the date becomes a string, the map and set become empty objects, note is dropped and price becomes null. A function makes structuredClone throw, while JSON simply drops it. A cycle makes JSON throw, while structuredClone keeps it. Spread shares the objects.'
      }
    ],
    mistakes: [
      { wrong: '`const draft = plan` makes a copy.', right: 'It makes a second name for the same object.' },
      { wrong: 'Spread makes a full copy.', right: 'It copies one level. Nested arrays and objects are shared.' },
      { wrong: '`const` stops the object from changing.', right: 'It stops reassigning the name. Properties can still be changed.' },
      { wrong: 'The JSON trick is a safe deep copy.', right: 'It turns dates into strings, empties maps and sets, drops functions and `undefined`, and throws on cycles and BigInt.' },
      { wrong: '`structuredClone` copies anything.', right: 'Functions and DOM nodes throw, and prototypes, getters and private fields are not kept.' },
      { wrong: 'A frozen object is safe all the way down.', right: '`Object.freeze` is shallow. Freeze each level if you need that.' },
      { wrong: 'Deep clone everything, to be safe.', right: 'It costs time and memory and makes every reference look changed. Copy the path you change.' }
    ],
    say: [
      'A variable holds a reference to an object, so assigning it makes an alias. A shallow copy, with spread, Object.assign or slice, is a new outer object whose nested values are still shared. A deep copy makes every level new.',
      'For a deep copy of data I use structuredClone. It keeps dates, maps, sets and cycles, but it refuses functions and DOM nodes and drops prototypes, getters and private fields. The JSON round trip turns dates into strings, empties maps, drops undefined and functions, turns NaN into null and throws on BigInt and cycles.',
      'Usually I do not deep copy. I copy only the objects on the path to the change and share the rest, and I keep shared data unmutated so that sharing is safe.'
    ],
    follow: [
      ['How would you copy an array of objects so that editing one item is safe?', 'Make a new array with `map`, and return a spread copy for the item being edited and the original for the others. If the item has nested objects that will change, copy those too. This keeps the other items shared, which is cheap and helps change detection.'],
      ['Why might `structuredClone` be a bad choice for React state?', 'It makes every object new, so comparisons by reference think everything changed and more components may re-render. It also fails on functions. A path copy keeps unchanged parts identical and is usually cheaper.'],
      ['What does `Object.assign` do that spread does not?', 'It assigns into an existing object, so it changes its first argument and runs setters on it. Spread only creates a new object. Both copy own enumerable properties, including symbol keys, and read getters.'],
      ['Is a shallow copy of a list of strings a deep copy?', 'In practice yes, because strings cannot be changed, so sharing them is harmless. The difference only matters when items are objects.'],
      ['How do you check whether two copies are equal?', '`===` only says whether they are the same object. To compare content you need a deep equality function that handles arrays, dates, maps, sets and cycles, or a test helper such as `assert.deepStrictEqual` in Node.']
    ],
    quiz: [
      ['`const b = a; b.push(1);` What happened to `a`, if `a` is an array?', 'It has the new item. `b` is the same array.'],
      ['`const d = { ...plan }; d.title = \'X\';` Did `plan.title` change?', 'No. The title is a top-level property of the new object.'],
      ['`const d = { ...plan }; d.tables[0].seats.pop();` Did the plan change?', 'Yes. The tables list and the tables in it are shared.'],
      ['What type is a `Date` after the JSON round trip?', 'A string.'],
      ['What happens with `structuredClone({ save() {} })`?', 'It throws a `DataCloneError`, because a function cannot be cloned.'],
      ['`Object.freeze(plan); plan.tables.push({});` Does it throw?', 'No. Only the plan itself is frozen; `tables` is a normal array.'],
      ['In a path copy of Table 2, is `draft.tables[0] === plan.tables[0]` true or false?', 'True. Table 1 was not copied, because it was not changed.']
    ],
    takeaways: [
      'Assigning an object copies the reference, not the object.',
      'Spread, `Object.assign`, `slice` and `Array.from` copy one level only.',
      '`structuredClone` makes a deep copy and keeps dates, maps, sets and cycles.',
      'It refuses functions and DOM nodes and loses prototypes and getters.',
      'The JSON trick changes or drops many kinds of value.',
      '`Object.freeze` is shallow.',
      'Copy only the path you change, and share the rest without mutating it.'
    ],
    related: ['js-objects-arrays', 'prototypes-classes', 'deep-equal', 'var-let-const', 'usestate-vs-useref'],
    staff: [
      'Treat data that is shared as read-only, and say so in the types.',
      'Give class instances their own copy methods.',
      'Do not deep clone state that tools compare by reference.',
      'Time copying with your own data before optimising it.'
    ],
    sources: [
      ['MDN: structuredClone', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: The structured clone algorithm', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm'],
      ['MDN: JSON.stringify', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify'],
      ['MDN: Object.assign', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign'],
      ['MDN: Spread syntax', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax'],
      ['MDN: Object.freeze', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze']
    ],
    portal: {
      good: [
        'Assignment makes an alias; spread, Object.assign and slice copy one level; structuredClone copies deeply.',
        'JSON round trips damage dates, maps, undefined and more. For updates, copy only the changed path.'
      ],
      code: { lang: 'js', tags: ['javascript', 'copying'], src: "const draft = {\n  ...plan,\n  tables: plan.tables.map((t, i) =>\n    i === 1 ? { ...t, seats: [...t.seats, 'Rosa'] } : t)\n};" }
    }
  });
})();
