(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', N = 'd-mono d-small', S = 'd-dim d-small', D = 'd-bold';
  const rows = [['principal', 8, 'white'], ['flute', 4, 'green'], ['trumpet', 8, 'red'], ['bourdon', 16, 'blue']];
  // One stepper frame: the code on top, the table on the left, the type that follows from it on the right.
  const fr = (code, list, k, type, note, kn = 'd-dim') => `${T(12, 26, code, M)}<rect class="f-grey" x="12" y="44" width="262" height="142" rx="8"/>${list.map(([n, f, c], i) => T(26, 70 + i * 25, n, n === 'piccolo' ? 'd-mono d-good' : M) + T(190, 70 + i * 25, String(f), M + ' d-end') + T(204, 70 + i * 25, c, M)).join('')}${A('M280 115 H318')}<rect class="${k}" x="326" y="44" width="382" height="142" rx="8"/>${type.map((t, i) => T(342, 115 + 6 + (i - (type.length - 1) / 2) * 24, t, M)).join('')}${T(360, 214, note, kn + ' d-mid')}`;

  registerGuide('ts-types-from-values', {
    schema: 2,
    id: 'ts-types-from-values', track: 'ts', order: 3, level: 'Medium',
    title: 'Types from values: typeof, keyof, as const and satisfies',
    concepts: ['typescript', 'typeof', 'keyof', 'as const', 'satisfies', 'type inference'],
    verified: '2026-12-25',
    goal: 'A small museum of church organs has a page where visitors press a button and hear a stop. The button "Trumpet" does nothing, although the program compiled without a complaint. The name was written in three places, and in one of them it is spelt differently. By the end of this guide you will be able to write such a table once, let TypeScript derive the names, lengths and colours from it, choose between an annotation, `satisfies` and `as`, and say where this idea ends.',
    question: ['How do you derive types from values with `typeof`, `keyof`, `as const` and `satisfies`?'],
    ask: [
      'What is the difference between `typeof` in a type and `typeof` in an expression?',
      'Why does a literal become `string`, and what exactly does **`as const`** change?',
      'When do you write an **annotation**, when **`satisfies`**, and when `as`?',
      'Why does `Object.keys` return `string[]`, and when should the **type** come first?'
    ],
    plain: 'You have a list or a table in your program, and you need a type with the same names. How do you avoid writing the names twice, and how do you still check the table for mistakes?',
    expects: [
      'That you see two copies of one fact as a **bug that is waiting**.',
      'That you can explain **widening**, and not only recite `as const`.',
      'That you compare annotation, `satisfies` and `as` by two questions: what is **checked**, and what is **kept**.',
      'That you know that all of this is **gone at run time**.',
      'That you can name cases in which the type, or a schema, is written **first**.'
    ],
    words: [
      ['Value', 'Something that exists while the program runs, such as a list or an object.'],
      ['Type', 'What the compiler knows about a value. It is removed before the program runs.'],
      ['Literal type', 'A type with one single value, such as `"flute"` or `8`.'],
      ['Inference', 'The compiler works out a type from a value.'],
      ['Widening', 'The compiler replaces a literal type by the general one: `"flute"` becomes `string`.'],
      ['Type query', '`typeof table` in a type position. It gives the type of the variable.'],
      ['`keyof`', 'Gives the property names of an object type as a union.'],
      ['Indexed access type', '`Stop["feet"]`: the type of one property.'],
      ['Const assertion', '`as const` behind a literal: nothing is widened, and everything is read-only.'],
      ['Tuple', 'An array type with a fixed length and a type for each place.'],
      ['Annotation', 'The type after the colon: `const x: Stop = ...`.'],
      ['`satisfies`', 'Compares a value with a type, and leaves the variable its own inferred type.'],
      ['Excess property', 'A field in an object literal that the wanted type does not have.'],
      ['Declaration file', 'A `.d.ts` file. It contains only the types of a module, for its users.']
    ],
    prereqs: [['ts-basics', 'object types, unions and literal types'], ['unknown', 'why data from outside is `unknown` first'], ['ts-generics-utility', '`Record`, `Pick`, and what `K extends keyof T` does']],
    analogy: {
      title: 'the wall of stop labels',
      paras: [
        'Beside the keyboard of an organ there are knobs with labels: Principal 8, Flute 4, Trumpet 8. A visitor who wants to know which sounds this organ has reads the knobs. They cannot be wrong, because they **are** the organ. The typed list in the office can.',
        'Deriving a type means reading the knobs and throwing the typed list away. `as const` is a good pair of glasses: you read "Trumpet 8", and not just "some name, some number". `satisfies` is the inspector who walks along the wall and checks that each knob has a length and a permitted colour, and who does not paint over the labels. An annotation does the same check, and then hangs a sheet in front on which only "stops" is written.'
      ]
    },
    figures: [
      {
        id: 'copies', viewBox: '0 0 720 236', title: 'Three copies, or one table',
        desc: 'Left: the names of the stops are written by hand in a list for the buttons, in a type, and as keys of a table. In the table, the third name is trompet with an o, and nothing connects it to the others. Right: only the table is written. Arrows lead from it to the type StopName, the list STOP_NAMES and the type Feet.',
        caption: 'On the left the compiler sees three **separate** facts. On the right there is only one that could be wrong.',
        svg: `${T(12, 24, 'written three times', 'd-title')}${T(392, 24, 'written once', 'd-title')}${L('M366 10 V226')}
          ${[['buttons', 'principal, flute, trumpet', 'f-grey'], ['type', 'principal | flute | trumpet', 'f-grey'], ['table', 'principal, flute, trompet', 'f-red']].map(([a, b, k], i) => B(12, 40 + i * 64, 330, 52, k) + T(26, 71 + i * 64, a, D) + T(328, 71 + i * 64, b, i === 2 ? 'd-mono d-small d-bad d-end' : N + ' d-end')).join('')}
          ${B(392, 40, 316, 56, 'f-green', ['const table = { ... }', M], ['names, feet, colours', S])}${[442, 550, 658].map(x => A(`M${x} 100 V152`, '-good')).join('')}
          ${B(392, 160, 100, 56, 'f-blue', ['StopName', N], ['a type', S])}${B(500, 160, 100, 56, 'f-blue', ['STOP_NAMES', N], ['a list', S])}${B(608, 160, 100, 56, 'f-blue', ['Feet', N], ['a type', S])}`
      },
      {
        id: 'widen', viewBox: '0 0 720 262', title: 'What the compiler remembers',
        desc: 'Five rows with a piece of code and the inferred type. const c equals flute gives the literal type flute. let l equals flute gives string. An object with name flute gives name string. An array of flute and trumpet gives string array. The same array with as const gives a readonly tuple of flute and trumpet.',
        caption: 'The rule behind it: a place that **may change later** gets the general type.',
        svg: [["const c = 'flute'", '"flute"', 1], ["let l = 'flute'", 'string', 0], ["{ name: 'flute' }", '{ name: string }', 0], ["['flute', 'trumpet']", 'string[]', 0], ["['flute', 'trumpet'] as const", 'readonly ["flute", "trumpet"]', 1]].map(([c, t, ok], i) => { const y = 10 + i * 50; return B(12, y, 300, 40, 'f-grey', [c, M]) + A(`M318 ${y + 20} H376`, ok ? '-good' : '') + B(384, y, 324, 40, ok ? 'f-green' : 'f-orange', [t, M]); }).join('')
      },
      {
        id: 'layers', viewBox: '0 0 720 234', title: 'Who refuses the change?',
        desc: 'A table with two columns, the compiler and the running program, and three rows. as const: the compiler refuses a change at every level, the running program refuses nothing. Object.freeze: both refuse a change of the first level only. Object.freeze around a literal with as const: the compiler refuses every level, the running program only the first.',
        caption: '`as const` is a note to the **compiler**. `Object.freeze` acts at **run time**, and only one level deep.',
        svg: `${T(402, 24, 'the compiler refuses', 'd-dim d-mid')}${T(610, 24, 'the program refuses', 'd-dim d-mid')}${[['{ ... } as const', 'every level', 'nothing', 'f-green', 'f-red'], ['Object.freeze({ ... })', 'first level', 'first level', 'f-yellow', 'f-yellow'], ['Object.freeze({ ... } as const)', 'every level', 'first level', 'f-green', 'f-yellow']].map(([a, b, c, k, l], i) => { const y = 40 + i * 64; return T(12, y + 31, a, M) + B(302, y, 200, 50, k, b) + B(510, y, 198, 50, l, c); }).join('')}`
      },
      {
        id: 'three', viewBox: '0 0 720 250', title: 'What is checked, and what is kept',
        desc: 'Three rows. Annotation: the table is compared completely, and the variable then has the type Record of string and Stop, so the names are forgotten. satisfies: the table is compared completely, and the variable keeps its own type, so the names are known. as: the table is compared only loosely, and the variable has the type Record of string and Stop.',
        caption: 'Only `satisfies` gives you a full check **and** the exact names.',
        svg: `${T(268, 24, 'the check', 'd-dim d-mid')}${T(546, 24, 'the type of STOPS afterwards', 'd-dim d-mid')}${[['annotation', 'complete', 'f-green', 'Record&lt;string, Stop&gt;', 'names forgotten', 'f-orange'], ['satisfies', 'complete', 'f-green', '{ principal: ...; flute: ... }', 'names known', 'f-green'], ['as', 'loose', 'f-red', 'Record&lt;string, Stop&gt;', 'names forgotten', 'f-orange']].map(([a, c, kc, t, n, kt], i) => { const y = 38 + i * 70; return T(12, y + 34, a, M) + B(190, y, 156, 58, kc, c) + A(`M352 ${y + 29} H378`) + B(386, y, 322, 58, kt, [t, M], [n, S]); }).join('')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 226', title: 'The object may be larger than its type',
        desc: 'Left: the type Two has the fields principal and flute. Middle: a real object with principal, flute and trumpet is passed where Two is wanted, which is allowed. Right: Object.keys returns three names. If the result had the type keyof Two array, the third name would contradict it.',
        caption: 'A type says what an object has **at least**. So `Object.keys` cannot promise that there is nothing else.',
        svg: `${B(12, 40, 190, 140, 'f-blue')}${T(107, 28, 'type Two', 'd-mono d-mid')}${T(28, 78, 'principal: number', N)}${T(28, 108, 'flute: number', N)}
          ${A('M254 110 H210', '-good')}${T(232, 98, 'fits', 'd-good d-small d-mid')}${B(262, 40, 190, 140, 'f-grey')}${T(357, 28, 'the real object', 'd-dim d-mid')}${T(278, 78, 'principal: 8', N)}${T(278, 108, 'flute: 4', N)}${T(278, 138, 'trumpet: 8', 'd-mono d-small d-warn')}
          ${A('M458 110 H510')}${B(518, 40, 190, 140, 'f-yellow')}${T(613, 28, 'Object.keys(two)', 'd-mono d-mid')}${T(534, 78, '"principal"', N)}${T(534, 108, '"flute"', N)}${T(534, 138, '"trumpet"', 'd-mono d-small d-warn')}${T(613, 206, 'not a keyof Two', 'd-warn d-mid')}`
      }
    ],
    steppers: [{
      id: 'grow', viewBox: '0 0 720 226', title: 'From one table to all types',
      desc: 'Seven frames. The code stands on top, the table of stops on the left, and the type that follows on the right. First the feet are number and the colour is string. With as const and satisfies the exact values are kept. typeof gives the type of the table, keyof its names, an indexed access the rows, and a second one the lengths. In the last frame a fifth stop, piccolo with 2 feet, is added, and the names and lengths grow.',
      svg: `<g class="step-frame" data-caption="Step 1: a plain object. The compiler knows the four names, but it has widened the contents. A length could be any number, and a colour any text.">${fr('const table = { ... };', rows, 'f-orange', ['principal: {', '  label: string; feet: number;', '  colour: string }, ...'], 'the names are kept, the contents are widened', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2: as const keeps the contents, and satisfies checks each row against the type Stop. If a colour were misspelt, there would be an error here.">${fr('const table = { ... } as const satisfies Record&lt;string, Stop&gt;;', rows, 'f-green', ['readonly principal: {', "  readonly feet: 8;", "  readonly colour: 'white' }, ..."], 'checked, and nothing forgotten', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: typeof table in a type means: the type that the compiler has worked out for this variable. We now have a type without having written one.">${fr('type Table = typeof table;', rows, 'f-blue', ['the type of the whole', 'table from step 2'], 'from a value to a type')}</g>
        <g class="step-frame" data-caption="Step 4: keyof takes the property names. This is the type for each function that wants a stop.">${fr('type StopName = keyof typeof table;', rows, 'f-blue', ["'principal' | 'flute'", "| 'trumpet' | 'bourdon'"], 'the names')}</g>
        <g class="step-frame" data-caption="Step 5: an indexed access takes the type of a property. With a union of all names between the brackets, the result is a union of all rows.">${fr('type Row = (typeof table)[StopName];', rows, 'f-blue', ['one of the four rows'], 'the contents')}</g>
        <g class="step-frame" data-caption="Step 6: a second access goes one level deeper. Principal and trumpet are both 8 feet long, so 8 appears only once.">${fr("type Feet = (typeof table)[StopName]['feet'];", rows, 'f-blue', ['4 | 8 | 16'], 'one field of all rows')}</g>
        <g class="step-frame" data-caption="Step 7: Ottilie adds a piccolo with 2 feet. One line was written. The names, the lengths and the buttons follow, and each function that wants a StopName accepts it.">${fr("piccolo: { label: 'Piccolo', feet: 2, colour: 'green' }", [...rows, ['piccolo', 2, 'green']], 'f-green', ["StopName: ... | 'piccolo'", 'Feet: 2 | 4 | 8 | 16'], 'one new line in one place', 'd-good')}</g>`
    }],
    bigPicture: [
      'The museum page has a table of stops. A **stop** is a row of pipes with one sound. Its length is given in feet: at 8 feet the key A sounds at 440 Hz, at 4 feet an octave higher at 880 Hz, and at 16 feet an octave lower at 220 Hz. Each button also has one of four colours.',
      'Ottilie had written the names in a list for the buttons, in a type, and in the table. The entry in the table was copied from the label of a Dutch organ: `trompet`.',
      { figure: 'copies' },
      'The idea of this guide is one sentence: if a fact must exist as a **value** anyway, write only the value, and let the compiler read the type from it.'
    ],
    stepsIntro: ['All messages were seen in **TypeScript 7.1.2** in strict mode, and all programs ran in Node.js 26.15.1. `Record` is explained in "TypeScript generics and utility types", and handling every member of a union in "Narrowing, discriminated unions and exhaustive checks".'],
    steps: [
      {
        title: 'keep the two typeofs apart',
        body: [
          'In JavaScript, `typeof table` runs and gives one of a few words, here `"object"`. TypeScript uses the same word in a second place. Behind `type X =`, or behind a colon, it runs nothing. It means "the type that the compiler knows for this variable".',
          'Without it, `keyof table` gives `\'table\' refers to a value, but is being used as a type here. Did you mean \'typeof table\'?`',
          'The type query accepts only a name, or a path such as `typeof table.flute`. `typeof load()` is a syntax error, since nothing may be called in a type.',
          { stepper: 'grow' }
        ]
      },
      {
        title: 'know why the exact value gets lost',
        body: [
          'The first attempt often fails in the same way: `(typeof names)[number]` gives `string`, and not the three names. The reason is **widening**.',
          { figure: 'widen' },
          'A `const` variable with a text can never hold another one, so its type is `"flute"`. A `let` can change, so it gets `string`. But `const` protects only the variable. The **properties** of an object and the places of an array may still be assigned, so they are widened too. That is why this is refused: `const chosen = { name: "flute" }; press(chosen.name);`, with `Argument of type \'string\' is not assignable to parameter of type \'StopName\'`.',
          'There is no widening if the compiler knows what is wanted, as in `const s: Stop = { ..., colour: "red" }`.',
          'A subtle point for the interview: `const a = "flute"; let b = a;` makes `b` a `string`. With `const a = "flute" as const`, `b` is `"flute"`. The const assertion also stops the widening further on.'
        ]
      },
      {
        title: 'use as const, and know its limits',
        body: [
          '`as const` stands behind a literal and says three things: do not widen, make each property `readonly`, and make each array a `readonly` tuple. It reaches only what is **written inside** the literal. A variable that you mention there keeps its type: with `const tags = ["soft"]`, the field in `{ tags } as const` is still a `string[]` that anybody may extend.',
          'It is only a note to the compiler. In the generated JavaScript it is gone, and `Object.isFrozen(table)` is `false`.',
          { figure: 'layers' },
          'Three traps come with the exact types.',
          { list: ['**A function wants a mutable array.** `shuffle(names: string[])` refuses the tuple: `The type \'readonly ["flute", "trumpet"]\' is \'readonly\' and cannot be assigned to the mutable type \'string[]\'`. If the function only reads, repair the function: `readonly string[]`. If it changes the list, give it a copy: `[...NAMES]`.', '**`includes` refuses a `string`.** `NAMES.includes(text)` wants one of the names, although that is just the question. Write `(NAMES as readonly string[]).includes(text)`. This `as` only makes the type more general.', '**The type is too exact.** `let max = table.flute.feet; max = 8;` gives `Type \'8\' is not assignable to type \'4\'`. The same happens with `useState(table.flute.feet)`. Say what you mean: `let max: number`.'] },
          'For objects, the protection has a hole. A row with `readonly feet` may be passed to a function that takes a normal `Stop` and changes it. The compiler refuses this only for arrays.'
        ]
      },
      {
        title: 'read names and contents from the table',
        body: [
          '`keyof typeof table` gives the names. `(typeof table)[StopName]` gives the rows, and `["feet"]` behind it one field of all rows. For a list you use `number` as the key, because it stands for every place: `(typeof NAMES)[number]`.',
          'Do not mix up the two. `keyof` of an **array** type gives the positions and the methods. `const k: keyof typeof NAMES = "length"` compiles.',
          'Derived names can be built into longer texts. ``type ButtonId = `stop-${StopName}` `` is the union of `"stop-flute"` and its three relatives, and a wrong id gets a good message: `Did you mean \'"stop-flute"\'?` Keep the parts small, since every combination becomes a member. Five digits in a row, 100,000 texts, end with `Expression produces a union type that is too complex to represent`.',
          'If the literal stands in a call, the author of the function can ask for the exact type with a **const type parameter**: `choose<const T extends readonly string[]>(names: T)`. Now `choose(["flute", "bourdon"])` keeps the names. It does nothing for a list that was stored in a variable before, because there the names are already lost.'
        ]
      },
      {
        title: 'choose between annotation, satisfies and as',
        body: [
          'Ottilie\'s table had an annotation: `const STOPS: Record<string, Stop> = { ... }`. Each row was checked. But an annotation decides what the variable **is** from then on, and `Record<string, Stop>` says: every text leads to a stop. So `STOPS.trumpet` compiled, was `undefined` at run time, and the click ended in an error.',
          { figure: 'three' },
          { table: { title: 'The same table, written in three ways', head: ['', 'annotation', '`satisfies`', '`as`'], rows: [['`colour: "grene"`', 'error', 'error', 'error'], ['A row without `colour`', 'error', 'error', 'error, but silent for a single row `{ ... } as Stop`'], ['A field too many: `color`', 'error', 'error', 'silent'], ['Reading `STOPS.fluet`', 'silent', 'error', 'silent'], ['`keyof typeof STOPS`', '`string`', 'the names', '`string`'], ['Type of `flute.feet`', '`number`', '`number`', '`number`'], ['Type of `flute.colour`', '`Colour`', '`"green"`', '`Colour`']], note: 'Each box is the result of a run.' } },
          'Look at the last two rows. Where the wanted type is a union of literals, the literal stays. Where it is `number` or `string`, even `satisfies` widens the value. If you want `4`, combine both: `{ ... } as const satisfies Record<string, Stop>`.',
          'The annotation is better when the variable should be **used** as the general type. After `const flute = { ... } satisfies Stop`, the assignment `flute.colour = "red"` is refused, since its colour is `"green"`. And an optional field that you have left out does not exist at all: `Property \'note\' does not exist on type ...`.',
          { callout: { kind: 'version', paras: ['`satisfies` exists since TypeScript 4.9, and `const` type parameters since 5.0. If the wanted type has a normal array, `{ names: ["a"] } as const satisfies { names: string[] }` was an error in 5.2. Since 5.3 it compiles, and the list is then **not** read-only. Write `readonly string[]` to keep that.'] } }
        ]
      },
      {
        title: 'go back to run time with care',
        body: [
          'The buttons need a loop over the names. But `Object.keys(table)` has the type `string[]`, and `press(name)` refuses a `string`. This is not a gap, but a decision.',
          { figure: 'keys' },
          'If you own the object, you know more than the compiler. Then one assertion is right: `Object.keys(table) as StopName[]`. Write it **once**, beside the table, with the reason. In a function that receives an object from somebody else, the same line is a lie.',
          'Is a text from the address of the page a stop? This needs a check at run time: `Object.hasOwn(table, text)` in a small type guard. With `text in table`, the word `"toString"` would pass.',
          'One more surprise: keys that look like whole numbers are sorted. `Object.keys({ 16: "Bourdon", 8: "Flute" })` gives `["8", "16"]`, as texts, while `keyof` gives the numbers `8 | 16`.'
        ]
      },
      {
        title: 'decide which one comes first',
        body: [
          'The value is a good source if it stands in your code and is complete. It is a bad source if many values have to follow one rule, or if the data arrive later.',
          { table: { title: 'What to write first', head: ['Situation', 'Write first', 'Then'], rows: [['A fixed list or table in the code', 'The value', '`typeof`, `keyof`'], ['One row of the table, a component\'s props, the interface of a module', 'The type', '`satisfies`, or an annotation'], ['An answer from a server, a form, a file', 'A schema', '`z.infer<typeof Recording>`'], ['A function whose result has no name', 'The function', '`Awaited<ReturnType<typeof load>>`']]} },
          '`Colour` is written by hand on purpose. It is a rule of the design. If you derived it from the table, the misspelt `grene` would simply become the fifth colour.',
          'An imported JSON file looks like a value, but its contents are widened: each colour is a `string`, and `satisfies` reports `Type \'string\' is not assignable to type \'Colour\'`. `as const` is not allowed on an import; the wish for it is an open issue. Use a `.ts` file, or a schema.',
          'And if data come from a network, no type can check them. The walk `recordings.ts` uses Zod: the schema is a value, it checks at run time, and the type is derived from it.',
          '`ReturnType`, `Parameters` and `Awaited` do this for functions. With an overloaded function they see only the last signature, and with a generic one you get `unknown` in place of the parameter.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The recipe in five lines' },
      { ordered: ['Write the type of **one row** by hand.', 'Write the table with `as const satisfies Record<string, Row>`.', 'Derive the names with `keyof typeof`.', 'Keep one `Object.keys` assertion beside the table.', 'Check data from outside at run time.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what the exact types cost the readers of your module, why a const object is often better than an `enum`, how to test types, and when to stop deriving.',
    staffPoints: [
      { title: 'Keep the exact type inside the file', body: [
        'Exact types are long. If a function returns `table[name]` without a written type, the editor shows all rows as its result: 382 characters for our four stops, and 36 with `: Stop`.',
        'Speed was no problem. With 2,000 rows, `tsc` needed about 0.1 seconds in all forms on one computer. But the **declaration file** grows: for 38 rows, 225 bytes with the annotation and 4.7 kB with `as const satisfies`. With 20,000 rows the compiler gave up: `The inferred type of this node exceeds the maximum length the compiler will serialize`.',
        { callout: { kind: 'staff', paras: ['So I would keep the exact table private and export the type `StopName`, the list, and `STOPS` with an annotation. `Record<StopName, Stop>` still knows all names. In a project with `isolatedDeclarations` this is even required: an exported `satisfies` without annotation gives `Variable must have an explicit type annotation`.'] } }
      ] },
      { title: 'Prefer a const object to an enum', body: [
        'An `enum` is one of the few parts of TypeScript that create code. Node.js, which only removes types, refuses it: `TypeScript enum is not supported in strip-only mode`. The option `erasableSyntaxOnly` reports it early.',
        'A numeric enum also contains its names backwards, so `Object.values(Feet)` gives `["Four", "Eight", 4, 8]`. And an enum with texts is its own type: `paint("red")` is refused, although the member is exactly `"red"`. For names that also appear in JSON, the object with `as const` is simpler.'
      ] },
      { title: 'Test the derived types', body: [
        'If somebody replaces `as const satisfies` by `as`, `StopName` becomes `string`, and every spelling compiles. So write down what you expect.',
        { callout: { kind: 'warn', paras: ['A `// @ts-expect-error` accepts **any** error in the next line. Put only one short statement there. With the change above, the test file below gave three errors, one of them for an `@ts-expect-error` that was no longer needed.'] } }
      ] },
      { title: 'Stop deriving when it no longer helps the reader', body: [
        'One step from a value is easy to follow. A type that goes through a function, a `Parameters`, an index and a template is a riddle, and a change far away alters it. At the border of a module, a type written by hand is a promise.',
        'If the type should follow a changed value, derive it. If somebody should be **stopped**, write the type, and check the value against it.'
      ] }
    ],
    walks: [
      { label: 'stops.ts: the one table', lang: 'ts', code: `// stops.ts: the one table of the sound page
export type Colour = 'white' | 'green' | 'red' | 'blue';
export type Stop = { label: string; feet: number; colour: Colour };

const table = {
  principal: { label: 'Principal', feet: 8, colour: 'white' },
  flute: { label: 'Flute', feet: 4, colour: 'green' },
  trumpet: { label: 'Trumpet', feet: 8, colour: 'red' },
  bourdon: { label: 'Bourdon', feet: 16, colour: 'blue' }
} as const satisfies Record<string, Stop>;

export type StopName = keyof typeof table;
export type Feet = (typeof table)[StopName]['feet'];

export const STOPS: Readonly<Record<StopName, Readonly<Stop>>> = table;

// safe only because this file owns the object and knows every key
export const STOP_NAMES = Object.keys(table) as readonly StopName[];

/** The tone of the key A: 440 Hz at 8 feet, twice as high at half the length. */
export const toneOfA = (name: StopName): number => (440 * 8) / STOPS[name].feet;`,
        notes: [
          '`Colour` and `Stop` are written by hand. They are the rule that each row has to follow.',
          '`table` is private and exact.',
          '`STOPS` is the same object with a short type. `Readonly` stands twice: outside for the names, inside for the fields.',
          'The assertion behind `Object.keys` is right only here, where nobody else can reach `table`.',
          '`toneOfA("trompet")` now gives an error: `Argument of type \'"trompet"\' is not assignable to parameter of type ...`.'
        ] },
      { label: 'page.ts: the names at work', lang: 'ts', code: `// page.ts: buttons, addresses and a saved choice, all from the same table
import { STOPS, STOP_NAMES, toneOfA, type StopName } from './stops.ts';

type ButtonId = \`stop-\${StopName}\`;
type Handlers = { [Name in StopName as \`on\${Capitalize<Name>}\`]?: () => void };

const buttonId = (name: StopName): ButtonId => \`stop-\${name}\`;

export const isStopName = (text: string): text is StopName => Object.hasOwn(STOPS, text);

export function openedWith(address: string): StopName {
  const wish = new URL(address).searchParams.get('stop') ?? '';
  return isStopName(wish) ? wish : 'principal';
}

const handlers: Handlers = { onFlute: () => console.log('show the picture of the flute pipes') };

for (const name of STOP_NAMES) {
  console.log(\`#\${buttonId(name)}\`, STOPS[name].label, STOPS[name].colour, toneOfA(name), 'Hz');
}
console.log(openedWith('https://organs.example/listen?stop=bourdon'));
console.log(openedWith('https://organs.example/listen?stop=toString'));
handlers.onFlute?.();

/* output with Node.js 26.15.1:
#stop-principal Principal white 440 Hz
#stop-flute Flute green 880 Hz
#stop-trumpet Trumpet red 440 Hz
#stop-bourdon Bourdon blue 220 Hz
bourdon
principal
show the picture of the flute pipes */`,
        notes: [
          '`ButtonId` and the names of the handlers follow from the table. `onFlut` would be an error.',
          '`isStopName` is the way from a text to a name. The word `toString` in the address does not fool it.',
          'The loop needs no list of its own. A fifth stop would get its button by itself.'
        ] },
      { label: 'recordings.ts: data from outside', lang: 'ts', code: `// recordings.ts: a list from outside, so the schema comes first
import * as z from 'zod';
import { STOP_NAMES } from './stops.ts';

const Recording = z.object({
  stop: z.enum(STOP_NAMES),
  seconds: z.number().positive(),
  file: z.string().endsWith('.ogg')
});
export type Recording = z.infer<typeof Recording>;

export async function loadRecordings(read: () => Promise<unknown>) {
  const list = z.array(Recording).parse(await read());
  return { list, seconds: list.reduce((sum, r) => sum + r.seconds, 0) };
}
export type Loaded = Awaited<ReturnType<typeof loadRecordings>>;

const good = await loadRecordings(async () => [
  { stop: 'flute', seconds: 6.5, file: 'flute-a.ogg' },
  { stop: 'bourdon', seconds: 9, file: 'bourdon-a.ogg' }
]);
console.log(good.list.length, 'recordings,', good.seconds, 'seconds');

try {
  await loadRecordings(async () => [{ stop: 'trompet', seconds: 7, file: 'trumpet-a.ogg' }]);
} catch (error) {
  if (error instanceof z.ZodError) console.log(error.issues[0]?.path, error.issues[0]?.message);
}

/* output with Node.js 26.15.1 and Zod 4.6.7:
2 recordings, 15.5 seconds
[ 0, 'stop' ] Invalid option: expected one of "principal"|"flute"|"trumpet"|"bourdon" */`,
        notes: [
          '`z.enum(STOP_NAMES)` takes the names from our table. A recording for a stop that does not exist is refused.',
          '`loadRecordings` has no written result. `Loaded` derives it: the promise is removed by `Awaited`.',
          'The second call contains the old spelling. The message names the row, the field and the permitted names.'
        ] },
      { label: 'stops.types.ts: questions to the compiler', lang: 'ts', code: `// stops.types.ts: no program, only questions to the compiler (tsc --noEmit)
import type { Feet, Stop, StopName } from './stops.ts';
import { STOPS, toneOfA } from './stops.ts';
import type { Loaded, Recording } from './recordings.ts';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

export type Checks = [
  Expect<Equal<StopName, 'principal' | 'flute' | 'trumpet' | 'bourdon'>>,
  Expect<Equal<Feet, 4 | 8 | 16>>,
  Expect<Equal<Recording['stop'], StopName>>,
  Expect<Equal<Loaded['list'], Recording[]>>
];

export function mustNotCompile(stop: Stop) {
  // @ts-expect-error there is no stop with this name
  toneOfA('trompet');
  // @ts-expect-error the table is read-only for everybody else
  STOPS.flute.feet = 2;
  // @ts-expect-error a colour that the page does not have
  stop.colour = 'grene';
}`,
        notes: [
          'This file is never run. `tsc --noEmit` reads it.',
          '`Equal` compares two types strictly. A simple assignment would accept `StopName` where `string` is wanted.',
          'In a project with Vitest, `expectTypeOf(...).toEqualTypeOf<...>()` does the same with nicer words.'
        ] }
    ],
    demos: [
      {
        title: 'Six ways to write the same table',
        intro: 'Choose how the table is written, and make a mistake in the row of the flute. You see what TypeScript says about the table, and what it knows afterwards.',
        markup: `<div class="demo-controls"><label>Written with <select class="tv-form"><option value="plain">nothing</option><option value="ann">: Record&lt;string, Stop&gt;</option><option value="sat">satisfies</option><option value="as">as Record&lt;string, Stop&gt;</option><option value="con">as const</option><option value="consat">as const satisfies</option></select></label><label>Row of the flute <select class="tv-row"><option value="ok">correct</option><option value="grene">colour: 'grene'</option><option value="miss">no colour</option><option value="extra">one field too many</option></select></label></div>
          <div class="demo-stage"><div class="tv-code"></div><table><tbody class="tv-rows"></tbody></table></div><p class="demo-readout tv-read" aria-live="polite"></p>`,
        css: '.tv-code{white-space:pre-wrap;overflow-wrap:anywhere;font:.9rem/1.6 ui-monospace,monospace;margin-bottom:12px}.tv-rows td{font-family:ui-monospace,monospace;overflow-wrap:anywhere}.tv-rows .is-bad{color:#f87171}.tv-rows .is-good{color:#4ade80}:root[data-theme="light"] .tv-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .tv-rows .is-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), R = 'Record<string, Stop>';
          const forms = { plain: ['', ''], ann: [': ' + R, ''], sat: ['', ' satisfies ' + R], as: ['', ' as ' + R], con: ['', ' as const'], consat: ['', ' as const satisfies ' + R] };
          const flute = { ok: ", colour: 'green'", grene: ", colour: 'grene'", miss: '', extra: ", colour: 'green', color: 'green'" };
          const messages = {
            grene: 'Type \'"grene"\' is not assignable to type \'Colour\'. Did you mean \'"green"\'?',
            miss: "Property 'colour' is missing in type ... but required in type 'Stop'.",
            extra: "Object literal may only specify known properties, but 'color' does not exist in type 'Stop'. Did you mean to write 'colour'?"
          };
          function draw() {
            const f = $('.tv-form').value, m = $('.tv-row').value, general = f === 'ann' || f === 'as', exact = f === 'con' || f === 'consat', full = ['ann', 'sat', 'consat'].includes(f);
            const error = m === 'ok' ? '' : full ? messages[m] : f === 'as' && m !== 'extra' ? "Conversion of type ... to type 'Record<string, Stop>' may be a mistake" : '';
            const colour = general ? 'Colour' : m === 'miss' ? '(no such field)' : f === 'plain' ? 'string' : '"' + (m === 'grene' ? 'grene' : 'green') + '"';
            G.put($('.tv-code'), 'const STOPS' + forms[f][0] + " = {\n  flute: { label: 'Flute', feet: 4" + flute[m] + " },\n  trumpet: { label: 'Trumpet', feet: 8, colour: 'red' }\n}" + forms[f][1] + ';');
            const rows = [
              ['The table itself', error || 'no message', error ? 'is-good' : m === 'ok' ? '' : 'is-bad'],
              ['keyof typeof STOPS', general ? 'string' : '"flute" | "trumpet"', general ? 'is-bad' : 'is-good'],
              ['type of flute.feet', exact ? '4' : 'number', ''],
              ['type of flute.colour', colour, ''],
              ['STOPS.fluet', general ? 'no message' : "Property 'fluet' does not exist on type ... Did you mean 'flute'?", general ? 'is-bad' : 'is-good'],
              ['STOPS.flute.feet = 2', exact ? "Cannot assign to 'feet' because it is a read-only property." : 'no message', '']
            ];
            G.put($('.tv-rows'), rows.map(([a, b, k]) => G.el('tr', {}, G.el('th', { scope: 'row' }, a), G.el('td', { class: k || null }, b))));
            G.put($('.tv-read'), (m === 'ok' ? 'The table is correct. ' : error ? 'The mistake is found. ' : 'The mistake is NOT found. ') + (general ? 'The names are forgotten.' : 'The names are known.'));
          }
          ['.tv-form', '.tv-row'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Only two entries find each mistake and also know the names: `satisfies` and `as const satisfies`. With `as`, try the additional field: it is the one mistake that `as` lets through here. All 24 combinations were compared with TypeScript 7.1.2; long object types are shortened to three dots.'
      },
      {
        title: 'Somebody changes the table while it runs',
        intro: 'The change is really carried out in your browser, on a real object. Beside it you see whether TypeScript would have refused the line.',
        markup: `<div class="demo-controls"><label>Table <select class="tf-form"><option value="con">{ ... } as const</option><option value="frz">Object.freeze({ ... })</option><option value="both">Object.freeze({ ... } as const)</option></select></label><label>Change <select class="tf-act"><option value="direct">STOPS.flute.feet = 2</option><option value="fn">tune(STOPS.flute)</option><option value="whole">STOPS.flute = { label: 'Flute', feet: 2 }</option><option value="assign">Object.assign(STOPS, { viola: ... })</option></select></label><button type="button" class="tf-go">Do it</button><button type="button" class="tf-new">New table</button></div>
          <div class="demo-stage"><p>In memory: <code class="tf-mem"></code></p><p>TypeScript says: <span class="tf-ts"></span></p><p>At run time: <strong class="tf-run"></strong></p></div><p class="demo-readout tf-read" aria-live="polite"></p>`,
        css: '.tf-mem{overflow-wrap:anywhere}',
        js(root, G) {
          'use strict';
          const $ = s => root.querySelector(s); let STOPS;
          const tune = stop => { stop.feet = 2; };
          const acts = {
            direct: () => { STOPS.flute.feet = 2; },
            fn: () => tune(STOPS.flute),
            whole: () => { STOPS.flute = { label: 'Flute', feet: 2 }; },
            assign: () => Object.assign(STOPS, { viola: { label: 'Viola', feet: 8 } })
          };
          const says = {
            direct: f => f === 'frz' ? 'no message' : "Cannot assign to 'feet' because it is a read-only property.",
            fn: () => 'no message', whole: () => "Cannot assign to 'flute' because it is a read-only property.", assign: () => 'no message'
          };
          function show() { G.put($('.tf-mem'), JSON.stringify(STOPS)); G.put($('.tf-ts'), says[$('.tf-act').value]($('.tf-form').value)); }
          function fresh(text) {
            // as const leaves no trace: at run time it is a normal object.
            STOPS = { flute: { label: 'Flute', feet: 4 } };
            if ($('.tf-form').value !== 'con') Object.freeze(STOPS);
            G.put($('.tf-run'), 'nothing has happened yet'); show(); G.put($('.tf-read'), text);
          }
          $('.tf-go').addEventListener('click', () => {
            const before = JSON.stringify(STOPS), f = $('.tf-form').value, a = $('.tf-act').value; let error = '';
            try { acts[a](); } catch (e) { error = e.name + ': ' + e.message; }
            const changed = JSON.stringify(STOPS) !== before; show();
            G.put($('.tf-run'), error || (changed ? 'the table has been changed' : 'the table was like this already'));
            const silent = says[a](f) === 'no message';
            G.put($('.tf-read'), error ? (silent ? 'Only the running program stopped it.' : 'Both the compiler and the program refuse it.') : !changed ? 'Nothing new. Take a new table.' : 'The flute now has ' + STOPS.flute.feet + ' feet and gives ' + 440 * 8 / STOPS.flute.feet + ' Hz' + (STOPS.viola ? ', and there is a viola' : '') + '. ' + (silent ? 'Nobody has complained.' : 'Only the compiler would have stopped it.'));
          });
          $('.tf-new').addEventListener('click', () => fresh('A new table: the flute has 4 feet and gives 880 Hz.'));
          $('.tf-form').addEventListener('change', () => fresh('A new table, written in another way.')); $('.tf-act').addEventListener('change', show);
          fresh('The flute has 4 feet and gives 880 Hz.');
        },
        read: 'Begin with `as const` and the last change: no message, and a viola appears that no type knows. Then choose both together and `tune(STOPS.flute)`. Even this goes through, because the compiler accepts a read-only row as a normal `Stop`, and `Object.freeze` protects only the first level. In this demo a row has only a label and a length.'
      }
    ],
    mistakes: [
      { wrong: 'I declared the list with `const`, so TypeScript knows the exact names.', right: '`const` protects the variable. The places of the array may change, so the type is `string[]`. Add `as const`.' },
      { wrong: '`as const` freezes the object.', right: 'It leaves no trace at run time. `Object.freeze` does it, for one level.' },
      { wrong: '`satisfies` is a modern spelling of the annotation.', right: 'Both check. The annotation then replaces the inferred type, and `satisfies` keeps it.' },
      { wrong: 'I write `as Stop`, then the object is checked.', right: 'An additional field passes, and in a single row a missing one too. Use `satisfies` or an annotation.' },
      { wrong: '`Object.keys` should return the names. I will wrap it in a helper for all objects.', right: 'An object may have more keys than its type. The assertion is right only for an object that you own.' },
      { wrong: 'All types should be derived, also the colours.', right: 'Then a misspelt colour becomes a permitted one. Write rules by hand.' },
      { wrong: 'It compiles now, so we are done.', right: 'Add type tests, so that nobody turns `StopName` into `string` by accident, and check texts and data from outside at run time.' }
    ],
    say: [
      'If a list or a table has to exist at run time, I write only the value and derive the types: typeof gives me the type of the variable, keyof its names, and an indexed access the contents.',
      'By default the compiler widens literals wherever something may be assigned later, so in properties and arrays, even behind const. as const prevents this and makes everything read-only, but only for the compiler. At run time nothing is frozen.',
      'To check the table I use satisfies. An annotation checks just as well, but it replaces the inferred type: with Record of string and Stop, the names are gone and a misspelt lookup compiles. My usual form is as const satisfies Record of string and Stop.',
      'I do not derive everything. The type of one row is a rule, so I write it by hand. Data from outside get a schema. And I export short, named types, because the exact ones make hover texts and declaration files long.'
    ],
    follow: [
      ['Why does `satisfies` not simply always keep the literal?', 'It uses the wanted type as a hint. Where that type contains literals, as in `Colour`, the literal is kept. Where it says `number`, a normal number seems to be meant. With `as const` I ask for the exact one explicitly.'],
      ['Which would you choose for a table: `satisfies Record<string, Stop>` or an annotation with `Record<StopName, Stop>`?', 'It depends on where the names come from. If the table is the source, `satisfies`. If the names already exist elsewhere, for example in a schema of the server, the annotation with `Record<StopName, Stop>` is better: it reports each missing and each additional row.'],
      ['How do you make sure that a list for the order contains every stop?', '`satisfies readonly StopName[]` finds wrong names, but not missing ones. For those I compute `Exclude<StopName, (typeof ORDER)[number]>` and demand in a type test that it is `never`. A name that stands there twice is found by neither.'],
      ['Would you still use an `enum`?', 'In a project that uses them already, yes, because two styles are worse. In a new project I take an object with `as const`: it is plain JavaScript, works with tools that only remove types, and accepts the text from JSON.'],
      ['The table is loaded from a CMS now. What changes?', 'The names are no longer known when the program is compiled, so `StopName` cannot be derived. The schema of one row stays, and it is now checked at run time. A name becomes a `string`, and each lookup must deal with "not found". I would name this loss before the decision.']
    ],
    quiz: [
      ['`let stop = "flute"; press(stop);` is refused. Why, and what helps?', '`let` gives `string`. Write `const`, or `let stop: StopName = "flute"` if it is to change.'],
      ['`const LIST = ["flute", "trumpet"]; type Name = (typeof LIST)[number];` What is `Name`?', '`string`. The array was widened. With `as const` it is `"flute" | "trumpet"`.'],
      ['`const T: Record<string, Stop> = { flute: ... }; T.kazoo.feet`. What happens?', 'It compiles and fails at run time, since `T.kazoo` is `undefined`. With `satisfies`, `T.kazoo` is an error.'],
      ['Which of the two is an error: `{ ... } as const satisfies Row` or `{ ... } satisfies Row as const`?', 'The second. `as const` must stand directly behind a literal, and `{ ... } satisfies Row` is not one.'],
      ['`typeof table` in a `console.log` prints `object`. Why does it give all names in a type?', 'They are two operators with one name. The first runs. The second is read by the compiler and removed.'],
      ['`stops.json` contains the colour "green". `import stops` and then `stops satisfies Record<string, Stop>` fails. Why?', 'The contents of a JSON file are widened, so `colour` is a `string`. Use a `.ts` file or a schema.'],
      ['A function gets `stops: Record<"flute", Stop>` and calls `Object.keys(stops) as "flute"[]`. Is this right?', 'No. The caller may pass an object with more stops. Loop over your own list of names.']
    ],
    takeaways: [
      'If a fact must exist as a value, write only the value and derive the type.',
      'In a type, `typeof x` means "the type of the variable x". It is not the operator of JavaScript.',
      'Literals are widened wherever something may be assigned later: in `let`, in properties, in arrays.',
      '`as const` keeps the exact values and makes them read-only, for the compiler only.',
      '`satisfies` checks and keeps the inferred type. An annotation checks and replaces it. `as` hardly checks.',
      '`Object.keys` gives `string[]`, because an object may have more keys than its type says.',
      'Write rules by hand, and use a schema for data from outside.',
      'Export short, named types, and protect derived ones with a type test.'
    ],
    related: ['ts-narrowing-unions', 'ts-generics-utility', 'unknown', 'ts-branded-zod', 'ts-conditional-mapped-types'],
    staff: [
      'Keep the exact table private, and export named types and an annotated constant.',
      'Prefer objects with `as const` to enums in new code, because tools that only remove types cannot run enums.',
      'Write type tests for derived unions: a change to `string` breaks nothing visibly.',
      'Derive if the type should follow the value. Write the type if somebody should be stopped.'
    ],
    sources: [
      ['TypeScript Handbook: Typeof type operator', 'https://www.typescriptlang.org/docs/handbook/2/typeof-types.html'],
      ['TypeScript Handbook: Indexed access types', 'https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html'],
      ['TypeScript 3.4: const assertions and their caveats', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html'],
      ['TypeScript 4.9: The satisfies operator', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html'],
      ['TypeScript 5.0: const type parameters', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html'],
      ['TypeScript pull request 55229: readonly tuples only when the constraint permits', 'https://github.com/microsoft/TypeScript/pull/55229'],
      ['TypeScript pull request 12253: why Object.keys does not return keyof T', 'https://github.com/microsoft/TypeScript/pull/12253#issuecomment-263132208'],
      ['TypeScript issue 32063: import JSON as const', 'https://github.com/microsoft/TypeScript/issues/32063'],
      ['TypeScript Handbook: Objects vs enums', 'https://www.typescriptlang.org/docs/handbook/enums.html'],
      ['Zod: Defining schemas', 'https://zod.dev/api']
    ],
    portal: {
      good: [
        'Write a list or table once as a value with `as const satisfies Record<string, Row>`, and derive the names with `keyof typeof` and the contents with an indexed access.',
        'An annotation checks and replaces the inferred type, `satisfies` checks and keeps it, `as` hardly checks. `as const` does nothing at run time.'
      ],
      code: { lang: 'ts', tags: ['typescript', 'as const', 'satisfies'], src: "type Stop = { label: string; feet: number; colour: 'white' | 'green' | 'red' };\n\nconst table = {\n  principal: { label: 'Principal', feet: 8, colour: 'white' },\n  flute: { label: 'Flute', feet: 4, colour: 'green' }\n} as const satisfies Record<string, Stop>;\n\ntype StopName = keyof typeof table;               // 'principal' | 'flute'\ntype Feet = (typeof table)[StopName]['feet'];     // 8 | 4" }
    }
  });
})();
