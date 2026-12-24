(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text', m0 = 'd-mono d-small';
  // One stepper frame: the line of the switch on top, the four possible stages, and what the compiler concludes.
  const fr = (line, left, note, k = 'f-blue') => {
    const box = (i, name, field) => B(8 + i * 178, 46, 170, 74, left.includes(i) ? 'f-yellow' : 'f-grey', [name, left.includes(i) ? 'd-bold' : 'd-faint'], [field, left.includes(i) ? m0 : 'd-mono d-small d-faint']);
    return `${T(360, 24, line, 'd-mono d-mid')}${box(0, 'requested', 'member')}${box(1, 'confirmed', 'shelf')}${box(2, 'fired', 'collectBy')}${box(3, 'cancelled', 'reason')}${T(360, 144, 'yellow: what b can still be here', 'd-dim d-small d-mid')}${B(40, 156, 640, 46, k, [note, s0])}`; };

  registerGuide('ts-basics', {
    schema: 2,
    id: 'ts-basics', track: 'web', order: 14, level: 'Easy',
    title: 'TypeScript basics: types, interfaces, unions and generics',
    concepts: ['typescript', 'unions', 'generics', 'narrowing'],
    verified: '2026-12-24',
    goal: 'Mara runs a small pottery studio with one kiln, which holds 40 pieces. Members book places in it through a web page. One morning the booking list says "812 of 40 places used". By the end of this guide you will know how that happened, how TypeScript could have helped and why it did not, and how to describe bookings so that many mistakes are caught while you are still typing.',
    question: ['TypeScript basics: types, interfaces, unions and generics.'],
    ask: [
      'What does TypeScript check, and **when** do types exist?',
      'What is the difference between **`type`** and **`interface`**?',
      'What is a **discriminated union**, and how does **narrowing** work?',
      'What is a **generic**, and why is `unknown` better than `any`?',
      'Your types are correct. Why can the **data** still be wrong?'
    ],
    plain: 'JavaScript lets me put anything anywhere, and I find out when the program runs. How can a tool warn me earlier, and where does its help end?',
    expects: [
      'That you say clearly: types are checked **before** the program runs and are **gone** while it runs.',
      'That you let the compiler **infer** what it can, and write types where they explain something.',
      'That you model states so that **impossible combinations** cannot be written down.',
      'That you prefer **`unknown`** to `any` and check data that comes from outside.',
      'That you can read a compiler **error message** without panic.'
    ],
    words: [
      ['Type', 'A description of which values are allowed, such as `number` or `\'bisque\' | \'glaze\'`.'],
      ['Compiler', 'The program `tsc`. It checks the types and can turn TypeScript into JavaScript.'],
      ['Compile time', 'While the code is checked, in your editor or before publishing.'],
      ['Run time', 'While the program is running. TypeScript\'s types no longer exist then.'],
      ['Annotation', 'A type that you write yourself, after a colon.'],
      ['Inference', 'The compiler works out a type from the value, without an annotation.'],
      ['Interface', 'A named description of the shape of an object.'],
      ['Type alias', '`type Name = …` gives a name to any type, including unions.'],
      ['Union', '"One of these": `number | string`.'],
      ['Literal type', 'A type with exactly one value, such as `\'glaze\'`.'],
      ['Narrowing', 'After a check such as `typeof`, the compiler knows more about a value.'],
      ['Generic', 'A function or type with a placeholder for a type, written `<T>`.'],
      ['`any` and `unknown`', 'Both accept every value. `any` switches checking off; `unknown` demands a check first.'],
      ['Strict mode', 'The group of stricter checks, such as not overlooking `null`.']
    ],
    prereqs: [['js-basics', 'values, functions and conditions'], ['js-objects-arrays', 'objects, arrays and methods such as `reduce`']],
    analogy: {
      title: 'the labels on the shelf',
      paras: [
        'In Mara\'s studio every shelf has a label: "bisque", "glaze". Before the kiln is loaded, she walks along and compares each piece with its label. A glaze pot on the bisque shelf is found **before** the firing, when it costs a minute, and not after, when it is stuck to the shelf.',
        'But she checks the **labels and lists**, on paper. If a member writes "12 pieces" and brings twenty, or a parcel arrives from another studio, the list says nothing about what is really inside. Somebody has to open the box at the door. TypeScript is the walk along the shelves. The check at the door is code that you write and that runs.'
      ]
    },
    figures: [
      {
        id: 'erase', viewBox: '0 0 720 232', title: 'Types are checked, then removed',
        desc: 'On the left the TypeScript file with the line const total colon number equals 8 plus 12. The compiler checks it, reports errors and removes the types. On the right the JavaScript file with const total equals 8 plus 12. Below: only the JavaScript runs, and it knows nothing about number.',
        caption: 'The check happens **once, before**. What runs is ordinary JavaScript.',
        svg: `${T(130, 22, 'kiln.ts', 'd-title d-mid')}${T(590, 22, 'kiln.js', 'd-title d-mid')}${B(12, 36, 236, 66, 'f-blue', ['const total: number', m0], ['= 8 + 12;', m0])}${B(296, 36, 128, 66, 'f-orange', ['tsc', 'd-bold'], ['check, strip', S])}${B(472, 36, 236, 66, 'f-green', ['const total', m0], ['= 8 + 12;', m0])}${A('M248 69 H294')}${A('M424 69 H470', '-good')}
          ${A('M360 102 V138', '-bad')}${B(236, 142, 248, 42, 'f-red', ['errors, if the types disagree', s0])}${A('M590 102 V142', '-good')}${B(520, 146, 140, 66, 'f-grey', ['browser or Node', s0], ['no types here', S])}`
      },
      {
        id: 'union', viewBox: '0 0 720 208', title: 'One booking, four possible shapes',
        desc: 'Four boxes side by side. Each has a field status and member. Requested has nothing else. Confirmed has a shelf number. Fired has a collect by date. Cancelled has a reason. A booking is exactly one of the four.',
        caption: 'The field `status` says **which** shape it is, and each shape has only the fields that make sense.',
        svg: `${T(360, 22, 'type Booking = one of these', 'd-title d-mid')}${[['requested', []], ['confirmed', ['shelf: number']], ['fired', ['collectBy: string']], ['cancelled', ['reason: string']]].map(([s, f], i) => B(8 + i * 178, 40, 170, 150, ['f-grey', 'f-blue', 'f-green', 'f-red'][i], [`status: '${s}'`, m0], ['member: string', m0], ...f.map(x => [x, 'd-mono d-small d-bold']))).join('')}`
      },
      {
        id: 'narrow', viewBox: '0 0 720 234', title: 'Narrowing by a check',
        desc: 'A value shelf of type number or string enters a typeof test. If typeof shelf is string, inside that branch the type is string and toUpperCase is allowed. Otherwise the type is number and toFixed is allowed.',
        caption: 'The check is ordinary JavaScript. The compiler **follows** it.',
        svg: `${B(250, 12, 220, 42, 'f-yellow', ['shelf: number | string', m0])}${A('M360 54 V74')}${B(220, 76, 280, 42, 'f-grey', ['if (typeof shelf === \'string\')', m0])}${A('M280 118 L150 156', '-good')}${A('M440 118 L570 156')}
          ${T(170, 134, 'yes', 'd-good d-mid')}${T(550, 134, 'no', 'd-dim d-mid')}${B(30, 160, 240, 62, 'f-green', ['shelf: string', m0], ['shelf.toUpperCase()', m0])}${B(450, 160, 240, 62, 'f-blue', ['shelf: number', m0], ['shelf.toFixed(0)', m0])}`
      },
      {
        id: 'generic', viewBox: '0 0 720 202', title: 'The placeholder T takes the type of the call',
        desc: 'The function first takes an array of T and returns T or undefined. Called with names, T is string and the result is string or undefined. Called with piece counts, T is number and the result is number or undefined.',
        caption: 'One function, and **no information is lost** on the way through.',
        svg: `${B(160, 10, 400, 42, 'f-yellow', ['first&lt;T&gt;(items: T[]): T | undefined', m0])}${['names', 'counts'].map((n, i) => { const x = 16 + i * 348; return `${A(`M${x + 170} 52 V76`)}${B(x, 78, 340, 36, 'f-grey', [i ? 'first([8, 12])' : "first(['Ruby', 'Theo'])", m0])}${A(`M${x + 170} 114 V134`, '-good')}${B(x, 136, 340, 58, i ? 'f-blue' : 'f-green', [i ? 'T is number' : 'T is string', 'd-bold d-small'], [i ? 'result: number | undefined' : 'result: string | undefined', m0])}`; }).join('')}`
      },
      {
        id: 'door', viewBox: '0 0 720 236', title: 'The check at the door',
        desc: 'Text arrives from outside: Theo, pieces written as the string 12. Path one, as Booking array: the compiler believes it, and the total becomes 8 followed by the text 12, that is 812. Path two, a function that checks each field at run time: it finds that pieces is not a number and throws an error.',
        caption: '`as` is a promise to the compiler. A **guard** is a check that really runs.',
        svg: `${B(12, 82, 200, 66, 'f-grey', ['from the web form', 'd-bold d-small'], ['"pieces": "12"', m0])}${A('M212 98 L290 54', '-bad')}${A('M212 132 L290 184', '-good')}
          ${B(292, 22, 180, 66, 'f-red', ['as Booking[]', m0], ['no check at run time', S])}${A('M472 55 H534', '-bad')}${B(536, 22, 172, 66, 'f-red', ['8 + "12"', m0], ['812 of 40', 'd-bad d-small'])}
          ${B(292, 152, 180, 66, 'f-green', ['isBooking(value)', m0], ['looks at every field', S])}${A('M472 185 H534', '-good')}${B(536, 152, 172, 66, 'f-green', ['error thrown', s0], ['nothing wrong saved', S])}`
      }
    ],
    steppers: [{
      id: 'switch', viewBox: '0 0 720 214', title: 'What the compiler knows inside a switch',
      desc: 'Seven frames. The four stages of a booking are shown as boxes. Each case of the switch removes one possibility. When the cancelled case is missing, the default branch still holds it and the compiler reports an error. After adding the case nothing is left and the type is never.',
      svg: `<g class="step-frame" data-caption="Step 1: at the top of the function, b can be any of the four. Only status and member exist in all of them.">${fr('switch (b.status)', [0, 1, 2, 3], 'b.member is allowed; b.shelf is an error here')}</g>
        <g class="step-frame" data-caption="Step 2: inside case 'requested', only that shape is possible.">${fr("case 'requested':", [0], 'the line can use b.member')}</g>
        <g class="step-frame" data-caption="Step 3: inside case 'confirmed', the compiler knows that shelf exists.">${fr("case 'confirmed':", [1], 'b.shelf is allowed, a number', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: inside case 'fired', b has collectBy.">${fr("case 'fired':", [2], 'b.collectBy is allowed, a string', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 5: somebody added 'cancelled' to the type and forgot the switch. It is the only shape left in default, and it cannot be put into a variable of type never.">${fr('default:  const rest: never = b;', [3], 'error: … is not assignable to type \'never\'.', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 6: you add the missing case, with b.reason.">${fr("case 'cancelled':", [3], 'b.reason is allowed, a string', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: now nothing is left for default. Its type is never, the assignment is fine, and the file compiles.">${fr('default:  const rest: never = b;', [], 'no error: every case is handled', 'f-green')}</g>`
    }],
    bigPicture: [
      'TypeScript is JavaScript with **types** added. A checker reads your code, compares what you do with what the types allow, and complains before anything runs. Then the types are thrown away.',
      { figure: 'erase' },
      'You meet it mostly in your editor. As you type, a red line appears under a mistake, hovering over a name shows its type, and after a dot the editor offers the properties that exist. For many people this help is worth as much as the error list: you do not have to remember whether the field was `pieces` or `count`.',
      'That gives two limits to remember all the way through. The checker knows only what is written in the code. And at run time there is nobody left to check.'
    ],
    stepsIntro: ['Every error message in this guide was copied from TypeScript 7.1.2, with its default settings unless the text says otherwise.', { callout: { kind: 'version', paras: ['On 24 December 2026 the current release is TypeScript 7.1. Since version 7.0 the compiler is rewritten in the Go language and is much faster. Since version 6.0, **strict mode is on by default**. Older projects may still have it off.'] } }],
    steps: [
      {
        title: 'write a first type, and let the compiler infer the rest',
        body: [
          'You write a type after a colon: `const capacity: number = 40`. A function states what goes in: `spaceLeft(used: number)`.',
          { table: { title: 'The types you need first', head: ['Written', 'Means', 'Example value'], rows: [['`string`', 'text', "`'Ruby'`"], ['`number`', 'any number, whole or not', '`8`'], ['`boolean`', 'yes or no', '`true`'], ['`string[]`', 'a list of texts', "`['Ruby', 'Theo']`"], ['`{ pieces: number }`', 'an object with this property', '`{ pieces: 8 }`'], ['`null`, `undefined`', 'no value', '`null`']], note: 'Write them in small letters. `String` with a capital is something else and is rarely what you want.' } },
          'Often you need no annotation. In `let pieces = 12` the compiler **infers** `number` from the value, and `pieces = \'twelve\'` is an error on the next line:',
          '`error TS2322: Type \'string\' is not assignable to type \'number\'.`',
          'Read messages from the middle: the first type is what you **gave**, the second what was **wanted**. The number `TS2322` helps you search.',
          'Calls are checked too. `spaceLeft(\'12\')` gives "Argument of type \'string\' is not assignable to parameter of type \'number\'", and `spaceLeft(12, 8)` gives "Expected 1 arguments, but got 2."',
          'A good habit: annotate what comes **into** a function and what a module offers to others, and let inference handle local variables.'
        ]
      },
      {
        title: 'remember that types disappear',
        body: [
          'Compile `kiln.ts` with `tsc` and look at the result. The annotations and the whole `interface` are gone, and what is left is the JavaScript you would have written by hand.',
          'Two consequences follow. First, a type error does not stop the program from existing. By default `tsc` reports the error **and still writes** the JavaScript file. Run the check as its own step, `tsc --noEmit`, and fail the build when it fails.',
          'Second, some tools only strip types and never check them. Node 26 can run a `.ts` file directly. A file that says `const pieces: number = \'twelve\'` runs and prints `twelve`. Bundlers such as Vite behave the same way.',
          { callout: { kind: 'warn', paras: ['"It runs" and "it type-checks" are two different statements. Only the compiler gives the second.'] } }
        ]
      },
      {
        title: 'describe objects with interface or type',
        body: [
          'A booking is an object. You can describe its shape in two ways, `interface Booking { member: string; pieces: number }` or `type Booking = { member: string; pieces: number }`.',
          'With either one, the compiler catches a spelling mistake in a new object: writing `piece: 12` gives "Object literal may only specify known properties, but \'piece\' does not exist in type \'Booking\'. Did you mean to write \'pieces\'?" Leaving out `pieces` gives "Property \'pieces\' is missing…".',
          'A property with a question mark, `note?: string`, may be absent. Its type is then `string` **or** `undefined`, so `ruby.note.length` gives "\'ruby.note\' is possibly \'undefined\'." Write `ruby.note?.length` or give a default with `??`.',
          { table: { title: 'interface and type', head: ['Question', '`interface`', '`type`'], rows: [['Can describe an object', 'Yes', 'Yes'], ['Can name a union, such as `\'a\' | \'b\'`', 'No', 'Yes'], ['Can be declared twice', 'Yes, the parts are **merged**', 'No: "Duplicate identifier"'], ['How you build on one', '`extends`', '`&`, called intersection']], note: 'For object shapes both work well. Choose one style per project.' } },
          'A property can also be marked `readonly`. Then `b.member = \'x\'` gives "Cannot assign to \'member\' because it is a read-only property." Like every type rule, this holds while checking, not while running.',
          'One surprise: TypeScript compares **shapes**, not names. A variable that has `member`, `pieces` and also `colour` can be assigned to a `Booking`. The extra property is reported only when you write the object literal directly there.'
        ]
      },
      {
        title: 'allow one of several values, then narrow',
        body: [
          'The kiln has two kinds of firing. A plain `string` would accept `\'glase\'`. A **union of literal types** does not: `type Firing = \'bisque\' | \'glaze\'`. The call `temperature(\'glase\')` gives "Argument of type \'"glase"\' is not assignable to parameter of type \'Firing\'."',
          'There is a catch. After `let choice = \'glaze\'`, the compiler infers `string`, because a `let` variable may change. So `temperature(choice)` is an error. With `const`, or with the annotation `let choice: Firing`, it works.',
          'A union can also join different kinds of value, such as a shelf that is `number | string`. You may only use what **all** members share: `shelf.toUpperCase()` gives "Property \'toUpperCase\' does not exist on type \'string | number\'."',
          { figure: 'narrow' },
          'After a check, the compiler **narrows** the type. `typeof` works for primitive values, `===` for literal values, `in` for "has this property", `Array.isArray` for arrays, and a plain `if (value)` removes `null` and `undefined`. Be careful with the last one: it also removes `0` and `\'\'`.'
        ]
      },
      {
        title: 'model the stages with a discriminated union',
        body: [
          'A booking passes through stages. A first idea is one interface with many optional fields: `shelf?`, `collectBy?`, `reason?`. Then a cancelled booking with a shelf number is allowed, and every reader has to guess which fields are there.',
          { figure: 'union' },
          'Better: give each stage its own shape, with a common field that holds a different literal in each. This is a **discriminated union**, and the common field is the **discriminant**. Testing it tells the compiler which shape it has.',
          'The check does not have to be a `switch`. After `if (b.status === \'fired\')`, the compiler allows `b.collectBy` inside the braces in the same way.',
          'Now `b.shelf` outside a check gives "Property \'shelf\' does not exist on type \'Booking\'", and a confirmed booking without a shelf cannot be created at all.',
          { stepper: 'switch' },
          'The last branch uses **`never`**, the type with no values at all. If every case is handled, `b` has become `never` there, so the assignment works. Add a fifth stage and the compiler leads you to each switch that uses this pattern.'
        ]
      },
      {
        title: 'write a generic instead of any',
        body: [
          'Mara wants the first name in a list, and elsewhere the first piece count. You could write `firstAny(items: any[]): any`. It works, and it destroys all knowledge: `firstAny([8, 12]).toUpperCase()` compiles and crashes when it runs.',
          'A **generic** function has a placeholder: `first<T>(items: T[]): T | undefined`. At each call the compiler fills in `T` from the argument.',
          { figure: 'generic' },
          '`first([8, 12])?.toUpperCase()` is now caught: "Property \'toUpperCase\' does not exist on type \'number\'." And the `| undefined` reminds you that a list can be empty. (By default, `items[0]` alone is typed as `T`, without the `undefined`. The setting `noUncheckedIndexedAccess` changes that, and `tsc --init` turns it on.)',
          'A **constraint** limits what `T` may be. `longest<T extends { pieces: number }>(list: T[])` accepts anything that has a number called `pieces` and returns that same richer type. `longest([\'Ruby\'])` is an error.',
          'Use a generic when the type of the result depends on the type of the input. If `T` appears only once in the signature, you probably do not need it.'
        ]
      },
      {
        title: 'check data at the door',
        body: [
          'Now the mystery. The web form saved Theo\'s pieces as the text `"12"`. The code said `JSON.parse(saved) as Booking[]`, and then added up: 0 + 8 is 8, and 8 + `"12"` is the text `"812"`. The compiler reported **nothing**.',
          '`JSON.parse` returns `any`, and `as` tells the compiler to believe you. No conversion and no check happens at run time.',
          { figure: 'door' },
          'The honest type for data from outside is **`unknown`**: it might be anything. The compiler then refuses `raw.pieces` with "\'raw\' is of type \'unknown\'" until you have checked. A function whose return type is `value is Booking` is called a **type guard**: when it answers `true`, the compiler treats the value as a `Booking`.',
          'Read the guard from the top. It checks that the value is an object and not `null`, that each property is there, and that each has the right kind of value. Only then does it say yes. `readBookings` asks this of **every** item, and throws an error that says what is wrong, instead of passing bad data on to a place where the cause is hard to find.',
          'Outside data means server answers, form fields, files, `localStorage` and URL parameters. For large shapes, libraries such as Zod describe the data once and give you both the check and the type.',
          { callout: { kind: 'warn', paras: ['The compiler does not check that the body of your guard is right. A guard that returns `true` for everything is believed. Keep guards short and test them.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Read a long message' },
      'Some messages have several lines, each more detailed than the one above:',
      '`Property \'shelf\' does not exist on type \'Booking\'.`',
      '`Property \'shelf\' does not exist on type \'{ status: "requested"; member: string; }\'.`',
      'The first line says what failed. The second says **why**: at least one member of the union, the requested booking, has no shelf. Start at the top, then read down until you find the line that names something you recognise.',
      'Suggestions can be wrong. For `b.peices` the compiler asks "Did you mean \'pieces\'?", which is right. For `toFixed` on a text it asks "Did you mean \'fixed\'?", which is an old method that has nothing to do with what you wanted.',
      { h3: 'Try it yourself' },
      { ordered: ['In a project folder, run `npm install --save-dev typescript`.', 'Run `npx tsc --init` once. It writes `tsconfig.json`, with `strict` and `noUncheckedIndexedAccess` turned on.', 'Run `npx tsc --noEmit` to check the whole project without writing files.', 'Add that command to your build, so that nothing is published with a type error.'] },
      { h3: 'What strict mode adds' },
      'Strict mode is a bundle of checks. Three matter at once: `const note: string = null` is an error ("Type \'null\' is not assignable to type \'string\'"), a parameter without a type is an error ("Parameter \'member\' implicitly has an \'any\' type"), and the value caught by `catch` is `unknown`. With `--strict false`, the same file compiles without a word, and the problems wait for run time.',
      'When a message makes no sense, hover over the variable in your editor to see which type the compiler believes. The surprise is usually there: a `string` where you expected a literal, or an extra `undefined`.'
    ],
    staffIntro: 'A staff-level answer is about where type safety really comes from: a strict setup that is checked in the build, checks at every border, types that follow the domain, and no quiet escape hatches.',
    staffPoints: [
      { title: 'Guard the borders, trust the middle', body: [
        'Draw the line where data enters: the network, storage, forms, messages from other windows. Check there, once, and turn `unknown` into a real type. Inside the line, code can rely on the types without repeating checks.',
        { callout: { kind: 'staff', paras: ['Where you control both sides, create the types and the run-time checks from one description, for example a schema, so that they cannot drift apart.'] } }
      ] },
      { title: 'Make wrong states impossible to write', body: [
        'A type with many optional fields pushes the question "which of these are set?" into every function. A discriminated union answers it once. In reviews, look for pairs of flags such as `isFired` and `isCancelled` that can both be true.',
        'Do not model everything. A type that takes ten minutes to read helps nobody. Model the states that have caused, or would cause, real bugs.'
      ] },
      { title: 'Count the escape hatches', body: [
        '`any`, `as`, `!` and `@ts-ignore` each switch checking off at one place. Each may be right, but each should have a reason. A lint rule can forbid `any` and require a comment next to a suppression.',
        'Prefer `@ts-expect-error` to `@ts-ignore`: it reports when the error it hides no longer exists, so it does not stay for ever.'
      ] },
      { title: 'Turn strictness on step by step', body: [
        'An old JavaScript project cannot become strict in one day. Let new files be checked first, then turn on one check at a time and fix what it finds. Keep the type check in the build, so that fixed areas stay fixed.',
        'Measure progress by the number of `any` uses, and lower it on purpose.'
      ] }
    ],
    walks: [
      { label: 'bookings.ts: a discriminated union and an exhaustive switch', lang: 'ts',
        code: `export type Booking =
  | { status: 'requested'; member: string }
  | { status: 'confirmed'; member: string; shelf: number }
  | { status: 'fired'; member: string; collectBy: string }
  | { status: 'cancelled'; member: string; reason: string };

export function line(b: Booking): string {
  switch (b.status) {
    case 'requested': return \`\${b.member}: waiting\`;
    case 'confirmed': return \`\${b.member}: shelf \${b.shelf}\`;
    case 'fired': return \`\${b.member}: collect by \${b.collectBy}\`;
    case 'cancelled': return \`\${b.member}: cancelled, \${b.reason}\`;
    default: {
      const rest: never = b;
      return rest;
    }
  }
}`,
        notes: [
          'Each shape has the same field `status` with a different literal.',
          'Remove the `cancelled` case, and the compiler marks the line with `never`: it reports that the cancelled shape "is not assignable to type \'never\'".',
          'The return type `string` is written, so that no branch can return something else by accident.'
        ] },
      { label: 'lists.ts: two generic functions', lang: 'ts',
        code: `export function first<T>(items: T[]): T | undefined {
  return items[0];
}

export function longest<T extends { pieces: number }>(list: T[]): T | undefined {
  return [...list].sort((a, b) => b.pieces - a.pieces)[0];
}

const bookings = [
  { member: 'Ruby', pieces: 8 },
  { member: 'Theo', pieces: 12 }
];
console.log(longest(bookings)?.member); // Theo
console.log(first(['Ruby', 'Theo'])?.toUpperCase()); // RUBY`,
        notes: [
          '`[...list]` copies the array, because `sort` changes the array it is called on.',
          'The result of `longest(bookings)` still has `member`, because `T` is the whole object type and not only the part named in the constraint.',
          '`?.` is needed, since both functions can return `undefined`.'
        ] },
      { label: 'kiln.ts: the bug, which compiles', lang: 'ts',
        code: `interface Booking {
  member: string;
  pieces: number;
}

const saved = '[{"member":"Ruby","pieces":8},{"member":"Theo","pieces":"12"}]';
const bookings = JSON.parse(saved) as Booking[];
const total = bookings.reduce((sum, b) => sum + b.pieces, 0);
console.log(\`\${total} of 40 places used\`);
// 812 of 40 places used`,
        notes: [
          '`tsc` finds no error in this file.',
          '`+` with a number and a string joins them as text.',
          'The text in `saved` stands in for what a server or the browser\'s storage would return.'
        ] },
      { label: 'safe.ts: the same data, checked at the door', lang: 'ts',
        code: `export interface Booking {
  member: string;
  pieces: number;
}

export function isBooking(value: unknown): value is Booking {
  return (
    typeof value === 'object' && value !== null &&
    'member' in value && typeof value.member === 'string' &&
    'pieces' in value && typeof value.pieces === 'number' &&
    Number.isInteger(value.pieces) && value.pieces > 0
  );
}

export function readBookings(text: string): Booking[] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data) || !data.every(isBooking)) {
    throw new Error('The booking list is not in the expected shape');
  }
  return data;
}`,
        notes: [
          '`value !== null` is needed because `typeof null` is `\'object\'`.',
          'The type says `number`, but only the run-time lines can insist on a whole number above zero.',
          'After the `if`, the compiler knows that `data` is a `Booking[]`, without `as`.'
        ] }
    ],
    demos: [
      {
        title: 'Follow the compiler through the switch',
        intro: 'Choose the stage of a booking, and whether the switch handles cancellations. You see which fields exist in that branch and what the compiler says about the whole file.',
        markup: `<div class="demo-controls"><label>Stage <select class="tn-stage"><option>requested</option><option>confirmed</option><option>fired</option><option>cancelled</option></select></label><label class="tn-check"><input type="checkbox" class="tn-case" checked> the switch has <code>case 'cancelled'</code></label></div>
          <div class="demo-stage"><p class="tn-fields"></p><p class="tn-out"></p></div><p class="demo-readout tn-read" aria-live="polite"></p>`,
        css: '.demo-controls .tn-check{display:flex;flex-direction:row;align-items:center;gap:8px}.tn-fields,.tn-out{margin:4px 0;font-family:ui-monospace,Menlo,monospace;font-size:.88rem;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = { requested: ['', 'Theo: waiting'], confirmed: ['shelf: number', 'Theo: shelf 3'], fired: ['collectBy: string', 'Theo: collect by Friday'], cancelled: ['reason: string', 'Theo: cancelled, away'] };
          function draw() {
            const stage = $('.tn-stage').value, handled = $('.tn-case').checked, [extra, text] = data[stage];
            G.put($('.tn-fields'), 'b is { status: \'' + stage + '\'; member: string' + (extra ? '; ' + extra : '') + ' }');
            G.put($('.tn-out'), stage === 'cancelled' && !handled ? 'this booking falls into default' : 'line(b) returns "' + text + '"');
            G.put($('.tn-read'), handled ? 'Compiles: every stage has a case.' : 'Does not compile: Type \'{ status: "cancelled"; member: string; reason: string; }\' is not assignable to type \'never\'.');
          }
          $('.tn-stage').addEventListener('change', draw); $('.tn-case').addEventListener('change', draw); draw();
        },
        read: 'The demo does not run a compiler. It shows the result of the file `bookings.ts` with and without that case, and the message was copied from TypeScript 7.1.2. The compile error appears whichever stage you choose, because the compiler looks at all possibilities, not at one booking.'
      },
      {
        title: 'What does the kiln list say?',
        intro: 'Ruby has booked 8 pieces. Type what arrives for Theo, choose whether it arrives as a number or as text, and choose how the code reads it.',
        markup: `<div class="demo-controls"><label>Theo's pieces <input class="td-val" value="12" size="6" inputmode="numeric"></label><label>Arrives as <select class="td-kind"><option value="text">text</option><option value="number">number</option></select></label><label>Code <select class="td-code"><option value="as">as Booking[]</option><option value="guard">type guard</option></select></label></div>
          <p class="demo-readout td-read" aria-live="polite"></p><div class="demo-stage"><p class="td-json"></p></div>`,
        css: '.td-json{margin:0;font-family:ui-monospace,Menlo,monospace;font-size:.85rem;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const text = $('.td-val').value.trim(), asNumber = $('.td-kind').value === 'number';
            if (asNumber && !(text !== '' && Number.isFinite(Number(text)))) { G.put($('.td-json'), ''); G.put($('.td-read'), 'That is not a number. Choose "text" to send it as text.'); return; }
            const json = JSON.stringify([{ member: 'Ruby', pieces: 8 }, { member: 'Theo', pieces: asNumber ? Number(text) : text }]);
            const list = JSON.parse(json);
            const good = b => typeof b.pieces === 'number' && Number.isInteger(b.pieces) && b.pieces > 0;
            G.put($('.td-json'), json);
            if ($('.td-code').value === 'guard' && !list.every(good)) { G.put($('.td-read'), 'Rejected: The booking list is not in the expected shape'); return; }
            const total = list.reduce((sum, b) => sum + b.pieces, 0);
            G.put($('.td-read'), total + ' of 40 places used' + (typeof total === 'number' && total > 40 ? '. That is too many, and neither version checks the limit.' : ''));
          }
          $('.td-val').addEventListener('input', draw); $('.td-kind').addEventListener('change', draw); $('.td-code').addEventListener('change', draw); draw();
        },
        read: 'This demo runs real JavaScript, so `+` behaves as it does in your program. The guard here checks only the piece count, as that is the only value you can change. Choose "number" and "type guard", then try `-3`: it is rejected. Then try `33`: the guard accepts it, although 8 + 33 is more than the kiln holds. A check of the shape does not check the rules of the studio.'
      }
    ],
    mistakes: [
      { wrong: 'TypeScript makes sure the data is a number at run time.', right: 'It checks your code before it runs. Data from outside needs a run-time check.' },
      { wrong: 'When the compiler complains, I write `as` or `any` and move on.', right: 'That hides the message and keeps the mistake. Narrow the type, or fix the data.' },
      { wrong: 'Every variable needs an annotation.', right: 'Inference is enough for most local variables.' },
      { wrong: 'The program runs, so the types are fine.', right: 'Node and bundlers strip types without checking them. Run `tsc`.' },
      { wrong: '`interface` is always better than `type`.', right: 'Both describe objects. Only `type` names unions, and only `interface` can be declared twice.' },
      { wrong: 'One interface with optional fields is simpler than a union.', right: 'It allows impossible mixtures. A discriminated union rules them out.' },
      { wrong: 'A generic is the same as `any`.', right: '`any` forgets the type. A generic remembers it from input to output.' }
    ],
    say: [
      'TypeScript checks JavaScript with types before it runs, and then the types are removed. So it prevents many mistakes in code, but it cannot prove anything about data that arrives at run time.',
      'I let inference work and annotate the edges of functions. For object shapes I use interface or type consistently, and type for unions.',
      'For states I use a discriminated union, narrow on the discriminant, and add a never check so that a new state cannot be forgotten.',
      'I use generics when the output type depends on the input, unknown with a check instead of any, and I keep strict mode on and the type check in the build.'
    ],
    follow: [
      ['What is the difference between `unknown` and `any`?', 'Both accept any value. With `any` I can then do anything with it, unchecked, and the `any` spreads to what I assign it to. With `unknown` I must narrow before I use it.'],
      ['What does `satisfies` do?', 'It checks that a value fits a type without changing the inferred type of the value. I use it for configuration objects, where I want the check and still want the exact literal values.'],
      ['Should I use `enum`?', 'A union of literals does most of the same work and disappears completely. An `enum` produces extra JavaScript, and tools that only strip types, such as Node running a `.ts` file, reject it.'],
      ['What are utility types?', 'Ready-made generics that build a type from another: `Partial<T>` makes all properties optional, `Pick<T, K>` keeps some, `Omit<T, K>` drops some, and `Record<K, V>` describes an object with given keys.'],
      ['How do you type data from an API?', 'I treat it as `unknown` and validate it at the border, by hand for a small shape or with a schema library. A type copied from the API documentation is only a hope until something checks it.']
    ],
    quiz: [
      ['`let kind = \'bisque\'` and then `temperature(kind)`. Why is that an error?', '`kind` is inferred as `string`, which is wider than `Firing`. Use `const` or annotate it as `Firing`.'],
      ['`note?: string`. What is the type of `booking.note`?', '`string | undefined`. Check it, or use `?.` or `??`.'],
      ['A file has a type error. Does `tsc` still write JavaScript?', 'Yes, by default. The setting `noEmitOnError` stops that, or use `--noEmit` and check separately.'],
      ['The switch handles all stages. What is the type of `b` in `default`?', '`never`: no value is possible there.'],
      ['`first([8, 12])`. What type does the result have?', '`number | undefined`. `T` was filled in with `number`.'],
      ['`JSON.parse(text) as Booking[]` compiles. Is the data then a list of bookings?', 'Not necessarily. `as` only tells the compiler what to believe. Nothing is checked.'],
      ['Why did the list show 812?', '`pieces` arrived as the text `"12"`, and `8 + "12"` joins to `"812"`.']
    ],
    takeaways: [
      'Types are checked before the program runs and are gone while it runs.',
      'Let inference work; annotate where values come in.',
      '`interface` or `type` for objects, `type` for unions.',
      'Narrow with `typeof`, `===`, `in` or your own guard.',
      'A discriminated union with a `never` check covers every state.',
      'Generics keep the type; `any` loses it.',
      'Data from outside is `unknown` until checked.',
      'Keep strict mode on and run `tsc` in the build.'
    ],
    related: ['ts-narrowing-unions', 'ts-generics-utility', 'ts-typing-react', 'ts-branded-zod', 'npm-bundlers'],
    staff: [
      'Validate at the borders and trust the types inside.',
      'Model states so that wrong mixtures cannot be written.',
      'Give every escape hatch a reason.',
      'Adopt strictness step by step and keep the check in the build.'
    ],
    sources: [
      ['TypeScript Handbook: everyday types', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html'],
      ['TypeScript Handbook: narrowing', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'],
      ['TypeScript Handbook: generics', 'https://www.typescriptlang.org/docs/handbook/2/generics.html'],
      ['TypeScript: the strict option', 'https://www.typescriptlang.org/tsconfig/#strict'],
      ['TypeScript blog: Announcing TypeScript 7.0', 'https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/'],
      ['Node.js: running TypeScript', 'https://nodejs.org/api/typescript.html']
    ],
    portal: {
      good: [
        'TypeScript checks code before it runs and is then removed. Use unions and discriminated unions to describe states, narrow with checks, and add a `never` check. Generics keep types; `any` loses them.',
        'Data from outside is `unknown` until a run-time check has passed. Keep strict mode on and run the type check in the build.'
      ],
      code: { lang: 'ts', tags: ['typescript', 'unions', 'generics', 'narrowing'], src: "type Booking =\n  | { status: 'requested'; member: string }\n  | { status: 'confirmed'; member: string; shelf: number };\n\nfunction first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst data: unknown = JSON.parse(saved); // check before you use it" }
    }
  });
})();
