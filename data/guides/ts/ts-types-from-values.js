(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-types-from-values', {
    schema: 3,
    id: 'ts-types-from-values',
    track: 'ts',
    order: 3,
    level: 'Medium',
    title: 'Types from values: typeof, keyof, as const and satisfies',
    concepts: ['typescript', 'typeof', 'keyof', 'as const', 'satisfies', 'type inference'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a list or a table once, and let TypeScript derive the types from it.',
    ask: ['What does **`as const`** change?', 'How do you turn a list into a **union type**?', 'What is the difference between an **annotation**, **`satisfies`** and **`as`**?', 'Why does `Object.keys` return only **`string[]`**?'],
    plain: 'You have a list of colours in your code, and a type with the same colours. When someone adds one, they forget the other. Can the type not simply come from the list?',
    start: {
      know: 'You know literal types such as `\'red\'`, unions and `Record`.',
      need: 'Types disappear when the program is built, values remain. If you need the list while the program is running, for example for a menu, then write the **list**, and derive the type.'
    },
    words: [
      ['Value', 'Something that exists while the program is running.'], ['Type', 'A description for the compiler. It disappears in the build.'], ['Literal type', 'A type with exactly one value: `\'red\'`.'], ['Widening', '`\'red\'` becomes `string`, because you may want to change it later.'], ['as const', '"This never changes. Keep it exact."'], ['typeof', 'In a type: give me the type of this variable.'], ['keyof', 'The names of the fields as a union.'], ['Indexed access', '`T[\'price\']`: the type of one field.'], ['Annotation', 'The type after the colon: `const x: Product`.'], ['satisfies', 'Check against a type, but keep the exact one.'],
      ['ReturnType', 'Gives the type that a function returns.'],
      ['Mapped type', 'A new object type, made by going through all names of another one.'],
      ['Template literal type', 'Text with places to fill in, as a type.']
    ],
    big: [
      { figure: 'twoWorlds' },
      { lines: { title: 'The three steps of this guide', lang: 'ts', rows: [
        ["const colours = ['red', 'green'] as const;", 'One list, kept exactly.'],
        ['type Colour = (typeof colours)[number];', "The type from it: `'red' | 'green'`."],
        ['colours.map(…)', 'And the list still exists, for the menu.']
      ] } }
    ],
    lesson: [
      {
        title: 'Two worlds and two typeofs',
        body: [
          { word: ['Value', '`const pen = { price: 20 }` is there while the program is running. You can print it.'] },
          { word: ['Type', '`type Product = { price: number }` is only for the compiler. In the finished program there is no trace of it.'] },
          { word: ['typeof', 'The same word exists in both worlds:'] },
          { code: { label: 'two typeofs', lang: 'ts', src: "const pen = { name: 'Pen', price: 20 };\n\nconsole.log(typeof pen);     // JavaScript, while running: 'object'\ntype Pen = typeof pen;       // TypeScript: { name: string; price: number }" } },
          'How do you tell them apart? If it stands after `type … =` or after a `:`, it is the one of TypeScript.',
          { think: { q: 'Can you loop over a type such as `\'red\' | \'green\'`?', a: 'No. It no longer exists while the program is running. For this you need a value, for example an array.' } }
        ]
      },
      {
        title: 'Why the exact text gets lost',
        body: [
          { word: ['Literal type', 'With `const a = \'red\'`, TypeScript knows: this is exactly `\'red\'`.'] },
          { word: ['Widening', 'In an array or an object, things may still change. So TypeScript chooses the wider type `string`:'] },
          { stepper: 'widen' },
          { word: ['as const', 'With this you promise: nothing changes here. Then everything remains exact and becomes `readonly`.'] },
          { code: { label: 'as const', lang: 'ts', src: "const a = ['red', 'green'];             // string[]\nconst b = ['red', 'green'] as const;    // readonly ['red', 'green']\n\nb.push('blue');                         // error: readonly" } },
          { play: { id: 'freeze', title: 'Try it: as const does nothing while running', js: "// as const has disappeared in the finished program:\nconst colours = ['red', 'green'];\ncolours.push('blue');\nconsole.log(colours);\n\n// this really protects:\nconst fixed = Object.freeze(['red', 'green']);\ntry { fixed.push('blue'); } catch (error) { console.log(error.message); }", task: 'What is the difference between the two protections?' } },
          { think: { q: 'Why is `const` not enough?', a: '`const` only protects the **variable**: you cannot give it another array. The content of the array may change.' } }
        ]
      },
      {
        title: 'A union out of a list',
        body: [
          { word: ['Indexed access', '`T[\'price\']` gives the type of the field `price`. For an array, `T[number]` gives the type of one element.'] },
          { code: { label: 'read it from the inside out', lang: 'ts', src: "const colours = ['red', 'green', 'blue'] as const;\n\ntype Colours = typeof colours;          // readonly ['red', 'green', 'blue']\ntype Colour = Colours[number];          // 'red' | 'green' | 'blue'\n\nfunction paint(colour: Colour) { }\npaint('green');\npaint('gren');                          // error in the editor" } },
          'And with a table, there are names and contents:',
          { word: ['keyof', 'The names of the fields as a union.'] },
          { code: { label: 'names and contents', lang: 'ts', src: "const prices = { pen: 20, bag: 900 } as const;\n\ntype Name = keyof typeof prices;              // 'pen' | 'bag'\ntype Price = (typeof prices)[Name];           // 20 | 900" } },
          { think: { q: 'You add `\'yellow\'` to the list. What else must you change?', a: 'Nothing. The type `Colour` knows it at once, and so does the menu that is made out of the list.' } }
        ]
      },
      {
        title: 'From a function, too',
        body: [
          'Not only lists contain a type. A function knows what it gives back, and you do not have to write it a second time:',
          { word: ['ReturnType', 'You hand it the type of a function and get the type of its result. `Parameters` does the same for the arguments.'] },
          { lines: { title: 'Out of a function', lang: 'ts', rows: [
            ['function createCart() {', 'An ordinary function without written types.'],
            ['  return { items: [] as string[], total: 0, open: false };', 'Its result has three fields.'],
            ['}', 'The end.'],
            ['type Cart = ReturnType<typeof createCart>;', '`{ items: string[]; total: number; open: boolean }`.'],
            ['type Input = Parameters<typeof fetch>[0];', 'The type of the **first** argument of `fetch`.'],
            ['type User = Awaited<ReturnType<typeof loadUser>>;', 'For an async function: `ReturnType` gives `Promise<…>`, and `Awaited` takes the promise away.']
          ] } },
          'Why `typeof createCart` and not simply `createCart`? `createCart` is a **value**, and between the angle brackets TypeScript expects a **type**. `typeof` is the bridge between the two worlds, exactly as with the list.',
          'You will use this mainly with libraries that do not export a type of their own. If the library changes, your type changes with it.',
          { think: { q: 'When is it better to write the type by hand and give it to the function?', a: 'When the shape is a promise to others, for example the answer of an API. Otherwise a small change inside the function silently changes the type for everybody.' } }
        ]
      },
      {
        title: 'Annotation, satisfies or as?',
        body: [
          'Now the table should also be **checked**: every entry needs a label and a price.',
          { word: ['Annotation', '`const table: Record<string, Row>`. It checks, but then TypeScript only knows `Record<string, Row>`. The names are forgotten.'] },
          { word: ['satisfies', 'It checks the same, but **keeps** the exact type.'] },
          { code: { label: 'the comparison', lang: 'ts', src: "type Row = { label: string; price: number };\n\nconst a: Record<string, Row> = { pen: { label: 'Pen', price: 20 } };\na.pan.label;            // no error, but a crash!\n\nconst b = { pen: { label: 'Pen', price: 20 } } satisfies Record<string, Row>;\nb.pan.label;            // error: 'pan' does not exist" } },
          { table: { title: 'Three ways', head: ['Way', 'Checks?', 'Keeps the exact type?'], rows: [['`const x: T = …`', 'yes', 'no'], ['`… satisfies T`', 'yes', 'yes'], ['`… as T`', 'hardly', 'no']] } },
          '`as` means: "Believe me." It switches the check off for the most part. Use it only if you know more than the compiler.',
          { demo: 0 },
          { think: { q: 'When is a simple annotation better?', a: 'For function parameters, for a variable that will change, and when other files should only see the general type.' } }
        ]
      },
      {
        title: 'Both together',
        body: [
          'The usual form for a fixed table:',
          { code: { label: 'products.ts', lang: 'ts', src: "type Row = { label: string; price: number };\n\nconst products = {\n  pen: { label: 'Pen', price: 20 },\n  bag: { label: 'Bag', price: 900 },\n} as const satisfies Record<string, Row>;\n\ntype ProductName = keyof typeof products;    // 'pen' | 'bag'" } },
          { lines: { title: 'Read the last line of the table', lang: 'ts', rows: [
            ['as const', 'Keep everything exact and `readonly`.'],
            ['satisfies', 'And please check:'],
            ['Record<string, Row>', 'any names, but each content must be a `Row`.']
          ] } },
          'If someone writes `prise: 20`, the error appears directly at this place, not somewhere far away.',
          { think: { q: 'Does the order matter?', a: 'Yes. First `as const`, then `satisfies`. The other way round is an error.' } }
        ]
      },
      {
        title: 'More types out of one table',
        body: [
          'From the table `products` you can derive still more. Two tools build **new** types out of the names:',
          { word: ['Mapped type', 'You go through all names, as with a loop, and say for each one what should stand there. It reads like `for (const Name in …)`.'] },
          { word: ['Template literal type', 'Backticks in a type. If a union stands in it, every combination arises.'] },
          { lines: { title: 'Two tools, one table', lang: 'ts', rows: [
            ['type Stock = { [Name in keyof typeof products]: number };', '`{ pen: number; bag: number }`. Each product must have an entry.'],
            ['type Visible = { [Name in keyof typeof products]?: boolean };', 'The same names, but optional.'],
            ['type EventName = `${ProductName}:sold`;', "`'pen:sold' | 'bag:sold'`."],
            ["type ImagePath = `/img/${ProductName}.${'avif' | 'png'}`;", 'All four combinations.'],
            ["const path: ImagePath = '/img/bag.avif';", "Fine. `'/img/bagg.avif'` would be an error."]
          ] } },
          'Now add a third product to the table. `Stock` immediately demands a number for it, `EventName` knows a new event, and the editor shows every place where something is missing. You have changed **one** line.',
          { play: { id: 'combos', title: 'Try it: what TypeScript does with the texts', task: 'Add a third format. How many paths are there now?', js: "const products = { pen: {}, bag: {} };\nconst formats = ['avif', 'png'];\n\nconst paths = Object.keys(products).flatMap(p => formats.map(f => `/img/${p}.${f}`));\nconsole.log(paths.length, 'allowed paths');\nconsole.log(paths.join('\\n'));" } },
          'Careful with large unions: 50 names times 20 sizes times 10 colours are 10,000 texts. The editor becomes slow, and at 100,000 TypeScript gives up. The guide about conditional and mapped types goes further.',
          { think: { q: 'What is the difference between `Record<ProductName, number>` and the type `Stock`?', a: 'None. `Record` is a finished mapped type for this simple case. You write your own if the type depends on the name, or if you want `?` or `readonly`.' } }
        ]
      },
      {
        title: 'Back to the running program',
        body: [
          'You want to go through all names:',
          { code: { label: 'why only string[]?', lang: 'ts', src: "Object.keys(products);          // string[], not ProductName[]" } },
          'TypeScript is careful: an object can have **more** fields than its type says. Then a name would appear that the type does not know.',
          'For your own fixed table you know better. Here `as` is allowed:',
          { lines: { title: 'and a check for text from outside', lang: 'ts', rows: [
            ['const names = Object.keys(products) as ProductName[];', '`Object.keys` gives only `string[]`. With `as` we say that we know better, because the object is our own.'],
            ['function isProductName(text: string): text is ProductName {', 'A check that also tells TypeScript the result.'],
            ['  return Object.hasOwn(products, text);', 'Does the object have this name itself?'],
            ['}', ''],
            ['const fromUrl = new URLSearchParams(location.search).get(\'product\') ?? \'\';', 'Read the name from the address. If it is missing, take an empty text.'],
            ['if (isProductName(fromUrl)) {', 'Any text could stand there, so check it first.'],
            ['  products[fromUrl].label;', 'Now the access is certain.'],
            ['}', '']
          ] } },
          { demo: 1 },
          { think: { q: 'Why `Object.hasOwn` and not `text in products`?', a: '`in` also finds inherited things such as `toString`. A visitor could write `?product=toString`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When does the type come first?', body: [
        'If it is a **rule**, write the type by hand. For example `type Row`: how an entry must look. Only if it is a **list** that also exists while running, derive it.'
      ] },
      { title: 'What about enum?', body: [
        'An `enum` creates additional code and behaves in an unusual way. An array or object with `as const` does the same with normal JavaScript. That is why many teams do without `enum`.'
      ] },
      { title: 'Every name must be there', body: [
        'If you already have the union, use `satisfies Record<ProductName, Row>`. Then a **missing** entry is an error too.'
      ] },
      { title: 'Data from a server', body: [
        '`as const` only works with what stands in the code. For data that is loaded you need a check while running, for example with Zod. There too, the type is derived: `z.infer<typeof schema>`.'
      ] }
    ],
    walk: [
      'A menu whose choices, type and check all come from one table:',
      { code: { label: 'SortMenu.tsx', lang: 'tsx', src: "const sortings = {\n  new: { label: 'Newest first' },\n  cheap: { label: 'Cheapest first' },\n} as const satisfies Record<string, { label: string }>;\n\ntype Sorting = keyof typeof sortings;\nconst names = Object.keys(sortings) as Sorting[];\n\nexport function SortMenu({ value, onChange }: { value: Sorting; onChange: (next: Sorting) => void }) {\n  return (\n    <label>\n      Sort by\n      <select value={value} onChange={e => onChange(names[e.target.selectedIndex])}>\n        {names.map(name => (\n          <option key={name} value={name}>{sortings[name].label}</option>\n        ))}\n      </select>\n    </label>\n  );\n}", notes: [
        '**One place to change.** A new line in the table, and menu and type know it.',
        '**`names[selectedIndex]`** already has the right type. So you need no `as` for the text from the menu.',
        '**`value: Sorting`:** nobody can hand over a wrong name.'
      ] } },
      'The table is a normal object in the finished program:',
      { play: { id: 'table', title: 'Try it: one table, three uses', js: "const sortings = {\n  new: { label: 'Newest first' },\n  cheap: { label: 'Cheapest first' },\n};\n\nconsole.log(Object.keys(sortings));\nconsole.log(Object.values(sortings).map(s => s.label));\n\nfor (const text of ['cheap', 'toString']) {\n  console.log(text, '| in:', text in sortings, '| hasOwn:', Object.hasOwn(sortings, text));\n}", task: 'Add `name: { label: \'By name\' }`. What changes without any further work?' } }
    ],
    mistakes: [
      { wrong: '`const` keeps the list exact.', right: 'It only protects the variable. For the content you need `as const`.' },
      { wrong: '`as const` freezes the object.', right: 'Only for the compiler. While running, `Object.freeze` does it.' },
      { wrong: '`satisfies` is the same as an annotation.', right: 'Both check, but only `satisfies` keeps the exact type.' },
      { wrong: '`as Row` checks the object.', right: 'It hardly checks. A missing field is not noticed.' },
      { wrong: 'Writing the list and the union by hand.', right: 'Derive the union from the list, then they can never differ.' },
      { wrong: 'Writing the type of a function result by hand a second time.', right: '`ReturnType<typeof f>`, and with async functions `Awaited` around it.' }
    ],
    say: [
      'Types disappear in the build, values remain. If I need a list while running, I write the list once with as const, and derive the type with typeof and [number]. For a table, keyof typeof gives me the names.',
      'To check a table I use satisfies. An annotation checks as well, but it forgets the exact names. as hardly checks at all.',
      'Object.keys returns string[], because an object can have more fields than its type. For my own fixed table I use as, and for text from outside a type guard with Object.hasOwn.'
    ],
    follow: [
      ['What is `readonly` in an array type?', 'The compiler forbids `push`, `sort` and assigning. `toSorted` and `map` are allowed, because they create a new array.'],
      ['Can `as const` be used for a function call?', 'No, only for values that stand there directly: texts, numbers, arrays and objects.'],
      ['Why does `products.pen.price = 30` give an error?', '`as const` makes all fields `readonly`, on every level.'],
      ['How do you share these types with the server?', 'Put the table into a common file that both import. It is normal JavaScript.'],
      ['How do you get the type of what an async function gives back?', '`Awaited<ReturnType<typeof loadUser>>`. `ReturnType` alone gives the promise.'],
      ['What is a mapped type?', 'A new object type for all names of a union, for example `{ [K in Name]: number }`. If a name is added, the new entry is demanded at once.']
    ],
    quiz: [
      ['What type does `[\'a\', \'b\']` have without `as const`?', '`string[]`'],
      ['And with it?', '`readonly [\'a\', \'b\']`'],
      ['How do you get `\'a\' | \'b\'` out of the list `l`?', '`(typeof l)[number]`'],
      ['What does `keyof typeof table` give you?', 'The names of the table as a union.'],
      ['Which one checks **and** keeps the exact type?', '`satisfies`'],
      ['Does `as const` protect while running?', 'No.'],
      ["How many texts are in `` `${'a' | 'b'}-${'x' | 'y'}` ``?", 'Four.']
    ],
    takeaways: [
      'Write the list once, derive the type.',
      '`as const` keeps it exact.',
      '`satisfies` checks and forgets nothing.',
      '`as` means "believe me". Use it rarely.',
      'Check text from outside with a type guard.'
    ],
    figures: [
      {
        id: 'twoWorlds', viewBox: '0 0 360 180', title: 'From the value to the type',
        desc: 'Left the value, an array that remains in the program. Right the type, only for the compiler. The arrow typeof leads from left to right. There is no way back.',
        caption: 'A type can be derived from a value, but never a value from a type.',
        svg: `${B(8, 30, 140, 90, 'f-green', 'Value', '[red, green]')}${B(212, 30, 140, 90, 'f-blue', 'Type', 'red | green')}${A('M148 75 H208')}${T(178, 64, 'typeof', 'd-dim d-small d-mid')}${T(78, 146, 'stays in the program', 'd-dim d-small d-mid')}${T(282, 146, 'disappears', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'widen', viewBox: '0 0 360 180', title: 'What does TypeScript know?',
        desc: 'const a = red: exactly red. Array with red: string array. Array with as const: exactly red and green.',
        svg: frames([
          ["const a = 'red': the variable can never change. TypeScript keeps it exact.", `${B(8, 20, 344, 48, 'f-grey', "const a = 'red'")}${A('M180 68 V96')}${B(8, 100, 344, 48, 'f-green', "'red'", 'exactly this text')}`],
          ["const b = ['red', 'green']: someone could push something. So: any text.", `${B(8, 20, 344, 48, 'f-grey', "const b = ['red', 'green']")}${A('M180 68 V96')}${B(8, 100, 344, 48, 'f-red', 'string[]', 'red and green are forgotten')}`],
          ["With as const you promise that nothing changes. Everything stays exact.", `${B(8, 20, 344, 48, 'f-yellow', "['red', 'green'] as const")}${A('M180 68 V96')}${B(8, 100, 344, 48, 'f-green', "readonly ['red', 'green']", 'exact')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Annotation, satisfies or as',
        intro: 'The table should have rows with label and price. What does each way notice?',
        markup: `<div class="demo-controls"><label>Way <select class="as-w"><option value="a">annotation</option><option value="s">satisfies</option><option value="x">as</option></select></label><label>Mistake <select class="as-m"><option value="p">a row without a price</option><option value="n">reading table.pan instead of table.pen</option></select></label></div><div class="demo-stage"><b class="as-o"></b></div><p class="demo-readout as-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const M = { ap: [1, 'Checked against the type.'], an: [0, 'TypeScript only remembers "any names". It crashes while running.'], sp: [1, 'Checked against the type.'], sn: [1, 'The exact names are still known.'], xp: [0, "With { label: 'Pen' } as Row you say: believe me. So it believes you."], xn: [0, 'After as Record<string, Row>, any name is allowed.'] };
          function draw() { const m = M[$('.as-w').value + $('.as-m').value]; G.put($('.as-o'), m[0] ? 'Error in the editor' : 'No error'); G.put($('.as-r'), m[1]); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Only satisfies finds both mistakes.'
      },
      {
        title: 'What does the type contain?',
        intro: 'The table has the entries pen (20) and bag (900), with as const. Choose an expression.',
        markup: `<div class="demo-controls"><label>Type <select class="tq-s"><option value="0">keyof typeof prices</option><option value="1">(typeof prices)['pen']</option><option value="2">(typeof prices)[keyof typeof prices]</option><option value="3">typeof prices</option></select></label></div><div class="demo-stage"><b class="tq-o"></b></div><p class="demo-readout tq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const s = root.querySelector('.tq-s'); const A = [["'pen' | 'bag'", 'The names.'], ['20', 'The content of one field, exact because of as const.'], ['20 | 900', 'The contents of all fields.'], ['{ readonly pen: 20; readonly bag: 900 }', 'The whole table.']];
          function draw() { G.put(root.querySelector('.tq-o'), A[s.value][0]); G.put(root.querySelector('.tq-r'), A[s.value][1]); }
          s.addEventListener('change', draw); draw();
        },
        read: 'Read such expressions from the inside out: first typeof, then what is taken from it.'
      }
    ],
    prereqs: [['ts-basics', 'literal types and unions'], ['ts-generics-utility', '`Record` and `keyof`'], ['ts-narrowing-unions', 'type guards']],
    related: ['ts-narrowing-unions', 'ts-generics-utility', 'unknown', 'ts-branded-zod', 'ts-conditional-mapped-types'],
    staff: [
      'Keep the exact table private, and export named types and an annotated constant.',
      'Prefer objects with `as const` to enums in new code, because tools that only remove types cannot run enums.',
      'Write type tests for derived unions: a change to `string` breaks nothing visibly.',
      'Derive if the type should follow the value. Write the type if someone should be stopped.'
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
      good: ['Write a list or table once as a value with `as const satisfies Record<string, Row>`, and derive the names with `keyof typeof` and the contents with an indexed access.', 'An annotation checks and forgets the exact type, `satisfies` checks and keeps it, `as` hardly checks. `as const` does nothing at run time.'],
      code: { lang: 'ts', tags: ['typescript', 'as const', 'satisfies'], src: "type Row = { label: string; price: number };\n\nconst products = {\n  pen: { label: 'Pen', price: 20 },\n  bag: { label: 'Bag', price: 900 }\n} as const satisfies Record<string, Row>;\n\ntype ProductName = keyof typeof products;                // 'pen' | 'bag'\ntype Price = (typeof products)[ProductName]['price'];    // 20 | 900\n\nconst colours = ['red', 'green'] as const;\ntype Colour = (typeof colours)[number];                  // 'red' | 'green'" }
    }
  });
})();
