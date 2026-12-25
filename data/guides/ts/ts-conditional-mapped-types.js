(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the rest of the path, the part in hand, and the names found so far.
  const fr = (rest, part, found, note, k = 'd-dim') => `${T(150, 20, 'still to read', 'd-dim d-small d-mid')}${B(12, 32, 276, 60, rest ? 'f-blue' : 'f-grey', [rest || 'nothing', M])}${T(395, 20, 'the pattern finds', 'd-dim d-small d-mid')}${B(310, 32, 170, 60, part[1], [part[0], M])}${T(605, 20, 'names so far', 'd-dim d-small d-mid')}${B(502, 32, 206, 60, found ? 'f-green' : 'f-grey', [found || 'none', M])}${T(360, 130, note, k + ' d-mid')}`;

  registerGuide('ts-conditional-mapped-types', {
    schema: 2,
    id: 'ts-conditional-mapped-types', track: 'ts', order: 6, level: 'Hard',
    title: 'Conditional, mapped and template-literal types, with infer',
    concepts: ['typescript', 'conditional types', 'mapped types', 'template literal types', 'infer', 'utility types'],
    verified: '2026-12-25',
    goal: 'You write the address `/seeds/:seedId/notes/:noteId` in one place. In another place you fill it in, and you forget `noteId`. TypeScript reports it, although nobody has ever written down a type for this address. By the end of this guide you will be able to build such a type: a type that decides, a type that goes through all fields, a type that takes a text apart. You will rebuild the helpers that come with TypeScript, know the three places where these types surprise everybody, and know when to leave them alone.',
    question: ['Conditional, mapped and template-literal types, with infer.'],
    ask: [
      'What is a **conditional type**, and what does it do with a **union**?',
      'What does **`infer`** do? Write `ReturnType` yourself.',
      'How would you write your own `Partial`, and how do you **rename** or drop fields?',
      'What are **template literal types** good for in real work, and when is all this **too much**?'
    ],
    plain: 'You have a type, and you need a second one that follows from it. Do you write the second one by hand and hope that somebody changes both? Or can TypeScript calculate it?',
    expects: [
      'That you call these types what they are: small **functions** that take types and return types.',
      'That you know **distribution**: a union is taken apart, and each member is asked alone.',
      'That you read `infer` as "whatever stands here, give it a name".',
      'That you can build `Partial`, `Exclude` and `ReturnType` without looking them up.',
      'That you say when you would **not** use them in the code of a product.'
    ],
    words: [
      ['Type parameter', 'The `T` in `Texts<T>`. It is the argument of a type function.'],
      ['Conditional type', '`A extends B ? X : Y`. Read: if A fits into B, then X, otherwise Y.'],
      ['`extends`', 'Here it is a question: can a value of this type be used where the other one is expected?'],
      ['Distribution', 'If `T` is a union, the question is asked for each member, and the answers are joined again.'],
      ['`never`', 'The empty union. In a union it disappears, so it is used to remove something.'],
      ['`infer`', 'A name for a part of the pattern that TypeScript should find out.'],
      ['`keyof T`', 'The union of all field names of `T`.'],
      ['Mapped type', '`{ [K in keyof T]: ... }`. It goes through all fields and builds a new object type.'],
      ['Modifier', '`?` and `readonly` at a field. With `-?` and `-readonly` you take them away.'],
      ['Key remapping', 'The word `as` in a mapped type. It gives a field a new name, or drops it with `never`.'],
      ['Template literal type', 'A text as a type, with gaps: `` `on${Capitalize<E>}` ``.'],
      ['Recursion', 'A type that uses itself for the rest of the work.'],
      ['Type test', 'A line that does not compile if a type is not what you expect.'],
      ['Utility types', 'The helpers that come with TypeScript, such as `Partial` and `Pick`.']
    ],
    prereqs: [['ts-generics-utility', 'generics and the ready-made helpers'], ['ts-types-from-values', 'typeof, keyof and as const'], ['ts-narrowing-unions', 'unions and never']],
    analogy: {
      title: 'the packing table in the seed library',
      paras: [
        'In the seed library, Maeve has a table with three tools. The first is a **sieve**: every seed goes through alone, the small ones fall through, the big ones stay. The second is a **stamp**: every packet passes, and each one gets the same mark on it. The third is a **knife** for labels: it cuts a long label at the colons and lays the parts side by side.',
        'A conditional type is the sieve. A mapped type is the stamp. A template literal type is the knife. None of the tools is difficult. It becomes difficult when somebody builds a machine out of forty of them, and nobody knows any more what comes out at the end.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 236', title: 'Three tools, one way of thinking',
        desc: 'Three rows. A conditional type takes a type and decides: Without of borrow, return, lose and lose gives borrow or return. A mapped type takes an object type and returns one with the same fields: Flags of Seed gives all fields as boolean. A template literal type takes a text type and builds or takes apart: Params of the path gives seedId or noteId.',
        caption: 'On the left goes a type, on the right comes a type. The code of the program does **not** change at all.',
        svg: `${[["'borrow' | 'return' | 'lose'", 'Without&lt;T, U&gt;', "'borrow' | 'return'", 'decide'], ['{ name: string; weeks: number }', 'Flags&lt;T&gt;', '{ name: boolean; weeks: boolean }', 'go through all fields'], ["'/seeds/:seedId/notes/:noteId'", 'Params&lt;P&gt;', "'seedId' | 'noteId'", 'take a text apart']].map(([a, f, b, n], i) => `${B(8, 14 + i * 74, 270, 50, 'f-blue', [a, M])}${A(`M278 ${39 + i * 74} H292`)}${B(296, 14 + i * 74, 130, 50, 'f-purple', [f, 'd-mono d-small d-bold'])}${A(`M426 ${39 + i * 74} H440`, '-good')}${B(444, 14 + i * 74, 270, 50, 'f-green', [b, M])}${T(361, 82 + i * 74, n, 'd-dim d-small d-mid')}`).join('')}`
      },
      {
        id: 'distribute', viewBox: '0 0 720 250', title: 'A union goes through the sieve one by one',
        desc: 'The union borrow, return, lose is taken apart. For borrow: does it fit into lose, no, keep it. For return: no, keep it. For lose: yes, never. The answers are joined to borrow or return, and never disappears.',
        caption: 'Nobody writes a loop. It happens by itself when a **bare type parameter** stands before `extends`.',
        svg: `${B(12, 92, 120, 64, 'f-blue', ['T', 'd-bold'], ['three members', S])}${["'borrow'", "'return'", "'lose'"].map((s, i) => `${A(`M132 ${112 + i * 12} C164 ${112 + i * 12} 166 ${44 + i * 80} 196 ${44 + i * 80}`)}${B(200, 20 + i * 80, 110, 48, 'f-blue', [s, M])}${A(`M310 ${44 + i * 80} H346`)}${B(350, 20 + i * 80, 170, 48, i === 2 ? 'f-red' : 'f-green', [i === 2 ? "fits 'lose': never" : "not 'lose': keep", R])}${A(`M520 ${44 + i * 80} C552 ${44 + i * 80} 550 ${112 + i * 12} 580 ${112 + i * 12}`, i === 2 ? '-bad' : '-good')}`).join('')}${B(584, 84, 126, 80, 'f-green', ["'borrow'", M], ["| 'return'", M])}`
      },
      {
        id: 'mapped', viewBox: '0 0 720 230', title: 'What a mapped type can do to a field',
        desc: 'The field note, optional string, in the type Seed. Partial keeps it optional. Required with minus question mark makes it required. Flags changes the type to boolean and keeps the question mark. With as, the field is renamed to setNote. With as never, the field weeks is dropped.',
        caption: 'Four adjustments: the **mark**, the **type**, the **name**, and whether the field stays at all.',
        svg: `${B(12, 86, 170, 56, 'f-blue', ['note?: string', 'd-mono d-small d-bold'], ['in Seed', S])}${[['[K in keyof T]-?: T[K]', 'note: string', 'take the mark away'], ['[K in keyof T]: boolean', 'note?: boolean', 'another type, the mark stays'], ['as `set${Capitalize&lt;K&gt;}`', 'setNote', 'another name'], ['as ... ? K : never', '(gone)', 'drop the field']].map(([a, b, c], i) => `${A(`M182 ${100 + i * 9} C210 ${100 + i * 9} 206 ${34 + i * 54} 232 ${34 + i * 54}`)}${B(236, 12 + i * 54, 206, 44, 'f-purple', [a, M])}${B(456, 12 + i * 54, 252, 44, i === 3 ? 'f-red' : 'f-green', [b, M], [c, S])}`).join('')}`
      },
      {
        id: 'infer', viewBox: '0 0 720 216', title: 'infer is a gap with a name',
        desc: 'The pattern function that returns infer R is laid over the type of load, a function that returns Promise of Seed array. The gap R falls on Promise of Seed array. Below, the pattern Promise of infer V is laid over that, and V becomes the Seed array.',
        caption: 'Lay the pattern over the type like a stencil. What you see through the hole gets the name `R`.',
        svg: `${T(14, 34, 'the type', S)}${B(110, 12, 160, 40, 'f-grey', ['() =&gt;', M])}${B(280, 12, 210, 40, 'f-blue', ['Promise&lt;Seed[]&gt;', M])}${T(14, 88, 'the pattern', S)}${B(110, 66, 160, 40, 'f-grey', ['(...args) =&gt;', M])}${B(280, 66, 210, 40, 'f-orange', ['infer R', 'd-mono d-small d-bold'])}${A('M490 86 H526', '-good')}${B(530, 62, 178, 48, 'f-green', ['R = Promise&lt;Seed[]&gt;', M])}
          ${T(14, 172, 'once more', S)}${B(110, 150, 160, 40, 'f-grey', ['Promise&lt;', M])}${B(280, 150, 210, 40, 'f-orange', ['infer V', 'd-mono d-small d-bold'])}${A('M490 170 H526', '-good')}${B(530, 146, 178, 48, 'f-green', ['V = Seed[]', M])}${A('M619 110 C619 128 400 126 386 146')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 190', title: 'One line can make 53,000 types',
        desc: 'Measured with the compiler. A small project without the line: 64,186 types, 0.13 seconds of checking. With a union of all codes of three letters and a mapped type over it: 117,613 types, 0.18 seconds. With four letters: error, union type that is too complex to represent.',
        caption: 'Most of the 64,000 come with the types of the browser. The number that matters is the **difference**.',
        svg: `${[['price${string}', 64186, '64,186 types, 0.13 s', 'f-green'], ['three letters, all codes', 117613, '117,613 types, 0.18 s', 'f-orange']].map(([n, v, t, k], i) => `${T(14, 45 + i * 56, n, i ? R : M)}<rect class="${k}" x="190" y="${22 + i * 56}" width="${v / 365}" height="36" rx="6"/>${T(202 + v / 365, 45 + i * 56, t, 'd-small d-bold')}`).join('')}${T(14, 157, 'four letters', R)}${B(190, 134, 420, 36, 'f-red', ['error: too complex to represent', 'd-bold d-small'])}`
      }
    ],
    steppers: [{
      id: 'path', viewBox: '0 0 720 148', title: 'How a path is taken apart',
      desc: 'Seven frames for the type Params with the path /seeds/:seedId/notes/:noteId. 1: the whole path. 2: the pattern text, colon, Name, slash, Rest fits, Name is seedId, Rest is notes/:noteId. 3: seedId is noted. 4: the same type is asked again with the rest. 5: no slash after the colon, the second pattern fits, Name is noteId. 6: nothing is left, the union is complete. 7: a call without noteId is an error.',
      svg: `<g class="step-frame" data-caption="Step 1: the type Params gets the path as a text type. It has two patterns. The first one looks for a colon, a name, a slash, and a rest.">${fr('/seeds/:seedId/notes/:noteId', ['?', 'f-grey'], '', 'the path is a type, not only a value')}</g>
        <g class="step-frame" data-caption="Step 2: the first pattern fits. Before the colon stands some text that we do not need. Between the colon and the next slash stands the name.">${fr('/seeds/:seedId/notes/:noteId', ['Name = seedId', 'f-orange'], '', 'infer Name: everything up to the next slash')}</g>
        <g class="step-frame" data-caption="Step 3: the first name is noted. After the slash comes the rest of the path, and it got the name Rest.">${fr('notes/:noteId', ['Rest = notes/:noteId', 'f-orange'], "'seedId'", 'the answer is: Name, and whatever is in Rest')}</g>
        <g class="step-frame" data-caption="Step 4: now the type calls itself with the rest. This is recursion, the same as in a normal function. Each round is shorter than the one before, so it comes to an end.">${fr('notes/:noteId', ['Params&lt;Rest&gt;', 'f-purple'], "'seedId'", 'the same question for a shorter text')}</g>
        <g class="step-frame" data-caption="Step 5: after the second colon there is no slash any more. The first pattern does not fit, so the second one is tried: a colon and a name up to the end.">${fr('notes/:noteId', ['Name = noteId', 'f-orange'], "'seedId'", 'the second pattern catches the last name')}</g>
        <g class="step-frame" data-caption="Step 6: there is no rest. Both answers are joined to a union of two names. If a path had no colon at all, the answer would be never.">${fr('', ['done', 'f-green'], "'seedId' | 'noteId'", 'the result is an ordinary union', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the function link uses this union for its second argument. Somebody forgets one name, and the compiler says: Property noteId is missing. If the path is changed, all calls are checked again.">${fr('', ["{ seedId: 'bean-7' }", 'f-red'], "'seedId' | 'noteId'", "Property 'noteId' is missing", 'd-bad')}</g>`
    }],
    bigPicture: [
      'You already know functions: something goes in, something comes out. The types in this guide are functions, too. They run while the compiler works, and types go in and come out. Once you see them like this, the strange signs lose their terror: `extends ? :` is an `if`, `[K in ...]` is a loop, and `infer` is a variable.',
      { figure: 'three' },
      'And why would you want that? For one reason only: **so that two things cannot differ**. The path and its parameters. The form and its error messages. The events and their handlers. If one follows from the other, let the compiler calculate it. If nothing follows from anything, write a simple type by hand.'
    ],
    stepsIntro: ['The Harrowgate seed library lends seeds in spring and gets new ones back in autumn. Maeve runs it, and Tariq writes the app. There is a type for a seed, a few paths, and two events: borrow and return. Every type in this guide was compiled with TypeScript 7.1.2 in strict mode. The results are not printed by hand: 27 type tests compare each type with the expected one, and all of them passed. The error messages come from a second file with wrong uses.'],
    steps: [
      {
        title: 'let a type decide',
        body: [
          '`type IsText<T> = T extends string ? \'yes\' : \'no\'`. Read it aloud: if T fits into string, then yes, otherwise no. `IsText<\'bean\'>` is `\'yes\'`.',
          { figure: 'distribute' },
          'Now the surprise. `IsText<string | number>` is `\'yes\' | \'no\'`, both. The union was taken apart, and each member was asked alone. This is called distribution, and it is useful: `Exclude` is built on it. `T extends U ? never : T` turns the unwanted members into `never`, and `never` disappears in a union.',
          'If you want to ask about the union as a whole, put both sides in square brackets: `[T] extends [string]`. Then the answer in the example is `\'no\'`.'
        ]
      },
      {
        title: 'take a part out with infer',
        body: [
          { figure: 'infer' },
          '`infer` stands in the pattern after `extends`. It says: whatever is here, call it R. So `ReturnType` is only this: `F extends (...args: never[]) => infer R ? R : never`.',
          'The most useful one in daily work is ready-made: `Awaited<ReturnType<typeof load>>`. It gives you what an async function really returns, without a second type written by hand.',
          'Why is this better than exporting a second type from the file with the function? Because nobody can forget it. Tariq adds a field to the query, the function returns it, and the type in the page has it in the same second. The type follows the code, and not the other way round.',
          'You can also give the gap a condition. `infer N extends number` makes the number `12` out of the text `\'12\'`. And if a function has several overloads, only the **last** one is looked at. In the test, a function with a version for text and one for numbers gave just `number`.'
        ]
      },
      {
        title: 'go through all fields',
        body: [
          { figure: 'mapped' },
          '`{ [K in keyof T]?: T[K] }` is the whole secret of `Partial`. Go through all names, and take the same type for each field, with a question mark.',
          'A detail that matters: if you write `keyof T` directly, the marks `?` and `readonly` of the old fields are kept. With `Record<keyof T, boolean>` they are lost. In the test, `note` stayed optional in the first case and became required in the second.',
          'With `as` you change the names. `` as `set${Capitalize<string & K>}` `` makes `setName` out of `name`. And if the new name is `never`, the field is gone. The part `string & K` is needed because a key can also be a number or a symbol. Without it: "Type \'K\' does not satisfy the constraint \'string\'".'
        ]
      },
      {
        title: 'build texts, and take them apart',
        body: [
          'A template literal type looks like a template in JavaScript, but it contains types. `` `on${Capitalize<Event>}` `` with the events borrow and return gives `\'onBorrow\' | \'onReturn\'`. If somebody writes `onReturned`, the compiler asks "Did you mean to write \'onReturn\'?".',
          { stepper: 'path' },
          'Backwards it is even more interesting. The pattern `` `${string}:${infer Name}/${infer Rest}` `` finds a parameter in a path. Together with recursion, it finds all of them. Then a function `link` can demand exactly these names, and no argument at all if the path has none.',
          'Look at what has been won here. The path is still a normal text, and at runtime the function only replaces the names. But whoever renames `:noteId` to `:id` in the path gets a list of all calls that have to be changed. Without the type, these links would be broken quietly, one by one, until a visitor finds them.',
          'Several libraries for routing do exactly this. So look first whether yours has it already.'
        ]
      },
      {
        title: 'know the three surprises',
        body: [
          { table: { title: 'What everybody stumbles over once', head: ['You write', 'You get', 'Why'], rows: [
            ['`IsNever<never>` with `T extends never ? true : false`', '`never`', 'the empty union has no members to ask'],
            ['`IsText<any>`', '`\'yes\' | \'no\'`', '`any` takes both ways'],
            ['a function with a conditional type as its return type', 'an error in the function', 'the compiler does not decide the condition for an open `K`'],
            ['`DeepPartial<{ at: Date }>`', '`{ at: {} }` is allowed', 'a `Date` is an object, too, and is taken apart']
          ], note: 'The first one is repaired with square brackets, the last one with a list of exceptions such as `Date` and functions.' } },
          'The third row costs the most time. `function pick<K extends \'one\' | \'many\'>(k: K): K extends \'one\' ? Seed : Seed[]` looks reasonable. But inside the function, both returns are errors: "Type \'Seed\' is not assignable to type \'K extends ...\'". Better write overloads, or look the type up in an object: `(typeof table)[K]`.'
        ]
      },
      {
        title: 'test the types',
        body: [
          'A type that calculates is code. Code has mistakes. And the usual mistake here is silent: the type becomes `any` or `never`, everything compiles, and nothing is checked any more.',
          'It happens in small steps. Somebody changes one word in the pattern of `Params`. Now it finds nothing any more and returns `never`. The function `link` then believes that the path has no parameters and demands nothing. All calls without the second argument are suddenly fine, and nobody sees a red line.',
          'So write a few lines with the expected result. `Expect<Equal<Params<\'/seeds\'>, never>>` does not compile if it is not true. Add uses that must fail, with `// @ts-expect-error` above them. If the mistake is no longer reported one day, this line becomes the error.',
          'Vitest has `expectTypeOf` for the same purpose. The important thing is that the file is really compiled in your pipeline. A test runner that only removes the types does not check them.'
        ]
      },
      {
        title: 'know what it costs, and stop in time',
        body: [
          { figure: 'cost' },
          'The compiler has limits. A union of all codes with four letters was refused: "Expression produces a union type that is too complex to represent". A recursion that goes too deep gives "Type instantiation is excessively deep and possibly infinite". In the test, a type that counts reached 900 without trouble, and failed at 1,200.',
          'Before the limits, it only becomes slow, and first in the editor. If a text can have thousands of forms, do not list them. `` `price${string}` `` is less exact, and it costs nothing.',
          'The more important limit is a person. If a colleague holds the mouse over a name and sees twelve lines of conditions, the type has failed, even if it is right. In a library that a hundred people use, it may be worth it. In a page of the app, write the three fields by hand.'
        ]
      }
    ],
    stepsAfter: ['In the app of the seed library, there are now exactly three such types: `Params`, `Handlers` and `Setters`. They stand in one file, with their tests below them. Everything else is ordinary.'],
    staffIntro: 'A staff-level answer adds four points: where such types belong, what messages they produce, what generation can do better, and how to keep them readable.',
    staffPoints: [
      { title: 'Put them where many people profit', body: [
        'A clever type has a cost for the one who writes it and for all who meet it, in the editor and in every review. It pays off if many people get help from it without knowing it: in the client for your API, in the design system, in the function that builds links. In a single page, it helps nobody but its author.'
      ] },
      { title: 'Look at the message that the user gets', body: [
        'The type is only half of the work. The other half is what somebody reads when they make a mistake. "Property \'noteId\' is missing" is good. "Type X is not assignable to type never" is a riddle. So make a mistake on purpose and read the result.',
        { callout: { kind: 'staff', paras: ['You can return a text in place of `never`: `` P extends `/${string}` ? P : \'a path must begin with a slash\' ``. Then the sentence appears in the message. It is a small trick with a great effect.'] } }
      ] },
      { title: 'Generate instead of calculate', body: [
        'If the source is a big description, such as an OpenAPI file or the tables of a database, let a program write the types into a file. The file is long but simple, the compiler reads it quickly, and everybody can look into it. Calculating the same with types is possible, and slow for everybody all day.'
      ] },
      { title: 'Small pieces with names', body: [
        'Write three short types with good names instead of one with four nested conditions. Give each an example in a comment: what goes in, what comes out. And check new versions of TypeScript with your type tests before you upgrade, because the edges of these features do change.'
      ] }
    ],
    walks: [
      { label: 'the ready-made helpers, rebuilt', lang: 'ts',
        code: `type Seed = { readonly id: string; name: string; weeks: number; organic: boolean; note?: string };

// decide
type Exclude<T, U> = T extends U ? never : T;
type NonNullable<T> = T extends null | undefined ? never : T;

// take out
type ReturnType<F> = F extends (...args: never[]) => infer R ? R : never;
type Item<T> = T extends readonly (infer E)[] ? E : never;
type Unwrap<T> = T extends Promise<infer V> ? Unwrap<V> : T;            // also a promise in a promise

// go through all fields
type Partial<T>  = { [K in keyof T]?: T[K] };
type Required<T> = { [K in keyof T]-?: T[K] };
type Mutable<T>  = { -readonly [K in keyof T]: T[K] };
type Pick<T, K extends keyof T> = { [P in K]: T[P] };

// the results, as the type tests confirm them
// Exclude<'borrow' | 'return' | 'lose', 'lose'>     'borrow' | 'return'
// ReturnType<typeof load>                           Promise<{ id: string }[]>
// Item<Awaited<ReturnType<typeof load>>>            { id: string }
// Required<Seed>['note']                            string
// { [K in keyof Seed]: boolean }                    readonly id, and note stays optional
// Record<keyof Seed, boolean>                       both marks are lost`,
        notes: [
          'These are for learning. In real code, use the helpers of TypeScript. They have a few more cases inside and are known to everybody.',
          '`never[]` for the arguments accepts every function. `unknown[]` does not, because a function that wants a `string` may not be called with everything.'
        ] },
      { label: 'handlers and setters', lang: 'ts',
        code: `type Event = 'borrow' | 'return';

type Handlers<E extends string> = {
  [K in E as \`on\${Capitalize<K>}\`]: (seedId: string) => void
};
// Handlers<Event>  =  { onBorrow: (seedId: string) => void; onReturn: (seedId: string) => void }

type Setters<T> = {
  [K in keyof T as \`set\${Capitalize<string & K>}\`]-?: (value: Exclude<T[K], undefined>) => void
};
// Setters<Pick<Seed, 'name' | 'note'>>  =  { setName: (value: string) => void; setNote: (value: string) => void }

type Texts<T> = {
  [K in keyof T as T[K] extends string | undefined ? K : never]: T[K]
};
// Texts<Seed>  =  { readonly id: string; name: string; note?: string }

const handlers: Handlers<Event> = { onBorrow() {}, onReturned() {} };
// 'onReturned' does not exist in type 'Handlers<Event>'. Did you mean to write 'onReturn'?`,
        notes: [
          'A new event in the union is enough. All objects of the type `Handlers<Event>` turn red until the new handler is there.',
          'In `Texts`, the marks are kept although fields are dropped, because `keyof T` stands directly behind `in`.'
        ] },
      { label: 'the path and its parameters', lang: 'ts',
        code: `type Params<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | Params<Rest>
  : P extends \`\${string}:\${infer Name}\` ? Name
  : never;

type Args<P extends string> = [Params<P>] extends [never] ? [] : [params: Record<Params<P>, string>];

export function link<const P extends string>(path: P, ...args: Args<P>): string {
  const params = (args[0] ?? {}) as Record<string, string>;
  return path.replace(/:(\\w+)/g, (_, name: string) => encodeURIComponent(params[name] ?? ''));
}

link('/seeds/:seedId/notes/:noteId', { seedId: 'bean-7', noteId: '3' });   // '/seeds/bean-7/notes/3'
link('/seeds');                                                            // '/seeds'

// link('/seeds/:seedId/notes/:noteId', { seedId: 'bean-7' });   Property 'noteId' is missing
// link('/seeds/:seedId', { seedid: 'bean-7' });                 Did you mean to write 'seedId'?
// link('/seeds/:seedId');                                       Expected 2 arguments, but got 1.`,
        notes: [
          'The square brackets around `[never]` are the repair from step 5. Without them, a path without parameters would give `never` in place of the empty list.',
          'It works only for paths that the compiler knows. If the path is a plain `string`, for example from a file, the type cannot find any names.'
        ] },
      { label: 'type tests', lang: 'ts',
        code: `type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

type Tests = [
  Expect<Equal<Params<'/seeds/:seedId/notes/:noteId'>, 'seedId' | 'noteId'>>,
  Expect<Equal<Params<'/seeds'>, never>>,
  Expect<Equal<Texts<Seed>, { readonly id: string; name: string; note?: string }>>,
  Expect<Equal<IsText<string | number>, 'yes' | 'no'>>,
  Expect<Equal<IsText<any>, 'yes' | 'no'>>
];

// a wrong expectation: { id: string; name: string }
//   error TS2344: Type 'false' does not satisfy the constraint 'true'.

// @ts-expect-error  noteId is missing
link('/seeds/:seedId/notes/:noteId', { seedId: 'bean-7' });

// tsc --extendedDiagnostics
//   Types: 64186      Instantiations: 131315      Check time: 0.125s
//   with a union of 17,576 codes and a mapped type over it:
//   Types: 117613     Instantiations: 236791      Check time: 0.178s`,
        notes: [
          'The strange `Equal` compares two types exactly. A simple `A extends B` in both directions would be fooled by `any`.',
          'The tests produce no code. They only have to be part of a project that `tsc` checks.'
        ] }
    ],
    demos: [
      {
        title: 'The sieve for unions',
        intro: 'Choose the members of the union and the question. See each member go through alone, or ask about the whole.',
        markup: `<fieldset class="cs-set"><legend>The union T</legend></fieldset><div class="demo-controls"><label>Question <select class="cs-q"><option value="text">T extends string ? 'yes' : 'no'</option><option value="drop">T extends string ? never : T</option><option value="whole">[T] extends [string] ? 'yes' : 'no'</option></select></label></div>
          <div class="demo-stage"><ul class="cs-list"></ul><p>Result: <strong class="cs-out"></strong></p></div><p class="demo-readout cs-read" aria-live="polite"></p>`,
        css: '.cs-set{border:1px solid currentColor;border-radius:8px;display:flex;flex-wrap:wrap;gap:12px;margin:0 0 10px}.cs-list{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem;min-height:5em}.demo-stage .cs-out{font-family:ui-monospace,Menlo,Consolas,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), members = [["'bean'", true], ["'pea'", true], ['7', false], ['null', false]];
          const boxes = members.map(([m], i) => { const b = G.el('input', { type: 'checkbox', class: 'cs-m' + i }); b.checked = i === 0 || i === 2; b.addEventListener('change', run); $('.cs-set').append(G.el('label', {}, b, ' ' + m)); return b; });
          const union = a => [...new Set(a)].filter(x => x !== 'never').join(' | ') || 'never';
          function run() {
            const chosen = members.filter((_, i) => boxes[i].checked), q = $('.cs-q').value;
            const one = ([m, text]) => q === 'text' ? (text ? "'yes'" : "'no'") : text ? 'never' : m;
            const out = q === 'whole' ? (chosen.every(m => m[1]) ? "'yes'" : "'no'") : union(chosen.map(one));
            G.put($('.cs-list'), q === 'whole' ? G.el('li', {}, `[${union(chosen.map(m => m[0]))}] is asked once: ${out}`) : chosen.map(m => G.el('li', {}, `${m[0]} is asked alone: ${one(m)}`)));
            G.put($('.cs-out'), out);
            G.put($('.cs-read'), !chosen.length ? (q === 'whole' ? 'The empty union is never, and never fits into everything.' : 'The empty union is never. There is nobody to ask, so the answer is never, too.') : q === 'whole' ? 'With square brackets, one answer for all.' : q === 'drop' ? 'This is Exclude: never disappears from the union.' : out.includes('|') ? 'Two different answers, and both are in the result.' : 'All members gave the same answer.');
          }
          $('.cs-q').addEventListener('change', run); run();
        },
        read: 'Take away all members with the first question, and then with the third. That is the surprise with never.'
      },
      {
        title: 'What does the path demand?',
        intro: 'Write a path with names after colons. The model does what the type Params does, round by round.',
        markup: `<div class="demo-controls"><label>Path <input class="pp-path" value="/seeds/:seedId/notes/:noteId"></label><label>Names that you pass <input class="pp-args" value="seedId"></label></div>
          <div class="demo-stage"><ol class="pp-rounds"></ol><p>Params: <strong class="pp-out"></strong></p><p>The compiler: <strong class="pp-msg"></strong></p></div><p class="demo-readout pp-read" aria-live="polite"></p>`,
        css: '.pp-path{min-width:17em}.pp-rounds{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem;min-height:4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            let rest = $('.pp-path').value; const names = [], rounds = [];
            for (let i = 0; i < 12; i++) {
              const a = /^[^:]*:([^/]*)\/(.*)$/.exec(rest), b = a ? null : /^[^:]*:(.*)$/.exec(rest);
              if (a) { names.push(a[1]); rounds.push(`"${rest}": Name = ${a[1] || '(empty)'}, Rest = "${a[2]}"`); rest = a[2]; continue; }
              if (b) { names.push(b[1]); rounds.push(`"${rest}": last Name = ${b[1] || '(empty)'}`); } else rounds.push(`"${rest}": no colon, never`);
              break;
            }
            const set = [...new Set(names)], given = $('.pp-args').value.split(/[\s,]+/).filter(Boolean), missing = set.filter(n => !given.includes(n)), extra = given.filter(n => !set.includes(n));
            G.put($('.pp-rounds'), rounds.map(r => G.el('li', {}, r))); G.put($('.pp-out'), set.map(n => `'${n}'`).join(' | ') || 'never');
            G.put($('.pp-msg'), !set.length && given.length ? 'Expected 1 arguments, but got 2.' : extra.length ? `'${extra[0]}' does not exist in type 'Record<...>'` : missing.length && !given.length ? 'Expected 2 arguments, but got 1.' : missing.length ? `Property '${missing[0]}' is missing` : 'no errors');
            G.put($('.pp-read'), missing.length || extra.length ? 'The call does not fit the path. Nobody had to write a type for it.' : 'The call fits. Now change the path and leave the call as it is.');
          }
          for (const s of ['.pp-path', '.pp-args']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Add noteId to the names. Then rename a parameter in the path: the error is there at once.'
      }
    ],
    mistakes: [
      { wrong: '`T extends string ? ...` with a union gives one answer.', right: 'Each member is asked alone, and you get a union of the answers. Use square brackets for the whole.' },
      { wrong: '`T extends never ? true : false` finds never.', right: 'It returns `never`. Write `[T] extends [never]`.' },
      { wrong: 'I return `K extends \'one\' ? Seed : Seed[]` from a function, and it checks the body.', right: 'The body does not compile without assertions. Use overloads, or an object in which you look up the type.' },
      { wrong: '`Record<keyof T, boolean>` is the same as a mapped type.', right: 'It loses `?` and `readonly`. Write `{ [K in keyof T]: boolean }`.' },
      { wrong: 'It compiles, so the type is right.', right: 'Perhaps it became `any` or `never`. Write a type test.' },
      { wrong: 'I write my own `Partial` and `Pick`.', right: 'Everybody knows the ready-made ones. Rebuild them only to learn.' },
      { wrong: 'The type is brilliant, so it belongs in the page.', right: 'If only its author understands it, three fields written by hand are better.' }
    ],
    say: [
      'I think of these types as small functions. Conditional types are an if. Mapped types are a loop over the fields. Template literal types build a text or take it apart. And infer gives a name to a part of a pattern.',
      'The important detail with conditional types is distribution. If T is a union, every member is asked alone. That is how Exclude works: unwanted members become never, and never disappears. If I want to ask about the whole, I use square brackets on both sides.',
      'Partial is a mapped type with a question mark. With minus question mark I take it away. With as I can rename fields, for example name to setName, or drop them with never. ReturnType is one line: if F is a function that returns infer R, then R.',
      'A practical example is a path with parameters. The type finds all names after a colon, and the function that builds the link demands exactly these. I use such types where two things must not differ, and where many people profit. I test them with a few lines, and in the code of a page I prefer a simple type written by hand.'
    ],
    follow: [
      ['Why do you compare types with this strange `Equal`?', 'Because `any` fits into everything and everything fits into `any`. If my type has become `any` by mistake, a simple comparison would say "equal". The version with two generic functions only says yes if the compiler sees both types as identical. In a project with Vitest, I take `expectTypeOf`.'],
      ['How deep may recursion go?', 'It depends on the form. In my test, a type that collects a list and calls itself at the very end reached 900 rounds and failed at 1,200. If the type still has to do something after the call, the limit is much lower. If I come near it, I am probably doing something that belongs in a program and not in the types.'],
      ['When do you use `satisfies` instead?', 'When I have a value and want to check it without losing its exact type. That is much simpler than a calculated type. I write the object, `satisfies` checks its shape, and with `typeof` I get the exact type for the rest. I try this first.'],
      ['Can you validate a text such as a date with it?', 'Partly. `` `${number}-${number}-${number}` `` refuses a text without hyphens, but it also accepts month 99. And it only helps with values in the code. Data from outside needs a check when the program runs. So I use it for suggestions in the editor, not for safety.'],
      ['Someone gives you a type with four nested conditions. What do you do?', 'I first write tests for what it does now. Then I give names to the inner parts and look at which cases are really used. Usually, two of them are not. If a simple union remains at the end, that is the best result.']
    ],
    quiz: [
      ['`T extends string ? \'yes\' : \'no\'` with `T = \'a\' | 7`. What is the result?', '`\'yes\' | \'no\'`. Each member is asked alone.'],
      ['How do you ask about the whole union?', 'With square brackets: `[T] extends [string]`.'],
      ['How does `Exclude` remove a member?', 'It turns it into `never`, and `never` disappears in a union.'],
      ['Write `Partial`.', '`{ [K in keyof T]?: T[K] }`.'],
      ['How do you drop a field in a mapped type?', 'With `as ... never` for its name.'],
      ['What is `Params<\'/seeds/:seedId\'>`?', '`\'seedId\'`.'],
      ['Why is a type test needed if everything compiles?', 'A type that has become `any` or `never` compiles as well, and checks nothing.']
    ],
    takeaways: [
      'Types that calculate are functions: if, loop, variable, text.',
      'A union is asked member by member. Square brackets ask about the whole.',
      '`never` disappears in a union, and so it removes things.',
      '`infer` gives a name to a part of the pattern.',
      'Mapped types keep `?` and `readonly`, `Record` does not.',
      '`as` renames a field, `as never` drops it.',
      'Use them so that two things cannot differ, and test them.',
      'In a page of the app, a type written by hand is usually better.'
    ],
    related: ['ts-generics-utility', 'ts-types-from-values', 'ts-narrowing-unions', 'ts-typing-react', 'ts-branded-zod'],
    staff: [
      'Put such types in shared code, where many people profit.',
      'Make a mistake on purpose and read the message.',
      'Generate types from big descriptions instead of calculating them.',
      'Look at `--extendedDiagnostics` when the editor becomes slow.'
    ],
    sources: [
      ['TypeScript Handbook: Conditional Types', 'https://www.typescriptlang.org/docs/handbook/2/conditional-types.html'],
      ['TypeScript Handbook: Mapped Types', 'https://www.typescriptlang.org/docs/handbook/2/mapped-types.html'],
      ['TypeScript Handbook: Template Literal Types', 'https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html'],
      ['TypeScript Handbook: Utility Types', 'https://www.typescriptlang.org/docs/handbook/utility-types.html'],
      ['TypeScript 4.7: extends constraints on infer', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html'],
      ['TypeScript wiki: Performance', 'https://github.com/microsoft/TypeScript/wiki/Performance'],
      ['Vitest: Testing Types', 'https://vitest.dev/guide/testing-types']
    ],
    portal: {
      good: [
        'Conditional type = if; a bare `T` that is a union is asked member by member (`Exclude`), `[T] extends [U]` asks about the whole. `infer R` names a part of the pattern: `F extends (...a: never[]) => infer R ? R : never`.',
        'Mapped type = loop over `keyof T`: `?`, `-?`, `readonly`, `as` to rename, `as never` to drop. Template literals build or split text, for example route params. Test such types; `any` and `never` fail silently.'
      ],
      code: { lang: 'ts', tags: ['typescript', 'conditional types', 'mapped types', 'infer'], src: "type Params<P extends string> =\n  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<Rest>\n  : P extends `${string}:${infer Name}` ? Name : never;\n// Params<'/seeds/:seedId/notes/:noteId'> = 'seedId' | 'noteId'\n\ntype Partial<T> = { [K in keyof T]?: T[K] };\ntype Exclude<T, U> = T extends U ? never : T;" }
    }
  });
})();
