(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-conditional-mapped-types', {
    schema: 3,
    id: 'ts-conditional-mapped-types',
    track: 'ts',
    order: 6,
    level: 'Hard',
    title: 'Conditional, mapped and template-literal types, with infer',
    concepts: ['typescript', 'conditional types', 'mapped types', 'template literal types', 'infer', 'utility types'],
    verified: '2026-12-29',
    goal: 'After this guide you can read types such as `T extends U ? X : Y`, write small ones yourself, and say when a simple type is the better choice.',
    ask: ['Is there already a finished type for this, such as `Partial` or `ReturnType`?', 'Who will read this type: a library or one page?', 'Which two things must never differ?'],
    plain: 'In a library you find a line such as `T extends (...args: any[]) => infer R ? R : never`. It looks like a secret code. In truth it is a small function: it takes a type and gives back a type. How do you read it, and what do you need it for?',
    start: {
      know: 'You know generics (`<T>`), unions (`A | B`), and `keyof`, which gives the names of all fields.',
      need: 'TypeScript has a second, small language in which one **calculates with types**. There are only four building blocks: an `if`, a loop, texts, and "give this part a name". You already know all four from JavaScript.'
    },
    words: [
      ['Conditional type', 'An if for types: `T extends U ? X : Y`.'], ['extends', 'Here: does it fit into?'], ['Distribution', 'With a union each member is asked alone.'], ['never', 'The empty type. It disappears from a union.'], ['infer', 'Gives a part of the pattern a name.'], ['Mapped type', 'A loop over all fields.'], ['Modifier', '`?` and `readonly`, which can be added or taken away.'], ['Key remapping', 'Give the fields new names with `as`.'], ['Template literal type', 'Puts texts together or takes them apart.'], ['Type test', 'A line that fails if a type is wrong.']
    ],
    big: [
      { figure: 'four' },
      { ordered: ['An if for types.', 'infer: name a part.', 'A loop over all fields.', 'Texts.', 'Three surprises, and tests.', 'When it is too much.'] }
    ],
    lesson: [
      {
        title: 'An if for types',
        body: [
          { word: ['Conditional type', 'Reads like the question mark in JavaScript: condition, then this, otherwise that.'] },
          { word: ['extends', 'Here it asks: does the left one **fit into** the right one? `\'pen\'` fits into `string`.'] },
          { lines: { title: 'In both languages', lang: 'ts', rows: [
            ["const f = x => typeof x === 'string' ? 'text' : 'other';", 'A function for values.'],
            ["type F<T> = T extends string ? 'text' : 'other';", 'The same for types.'],
            ["type A = F<'pen'>;    // 'text'", "`'pen'` is a text, so the first branch."],
            ["type B = F<42>;       // 'other'", 'A number does not fit, so the second one.']
          ] } },
          { word: ['Distribution', 'One peculiarity: if you put in a **union**, each member is asked separately, and the answers are collected. Like `map` over a list.'] },
          { word: ['never', 'And `never` disappears from a union, like an element that `filter` removes:'] },
          { play: { id: 'dist', title: 'Try it: the same idea with values', js: "// a union as a list, never as \"nothing\"\nconst distribute = (union, question) => union.flatMap(member => question(member));\n\n// type Exclude<T, U> = T extends U ? never : T\nconst Exclude = (T, U) => distribute(T, member => U.includes(member) ? [] : [member]);\n// type Extract<T, U> = T extends U ? T : never\nconst Extract = (T, U) => distribute(T, member => U.includes(member) ? [member] : []);\n\nconst State = ['open', 'paid', 'sent', 'cancelled'];\nconsole.log('Exclude:', Exclude(State, ['cancelled']));\nconsole.log('Extract:', Extract(State, ['paid', 'sent', 'unknown']));", task: 'Write `NonNullable`: it removes `null` and `undefined`.' } },
          { think: { q: 'What does `F<\'pen\' | 42>` give?', a: '`\'text\' | \'other\'`. Both are asked separately.' } }
        ]
      },
      {
        title: 'infer: name a part',
        body: [
          { word: ['infer', 'You describe a **pattern** and say: "Whatever stands at this place, call it R." If the pattern fits, you may use R:'] },
          { code: { label: 'reading out parts', lang: 'ts', src: "type Item<T> = T extends readonly (infer I)[] ? I : never;\ntype Result<F> = F extends (...args: never[]) => infer R ? R : never;\n\ntype A = Item<string[]>;                  // string\ntype B = Result<() => number>;            // number\ntype C = Awaited<Promise<string>>;        // string: built in" } },
          'Read the second line from left to right: "If F is a function that gives back **something**, then this something. Otherwise nothing."',
          'You know this from JavaScript: `const [first, ...rest] = list` also describes a shape and names parts.',
          { stepper: 'infer' },
          { think: { q: '`ReturnType<typeof loadCart>` is finished in TypeScript. What do you gain by it?', a: 'You need not write the type a second time. If the function changes, the type changes, too.' } }
        ]
      },
      {
        title: 'A loop over all fields',
        body: [
          { word: ['Mapped type', 'Goes through all names in `keyof T` and builds a new object from them. `T[K]` is the type of the field K:'] },
          { code: { label: 'loops', lang: 'ts', src: "type Product = { id: string; name: string; price?: number };\n\ntype Optional<T> = { [K in keyof T]?: T[K] };           // like Partial\ntype Complete<T> = { [K in keyof T]-?: T[K] };          // like Required\ntype Errors<T> = { [K in keyof T]?: string };           // a message for each field\n\nconst errors: Errors<Product> = { name: 'is missing' };" } },
          { word: ['Modifier', '`?` adds, `-?` takes away. The same with `readonly` and `-readonly`.'] },
          { word: ['Key remapping', 'With `as` the fields get new names. And anyone who becomes `never` drops out:'] },
          { code: { label: 'new names', lang: 'ts', src: "type Setters<T> = { [K in keyof T & string as `set${Capitalize<K>}`]: (value: T[K]) => void };\n// { setId: (value: string) => void; setName: …; setPrice: … }\n\ntype OnlyText<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };\n// { id: string; name: string }" } },
          { play: { id: 'mapped', title: 'Try it: the same with an object', js: "const product = { id: 'p1', name: 'Pen', price: 20 };\nconst capitalize = s => s[0].toUpperCase() + s.slice(1);\nconst mapped = (o, rename, f) => Object.fromEntries(Object.entries(o)\n  .map(([k, v]) => [rename(k, v), f(v)]).filter(([k]) => k !== undefined));      // undefined plays never\n\nconsole.log('Errors:  ', mapped(product, k => k, () => 'string | undefined'));\nconsole.log('Setters: ', mapped(product, k => 'set' + capitalize(k), v => '(value: ' + typeof v + ') => void'));\nconsole.log('OnlyText:', mapped(product, (k, v) => typeof v === 'string' ? k : undefined, v => typeof v));", task: 'Build `Getters`: `getId`, `getName` and so on.' } },
          { think: { q: 'Why `Errors<Product>` and not simply `Record<string, string>`?', a: 'With `Errors`, `errors.nmae` is an error. And if a field is added to the product, it is allowed here at once.' } }
        ]
      },
      {
        title: 'Build the well-known helpers yourself',
        body: [
          'Interviewers like to ask: "Write `Pick` or `Omit` by hand." With the two tools so far you can do it. Try each one before you read on:',
          { lines: { title: 'Four helpers', lang: 'ts', rows: [
            ['type MyPick<T, K extends keyof T> = { [P in K]: T[P] };', 'Loop only over the wanted names. `extends keyof T` forbids names that do not exist.'],
            ['type MyExclude<U, X> = U extends X ? never : U;', 'Asks each member of a union. Anyone who fits becomes `never` and disappears.'],
            ['type MyOmit<T, K extends PropertyKey> = MyPick<T, MyExclude<keyof T, K>>;', 'All names **except** K, and then `Pick`. Two small helpers together.'],
            ['type MyReadonly<T> = { readonly [P in keyof T]: T[P] };', 'The same object, but every field with `readonly`.']
          ] } },
          "Go through `MyOmit<Product, 'price'>` step by step, as the compiler does:",
          { ordered: ["`keyof Product` is `'id' | 'name' | 'price'`.", "`MyExclude<…, 'price'>` asks each one: `'id'` stays, `'name'` stays, `'price'` becomes `never`.", "What is left is `'id' | 'name'`.", "`MyPick<Product, 'id' | 'name'>` builds `{ id: string; name: string }`."] },
          'Always unfold a difficult type in this way, from the inside to the outside. In the editor you can write each step as a type of its own and move the mouse over it.',
          { play: { id: 'omit', title: 'Try it: the same with values', task: 'Write `pickBy(obj, test)`, which keeps only fields whose **value** passes a test.', js: "const pick = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj[k]]));\nconst exclude = (keys, gone) => keys.filter(k => !gone.includes(k));\nconst omit = (obj, gone) => pick(obj, exclude(Object.keys(obj), gone));\n\nconst product = { id: 'p1', name: 'Pen', price: 20 };\nconsole.log(JSON.stringify(omit(product, ['price'])));" } },
          "The built-in `Omit` has a weakness that you should know: `Omit<Product, 'prise'>` gives **no** error, although the name is wrong. Its second argument accepts any name. If you want it strict, write `K extends keyof T`.",
          { think: { q: 'What does `Omit` do with a union such as `Card | Transfer`?', a: 'It loses the cases: only the common fields remain. You need a version that asks each case separately: `T extends unknown ? Omit<T, K> : never`.' } }
        ]
      },
      {
        title: 'Texts',
        body: [
          { word: ['Template literal type', 'Backticks as in JavaScript, but for types. With unions all combinations arise:'] },
          { code: { label: 'putting together', lang: 'ts', src: "type Size = 'small' | 'large';\ntype Color = 'red' | 'blue';\ntype Name = `${Size}-${Color}`;      // 'small-red' | 'small-blue' | 'large-red' | 'large-blue'" } },
          'And with `infer` one can **take them apart**. The best-known use: a path with places to fill in.',
          { code: { label: 'route.ts', lang: 'ts', src: "type Params<P extends string> =\n  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<Rest>\n  : P extends `${string}:${infer Name}` ? Name\n  : never;\n\nexport function link<P extends string>(path: P, params: Record<Params<P>, string>): string {\n  return path.replace(/:(\\w+)/g, (_, name: Params<P>) => encodeURIComponent(params[name]));\n}\n\nlink('/shops/:shop/products/:id', { shop: 'pune', id: '7' });     // fine\n// link('/shops/:shop', { shpo: 'pune' });                        // error: a typing mistake" } },
          { lines: { title: 'Params, line by line', lang: 'ts', rows: [
            ['`${string}:${infer Name}/${infer Rest}`', 'Anything, a colon, a name, a slash, the rest.'],
            ['? Name | Params<Rest>', 'Remember the name, go on with the rest. It calls itself.'],
            [': P extends `${string}:${infer Name}` ? Name', 'The last piece has no slash.'],
            [': never', 'No colon: no name.']
          ] } },
          { demo: 0 },
          { think: { q: 'Someone writes `path: string` instead of `<P extends string>(path: P)`. What is lost?', a: 'Then TypeScript only knows "some text", and `Params` finds no names in it. With `P` the exact text remains.' } }
        ]
      },
      {
        title: 'Surprises, and tests',
        body: [
          'Three things surprise nearly everybody:',
          { table: { title: 'Three surprises', head: ['You write', 'You get', 'Better'], rows: [
            ['`T extends string ? …` with a union', 'each one asked alone', '`[T] extends [string]` asks about the whole'],
            ['`T extends never ? …`', '`never`, always', '`[T] extends [never]`'],
            ['`any` in the pattern', 'fits everywhere', 'a test (below)']
          ] } },
          { word: ['Type test', 'If a type goes wrong, there is often **no** error: it simply becomes `any` or `never`. So write down what you expect:'] },
          { code: { label: 'type-tests.ts', lang: 'ts', src: "type Equal<A, B> =\n  (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\nconst check = <T extends true>() => {};\n\ncheck<Equal<Params<'/shops/:shop/products/:id'>, 'shop' | 'id'>>();\ncheck<Equal<Params<'/about'>, never>>();\n// @ts-expect-error  the name is missing\nlink('/shops/:shop', {});" } },
          'You need not understand `Equal`. It is a well-known trick that also recognises `any`. In Vitest there is `expectTypeOf` for this.',
          { think: { q: 'What does `// @ts-expect-error` do?', a: 'It says: "The next line **must** be wrong." If one day it is allowed, the check reports it. So you test prohibitions, too.' } }
        ]
      },
      {
        title: 'When it is too much',
        body: [
          'These types are like very short code: a pleasure to write, hard to read. Two questions help:',
          { ordered: ['Are there **two things that must never differ** (path and parameters, form and errors)?', 'Do **many** people profit, and do only a few have to read it?'] },
          'If both are true, it is worth it. That is mostly so in libraries and shared packages. For one page, write three fields by hand.',
          { demo: 1 },
          'And first look at what there is already: `Partial`, `Required`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `ReturnType`, `Parameters`, `Awaited`. Everybody knows them.',
          { think: { q: 'A colleague shows you a type with four nested question marks. What do you ask?', a: 'Which mistake it prevents. Often a table does the same: an object type in which you look up by name. This is easier to read.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A table instead of many ifs', body: [
        { code: { label: 'looking up', lang: 'ts', src: "type Payload = { opened: { id: string }; added: { id: string; count: number }; closed: null };\n\nfunction send<E extends keyof Payload>(name: E, payload: Payload[E]) { /* … */ }\nsend('added', { id: 'p1', count: 2 });" } },
        '`Payload[E]` simply looks up. No condition is necessary.'
      ] },
      { title: 'Conditions in a function', body: [
        'If a function has a conditional type as its result, TypeScript cannot check the inside of the function, and you need `as`. Overloads or a table are mostly better.'
      ] },
      { title: 'How deep may it go?', body: [
        'Types that call themselves end at a limit (about 50, in a special form 1000). Long before that, the editor becomes slow. That is a sign to simplify.'
      ] },
      { title: '`Record` is no replacement', body: [
        '`Record<keyof T, string>` loses `?` and `readonly` of the original. `{ [K in keyof T]: string }` keeps them.'
      ] }
    ],
    walk: [
      'A small form helper in which the names can never differ:',
      { code: { label: 'form.ts', lang: 'ts', src: "type Errors<T> = { [K in keyof T]?: string };\ntype Rules<T> = { [K in keyof T]?: (value: T[K]) => string | undefined };\n\nexport function validate<T extends object>(values: T, rules: Rules<T>): Errors<T> {\n  const errors: Errors<T> = {};\n  for (const key of Object.keys(rules) as (keyof T)[]) {\n    const message = rules[key]?.(values[key]);\n    if (message) errors[key] = message;\n  }\n  return errors;\n}\n\nconst errors = validate({ name: '', price: 20 }, {\n  name: value => value.length === 0 ? 'is missing' : undefined,       // value: string\n  price: value => value < 0 ? 'must not be negative' : undefined,     // value: number\n});\nerrors.name;          // string | undefined\n// errors.nmae        error" } },
      { lines: { title: 'What do the types do here?', lang: 'ts', rows: [
        ['(value: T[K]) => …', 'Each rule receives exactly the type of its field.'],
        ['Errors<T>', 'The result has the same names.'],
        ['as (keyof T)[]', 'Necessary: `Object.keys` always says `string[]`.']
      ] } },
      { play: { id: 'form', title: 'The same as it runs', js: "function validate(values, rules) {\n  const errors = {};\n  for (const key of Object.keys(rules)) {\n    const message = rules[key]?.(values[key]);\n    if (message) errors[key] = message;\n  }\n  return errors;\n}\nconst rules = { name: v => v.length === 0 ? 'is missing' : undefined, price: v => v < 0 ? 'must not be negative' : undefined };\nconsole.log(validate({ name: '', price: 20 }, rules));\nconsole.log(validate({ name: 'Pen', price: -1 }, rules));\nconsole.log(validate({ name: 'Pen', price: 20 }, rules));\n\nconst link = (path, params) => path.replace(/:(\\w+)/g, (_, name) => encodeURIComponent(params[name]));\nconsole.log(link('/shops/:shop/products/:id', { shop: 'new delhi', id: '7' }));\nconsole.log(link('/shops/:shop', { shpo: 'pune' }), '<- without types nobody notices this');", task: 'Which of these mistakes would only be found at the customer without types?' } }
    ],
    mistakes: [
      { wrong: '"`T extends string` with a union gives one answer."', right: 'Each member is asked alone. For the whole: `[T] extends [string]`.' },
      { wrong: '`T extends never ? true : false`.', right: 'Always gives `never`. Write `[T] extends [never]`.' },
      { wrong: '"It compiles, so the type is right."', right: 'Perhaps it is `any`. Write a type test.' },
      { wrong: 'Building `Partial` and `Pick` yourself.', right: 'Only for learning. Everybody knows the finished ones.' },
      { wrong: 'A clever type in the code of one page.', right: 'Three fields by hand are easier to read.' },
      { wrong: '`Omit` on a discriminated union.', right: 'It throws all cases together. Use a distributive version with `T extends unknown ? Omit<T, K> : never`.' }
    ],
    say: [
      'I think of them as small functions for types. Conditional types are an if, mapped types a loop, template literal types work with text, and `infer` names a part of a pattern.',
      'Important with the if: a union is distributed, and `never` disappears. That is how `Exclude` works. If I want to ask about the whole, I put square brackets around both.',
      'A good example is a path with parameters: the type reads the names from the text, and the function demands exactly these.',
      'I use this where two things must not differ, and where many profit. I test it. Otherwise I write a simple type.'
    ],
    follow: [
      ['Write `ReturnType`.', '`type ReturnType<F> = F extends (...args: never[]) => infer R ? R : never`.'],
      ['What is the difference between `extends` here and in `<T extends object>`?', 'There it is a **demand**: only such types may be put in. In a conditional type it is a **question**.'],
      ['Can you check a date with template literals?', 'Roughly: `${number}-${number}-${number}`. But `2027-99-99` also fits. For real checks you need code while running.'],
      ['How do you find out what a type gives?', 'Hover over it in the editor, or `type X = MyType<…>` as an experiment, also in the TypeScript Playground.'],
      ['Write `Omit` yourself.', '`Pick<T, Exclude<keyof T, K>>`: first take the name out of the union, then build the object from the rest.']
    ],
    quiz: [
      ['How do you read `T extends U ? X : Y`?', 'If T fits into U, then X, otherwise Y.'],
      ['What happens with a union?', 'Each member is asked separately.'],
      ['What does `infer R` do?', 'It gives a part of the pattern the name R.'],
      ['What does `-?` mean?', 'The question mark is taken away: the field is required.'],
      ['How do you drop a field in a loop?', 'By turning its name into `never` with `as`.'],
      ['How do you test that something is forbidden?', 'With `// @ts-expect-error`.'],
      ["Does `Omit<Product, 'prise'>` report the wrong name?", 'No. The built-in version accepts any name.']
    ],
    takeaways: [
      'Types can be calculated: if, loop, text.',
      'Unions are distributed.',
      'infer names a part.',
      'Test types like code.',
      'Only where two things must not differ.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 190', title: 'Four building blocks',
        desc: 'if: T extends U ? X : Y. loop: [K in keyof T]. text: template. part: infer R.',
        caption: 'On the left what you know from JavaScript, on the right the same for types.',
        svg: [['if', 'T extends U ? X : Y', 'f-blue'], ['loop', '[K in keyof T]', 'f-green'], ['text', '${A}-${B}', 'f-yellow'], ['name a part', 'infer R', 'f-grey']].map(([a, b, c], i) => `${T(10, 30 + i * 46, a, 'd-text')}${A(`M108 ${26 + i * 46} H138`)}${B(144, 8 + i * 46, 206, 36, c, b)}`).join('')
      }
    ],
    steppers: [
      {
        id: 'infer', viewBox: '0 0 360 150', title: 'The pattern looks for its place',
        desc: 'Type () => number, pattern (...args) => infer R; R is number.',
        svg: frames([['() => number', '(…) => ?', '', 'The type goes in. The pattern says: a function that gives something back.'], ['() => number', '(…) => R', 'R = number', 'It fits. What stands at the place of R gets this name.'], ['string', '(…) => R', 'never', 'A text is no function. The pattern does not fit, so the other branch applies.']].map(([a, b, r, t]) => [t, `${B(20, 14, 150, 44, 'f-blue', a)}${B(190, 14, 150, 44, 'f-yellow', b)}${r ? A('M180 64 V88') + B(100, 92, 160, 44, r === 'never' ? 'f-grey' : 'f-green', r) : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which names does the type find?',
        intro: 'Write a path with places such as :id.',
        markup: `<div class="demo-controls"><label>Path <input class="rp-i" type="text" value="/shops/:shop/products/:id" size="28"></label></div><div class="demo-stage"><p>Params = <code class="rp-o"></code></p></div><p class="demo-readout rp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function params(p, steps) { const i = p.indexOf(':'); if (i < 0) { steps.push('no colon: never'); return []; } const rest = p.slice(i + 1), j = rest.indexOf('/'); if (j < 0) { steps.push('last name: ' + rest); return [rest]; } steps.push('name: ' + rest.slice(0, j) + ', go on with "' + rest.slice(j + 1) + '"'); return [rest.slice(0, j), ...params(rest.slice(j + 1), steps)]; }
          function draw() { const s = [], n = params($('.rp-i').value, s); G.put($('.rp-o'), n.length ? n.map(x => "'" + x + "'").join(' | ') : 'never'); G.put($('.rp-r'), s.join('; ') + '.'); }
          $('.rp-i').addEventListener('input', draw); draw();
        },
        read: 'Below you see how the type calls itself, piece by piece.'
      },
      {
        title: 'Clever type or simple one?',
        intro: 'What would you do in this case?',
        markup: `<div class="demo-stage"><b class="cs-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Calculated type</button><button type="button" data-a="1">By hand</button><button type="button" data-a="2">A finished one</button><button type="button" class="cs-n">Next</button></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Calculated type. ', 'By hand. ', 'A finished one. ']; const Q = [['The error messages of every form in the app', 0, 'Fields and messages must not differ, and many use it.'], ['Two props on a single page', 1, 'Nobody profits from cleverness here.'], ['All fields of a product, but optional', 2, 'Partial<Product>.'], ['The result of an existing function', 2, 'ReturnType, and Awaited if it is async.'], ['Links with parameters in a shared package', 0, 'Typing mistakes in paths are then found by TypeScript.'], ['Two fields taken out of a type', 2, 'Omit<Product, …>.']]; let at = 0;
          function draw() { G.put($('.cs-q'), Q[at][0]); G.put($('.cs-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.cs-r'), (+b.dataset.a === a ? 'Right. ' : N[a]) + w); });
          $('.cs-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Finished ones first, then by hand. Only if two things must stay equal, calculate.'
      }
    ],
    prereqs: [['ts-generics-utility', 'generics and the finished helpers'], ['ts-types-from-values', 'typeof, keyof and as const'], ['ts-narrowing-unions', 'unions and never']],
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
      good: ['A conditional type is an if. A bare `T` that is a union is asked member by member, and `never` disappears (`Exclude`). `[T] extends [U]` asks about the whole. `infer R` names a part of the pattern, as in `ReturnType`.', 'A mapped type is a loop over `keyof T` with `?`, `-?`, `as` to rename and `as never` to drop. Template literals put texts together or take them apart, for example route parameters. Test types, because `any` and `never` fail silently.'],
      code: { lang: 'ts', tags: ['typescript', 'conditional types', 'mapped types', 'infer'], src: "type Exclude<T, U> = T extends U ? never : T;                             // asked member by member\ntype ReturnType<F> = F extends (...args: never[]) => infer R ? R : never;\ntype Errors<T> = { [K in keyof T]?: string };                              // loop over all fields\n\ntype Params<P extends string> =\n  P extends `${string}:${infer Name}/${infer Rest}` ? Name | Params<Rest>\n  : P extends `${string}:${infer Name}` ? Name : never;\n// Params<'/shops/:shop/products/:id'> is 'shop' | 'id'" }
    }
  });
})();
