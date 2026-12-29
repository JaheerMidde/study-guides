(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-generics-utility', {
    schema: 3,
    id: 'ts-generics-utility',
    track: 'js',
    order: 18,
    level: 'Medium',
    title: 'TypeScript generics and utility types for everyday frontend code',
    concepts: ['typescript', 'generics', 'utility-types', 'react'],
    verified: '2026-12-29',
    goal: 'After this guide you can read and write generics, and derive new types from existing ones with `Pick`, `Omit`, `Partial` and `Record`.',
    ask: ['Write `pluck(items, key)` so that a wrong key is an error and the result has the right type.', 'When is a type parameter **not** needed?', 'Type an update function that takes only the changed fields. What can still go wrong?', 'What does `Omit` do to a **union**, and to a key that does not exist?'],
    plain: 'How does one function fit many types, without TypeScript forgetting which type it was?',
    start: {
      know: 'You can write an `interface` and give types to the parameters of a function.',
      need: 'Here types get **parameters** of their own, like a function. This looks strange at first: `<T>`. Read `T` as "some type that I do not know yet".'
    },
    words: [
      ['Generic', 'A function or type with a placeholder for a type.'], ['Type parameter', 'The placeholder itself, mostly called `T`.'], ['Inference', 'TypeScript finds out the type by itself.'], ['Constraint', 'A condition for the placeholder: `T extends …`.'], ['keyof', 'All keys of a type, as a union.'], ['Indexed access', '`T[K]`: the type of the field `K`.'], ['Utility type', 'A ready-made type that makes a new one out of yours.'], ['Union', 'Either this or that: `A | B`.'], ['Patch', 'An object with only the changed fields.'],
      ['Conditional type', 'A type with a question: A extends B ? X : Y.'],
      ['infer', 'Give a name to a part of a type, inside a condition.'],
      ['Mapped type', 'A type that goes through all keys of another one.'],
      ['satisfies', 'Checks a value against a type, but keeps its more exact type.'],
      ['Overload', 'Several signatures for one function.']
    ],
    big: [
      { figure: 'box' },
      { table: { title: 'The most important utility types', head: ['Type', 'Gives'], rows: [['`Partial<T>`', 'the same fields, all optional'], ['`Pick<T, K>`', 'only the named fields'], ['`Omit<T, K>`', 'all except the named fields'], ['`Record<K, V>`', 'an object with the keys `K` and values `V`'], ['`ReturnType<F>`', 'what a function returns']] } }
    ],
    lesson: [
      {
        title: 'Why generics?',
        body: [
          'A function should return the first entry of a list. Which type does it have? It depends on the list. With `any` we lose everything:',
          { code: { label: 'any forgets', lang: 'ts', src: "function first(list: any[]): any {\n  return list[0];\n}\nconst name = first(['Asha', 'Ravi']);   // any\nname.toFixed();                          // no error, but it crashes" } },
          { word: ['Generic', 'With a placeholder, the function remembers the type of the list.'] },
          { code: { label: 'T remembers', lang: 'ts', src: "function first<T>(list: T[]): T | undefined {\n  return list[0];\n}\nconst name = first(['Asha', 'Ravi']);   // string | undefined\nconst num = first([1, 2, 3]);            // number | undefined" } },
          { word: ['Type parameter', '`<T>` after the name says: here a type is filled in at every call.'] },
          { word: ['Inference', 'You need not write `first<string>(…)`. TypeScript sees it from the list.'] },
          { think: { q: 'Why `T | undefined`?', a: 'The list can be empty. Then `list[0]` is `undefined`. An honest type says so.' } }
        ]
      },
      {
        title: 'pluck: a key that must exist',
        body: [
          '`pluck(products, \'name\')` should give all names. The second argument may only be a key that really exists:',
          { word: ['keyof', '`keyof Product` is `\'id\' | \'name\' | \'price\'`.'] },
          { word: ['Constraint', '`K extends keyof T` means: `K` may only be one of these keys.'] },
          { word: ['Indexed access', '`T[K]` is the type of this field. `Product[\'price\']` is `number`.'] },
          { code: { label: 'pluck.ts', lang: 'ts', src: "interface Product { id: number; name: string; price: number }\n\nfunction pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {\n  return items.map(item => item[key]);\n}\n\nconst names = pluck(products, 'name');    // string[]\nconst prices = pluck(products, 'price');  // number[]\npluck(products, 'colour');                // error: no such key" } },
          { stepper: 'fill' },
          { think: { q: 'What would be lost with `key: keyof T` and without `K`?', a: 'The result would be `(string | number)[]`. TypeScript would no longer know **which** key it was.' } }
        ]
      },
      {
        title: 'When you do not need T',
        body: [
          'A simple test: a type parameter must appear at least **twice**. Its job is to connect two places. If it stands only once, it connects nothing.',
          { code: { label: 'needed or not?', lang: 'ts', src: "// T appears once: not needed\nfunction show<T>(list: T[]): void { … }\nfunction show(list: unknown[]): void { … }     // better\n\n// T only in the result: dangerous\nfunction load<T>(url: string): Promise<T> { … }\nconst p = await load<Product>('/api/products/7');   // just a wish" } },
          'The second example is found in many projects. It looks safe, but nobody checks anything. `T` is only an `as` in disguise.',
          { demo: 0 },
          { think: { q: 'What would be a better `load`?', a: 'One that takes a checking function: `load(url, parse: (data: unknown) => T)`. Then `T` appears twice, and the data is really checked.' } }
        ]
      },
      {
        title: 'Derive types instead of copying them',
        body: [
          { word: ['Utility type', 'You write `Product` **once**. All other forms are derived. If a field is added, they all follow.'] },
          { code: { label: 'one source, four forms', lang: 'ts', src: "interface Product { id: number; name: string; price: number; note?: string }\n\ntype ProductLabel = Pick<Product, 'id' | 'name'>;     // id, name\ntype NewProduct = Omit<Product, 'id'>;                // name, price, note?\ntype ProductPatch = Partial<Omit<Product, 'id'>>;     // everything optional\ntype PricesByCity = Record<'Pune' | 'Delhi', number>;  // both cities required" } },
          { figure: 'derive' },
          { demo: 1 },
          'All of them work only on the **first level**. `Partial` does not make the fields of an inner object optional.',
          { think: { q: 'For data that you send to others: `Pick` or `Omit`?', a: '`Pick`. If somebody later adds a secret field, it does not automatically go out with it. And remember: types do not remove any fields. You must also build the object that way.' } }
        ]
      },
      {
        title: 'How the ready-made types are built',
        body: [
          '`Partial`, `Pick` and `ReturnType` look like magic. In truth each is one line. There are only two tools behind them.',
          { word: ['Mapped type', 'A loop over keys: `{ [K in keyof T]: … }`. For each key of `T`, you say which type the field gets.'] },
          { lines: { title: 'Three ready-made types, written by hand', lang: 'ts', rows: [
            ['type MyPartial<T> = { [K in keyof T]?: T[K] };', 'Every key, the same type, and `?` makes it optional.'],
            ['type MyReadonly<T> = { readonly [K in keyof T]: T[K] };', 'Every key, but only for reading.'],
            ['type MyPick<T, K extends keyof T> = { [P in K]: T[P] };', 'Only the keys in `K`.'],
            ['type Flags<T> = { [K in keyof T]: boolean };', 'Your own: the same keys, but each is true or false. Good for "which fields were touched?".']
          ] } },
          'With a minus you remove something: `{ [K in keyof T]-?: T[K] }` makes all fields required. That is `Required<T>`.',
          { word: ['Conditional type', '`T extends string ? A : B` is a question about a type. If `T` fits into `string`, the answer is `A`, otherwise `B`.'] },
          { word: ['infer', 'Inside the question, `infer X` means: whatever stands here, call it `X`.'] },
          { lines: { title: 'Looking inside a type', lang: 'ts', rows: [
            ['type ItemOf<T> = T extends (infer X)[] ? X : never;', 'Is `T` a list? Then give me the type of its items.'],
            ['type A = ItemOf<string[]>;', '`string`.'],
            ['type MyReturnType<F> = F extends (...args: never[]) => infer R ? R : never;', 'Is `F` a function? Then give me what it returns.'],
            ['type B = MyReturnType<() => number>;', '`number`.']
          ] } },
          'In daily work you rarely write such types yourself. But you read them in libraries, and "write `Pick` yourself" is a common interview task.',
          { think: { q: 'What does `{ [K in keyof T]: T[K] | null }` do?', a: 'It takes over all fields and allows `null` in each of them. Useful for a form that is still empty.' } }
        ]
      },
      {
        title: 'satisfies: checked, but still exact',
        body: [
          'You have a fixed object with settings. You want two things: TypeScript should find mistakes, and it should still know each single value exactly.',
          { word: ['satisfies', '`value satisfies Type` checks that the value fits the type. The variable keeps the type that TypeScript found by itself.'] },
          { code: { label: 'three ways to write the same object', lang: 'ts', src: "type Colours = Record<string, string | number[]>;\n\n// 1. with a type: checked, but the exact knowledge is lost\nconst a: Colours = { red: '#f00', blue: [0, 0, 255] };\na.red.toUpperCase();      // error: could be a list\na.gren;                   // no error: any key is allowed\n\n// 2. without a type: exact, but nobody checks\nconst b = { red: '#f00', blue: true };\n\n// 3. with satisfies: both\nconst c = { red: '#f00', blue: [0, 0, 255] } satisfies Colours;\nc.red.toUpperCase();      // fine: a string\nc.gren;                   // error: no such key", notes: ['**1** is right when the variable may change later to another value of this type.', '**3** is right for fixed settings: routes, colours, texts.', '**`as Colours`** would be the worst choice: it would hide a wrong value.'] } },
          { think: { q: 'Does `satisfies` change anything when the program runs?', a: 'No. Like all types, it disappears during the build.' } }
        ]
      },
      {
        title: 'Overloads: one function, several forms',
        body: [
          'Sometimes the type of the result depends on the arguments. `find(1)` should give one product, and `find([1, 2])` a list.',
          { word: ['Overload', 'You write several signatures without a body, one above the other. After them comes one real function that handles all cases.'] },
          { lines: { lang: 'ts', rows: [
            ['function find(id: number): Product;', 'First form: one id, one product.'],
            ['function find(ids: number[]): Product[];', 'Second form: a list of ids, a list of products.'],
            ['function find(x: number | number[]) {', 'The real function. Callers do **not** see this line.'],
            ['  return Array.isArray(x) ? x.map(load) : load(x);', 'Decide while running, with a normal check.'],
            ['}', 'The end.'],
            ['find(1).name;', 'Fine, one product.'],
            ['find([1, 2]).length;', 'Fine, a list.']
          ] } },
          'TypeScript goes through the forms from top to bottom and takes the first one that fits. So write the more exact ones first.',
          '**The limit:** a value that could be **both** fits none of the forms. With `const x: number | number[]`, the call `find(x)` is an error, although the function could handle it. So the rule is: if the result has the same type in all cases, use a union for the parameter and no overloads.',
          { think: { q: '`function len(x: string): number; function len(x: unknown[]): number;` Are these overloads useful?', a: 'No. The result is always a number. `function len(x: string | unknown[]): number` is shorter and also accepts a value that could be both.' } }
        ]
      },
      {
        title: 'A patch function',
        body: [
          { word: ['Patch', '`update(product, { price: 20 })`: only the changed fields.'] },
          { code: { label: 'update.ts', lang: 'ts', src: "function update(product: Product, patch: Partial<Omit<Product, 'id'>>): Product {\n  return { ...product, ...patch };\n}\n\nupdate(pen, { price: 20 });          // fine\nupdate(pen, { id: 8 });              // error: id must not change\nupdate(pen, { name: undefined });    // allowed!" } },
          'The last line is a trap. "Optional" normally also allows `undefined`, and the spread then **overwrites** the name with it:',
          { play: { id: 'patch', title: 'Try it: undefined overwrites', wait: 100, js: "const pen = { id: 7, name: 'Pen', price: 10 };\nconst update = (product, patch) => ({ ...product, ...patch });\n\nconsole.log(update(pen, { price: 20 }).name);\nconsole.log(update(pen, { name: undefined }).name);", task: 'How could you filter out `undefined` before the spread?' } },
          'The setting `exactOptionalPropertyTypes` in `tsconfig.json` forbids it: then a field may be missing, but not be `undefined`.',
          { think: { q: 'How does somebody delete the note, if `undefined` is forbidden?', a: 'With an agreement, for example `note: null`. This has an additional advantage: `null` survives JSON, `undefined` disappears.' } }
        ]
      },
      {
        title: 'Omit and its two traps',
        body: [
          '**Trap 1: it accepts keys that do not exist.** `Omit<Product, \'prise\'>` gives no error, and the price remains. `Pick` would complain.',
          { word: ['Union', '**Trap 2:** with a union, `Omit` keeps only the fields that **all** members have.'] },
          { code: { label: 'Omit flattens a union', lang: 'ts', src: "type Payment =\n  | { id: number; kind: 'card'; last4: string }\n  | { id: number; kind: 'cash' };\n\ntype A = Omit<Payment, 'id'>;\n// { kind: 'card' | 'cash' }   last4 is gone\n\ntype OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;\ntype B = OmitEach<Payment, 'id'>;\n// { kind: 'card'; last4: string } | { kind: 'cash' }" } },
          { lines: { title: 'How OmitEach works', lang: 'ts', rows: [
            ['T extends unknown', 'Always true. We do not need the condition itself.'],
            ['? Omit<T, K>', 'But such a condition is applied to **each member of the union on its own**.'],
            [': never', 'Never happens.']
          ] } },
          { think: { q: 'What is the difference between `Omit` and `Exclude`?', a: '`Omit` removes **fields** from an object. `Exclude` removes **members** from a union: `Exclude<\'a\' | \'b\', \'a\'>` is `\'b\'`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Default values for types', body: [
        '`interface Response<T = unknown> { data: T }`. Whoever says nothing gets `unknown`, and must check the data.'
      ] },
      { title: 'Record with free keys', body: [
        '`Record<string, Product>` claims that there is a product for **every** text. The setting `noUncheckedIndexedAccess` makes it `Product | undefined`, which is true.'
      ] },
      { title: 'Types from functions', body: [
        '`ReturnType<typeof createStore>` is the type of the result. `Awaited<Promise<Product>>` is `Product`. Practical if a library does not export the type.'
      ] },
      { title: 'Generic components', body: [
        '`function List<T>({ items, render }: { items: T[]; render: (item: T) => ReactNode })`. In `render`, TypeScript then knows the exact type of `item`.'
      ] }
    ],
    walk: [
      'A `load` that really checks. This is the pattern to remember for data from the network:',
      { code: { label: 'load.ts', lang: 'ts', src: "async function load<T>(url: string, parse: (data: unknown) => T): Promise<T> {\n  const response = await fetch(url);\n  if (!response.ok) throw new Error('Status ' + response.status);\n  const data: unknown = await response.json();\n  return parse(data);\n}\n\nfunction parseProduct(data: unknown): Product {\n  if (typeof data !== 'object' || data === null) throw new Error('Not an object');\n  const { id, name, price } = data as Record<string, unknown>;\n  if (typeof id !== 'number' || typeof name !== 'string' || typeof price !== 'number') {\n    throw new Error('Not a product');\n  }\n  return { id, name, price };\n}\n\nconst product = await load('/api/products/7', parseProduct);   // Product", notes: [
        '**`parse`** gets `unknown`, so it is forced to check.',
        '**`T`** is taken from the result of `parseProduct`. You do not have to write it at the call.',
        'In larger projects a library such as Zod writes `parse` for you.'
      ] } },
      'The same check without types, so that you can run it:',
      { play: { id: 'parse', title: 'Try it: checked data', wait: 100, js: "function parseProduct(data) {\n  if (typeof data !== 'object' || data === null) throw new Error('Not an object');\n  const { id, name, price } = data;\n  if (typeof id !== 'number' || typeof name !== 'string' || typeof price !== 'number') {\n    throw new Error('Not a product');\n  }\n  return { id, name, price };\n}\n\nfor (const text of ['{\"id\":7,\"name\":\"Pen\",\"price\":10}', '{\"id\":7,\"name\":\"Pen\",\"price\":\"10\"}', 'null']) {\n  try {\n    console.log('ok:', parseProduct(JSON.parse(text)).name);\n  } catch (error) {\n    console.log('stopped:', error.message);\n  }\n}", task: 'The second price is a text. What would happen later in the program without this check?' } }
    ],
    mistakes: [
      { wrong: 'Generic is always better.', right: 'If `T` appears only once, a normal type is enough.' },
      { wrong: '`load<Product>(url)` is safe.', right: 'It is only a wish. Pass a checking function.' },
      { wrong: '`Omit` reports a misspelled key.', right: 'No, only `Pick` does.' },
      { wrong: '`Partial` means: missing or correct.', right: 'It can also be `undefined`, and the spread copies that.' },
      { wrong: 'A type removes fields from the object.', right: 'Types disappear when building. You must build the object yourself.' },
      { wrong: 'Overloads for every function that accepts two types.', right: 'Only if the **result** depends on the argument. Otherwise a union is simpler.' },
      { wrong: 'A type annotation on a fixed settings object.', right: '`satisfies` checks as well, and keeps the exact keys and values.' }
    ],
    say: [
      'A type parameter connects two places. In pluck, T comes from the list, K must be a key of it, and the result is a list of T at K. If a parameter appears only once, I leave it out.',
      'I write one source type and derive the rest: Pick for a small form, Omit for a new entry, Partial for a patch, Record for a complete table.',
      'I know the traps: Omit flattens unions and accepts wrong keys, and Partial allows undefined. At the network, types end. There my load function takes a parse function from unknown to T.'
    ],
    follow: [
      ['What is the difference between `unknown` and `any`?', 'Both accept everything. With `unknown` you must check before you use it, with `any` nobody helps you any more.'],
      ['Is there a deep `Partial`?', 'Not built in. You can write one, but a spread also merges only one level.'],
      ['Why does `make<T extends Product>(): T` give an error if I return a product?', 'Because the caller chooses `T`, perhaps with more fields. The function cannot keep this promise. So return simply `Product`.'],
      ['`Record` or `Map`?', '`Record` for a few fixed keys, because TypeScript checks that none is missing. `Map` if entries come and go.'],
      ['Write `Pick` yourself.', '`type MyPick<T, K extends keyof T> = { [P in K]: T[P] }`. It is a mapped type: a loop over the wanted keys.'],
      ['What does `infer` do?', 'In a conditional type it gives a name to a part of the type. `T extends (infer X)[] ? X : never` gives the type of the items of a list.'],
      ['What is the difference between `: Type`, `as Type` and `satisfies Type`?', 'The first checks, and the variable then has only this wider type. `as` hardly checks. `satisfies` checks and keeps the exact type.']
    ],
    quiz: [
      ['What is `keyof { a: 1; b: 2 }`?', "`'a' | 'b'`"],
      ["What is `Product['price']`?", '`number`'],
      ['How often should a type parameter appear?', 'At least twice.'],
      ['Which utility type would you use for a patch without the id?', "`Partial<Omit<Product, 'id'>>`"],
      ['Which one complains about a wrong key: `Pick` or `Omit`?', '`Pick`.'],
      ['Does `as Product` check the data?', 'No.'],
      ['How do you make every field of `T` optional with a mapped type?', '`{ [K in keyof T]?: T[K] }`.'],
      ['Which line of an overloaded function do callers not see?', 'The real function with the body.'],
      ['Which word checks an object and keeps its exact type?', '`satisfies`.']
    ],
    takeaways: [
      '`T` is a placeholder that connects two places.',
      '`K extends keyof T` and `T[K]`: the key must exist, and the type stays exact.',
      'One source, everything else derived.',
      '`Omit`: careful with unions and typos.',
      'Data from outside: `unknown` and a checking function.',
      'Mapped types loop over keys, conditional types ask a question, and `infer` names the answer.',
      '`satisfies` for fixed objects. Overloads only if the result depends on the argument.'
    ],
    figures: [
      {
        id: 'box', viewBox: '0 0 360 160', title: 'The same function, two types',
        desc: 'first with a list of texts gives a text. first with a list of numbers gives a number.',
        caption: 'T is filled in anew at every call.',
        svg: `${B(8, 10, 110, 44, 'f-blue', 'string[]')}${A('M118 32 H146')}${B(150, 10, 90, 44, 'f-yellow', 'first', 'T = string')}${A('M240 32 H268')}${B(272, 10, 80, 44, 'f-green', 'string')}${B(8, 96, 110, 44, 'f-blue', 'number[]')}${A('M118 118 H146')}${B(150, 96, 90, 44, 'f-yellow', 'first', 'T = number')}${A('M240 118 H268')}${B(272, 96, 80, 44, 'f-green', 'number')}`
      },
      {
        id: 'derive', viewBox: '0 0 360 220', title: 'Three forms out of one source',
        desc: 'Product has id, name, price. Pick keeps id and name. Omit leaves name and price. Partial of Omit makes name and price optional.',
        caption: 'If a field changes above, everything below changes with it.',
        svg: `${B(110, 8, 140, 50, 'f-blue', 'Product', 'id, name, price')}${A('M130 58 L62 118')}${A('M180 58 V118')}${A('M230 58 L298 118')}${B(8, 122, 108, 50, 'f-green', 'Pick', 'id, name')}${B(126, 122, 108, 50, 'f-green', 'Omit', 'name, price')}${B(244, 122, 108, 50, 'f-green', 'Partial', 'name?, price?')}${T(62, 196, 'a label', 'd-dim d-small d-mid')}${T(180, 196, 'a new product', 'd-dim d-small d-mid')}${T(298, 196, 'a patch', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'fill', viewBox: '0 0 360 150', title: "How TypeScript reads pluck(products, 'name')",
        desc: 'T becomes Product, K becomes name, the result becomes string list.',
        svg: frames([
          ['At first, everything is open.', `${B(8, 20, 108, 48, 'f-grey', 'T', '?')}${B(126, 20, 108, 48, 'f-grey', 'K', '?')}${B(244, 20, 108, 48, 'f-grey', 'T[K][]', '?')}`],
          ['The first argument is a Product[]. So T = Product.', `${B(8, 20, 108, 48, 'f-green', 'T', 'Product')}${B(126, 20, 108, 48, 'f-grey', 'K', '?')}${B(244, 20, 108, 48, 'f-grey', 'T[K][]', '?')}${T(8, 110, 'from: products', 'd-text')}`],
          ["The second argument is 'name'. Is it a key of Product? Yes. So K = 'name'.", `${B(8, 20, 108, 48, 'f-green', 'T', 'Product')}${B(126, 20, 108, 48, 'f-green', 'K', "'name'")}${B(244, 20, 108, 48, 'f-grey', 'T[K][]', '?')}${T(8, 110, "from: 'name'", 'd-text')}`],
          ["Product['name'] is string. So the result is string[].", `${B(8, 20, 108, 48, 'f-green', 'T', 'Product')}${B(126, 20, 108, 48, 'f-green', 'K', "'name'")}${B(244, 20, 108, 48, 'f-green', 'T[K][]', 'string[]')}${T(8, 110, 'You did not have to write any of this.', 'd-text')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Is T needed?',
        intro: 'Does the type parameter connect two places?',
        markup: `<div class="demo-stage"><code class="nt-q"></code></div><div class="demo-controls"><button type="button" data-a="yes">T is needed</button><button type="button" data-a="no">T is not needed</button><button type="button" class="nt-n">Next</button></div><p class="demo-readout nt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['last<T>(list: T[]): T | undefined', 'yes', 'It connects the list with the result.'], ['count<T>(list: T[]): number', 'no', 'unknown[] is enough, because the result does not depend on it.'], ['load<T>(url: string): Promise<T>', 'no', 'T stands only in the result. Nothing checks it.'], ['same<T>(a: T, b: T): boolean', 'yes', 'It connects the two parameters.'], ['print<T extends string>(text: T): void', 'no', 'Simply write text: string.']]; let at = 0;
          function draw() { G.put($('.nt-q'), Q[at][0]); G.put($('.nt-r'), 'Example ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.nt-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.nt-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Count how often T appears after the angle brackets.'
      },
      {
        title: 'What is left?',
        intro: 'Product has id, name, price and an optional note. Choose a utility type.',
        markup: `<div class="demo-controls"><label>Type <select class="ut-s"></select></label></div><div class="demo-stage"><p class="ut-o" style="white-space:pre-wrap;font-family:ui-monospace,monospace"></p></div><p class="demo-readout ut-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const U = [["Pick<Product, 'id' | 'name'>", '{\n  id: number;\n  name: string;\n}', 'For a short label or a link.'], ["Omit<Product, 'id'>", '{\n  name: string;\n  price: number;\n  note?: string;\n}', 'For a new product. The server assigns the id.'], ['Partial<Product>', '{\n  id?: number;\n  name?: string;\n  price?: number;\n  note?: string;\n}', 'Every field may be missing.'], ['Required<Product>', '{\n  id: number;\n  name: string;\n  price: number;\n  note: string;\n}', 'Also the note must exist now.'], ["Record<'Pune' | 'Delhi', number>", '{\n  Pune: number;\n  Delhi: number;\n}', 'If you forget a city, you get an error.']];
          U.forEach((u, i) => $('.ut-s').append(new Option(u[0], i)));
          function draw() { const u = U[$('.ut-s').value || 0]; G.put($('.ut-o'), u[1]); G.put($('.ut-r'), u[2]); }
          $('.ut-s').addEventListener('change', draw); draw();
        },
        read: 'First guess what comes out, then choose the type.'
      }
    ],
    prereqs: [['ts-basics', 'interfaces and unions'], ['unknown', 'why data from outside is unknown at first']],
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
      ['TSConfig: noUncheckedIndexedAccess', 'https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html'],
      ['TypeScript Handbook: Mapped types', 'https://www.typescriptlang.org/docs/handbook/2/mapped-types.html'],
      ['TypeScript Handbook: Function overloads', 'https://www.typescriptlang.org/docs/handbook/2/functions.html']
    ],
    portal: {
      good: ['A type parameter connects two places: `pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][]`. If it appears once, leave it out.', '`Omit` flattens a union and accepts wrong keys. `as T` after `response.json()` checks nothing: take `parse: (data: unknown) => T` instead.'],
      code: { lang: 'ts', tags: ['typescript', 'generics', 'utility-types', 'react'], src: "type NewProduct = Omit<Product, 'id'>;\ntype ProductPatch = Partial<Omit<Product, 'id'>>;\ntype OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;\n\nfunction pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {\n  return items.map(item => item[key]);\n}\n\npluck(products, 'name'); // string[]" }
    }
  });
})();
