(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the members of the union on the left, the work in the middle, the result on the right.
  const MB = [["status: 'home'", 'id, shelf'], ["status: 'lent'", 'id, member, due'], ["status: 'repair'", 'id, fault']];
  const fr = (mid, res, note, nk = 'd-dim', mk = 'f-blue') => `${T(119, 20, 'Loan', 'd-bold d-mid')}${T(360, 20, 'TypeScript works', 'd-bold d-mid')}${T(601, 20, 'the result', 'd-bold d-mid')}${MB.map(([a, b], i) => B(12, 32 + i * 60, 214, 52, mk, [a, M], [b, S])).join('')}${mid}${res}${T(360, 230, note, nk + ' d-mid')}`;
  const none = B(494, 92, 214, 52, 'f-none d-dash', ['nothing yet', 'd-faint']);

  registerGuide('ts-generics-utility', {
    schema: 2,
    id: 'ts-generics-utility', track: 'js', order: 18, level: 'Medium',
    title: 'TypeScript generics and utility types for everyday frontend code',
    concepts: ['typescript', 'generics', 'utility-types', 'react'],
    verified: '2026-12-25',
    goal: 'At the lending desk of a toy library, the same toy appears in many forms: as a card, as a label, as a form for a new toy, as a small change. By the end of this guide you will be able to derive all of them from one type, write helpers whose result follows from the call, and leave a type parameter out when it connects nothing. You will also know the places where these types are weaker than they look: `Omit` on a union, a patch with `undefined`, a lookup that finds nothing, and `as T` after a request.',
    question: ['How do you use TypeScript generics and utility types in everyday frontend code?'],
    ask: [
      'Write `pluck(items, key)` so that a wrong key is an error and the result has the right type.',
      'When is a type parameter **not** needed?',
      'Type an update function that takes only the changed fields. What can still go wrong?',
      'What does `Omit` do to a **union**, and to a key that does not exist?'
    ],
    plain: 'You have described something once. Now you need the same thing with fewer fields, with optional fields, or as the answer of a function. How do you get these forms without writing them again, and how far can you trust them?',
    expects: [
      'That you explain a type parameter as a **connection** between two places in a signature.',
      'That you derive types from **one source**, and can say when `Pick` is safer than `Omit`.',
      'That you know which tools work on **keys** and which on **members of a union**.',
      'That you see that `as T` after `response.json()` checks nothing.',
      'That a colleague can read your types, and the errors that they cause.'
    ],
    words: [
      ['Type parameter', 'A name for a type that is filled in at each call, such as `T`.'],
      ['Type argument', 'The type that is filled in for a type parameter.'],
      ['Inference', 'TypeScript works out the type arguments from the values that you pass.'],
      ['Constraint', 'What a type argument has to fulfil. It stands after `extends`.'],
      ['`keyof T`', 'The union of all key names of `T`.'],
      ['Indexed access', '`T[K]`: the type of the field `K` in `T`.'],
      ['Utility type', 'A ready type that makes a new type from another one, such as `Partial`.'],
      ['Union', 'A type with several possibilities: `\'good\' | \'worn\'`.'],
      ['Member of a union', 'One of these possibilities.'],
      ['Discriminated union', 'A union of objects in which one shared field tells which shape it is.'],
      ['Distributive', 'A type works on each member of a union alone, and joins the results.'],
      ['Shallow', 'Only the first level of an object is changed, and not what is inside its fields.'],
      ['Patch', 'An object with only the fields that should change.'],
      ['Assertion', '`value as T`. You tell TypeScript the type. Nothing is checked.']
    ],
    prereqs: [['ts-basics', 'interfaces, unions and a first generic function'], ['unknown', 'why data from outside should be unknown first']],
    analogy: {
      title: 'one card, many stencils',
      paras: [
        'In the toy library, each toy has a card with five lines: number, name, minimum age, condition, and sometimes a note. Wanda, who runs the lending desk, needs parts of it all day. The label on the box shows two lines. The form for a new toy has no number yet. Copying the card by hand each time would be slow and full of mistakes. So Wanda lays a **stencil** over it, a sheet with holes. When the card gets a sixth line, the stencils still fit. These are the utility types.',
        'A generic function is like the rule of the desk: "you get back **the same** toy that you handed in". The rule does not name a toy. It connects what goes in with what comes out. And a stencil is only paper: it does not look into the box to see whether the toy is really there.'
      ]
    },
    figures: [
      {
        id: 'infer', viewBox: '0 0 720 246', title: 'What one call tells TypeScript',
        desc: 'The call pluck of toys and name. The argument toys is a Toy array, so T is Toy. The argument name gives K the type name. The result T of K as an array is then a string array. A call with the misspelled key nmae stops, because it is not a key of Toy.',
        caption: 'Two arguments fill in **two** type parameters, and the result follows from both.',
        svg: `${T(107, 22, 'the call passes', 'd-dim d-mid')}${T(339, 22, 'TypeScript fills in', 'd-dim d-mid')}${T(604, 22, 'so the result is', 'd-dim d-mid')}
          ${B(12, 36, 190, 52, 'f-blue', ['toys', M], ['a Toy[]', S])}${A('M202 62 H246')}${B(254, 36, 170, 52, 'f-purple', ['T = Toy', M])}
          ${B(12, 104, 190, 52, 'f-blue', ["'name'", M])}${A('M202 130 H246')}${B(254, 104, 170, 52, 'f-purple', ["K = 'name'", M])}
          ${B(500, 70, 208, 52, 'f-green', ['T[K][]', M], ['string[]', S])}${A('M424 62 H462 V88 H492')}${A('M424 130 H462 V104 H492')}
          ${B(12, 182, 190, 52, 'f-red', ["'nmae'", M])}${A('M202 208 H246', '-bad')}${B(254, 182, 454, 52, 'f-red', 'not a key of Toy: an error at this argument')}`
      },
      {
        id: 'derive', viewBox: '0 0 720 272', title: 'One card and three stencils',
        desc: 'Four columns. Toy has id, name, minAge, condition and an optional note. ToyLabel is made with Pick and has id and name. NewToy is made with Omit and has everything but the id. ToyPatch is made with Partial of Omit and has the same fields as NewToy, all of them optional.',
        caption: 'Blue fields must be there, yellow ones are **optional**. Nothing on the right was written by hand.',
        svg: `${[['Toy', 'the card', [1, 1, 1, 1, 2]], ['ToyLabel', 'Pick', [1, 1, 0, 0, 0]], ['NewToy', 'Omit', [0, 1, 1, 1, 2]], ['ToyPatch', 'Partial and Omit', [0, 2, 2, 2, 2]]].map(([n, s, f], c) => { const x = 12 + c * 180; return `${T(x + 78, 18, n, 'd-bold d-mid')}${T(x + 78, 36, s, 'd-dim d-small d-mid')}${['id', 'name', 'minAge', 'condition', 'note'].map((k, i) => B(x, 48 + i * 44, 156, 36, f[i] === 1 ? 'f-blue' : f[i] ? 'f-yellow' : 'f-none d-dash', [f[i] ? k + (f[i] === 2 ? '?' : '') : '', M])).join('')}`; }).join('')}`
      },
      {
        id: 'sides', viewBox: '0 0 720 236', title: 'Keys on the left, members on the right',
        desc: 'On the left the object type Toy with its keys id, name, minAge, condition and note. Pick and Omit choose keys. On the right the union Condition with the members good, worn and broken. Extract and Exclude choose members. Below, the wrong mix: Omit of Condition and broken compiles, but still accepts broken.',
        caption: 'Ask first: am I choosing **fields** of one object, or **possibilities** of a union?',
        svg: `${T(176, 20, 'an object type: Toy', 'd-bold d-mid')}${T(544, 20, 'a union: Condition', 'd-bold d-mid')}
          ${[['id', 12, 44], ['name', 62, 56], ['minAge', 124, 72], ['condition', 202, 88], ['note', 296, 44]].map(([k, x, w]) => B(x, 34, w, 38, 'f-blue', [k, 'd-mono d-small'])).join('')}
          ${[["'good'", 384], ["'worn'", 494], ["'broken'", 604]].map(([k, x]) => B(x, 34, 104, 38, 'f-purple', [k, M])).join('')}
          ${A('M176 72 V92')}${A('M546 72 V92')}${B(12, 100, 328, 56, 'f-green', ["Pick, Omit", M], ['choose keys', S])}${B(384, 100, 324, 56, 'f-green', ["Extract, Exclude", M], ['choose members', S])}
          ${B(12, 178, 328, 46, 'f-red', ["Omit&lt;Condition, 'broken'&gt;", M])}${A('M340 201 H376', '-bad')}${B(384, 178, 324, 46, 'f-red', "no error, and 'broken' still fits")}`
      },
      {
        id: 'lookup', viewBox: '0 0 720 228', title: 'Three lookups in a Record',
        desc: 'First row: advice at worn, a Record with the three conditions as keys. The type says string and the value is a string. Second row: byNumber at 99, a Record with number keys, without the option. The type says Toy, but the value is undefined. Third row: the same lookup with noUncheckedIndexedAccess. The type says Toy or undefined, and the value is undefined.',
        caption: 'In the second row the type **promises** a toy that nobody has.',
        svg: `${T(132, 20, 'the lookup', 'd-dim d-mid')}${T(382, 20, 'the type says', 'd-dim d-mid')}${T(604, 20, 'the value is', 'd-dim d-mid')}${[['advice.worn', 'three known keys', 'string', 'a string', 'f-green'], ['byNumber[99]', 'any number, option off', 'Toy', 'undefined', 'f-red'], ['byNumber[99]', 'any number, option on', 'Toy | undefined', 'undefined', 'f-green']].map(([a, s, t, v, k], i) => { const y = 34 + i * 64; return `${B(12, y, 240, 52, 'f-blue', [a, M], [s, S])}${A(`M252 ${y + 26} H284`)}${B(292, y, 180, 52, 'f-purple', [t, M])}${B(500, y, 208, 52, k, [v, i ? M : 'd-text'])}`; }).join('')}`
      },
      {
        id: 'lie', viewBox: '0 0 720 226', title: 'The server sends minAge as a text',
        desc: 'The server sends minAge as the text 5 in quotes. The upper path uses getAs of Toy. Nothing looks at the data, the type says number, and adding one gives the text 51. The lower path uses getJson with parseToy, which stops with the error minAge must be a number, but is string.',
        caption: 'Both helpers have a correct-looking type. Only the second one has **looked**.',
        svg: `${B(12, 78, 168, 64, 'f-grey', 'the server', ["minAge: '5'", M])}
          ${A('M180 98 H200 V52 H220')}${B(228, 22, 214, 60, 'f-yellow', ['getAs&lt;Toy&gt;(url)', M], ['as T: nobody looks', S])}${A('M442 52 H476', '-bad')}${B(484, 22, 224, 60, 'f-red', ["minAge + 1 is '51'", 'd-text'], ['found late, far away', S])}
          ${A('M180 122 H200 V170 H220')}${B(228, 140, 214, 60, 'f-green', ['getJson(url, parseToy)', 'd-mono d-small'], ['unknown first, then a check', S])}${A('M442 170 H476', '-good')}${B(484, 140, 224, 60, 'f-green', 'stops with an error', ['minAge must be a number', S])}`
      }
    ],
    steppers: [{
      id: 'union', viewBox: '0 0 720 242', title: 'What Omit does to a union',
      desc: 'Seven frames. Loan is a union of three shapes. Omit asks for the keys of the whole union and gets only id and status. It removes id and builds one object with status. Shelf, member, due and fault are lost. OmitEach sends each member through Omit alone and joins three results, so all fields except id are kept.',
      svg: `<g class="step-frame" data-caption="Step 1: a loan has one of three shapes. The toy is at home on a shelf, lent to a member, or in repair. For a new loan, the desk wants the same three shapes without the id.">${fr('', none, 'three shapes, told apart by status')}</g>
        <g class="step-frame" data-caption="Step 2: Omit is defined as Pick&lt;T, Exclude&lt;keyof T, K&gt;&gt;. So its first question is keyof Loan. It asks the union as a whole, and not each member.">${fr(A('M226 118 H254') + B(262, 92, 196, 52, 'f-purple', ['keyof Loan', M], ['one question for all', S]), none, 'which keys does a Loan have?')}</g>
        <g class="step-frame" data-caption="Step 3: the answer holds only the keys that every member has: id and status. This is right, because you may read only these two before you know which shape you have.">${fr(A('M226 118 H254') + B(262, 62, 196, 44, 'f-green', ['id', M]) + B(262, 130, 196, 44, 'f-green', ['status', M]), none, 'shelf, member, due and fault are not in the answer', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: Exclude takes the id out of this list. One key is left.">${fr(B(262, 62, 196, 44, 'f-red', ['id', M], ['taken out', S]) + B(262, 130, 196, 44, 'f-green', ['status', M]), none, "Exclude&lt;'id' | 'status', 'id'&gt;", 'd-mono')}</g>
        <g class="step-frame" data-caption="Step 5: Pick builds one object from the one key. Its status may have any of the three values, and nothing else is known. The union is gone.">${fr(B(262, 92, 196, 52, 'f-green', ['status', M]) + A('M458 118 H486', '-bad'), B(494, 84, 214, 68, 'f-red', ['status:', M], ["'home' | 'lent' | 'repair'", 'd-mono d-small']), 'one flat object: shelf, member, due and fault are lost', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: OmitEach starts with T extends unknown. This is true for every type, so it chooses nothing. But a conditional type on a plain type parameter takes the members one by one.">${fr([0, 1, 2].map(i => A(`M226 ${58 + i * 60} H254`) + B(262, 32 + i * 60, 196, 52, 'f-purple', ["Omit&lt;…, 'id'&gt;", M], ['this member alone', S])).join(''), none, 'three questions, three answers')}</g>
        <g class="step-frame" data-caption="Step 7: the three results are joined to a union again. Each shape has lost its id and nothing else. After a check of status, TypeScript knows again which fields are there.">${fr([0, 1, 2].map(i => A(`M226 ${58 + i * 60} H254`) + B(262, 32 + i * 60, 196, 52, 'f-purple', ["Omit&lt;…, 'id'&gt;", M]) + A(`M458 ${58 + i * 60} H486`, '-good')).join(''), [['home', 'shelf'], ['lent', 'member, due'], ['repair', 'fault']].map(([s, f], i) => B(494, 32 + i * 60, 214, 52, 'f-green', [`status: '${s}'`, M], [f, S])).join(''), 'still three shapes', 'd-good')}</g>`
    }],
    bigPicture: [
      'There are two tools here. A **generic** connects types inside one signature: what comes out follows from what went in. A **utility type** makes a new type from one that you have.',
      { figure: 'derive' },
      'Both serve one goal: write each fact once. If Wanda adds a field to the card, the form and the patch follow, and TypeScript shows the places that no longer fit.',
      '"Types from values" goes deeper into `typeof`, `as const` and `satisfies`, and "Narrowing" into discriminated unions. Here they appear only where the desk needs them.'
    ],
    stepsIntro: ['All messages were seen in TypeScript 7.1.2 in strict mode. The programs ran in Node.js 26.15.1.'],
    steps: [
      {
        title: 'let the call fill in the types',
        body: [
          { figure: 'infer' },
          'Wanda needs all names, and later all conditions. One helper is enough: `pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]`. You never write the type arguments. TypeScript **infers** them from the values.',
          'The constraint `K extends keyof T` does two jobs. Inside the function it allows `item[key]`. Outside it checks the call: `pluck(toys, \'nmae\')` gives `Argument of type \'"nmae"\' is not assignable to parameter of type \'keyof Toy\'`.',
          'Why is `K` a parameter, and not simply `key: keyof T`? Because then the result would be `T[keyof T][]`, a mix of all field types. With `K`, TypeScript remembers **which** key it was.'
        ]
      },
      {
        title: 'leave out a parameter that connects nothing',
        body: [
          'A type parameter is useful if it appears at least **twice**: in two arguments, or in an argument and the result. `nameOf<T extends Toy>(toy: T): string` uses `T` once. `nameOf(toy: Toy): string` says the same and is easier to read.',
          'Three small tools help when inference gives too much or too little.',
          { table: { title: 'Steering the inference', head: ['Tool', 'Example', 'Effect'], rows: [['Default', '`Page<T = Toy>`', '`Page` alone means `Page<Toy>`'], ['`const` parameter, since 5.0', '`shelves<const T extends readonly string[]>(names: T)`', '`shelves([\'A1\', \'B2\'])` keeps `readonly [\'A1\', \'B2\']`, and not `string[]`'], ['`NoInfer`, since 5.4', '`choose<S extends string>(options: S[], start: NoInfer<S>)`', '`start` is checked against the options, and adds nothing to them']], note: 'Without `NoInfer`, `choose([\'good\', \'worn\'], \'brokn\')` is accepted: the spelling mistake simply becomes a third possibility.' } }
        ]
      },
      {
        title: 'derive the forms from one type',
        body: [
          'The three stencils from the picture above are one line each. `Pick<Toy, \'id\' | \'name\'>` is the label, `Omit<Toy, \'id\'>` is a new toy, and `Partial<Omit<Toy, \'id\'>>` is a change. You read them from the inside out.',
          'Two more change all fields: `Required<Toy>` makes the note necessary, and `Readonly<Toy>` forbids assignments: `Cannot assign to \'name\' because it is a read-only property`.',
          'All of them are **shallow**. In a `Readonly` toy with a list of tags, `toy.tags.push(\'wood\')` is still allowed. `Readonly` is also gone at runtime, and TypeScript even accepts a `Readonly<Toy>` where a function wants a normal `Toy` and changes it. For arrays it is stricter: a `readonly Toy[]` is refused where a `Toy[]` is wanted.'
        ]
      },
      {
        title: 'write a patch function',
        body: [
          'A form sends only what has changed. So the function takes the toy and a patch: `changeToy(toy: Toy, patch: ToyPatch): Toy`, and returns `{ ...toy, ...patch, id: toy.id }`.',
          'Why the `id` at the end, if `ToyPatch` has none? `changeToy(toy, { id: 7 })` is an error, but only because the object is written directly in the call. TypeScript reports **extra** fields only there. If you pass a variable that holds a whole other toy, it fits: it has all that the patch asks for, and more. Then the spread would copy its number too.',
          'The second hole is `undefined`. `{ name: undefined }` is a valid patch, because an optional field may normally be missing **or** `undefined`. But the spread copies it, and the result is a `Toy` whose name is `undefined`. The type still says `string`.',
          'The option `exactOptionalPropertyTypes` closes this: now `?` means "may be missing", and `undefined` is refused, with a message that names the option. If a field may really be `undefined`, write it down: `note?: string | undefined`. The option is not part of `strict`. In 7.1.2, `tsc --init` switches it on for a new project, but an old project has to do it by hand.'
        ]
      },
      {
        title: 'keys or members?',
        body: [
          { figure: 'sides' },
          '`Pick` and `Omit` choose **keys** of an object. `Extract` and `Exclude` choose **members** of a union: `Exclude<Condition, \'broken\'>` is `\'good\' | \'worn\'`. `NonNullable<T>` belongs to the second group, and removes `null` and `undefined`.',
          'It becomes difficult when a union consists of objects, such as the loans.',
          { stepper: 'union' },
          'So `Omit<Loan, \'id\'>` gives one flat object, without any message. You notice it later: `\'shelf\' does not exist in type …`. The cure is one line: `type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never`. `Pick` has the same problem. `Partial` and `Readonly` do not: they work on each member.',
          { callout: { kind: 'warn', paras: ['`Omit` also accepts keys that do not exist. `Omit<Toy, \'idd\'>` is no error, and the `id` stays in. `Pick<Toy, \'idd\'>` is one. If you want the check, use `type OmitKnown<T, K extends keyof T> = Omit<T, K>`.'] } }
        ]
      },
      {
        title: 'fill a Record, and look things up',
        body: [
          '`Record<Condition, string>` is an object with exactly these keys. If Wanda forgets one, TypeScript says: `Property \'broken\' is missing in type …`. When a fourth condition is added, every such table reports an error until it is complete. This is the best everyday use of `Record`.',
          { figure: 'lookup' },
          'A `Record<number, Toy>` is something else. It claims that **every** number leads to a toy. So `byNumber[99].name` compiles, and fails when it runs. With the option `noUncheckedIndexedAccess`, the lookup has the type `Toy | undefined`, and you have to ask first: `Object is possibly \'undefined\'`. It covers arrays as well. It is not part of `strict` either, but `tsc --init` writes it too.',
          'If you cannot change the options, write `Partial<Record<number, Toy>>`, or use a `Map`. Its `get` always answers with `Toy | undefined`.'
        ]
      },
      {
        title: 'take types from functions, and check what comes in',
        body: [
          'Sometimes a function is the source. If `loadToy(id: number, fresh?: boolean)` returns a `Promise<Toy>`, then `Parameters<typeof loadToy>` is the list of its arguments, `ReturnType<typeof loadToy>` is `Promise<Toy>`, and `Awaited<ReturnType<typeof loadToy>>` is `Toy`. Do not forget `typeof`: the tools want a type, and `loadToy` is a value. This is helpful for a library that does not export its types. For your own function, give the result a name instead.',
          { figure: 'lie' },
          'Now the most common lie in frontend code: `getAs<T>(url): Promise<T>` with `as T` at the end. It looks generic, but `T` stands only in the **result**. Nothing that goes in could tell TypeScript, or the program, what `T` is. The caller simply wishes for a type.',
          'An honest helper takes a function that checks: `getJson<T>(url, parse: (data: unknown) => T)`. Now `T` appears twice. It comes from `parse`, and `parse` has really looked at the data.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which tool for which wish?' },
      { list: ['A few fields: `Pick`. All but a few: `Omit`. For a union of objects: `OmitEach`.', 'All fields optional, necessary or read-only: `Partial`, `Required`, `Readonly`.', 'Some members of a union: `Extract`, `Exclude`, `NonNullable`.', 'One value for each known key: `Record`.', 'From a function: `Parameters`, `ReturnType`, and `Awaited` for the promise.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: messages that people can read, what happens when the source type grows, how to design a call, and when copying is better than deriving.',
    staffPoints: [
      { title: 'Care for the error message', body: [
        'Colleagues meet your types when something is wrong. A constraint gives a good message: it names `keyof Toy`. If you put a condition into the parameter instead, `key: K extends keyof T ? K : never`, the same mistake is reported as `not assignable to parameter of type \'never\'`. Nobody can guess the reason.',
        'Names help too. If a function wants `interface NewToy extends Omit<Toy, \'id\'> {}`, a wrong argument is reported against `NewToy`. If you write the utility types directly in the signature, the message repeats them all.'
      ] },
      { title: 'Ask what happens when the type grows', body: [
        'Somebody adds `boughtFrom` to `Toy`. `Pick` leaves it out, and `Omit` lets it through. For a form this is what you want.',
        { callout: { kind: 'staff', paras: ['For data that leaves the house I would use `Pick`, because it is a list of what is allowed. And I would remember that neither of them removes anything at runtime. A `ToyLabel` variable may hold a whole toy, and `JSON.stringify` sends everything that is in it. The function must build a new object with the two fields.'] } }
      ] },
      { title: 'Design calls that need no type arguments', body: [
        'Type arguments are all or nothing. `pluck<Toy>(toys, \'name\')` gives `Expected 2 type arguments, but got 1`. So a good helper gets everything from its values. A `T` that people must write by hand is a warning sign: often it is a hidden `as`.',
        'The lie can even be invisible. In `const toy: Toy = await getAs(url)`, TypeScript takes `T` from the wanted type on the left. In a review I would search for functions whose type parameter appears only in the result.'
      ] },
      { title: 'Do not connect what only looks the same', body: [
        'The answer of the server and the state of a form may have the same fields today. If one is derived from the other, a change for the server breaks the form. Derive when one thing **is a part** of the other. If they only look alike, write two types and one function that translates.',
        'The same goes for depth. Three utility types inside each other are a riddle. Give the middle step a name.'
      ] }
    ],
    walks: [
      { label: 'toys.ts: one type, and what follows from it', lang: 'ts', code: `// toys.ts: one type for a toy, and everything else is derived from it
export type Condition = 'good' | 'worn' | 'broken';
export interface Toy { id: number; name: string; minAge: number; condition: Condition; note?: string }

export type NewToy = Omit<Toy, 'id'>;                 // before the database has given it a number
export type ToyPatch = Partial<Omit<Toy, 'id'>>;      // any fields, but never the number
export type ToyLabel = Pick<Toy, 'id' | 'name'>;      // what is printed on the box
export type Playable = Exclude<Condition, 'broken'>;  // 'good' | 'worn'

export const advice: Record<Condition, string> = {
  good: 'Ready to lend',
  worn: 'Check it together with the member',
  broken: 'Bring it to the workshop'
};

export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map(item => item[key]);
}

export function changeToy(toy: Toy, patch: ToyPatch): Toy {
  return { ...toy, ...patch, id: toy.id }; // a whole other toy is a valid patch, so protect the id
}

const toys: Toy[] = [
  { id: 7, name: 'Marble run', minAge: 5, condition: 'good' },
  { id: 12, name: 'Wooden train', minAge: 3, condition: 'worn', note: 'one wheel is loose' },
  { id: 19, name: 'Giant puzzle', minAge: 6, condition: 'broken' }
];

const names = pluck(toys, 'name');           // string[]
const conditions = pluck(toys, 'condition'); // Condition[]
console.log(names, conditions.map(c => advice[c]));
console.log(changeToy(toys[0]!, { condition: 'worn' }));`, notes: [
        'Four types and the table `advice` follow from `Toy` and `Condition`. Nothing is written twice.',
        '`readonly T[]` in `pluck` is a promise to the caller, and lets it accept read-only lists too.',
        '`conditions.map(c => advice[c])` needs no check: the three keys are known, and each has a text.',
        'It prints the three names, the three pieces of advice, and toy 7 with the condition `worn`. In `toys[0]!`, the `!` says that there is a first toy. That is an assertion, and fine only because the list stands right above.'
      ] },
      { label: 'loans.ts: a union that keeps its shapes', lang: 'ts', code: `// loans.ts: Omit forgets the members of a union, OmitEach does not
type Loan =
  | { id: number; status: 'home'; shelf: string }
  | { id: number; status: 'lent'; member: string; due: string }
  | { id: number; status: 'repair'; fault: string };

type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type OmitKnown<T, K extends keyof T> = Omit<T, K>;

type Flat = Omit<Loan, 'id'>;        // { status: 'home' | 'lent' | 'repair' }
type NewLoan = OmitEach<Loan, 'id'>; // still three shapes
type Lent = Extract<Loan, { status: 'lent' }>;

// @ts-expect-error: 'shelf' does not exist in type 'Flat'.
const wrong: Flat = { status: 'home', shelf: 'B2' };
const right: NewLoan = { status: 'home', shelf: 'B2' };

type Oops = Omit<Loan, 'idd'>;       // no error, although there is no 'idd'
// @ts-expect-error: Type '"idd"' does not satisfy the constraint '"id" | "status"'.
type Caught = OmitKnown<Loan, 'idd'>;

function describe(loan: NewLoan): string {
  switch (loan.status) {
    case 'home': return \`on shelf \${loan.shelf}\`;
    case 'lent': return \`with \${loan.member} until \${loan.due}\`;
    case 'repair': return \`in the workshop: \${loan.fault}\`;
  }
}

const reminder = (loan: Lent) => \`\${loan.member}, please bring toy \${loan.id} back by \${loan.due}\`;

console.log(describe(right));
console.log(describe({ status: 'lent', member: 'Karim', due: '2027-01-16' }));
console.log(reminder({ id: 12, status: 'lent', member: 'Karim', due: '2027-01-16' }));`, notes: [
        '`@ts-expect-error` marks a line that **must** be an error. If TypeScript accepted it, `tsc` would complain. The text behind it is only a comment.',
        '`describe` returns a text in all three cases. A fourth status would make TypeScript complain that the function may end without one.',
        '`Extract<Loan, { status: \'lent\' }>` takes the member that fits this shape, so `reminder` may read `member` and `due`.',
        'The last line prints: `Karim, please bring toy 12 back by 2027-01-16`.'
      ] },
      { label: 'get-json.ts: a promise and a check', lang: 'ts', code: `// get-json.ts: one helper that promises, and one that checks
import type { Toy } from './toys.ts';

async function getAs<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return await response.json() as T; // nobody has looked
}

export async function getJson<T>(url: string, parse: (data: unknown) => T): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(\`\${url} answered \${response.status}\`);
  return parse(await response.json());
}

function parseToy(data: unknown): Toy {
  if (typeof data !== 'object' || data === null) throw new TypeError('A toy must be an object');
  const { id, name, minAge, condition, note } = data as Record<string, unknown>;
  if (typeof id !== 'number') throw new TypeError(\`id must be a number, but is \${typeof id}\`);
  if (typeof name !== 'string') throw new TypeError(\`name must be a text, but is \${typeof name}\`);
  if (typeof minAge !== 'number') throw new TypeError(\`minAge must be a number, but is \${typeof minAge}\`);
  if (condition !== 'good' && condition !== 'worn' && condition !== 'broken') throw new TypeError(\`unknown condition: \${condition}\`);
  if (note !== undefined && typeof note !== 'string') throw new TypeError(\`note must be a text, but is \${typeof note}\`);
  return { id, name, minAge, condition, ...(note === undefined ? {} : { note }) };
}

export async function showToy(url: string) {
  const promised = await getAs<Toy>(url);
  console.log('getAs:  ', promised.name, promised.minAge + 1);
  const checked = await getJson(url, parseToy); // T is inferred: Toy
  console.log('getJson:', checked.name, checked.minAge + 1);
}`, notes: [
        'With a correct answer both print `Marble run 6`. If the server sends `minAge: \'5\'`, `getAs` prints `Marble run 51`, and `getJson` stops with `minAge must be a number, but is string`.',
        'With the status 404 and an error object, `getAs` prints `undefined NaN`. It has not looked at the status either. `getJson` reports `answered 404`.',
        '`parseToy` begins with `unknown` and builds a **new** object, so extra fields from the server do not come in. The one `as` says only: this is an object whose fields are unknown.',
        'For many types, a schema library writes such checks for you. The helper does not change.'
      ] },
      { label: 'choice.tsx: a generic component', lang: 'tsx', code: `// choice.tsx: a list that works for toys, members or anything else
import type { Key, ReactNode } from 'react';
import type { Toy } from './toys.ts';

interface ChoiceProps<T> {
  title: string;
  items: readonly T[];
  keyOf: (item: T) => Key;
  children: (item: T) => ReactNode;
  onPick: (item: T) => void;
}

export function Choice<T>({ title, items, keyOf, children, onPick }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend>{title}</legend>
      {items.map(item => (
        <button type="button" key={keyOf(item)} onClick={() => onPick(item)}>{children(item)}</button>
      ))}
    </fieldset>
  );
}

export function Desk({ toys, lend }: { toys: readonly Toy[]; lend: (id: number) => void }) {
  return (
    <Choice title="Which toy?" items={toys} keyOf={toy => toy.id} onPick={toy => lend(toy.id)}>
      {toy => \`\${toy.name}, from \${toy.minAge} years\`}
    </Choice>
  );
}`, notes: [
        'A component is a function, so its props can connect too. `T` appears in `items` and in three functions. At the desk nobody writes `<Choice<Toy>>`: `T` comes from `toys`.',
        '`onPick={toy => toy.lendTo(\'Karim\')}` gives `Property \'lendTo\' does not exist on type \'Toy\'`.',
        'With `items: unknown[]`, each use would need an `as`. With `items: Toy[]`, the component could not list members.',
        'It was run with React 19.3.1: two buttons, and a click on the second one calls `lend(12)`. In a `.tsx` file, write a generic arrow function as `<T,>(…) =>`, or `<T>` is read as a tag.'
      ] }
    ],
    demos: [
      {
        title: 'Lay stencils over the card',
        intro: 'Choose one or two utility types. The demo works out the type that is left of `Toy`, and tells whether the object `{ condition: \'worn\' }` fits it.',
        markup: `<div class="demo-controls"><label>First <select class="ut-a"><option value="none">nothing</option><option>Partial</option><option>Required</option><option>Readonly</option><option>Pick</option><option selected>Omit</option></select></label><label>Then <select class="ut-b"><option value="none">nothing</option><option>Partial</option><option>Required</option><option>Readonly</option><option>Pick</option><option>Omit</option></select></label><label>Key for Pick and Omit <select class="ut-k"><option>id</option><option>condition</option><option>note</option><option value="idd">idd (a mistake)</option></select></label></div>
          <div class="demo-stage"><p><code class="ut-type"></code></p><ul class="ut-list"></ul></div><p class="demo-readout ut-read" aria-live="polite"></p>`,
        css: '.ut-list{list-style:none;margin:0;padding:0;font-family:ui-monospace,monospace;min-height:8em}.ut-list .is-opt{color:#fbbf24}.ut-list .is-err{color:#f87171}:root[data-theme="light"] .ut-list .is-opt{color:#92400e}:root[data-theme="light"] .ut-list .is-err{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const TOY = [['id', 'number', false, false], ['name', 'string', false, false], ['minAge', 'number', false, false], ['condition', 'Condition', false, false], ['note', 'string', true, false]]; // name, type, optional, readonly
          function apply(fields, tool, key) {
            if (tool === 'Partial') return fields.map(([n, t, , r]) => [n, t, true, r]);
            if (tool === 'Required') return fields.map(([n, t, , r]) => [n, t, false, r]);
            if (tool === 'Readonly') return fields.map(([n, t, o]) => [n, t, o, true]);
            if (tool === 'Omit') return fields.filter(f => f[0] !== key);
            if (tool === 'Pick') return fields.some(f => f[0] === key) ? fields.filter(f => f[0] === key) : null;
            return fields;
          }
          const write = (tool, key, inner) => tool === 'none' ? inner : tool + '<' + inner + (tool === 'Pick' || tool === 'Omit' ? ", '" + key + "'" : '') + '>';
          function fits(fields) {
            if (!fields.length) return 'yes, because an empty object type accepts any object';
            if (!fields.some(f => f[0] === 'condition')) return "no, 'condition' does not exist in it";
            const missing = fields.filter(f => f[0] !== 'condition' && !f[2]).map(f => f[0]);
            return missing.length ? 'no, missing: ' + missing.join(', ') : 'yes';
          }
          function draw() {
            const a = $('.ut-a').value, b = $('.ut-b').value, key = $('.ut-k').value, first = apply(TOY, a, key), fields = first && apply(first, b, key);
            G.put($('.ut-type'), write(b, key, write(a, key, 'Toy')));
            if (!fields) {
              G.put($('.ut-list'), G.el('li', { class: 'is-err' }, "Type '\"" + key + "\"' does not satisfy the constraint"));
              G.put($('.ut-read'), 'Error: Pick accepts only keys that are there.'); return;
            }
            G.put($('.ut-list'), fields.length ? fields.map(([n, t, o, r]) => G.el('li', { class: o ? 'is-opt' : null }, (r ? 'readonly ' : '') + n + (o ? '?' : '') + ': ' + t)) : G.el('li', {}, '{} (no fields)'));
            const silent = key === 'idd' && (a === 'Omit' || b === 'Omit') ? ' Omit has removed nothing, and says nothing.' : '';
            G.put($('.ut-read'), 'Does { condition: \'worn\' } fit? ' + fits(fields)[0].toUpperCase() + fits(fields).slice(1) + '.' + silent);
          }
          for (const s of ['.ut-a', '.ut-b', '.ut-k']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Choose `Omit`, then `Partial`, with the key `id`: this is the patch type, and the small object fits. With the key `idd`, `Omit` leaves all five fields without a word, while `Pick` is an error. And `Required` does not simply undo `Partial`: after both, the note is necessary too.'
      },
      {
        title: 'Change toy 12',
        intro: 'Toy 12 is the wooden train. Its condition is `worn`, with the note "one wheel is loose". Choose a patch, and compare what TypeScript says with what the program does.',
        markup: `<div class="demo-controls"><label>Patch <select class="pt-patch"><option value="good">{ condition: 'good' }</option><option value="note">{ note: undefined }</option><option value="name">{ name: undefined }</option><option value="id">{ id: 7 }</option><option value="typo">{ nmae: 'Train' }</option><option value="other">marbleRun (a variable, toy 7)</option></select></label><label>Type of the patch <select class="pt-type"><option value="all">Partial&lt;Toy&gt;</option><option value="noid">Partial&lt;Omit&lt;Toy, 'id'&gt;&gt;</option></select></label><label><input type="checkbox" class="pt-exact"> exactOptionalPropertyTypes</label><label><input type="checkbox" class="pt-keep"> the function writes the old id last</label></div>
          <div class="demo-stage"><p>TypeScript: <strong class="pt-says"></strong></p><p>Result: <code class="pt-out"></code></p></div><p class="demo-readout pt-read" aria-live="polite"></p>`,
        css: '.pt-says.is-err{color:#f87171}.pt-says.is-ok{color:#4ade80}:root[data-theme="light"] .pt-says.is-err{color:#b91c1c}:root[data-theme="light"] .pt-says.is-ok{color:#166534}.pt-out{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const toy = { id: 12, name: 'Wooden train', minAge: 3, condition: 'worn', note: 'one wheel is loose' };
          const patches = { good: { condition: 'good' }, note: { note: undefined }, name: { name: undefined }, id: { id: 7 }, typo: { nmae: 'Train' }, other: { id: 7, name: 'Marble run', minAge: 5, condition: 'good' } };
          function says(which, noId, exact) { // the answers of TypeScript 7.1.2
            const type = noId ? "'Partial<Omit<Toy, \"id\">>'" : "'Partial<Toy>'";
            if (which === 'typo') return "'nmae' does not exist in type " + type;
            if (which === 'id' && noId) return "'id' does not exist in type " + type;
            if (exact && (which === 'note' || which === 'name')) return "Type 'undefined' is not assignable to type 'string'";
            return '';
          }
          function draw() {
            const which = $('.pt-patch').value, error = says(which, $('.pt-type').value === 'noid', $('.pt-exact').checked), patch = patches[which];
            const result = $('.pt-keep').checked ? { ...toy, ...patch, id: toy.id } : { ...toy, ...patch };
            $('.pt-says').className = 'pt-says ' + (error ? 'is-err' : 'is-ok'); G.put($('.pt-says'), error || 'no error');
            G.put($('.pt-out'), '{ ' + Object.entries(result).map(([k, v]) => k + ': ' + (typeof v === 'string' ? "'" + v + "'" : String(v))).join(', ') + ' }');
            const found = [];
            if (result.id !== 12) found.push('Toy 12 has got the number 7.');
            if (which === 'other') found.push('It is a marble run with the note of the train.');
            if (result.name === undefined) found.push('The name is gone, but the type says string.');
            if ('note' in result && result.note === undefined) found.push('The key note is still there, with the value undefined.');
            if ('nmae' in result) found.push('Nobody reads the field nmae, and the name has not changed.');
            G.put($('.pt-read'), (error ? 'The call is refused. If it ran anyway: ' : '') + (found.join(' ') || 'Toy 12 is still a proper toy.'));
          }
          for (const s of ['.pt-patch', '.pt-type', '.pt-exact', '.pt-keep']) $(s).addEventListener('change', draw); draw();
        },
        read: 'The patch `{ name: undefined }` passes until you switch on the option. `{ id: 7 }` passes until the patch type leaves the id out. The variable `marbleRun` always passes, so only the function can protect the number.'
      }
    ],
    mistakes: [
      { wrong: 'A generic function is always better, because it is more flexible.', right: 'A type parameter that appears once connects nothing. Use the plain type.' },
      { wrong: '`getAs<Toy>(url)` is type-safe, because it returns a `Toy`.', right: 'It contains an `as`. Only a check at runtime can turn unknown data into a `Toy`.' },
      { wrong: '`Omit<Loan, \'id\'>` removes the id from each shape.', right: 'It makes one flat object from the shared keys. Use a distributive version.' },
      { wrong: 'With `Omit`, TypeScript reports a misspelled key.', right: '`Pick` does, `Omit` does not. Add `K extends keyof T` in a type of your own.' },
      { wrong: 'With `Partial`, a field is either missing or correct.', right: 'It may also be `undefined`, and a spread copies that. Switch on `exactOptionalPropertyTypes`.' },
      { wrong: '`Record<number, Toy>` gives me a toy for each number.', right: 'It only says so. Switch on `noUncheckedIndexedAccess`, or use a `Map`.' },
      { wrong: '`Readonly<Toy>` protects the toy from changes.', right: 'It forbids assignments to its own fields while you type. Inner objects, and the running program, are not protected.' }
    ],
    say: [
      'I think of a type parameter as a connection between two places. In pluck, T comes from the list, K extends keyof T comes from the key, and the result is an array of T at K. If a parameter appears only once, I leave it out.',
      'For data I keep one source type and derive the rest. Pick for a label, Omit for a new item, Partial of Omit for a patch, and Record for a table that must cover every status. For anything that leaves the system I prefer Pick, because new fields then stay inside.',
      'I know some weak places. Omit flattens a union, so I use a small distributive version. It also accepts wrong keys. A partial object may hold undefined, unless exactOptionalPropertyTypes is on, and a lookup by number may find nothing, unless noUncheckedIndexedAccess is on.',
      'And types end at the network. A fetch helper with as T only repeats my wish. So mine takes a parse function from unknown to T, and T is inferred from it.'
    ],
    follow: [
      ['How does a patch say that a field should be removed?', 'Not with `undefined`, if it goes through JSON: `JSON.stringify({ note: undefined })` gives `{}`, so the server never hears of it. I would allow `null` for exactly the fields that can be removed, and let the function translate it. This has to be agreed with the server.'],
      ['Is there a deep `Partial`?', 'Not built in. You can write one that calls itself, but then you must decide what it means for arrays, dates and functions, and how two levels are merged. A spread merges only one level. I would rather give the inner object a patch function of its own.'],
      ['`Record` or `Map` for toys by number?', 'A `Record` for a small, fixed set of keys, because TypeScript then checks that it is complete. A `Map` when toys come and go: it keeps numbers as keys, knows its size, and `get` admits that it may find nothing.'],
      ['Would you turn on both options in an old project?', 'Yes, but one at a time. I would count the errors first, and fix folder by folder. Many of them are real questions: what if the list is empty? The danger is that people answer all of them with `!`, and then the option was for nothing.'],
      ['Why does `make<T extends Toy>(): T` not let me return a toy?', 'Because the caller chooses `T`, and could choose a type with more fields. TypeScript says that `T` could be instantiated with a different subtype. The function promises more than it can hold. Its result should simply be `Toy`.']
    ],
    quiz: [
      ['What is the type of `pluck(toys, \'minAge\')`?', '`number[]`. `T` is `Toy`, `K` is `\'minAge\'`, and `Toy[\'minAge\']` is `number`.'],
      ['`log<T>(value: T): void`. Is `T` useful?', 'No. It appears once and connects nothing. `log(value: unknown): void` says the same.'],
      ['Which keys does `Omit<Loan, \'id\'>` have?', 'Only `status`. `keyof` of a union gives the keys that all members share, `id` and `status`, and the `id` is removed.'],
      ['You need `Condition` without `\'broken\'`. `Omit` or `Exclude`?', '`Exclude`. `\'broken\'` is a member of a union, and not a key. `Omit` would give no error and still accept `\'broken\'`.'],
      ['The table is a `Record<Condition, string>`, and `\'lost\'` is added to `Condition`. What happens?', 'Each such table is an error until it has a text for `lost`. That is the reason to use it.'],
      ['`changeToy(toy, marbleRun)` with the patch type `Partial<Omit<Toy, \'id\'>>`: error or not?', 'No error. Extra fields are reported only for an object that is written directly there. So the function sets the old `id` last.'],
      ['Why is `getJson(url, parseToy)` honest and `getAs<Toy>(url)` not?', 'In the first, `T` comes from a function that has checked the data. In the second it is only a wish of the caller, followed by `as T`.']
    ],
    takeaways: [
      'A type parameter connects at least two places. If it appears once, leave it out.',
      '`K extends keyof T` and `T[K]` keep the exact field type and report wrong keys.',
      'Derive forms from one source with `Pick`, `Omit` and `Partial`. All are shallow.',
      '`Pick` and `Omit` choose keys. `Extract` and `Exclude` choose members of a union.',
      '`Omit` flattens a union, and accepts keys that do not exist.',
      '`exactOptionalPropertyTypes` and `noUncheckedIndexedAccess` close two holes that `strict` leaves open.',
      '`Record` with known keys makes sure that no case is forgotten.',
      '`as T` checks nothing. Take a parse function, and let `T` follow from it.'
    ],
    related: ['ts-types-from-values', 'ts-narrowing-unions', 'ts-conditional-mapped-types', 'ts-typing-react', 'typed-event-emitter'],
    staff: [
      'Prefer constraints to conditions that end in `never`, because people read the message.',
      'Use `Pick` for data that leaves the system, and build the object at runtime too.',
      'Be suspicious of a type parameter that stands only in the result.',
      'Derive only what is truly a part of the source. Otherwise write two types.'
    ],
    sources: [
      ['TypeScript Handbook: Utility types', 'https://www.typescriptlang.org/docs/handbook/utility-types.html'],
      ['TypeScript Handbook: Generic constraints', 'https://www.typescriptlang.org/docs/handbook/2/generics.html#generic-constraints'],
      ['TypeScript Handbook: Type parameters should appear twice', 'https://www.typescriptlang.org/docs/handbook/2/functions.html#type-parameters-should-appear-twice'],
      ['TypeScript Handbook: Distributive conditional types', 'https://www.typescriptlang.org/docs/handbook/2/conditional-types.html#distributive-conditional-types'],
      ['TypeScript 5.0: const type parameters', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters'],
      ['TypeScript 5.4: the NoInfer utility type', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html#the-noinfer-utility-type'],
      ['TSConfig: exactOptionalPropertyTypes', 'https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html'],
      ['TSConfig: noUncheckedIndexedAccess', 'https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html']
    ],
    portal: {
      good: [
        'A type parameter connects two places: `pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]`. If it appears once, leave it out.',
        '`Omit` flattens a union and accepts wrong keys. `as T` after `response.json()` checks nothing: take `parse: (data: unknown) => T` instead.'
      ],
      code: { lang: 'ts', tags: ['typescript', 'generics', 'utility-types', 'react'], src: "type NewToy = Omit<Toy, 'id'>;\ntype ToyPatch = Partial<Omit<Toy, 'id'>>;\ntype OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;\n\nfunction pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {\n  return items.map(item => item[key]);\n}\n\npluck(toys, 'name'); // string[]" }
    }
  });
})();
