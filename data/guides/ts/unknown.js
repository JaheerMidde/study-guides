(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('unknown', {
    schema: 3,
    id: 'unknown',
    track: 'ts',
    order: 1,
    level: 'Easy',
    title: 'What is the difference between any, unknown and never?',
    concepts: ['typescript', 'types', 'any', 'unknown', 'never', 'type safety'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain three special types of TypeScript, and you handle data from outside safely.',
    ask: ['What does `any` switch off, and how does it **spread**?', 'Why is `unknown` safer for data from outside, and how do you **narrow** it?', 'Where does `never` appear, and how does it check that you handled **every case**?', 'Which of these types can be **assigned** to which?'],
    plain: 'Three types in TypeScript do not describe a normal value: any, unknown and never. What does each one mean?',
    start: {
      know: 'You know simple types, unions such as `string | number`, and `typeof`.',
      need: 'Remember these three sentences. The rest of the guide explains them. **any:** do not check. **unknown:** check first. **never:** this cannot exist.'
    },
    words: [
      ['any', 'TypeScript does not check this value any more.'], ['unknown', 'It could be anything. You must check it before you use it.'], ['never', 'A type to which no value belongs.'], ['Narrowing', 'A check after which TypeScript knows the type more exactly.'], ['Type guard', 'A function that checks a type: `value is User`.'], ['Union', 'One of several types: `\'a\' | \'b\'`.'], ['Assertion', 'You claim a type with `as`. Nothing is checked.'], ['Exhaustive', 'All cases have been handled.'],
      ['Assertion function', 'A function that throws an error if the type is wrong. After it, the type is known.'],
      ['Record', 'An object type: which keys, and which type of values.']
    ],
    big: [
      'TypeScript checks your code before it runs. But some values are not known at that time, for example the answer of a server. For them there are two types, and one of them is dangerous:',
      { table: { title: 'The three types', head: ['Type', 'Which values fit in?', 'What may you do with it?'], rows: [['`any`', 'All', '**Everything**, without a check'], ['`unknown`', 'All', '**Nothing**, until you have checked'], ['`never`', 'None', 'Nothing. There is no value.']] } },
      { figure: 'gate' }
    ],
    lesson: [
      {
        title: 'any: no more checks',
        body: [
          { word: ['any', 'With it you switch TypeScript off for this value.'] },
          { lines: { lang: 'ts', rows: [
            ['let value: any = 5;', '`any` accepts everything.'],
            ['value.toUpperCase();', '**No error** in the editor. But when it runs: "value.toUpperCase is not a function".'],
            ['value.whatever.does.not.exist;', 'No error either.'],
            ['const text: string = value;', 'No error. Now there is a number in `text`, although the type says string.']
          ] } },
          'So you lose everything for which you use TypeScript: you do not see typing mistakes, the editor suggests nothing, and renaming misses these places.',
          { think: { q: 'If `any` is so bad, why does it exist?', a: 'So that you can move old JavaScript code to TypeScript step by step. In new code you hardly ever need it.' } }
        ]
      },
      {
        title: 'any spreads',
        body: [
          'Whatever you take out of an `any` is also `any`. So one place infects many others:',
          { figure: 'spread' },
          'Most of the time, you have not written it yourself. It comes from here:',
          { table: { title: 'Where any comes from', head: ['Source', 'What helps'], rows: [['`JSON.parse(text)`', '`const data: unknown = JSON.parse(text)`'], ['`await res.json()`', '`const data: unknown = await res.json()`'], ['A parameter without a type', '`"strict": true` reports it as an error'], ['A package without types', 'Install the types: `@types/…`']] } },
          'One word, `unknown`, at the place where it comes in, stops the spreading.',
          { think: { q: '`const user = JSON.parse(text); console.log(user.nmae);` Does TypeScript find the typing mistake?', a: 'No. `JSON.parse` gives `any`, so `user.nmae` is allowed. The console shows `undefined`.' } }
        ]
      },
      {
        title: 'unknown: check first',
        body: [
          { word: ['unknown', 'It accepts everything too. But you may not use it before you have checked it.'] },
          { word: ['Narrowing', 'After the check, TypeScript knows more, but only inside this `if`.'] },
          { lines: { lang: 'ts', rows: [
            ['const value: unknown = JSON.parse(text);', 'It could be anything.'],
            ['value.toUpperCase();', "**Error:** `'value' is of type 'unknown'`."],
            ["if (typeof value === 'string') {", 'We check.'],
            ['  value.toUpperCase();', 'Now it is allowed: here, `value` is a string.'],
            ['}', 'After this, it is `unknown` again.']
          ] } },
          { table: { title: 'Which check?', head: ['You expect', 'You write'], rows: [['Text, number, boolean', "`typeof value === 'string'`"], ['A list', '`Array.isArray(value)`'], ['An object of a class', '`value instanceof Date`'], ['An object', "`typeof value === 'object' && value !== null`"], ['With a certain property', "`'name' in value`"]] } },
          { play: { id: 'check', title: 'Try it: the checks', task: 'The checks are normal JavaScript. Guess what comes out for each value. Then add one of your own.', js: "function describe(value) {\n  if (typeof value === 'string') return 'text: ' + value.toUpperCase();\n  if (typeof value === 'number') return 'number: ' + value.toFixed(2);\n  if (Array.isArray(value)) return 'list with ' + value.length;\n  if (typeof value === 'object' && value !== null) return 'object';\n  return 'something else';\n}\n\nfor (const v of ['hello', 5, [1, 2], { a: 1 }, null]) {\n  console.log(describe(v));\n}" } },
          { think: { q: "Why `value !== null` after `typeof value === 'object'`?", a: "`typeof null` also gives `'object'`. This is an old mistake of JavaScript. Without this check, you get an error with `null`." } }
        ]
      },
      {
        title: 'A type guard for your own types',
        body: [
          'You often want to check a whole object. Put the checks into one function:',
          { word: ['Type guard', 'The special part is the return type: `value is User`. It tells TypeScript what `true` means.'] },
          { lines: { lang: 'ts', rows: [
            ['type User = { name: string; age: number };', 'What we expect.'],
            ['function isUser(value: unknown): value is User {', '"If I return true, it is a User."'],
            ["  return typeof value === 'object' && value !== null", 'Is it an object?'],
            ["    && 'name' in value && typeof value.name === 'string'", 'With a name that is a text?'],
            ["    && 'age' in value && typeof value.age === 'number';", 'And an age that is a number?'],
            ['}', 'The end.'],
            ['if (isUser(data)) console.log(data.name);', 'Here TypeScript knows: it is a `User`.']
          ] } },
          'Important: TypeScript does **not** check whether your function is right. If you forget `age`, it believes you anyway.',
          { word: ['Assertion', '`data as User` checks nothing at all. You only say "trust me". At runtime, the value stays what it is.'] },
          'For larger objects, use a library such as Zod. You describe the form once and get the check and the type from it.',
          { think: { q: 'What happens with `(data as User).name.toUpperCase()` if the server sends an error object without a name?', a: 'The editor shows nothing, and the program crashes with "Cannot read properties of undefined".' } }
        ]
      },
      {
        title: 'Two more tools: a safe object, and an assertion function',
        body: [
          'Between "I know nothing" and "it is a User" there is a useful middle step. **It is an object, and I do not know its values yet.**',
          { word: ['Record', '`Record<string, unknown>` means: an object with any keys. Each value is `unknown`, so you must check each one before you use it.'] },
          { lines: { lang: 'ts', rows: [
            ['function isObject(value: unknown): value is Record<string, unknown> {', 'A guard that you write once and use everywhere.'],
            ["  return typeof value === 'object' && value !== null && !Array.isArray(value);", 'An object, not `null`, and not a list.'],
            ['}', 'The end.'],
            ['if (isObject(data)) {', 'Now you may read any key.'],
            ['  data.name;', 'Its type is `unknown`. Reading is allowed, using is not.'],
            ["  if (typeof data.name === 'string') data.name.toUpperCase();", 'Checked, so it is a string.'],
            ['}', 'The end of the check.']
          ] } },
          'Compare it with `Record<string, any>`, which you often see. With it, `data.name.first.letter` is allowed without a check. That is the old danger, only one level deeper.',
          '**If it is wrong, stop at once.** A guard gives `true` or `false`, and you need an `if`. Sometimes you want something else: go on only if the data is right, otherwise throw an error.',
          { word: ['Assertion function', 'Its return type is `asserts value is User`. If it comes back without an error, TypeScript treats the value as a `User` from this line on.'] },
          { lines: { lang: 'ts', rows: [
            ['function assertUser(value: unknown): asserts value is User {', 'The word `asserts` makes the difference.'],
            ["  if (!isUser(value)) throw new Error('This is not a user');", 'Wrong data stops the program here, with a clear message.'],
            ['}', 'It returns nothing.'],
            ['const data: unknown = JSON.parse(text);', 'Unknown data.'],
            ['assertUser(data);', 'No `if`. After this line …'],
            ['data.name.toUpperCase();', '… `data` is a `User`.']
          ] } },
          'One rule surprises people: the function must have an explicit type. With `function` you write it as above. With `const assertUser = (value: unknown): asserts value is User => …` you get an error at the call, because the variable itself also needs a type.',
          { table: { title: 'Guard or assertion function?', head: ['Situation', 'Take'], rows: [['Both cases are normal, for example text or number', 'A guard with `if`'], ['Wrong data is a mistake, and you cannot go on', 'An assertion function'], ['In a test', 'An assertion function: `assert(user)`']] } },
          { think: { q: 'What is the difference between `assertUser(data)` and `data as User`?', a: 'The function really checks when the program runs, and throws an error. `as` checks nothing and only silences TypeScript.' } }
        ]
      },
      {
        title: 'catch gives you unknown',
        body: [
          'In JavaScript you can throw anything, also a text or a number. So with `strict`, the error in `catch` is `unknown`:',
          { lines: { lang: 'ts', rows: [
            ['try { … } catch (error) {', '`error` is `unknown`.'],
            ['  error.message;', '**Error:** we do not know whether it is an error object.'],
            ['  if (error instanceof Error) {', 'Check it.'],
            ['    console.log(error.message);', 'Now it is allowed.'],
            ['  } else {', 'Something else was thrown.'],
            ['    console.log(String(error));', 'This works for every value.'],
            ['  }', 'The end of the check.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'Can you write `catch (error: Error)`?', a: 'No, TypeScript refuses this. Only `any` or `unknown` is allowed there, because nobody can promise what was thrown.' } }
        ]
      },
      {
        title: 'never: this cannot be',
        body: [
          { word: ['never', 'There is no value of this type. TypeScript uses it for places that the program cannot reach.'] },
          'You meet it in three places:',
          { ordered: ['A function that always throws an error: `function fail(text: string): never { throw new Error(text); }`', 'Types that contradict each other: `string & number`.', 'What is left when all cases have been handled.'] },
          'The third one is really useful:',
          { word: ['Union', 'Here: exactly these three texts are allowed.'] },
          { word: ['Exhaustive', 'TypeScript should tell us if we forget one.'] },
          { lines: { lang: 'ts', rows: [
            ["type Status = 'loading' | 'done' | 'error';", 'Three possibilities.'],
            ['function text(status: Status) {', 'Gives a text for each one.'],
            ['  switch (status) {', 'Decide.'],
            ["    case 'loading': return 'Please wait';", 'Now two are left.'],
            ["    case 'done': return 'Ready';", 'Now one is left.'],
            ["    case 'error': return 'Failed';", 'Now none is left.'],
            ['    default: {', 'We should never get here.'],
            ['      const rest: never = status;', 'Works only if really nothing is left.'],
            ['      return rest;', 'Never runs.'],
            ['    }', ''],
            ['  }', ''],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'What is `string | never`?', a: 'Just `string`. "One of these types", and to `never` no value belongs. So it adds nothing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What fits into what?', body: [
        { table: { title: 'Assigning', head: ['From', 'to `any`', 'to `unknown`', 'to `string`', 'to `never`'], rows: [['`any`', 'yes', 'yes', '**yes**', 'no'], ['`unknown`', 'yes', 'yes', '**no**', 'no'], ['`string`', 'yes', 'yes', 'yes', 'no'], ['`never`', 'yes', 'yes', 'yes', 'yes']] } },
        'Everything fits into `unknown`, so it is called the **top type**. `never` fits into everything, so it is the **bottom type**. `any` breaks the rules in both directions, only `never` does not accept it.'
      ] },
      { title: 'satisfies never', body: [
        'Shorter than a variable: `default: throw new Error(\'Unknown: \' + (status satisfies never));`. TypeScript reports a forgotten case, and at runtime you also get a clear error if the server sends something new.'
      ] },
      { title: 'unknown and {}', body: [
        '`{}` does not mean "empty object". It means "anything except `null` and `undefined`". For "I do not know what this is", take `unknown`.'
      ] },
      { title: 'Finding any in a project', body: [
        'The lint rules `no-explicit-any` and the `no-unsafe-…` rules of typescript-eslint show where `any` is written and where it spreads.'
      ] }
    ],
    walk: [
      'All three types in one small program that loads a user safely:',
      { code: { label: 'load-user.ts', lang: 'ts', src: "type User = { name: string; age: number };\ntype Result =\n  | { kind: 'ok'; user: User }\n  | { kind: 'invalid' }\n  | { kind: 'failed'; message: string };\n\nfunction isUser(value: unknown): value is User {\n  return typeof value === 'object' && value !== null\n    && 'name' in value && typeof value.name === 'string'\n    && 'age' in value && typeof value.age === 'number';\n}\n\nasync function loadUser(url: string): Promise<Result> {\n  try {\n    const res = await fetch(url);\n    const data: unknown = await res.json();\n    return isUser(data) ? { kind: 'ok', user: data } : { kind: 'invalid' };\n  } catch (error) {\n    return { kind: 'failed', message: error instanceof Error ? error.message : String(error) };\n  }\n}\n\nfunction show(result: Result): string {\n  switch (result.kind) {\n    case 'ok': return result.user.name;\n    case 'invalid': return 'The answer has the wrong form';\n    case 'failed': return result.message;\n    default: {\n      const rest: never = result;\n      return rest;\n    }\n  }\n}", notes: [
        '**`data: unknown`** stops the `any` from `res.json()`.',
        '**`isUser`** checks the form. After that, TypeScript knows the type.',
        '**`error`** in `catch` is `unknown` and is checked.',
        '**`never`** in `show` reports it if somebody adds a fourth `kind` and forgets it here.'
      ] } },
      { play: { id: 'guard', title: 'Write it yourself', task: 'Write `isUser` in plain JavaScript. The four tests should give true, false, false, false.', js: "function isUser(value) {\n  // your code\n  return true;\n}\n\nconsole.log(isUser({ name: 'Asha', age: 30 }));\nconsole.log(isUser({ name: 'Asha', age: '30' }));\nconsole.log(isUser(null));\nconsole.log(isUser({ error: 'not found' }));", solution: "function isUser(value) {\n  return typeof value === 'object' && value !== null\n    && typeof value.name === 'string'\n    && typeof value.age === 'number';\n}\n\nconsole.log(isUser({ name: 'Asha', age: 30 }));\nconsole.log(isUser({ name: 'Asha', age: '30' }));\nconsole.log(isUser(null));\nconsole.log(isUser({ error: 'not found' }));" } }
    ],
    mistakes: [
      { wrong: '`any`, so that the red line in the editor goes away.', right: 'The mistake is still there, you just no longer see it. Take `unknown` and check.' },
      { wrong: '`res.json() as User`', right: 'Nothing is checked. The server can send something else. Use a type guard or a schema.' },
      { wrong: "`typeof value === 'object'` alone.", right: '`null` is an object there too. Add `value !== null`.' },
      { wrong: '`never` is the same as `void`.', right: '`void` means: returns nothing useful. `never` means: never returns.' },
      { wrong: 'TypeScript checks the data from the server.', right: 'At runtime there are no types any more. You must check yourself.' },
      { wrong: '`Record<string, any>` for unknown objects.', right: 'Then each value is unchecked again. Use `Record<string, unknown>`.' }
    ],
    say: [
      'any switches the check off, and it spreads to everything that I take out of it. unknown also accepts every value, but I must check it before I use it. never is a type without values.',
      'For data from outside, such as JSON or a server answer, I take unknown and narrow it with typeof, instanceof or a type guard. For larger objects I use a schema library. as checks nothing.',
      'I use never at the end of a switch over a union. If somebody adds a new case and forgets it, TypeScript reports an error at exactly this place.'
    ],
    follow: [
      ['When is `any` acceptable?', 'For a short time while moving old code, or around a package with wrong types. Then in one place only, with a comment.'],
      ['Is a type guard as good as Zod?', 'For a few fields, yes. But the guard and the type can drift apart. With Zod, both come from one description.'],
      ['Why does `never` disappear from a union?', 'A union means "one of these". `never` has no value, so it adds no possibility.'],
      ['What is the difference between `unknown` and `object`?', '`object` does not contain texts, numbers and so on. `unknown` contains everything.'],
      ['What does `asserts value is User` mean?', 'The function throws an error if the value is not a `User`. If it returns normally, TypeScript knows the type for the rest of the block, without an `if`.'],
      ['Why `Record<string, unknown>` and not `object`?', 'With `object` I may not read any key. With the record I may read every key, but I must check the value first.']
    ],
    quiz: [
      ['Which type allows everything without a check?', '`any`.'],
      ['Which type does `JSON.parse` return?', '`any`.'],
      ['`const x: unknown = 5; const y: number = x;` Is this allowed?', 'No. Check first: `typeof x === \'number\'`.'],
      ['Which type does a function return that always throws?', '`never`.'],
      ['What does `value is User` mean?', 'If the function returns true, TypeScript treats the value as a `User`.'],
      ['How do you let TypeScript check that a `switch` handles all cases?', 'In `default`: `const rest: never = value;`.'],
      ['Which type has `data.name` if `data` is `Record<string, unknown>`?', '`unknown`.'],
      ['How does an assertion function report wrong data?', 'It throws an error.']
    ],
    takeaways: [
      '`any`: not checked. It spreads.',
      '`unknown`: check first, then use.',
      '`never`: no value. Good for finding forgotten cases.',
      'Data from outside is always `unknown`.',
      '`as` checks nothing. A type guard does.',
      '`Record<string, unknown>`: you may read each key, but must check each value.',
      'An assertion function throws, and after it the type is known.'
    ],
    figures: [
      {
        id: 'gate', viewBox: '0 0 360 170', title: 'Data from outside',
        desc: 'Top: data as any goes into the program without a check. Bottom: data as unknown must go through a check first.',
        caption: 'Both accept every value. Only unknown forces you to check.',
        svg: `${B(6, 10, 84, 54, 'f-grey', 'data')}${B(124, 10, 92, 54, 'f-red', 'any')}${B(256, 10, 98, 54, 'f-red', 'program', 'maybe wrong')}${A('M94 37 H120')}${A('M220 37 H252')}${B(6, 100, 76, 54, 'f-grey', 'data')}${B(96, 100, 84, 54, 'f-yellow', 'unknown')}${B(194, 100, 68, 54, 'f-blue', 'check')}${B(276, 100, 78, 54, 'f-green', 'safe')}${A('M84 127 H92')}${A('M182 127 H190')}${A('M264 127 H272')}`
      },
      {
        id: 'spread', viewBox: '0 0 360 150', title: 'One any becomes many',
        desc: 'JSON.parse gives any. The user from it is any, its name is any, and the list of names is any.',
        caption: 'One unchecked value, and three more follow.',
        svg: `${B(90, 8, 180, 44, 'f-red', 'JSON.parse: any')}${A('M130 56 L70 88')}${A('M180 56 V88')}${A('M230 56 L290 88')}${B(6, 92, 108, 46, 'f-red', 'user', 'any')}${B(126, 92, 108, 46, 'f-red', 'user.name', 'any')}${B(246, 92, 108, 46, 'f-red', 'names', 'any[]')}`
      }
    ],
    demos: [
      {
        title: 'What is left in default?',
        intro: 'The union has the cases below. Tick what your switch handles, and see what TypeScript says about `const rest: never = status`.',
        markup: `<div class="demo-controls"><label><input type="checkbox" data-c="loading" checked> loading</label><label><input type="checkbox" data-c="done" checked> done</label><label><input type="checkbox" data-c="error"> error</label><label><input type="checkbox" class="nv-n"> Add 'cancelled' to the union</label></div><div class="demo-stage"><p>Left in default: <b class="nv-l"></b></p></div><p class="demo-readout nv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const left = [...root.querySelectorAll('[data-c]')].filter(c => !c.checked).map(c => '"' + c.dataset.c + '"'); if ($('.nv-n').checked) left.push('"cancelled"');
            G.put($('.nv-l'), left.length ? left.join(' | ') : 'never');
            G.put($('.nv-r'), left.length ? 'Error: Type ' + left.join(' | ') + " is not assignable to type 'never'. You have forgotten something." : 'No error. All cases are handled.');
          }
          root.addEventListener('change', draw); draw();
        },
        read: 'Handle all three first. Then somebody adds "cancelled" in another file, and TypeScript shows you at once which place you must change.'
      }
    ],
    prereqs: [['ts-basics', 'types, unions and narrowing'], ['js-objects-arrays', 'objects, lists and JSON']],
    related: ['ts-narrowing-unions', 'ts-branded-zod', 'ts-types-from-values', 'ts-typing-react', 'ts-basics'],
    staff: [
      'Validate where data enters the program.',
      'Forbid new any with lint rules and count the old ones.',
      'Keep runtime checks and types in step.',
      'Check the compiler settings before trusting a type.'
    ],
    sources: [
      ['TypeScript Handbook: Narrowing', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'],
      ['TypeScript Handbook: Everyday Types', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html'],
      ['TypeScript Handbook: More on Functions', 'https://www.typescriptlang.org/docs/handbook/2/functions.html'],
      ['TypeScript Docs: Type Compatibility', 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html'],
      ['typescript-eslint: no-unsafe-assignment', 'https://typescript-eslint.io/rules/no-unsafe-assignment/'],
      ['MDN: JSON.parse', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse']
    ],
    portal: { good: ['`any` turns checking off and spreads; `unknown` must be narrowed before use; `never` has no values.', 'Start outside data as `unknown`, check it once, and use `never` for exhaustive switches.'], code: { lang: 'ts', tags: ['typescript', 'unknown', 'never'], src: 'const value: unknown = JSON.parse(text);\nif (typeof value === \'number\') value.toFixed(1);' } },
  });
})();
