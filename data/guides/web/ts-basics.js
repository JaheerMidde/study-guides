(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('ts-basics', {
    schema: 3,
    id: 'ts-basics',
    track: 'web',
    order: 14,
    level: 'Easy',
    title: 'TypeScript basics: types, interfaces, unions and generics',
    concepts: ['typescript', 'unions', 'generics', 'narrowing'],
    verified: '2026-12-29',
    goal: 'After this guide you can add types to variables, functions and objects, describe several possible states, and explain what TypeScript can and cannot check.',
    ask: ['What does TypeScript check, and **when** do types exist?', 'What is the difference between **`type`** and **`interface`**?', 'What is a **discriminated union**, and how does **narrowing** work?', 'What is a **generic**, and why is `unknown` better than `any`?', 'Your types are correct. Why can the **data** still be wrong?'],
    plain: 'Why do so many projects write types next to their JavaScript, and what do these types do?',
    start: {
      know: 'You know variables, functions, objects and arrays in JavaScript.',
      need: 'You can try every example on the official TypeScript Playground website. You do not have to install anything there.'
    },
    words: [
      ['TypeScript', 'JavaScript plus types.'], ['Type', 'A description of which values are allowed.'], ['Annotation', 'A type that you write yourself, after a colon.'], ['Inference', 'TypeScript finds out the type by itself.'], ['Interface', 'A name for the shape of an object.'], ['Union', 'One of several types. You write it with `|`.'], ['Narrowing', 'A check in the code makes the possible types fewer.'], ['Generic', 'A placeholder for a type.'], ['unknown', 'The type for a value about which you know nothing yet.'],
      ['Compiler', 'A program that translates code. For TypeScript it is called `tsc`.'],
      ['Type alias', 'A name for any type, made with `type`.'],
      ['Literal type', 'A type that allows exactly one value, such as `\'small\'`.'],
      ['Tuple', 'An array with a fixed number of places, each with its own type.'],
      ['Assignable', 'A value fits into a type.']
    ],
    big: [
      'JavaScript finds many mistakes only when the code runs. Often it is the user who finds them. TypeScript finds them while you are typing:',
      { lines: { lang: 'ts', rows: [
        ["const user = { name: 'Asha' };", 'Normal JavaScript.'],
        ['console.log(user.nmae);', 'JavaScript shows `undefined`. TypeScript marks it in red: this property does not exist. Did you mean `name`?']
      ] } },
      'For this, TypeScript needs to know what kind of value is where. You tell it with types. Before the code runs, all types are removed:',
      { figure: 'way' },
      'So the browser never sees TypeScript. It gets normal JavaScript.',
      { word: ['Compiler', 'A program that reads code and translates it. The one for TypeScript is called `tsc`. It does two separate jobs: it checks the types, and it removes them.'] },
      'The two jobs are independent. Even with a type error, the JavaScript can be written. So an error in red does not mean that the code cannot run. It means that the code is probably wrong.'
    ],
    lesson: [
      {
        title: 'The first types',
        body: [
          { word: ['TypeScript', 'All JavaScript that you know is still valid. The files end with `.ts` or `.tsx`.'] },
          { word: ['Type', 'For example `string` for texts, `number` for numbers and `boolean` for true or false.'] },
          { word: ['Annotation', 'A colon and then the type. You mostly need it for the parameters of functions.'] },
          { lines: { title: 'A function with types', lang: 'ts', rows: [
            ['function add(a: number, b: number) {', 'Both parameters must be numbers.'],
            ['  return a + b;', 'TypeScript sees: number plus number gives a number.'],
            ['}', 'The end of the function.'],
            ['add(2, 3);', 'Fine.'],
            ["add(2, '3');", 'Error: Argument of type `string` is not assignable to parameter of type `number`.']
          ] } },
          { word: ['Inference', 'After `const count = 5`, TypeScript already knows that it is a number. You do not have to write it.'] },
          { play: { id: 'js', title: 'The same mistake in JavaScript', task: 'This is JavaScript, without types. Run it. Nobody warns you, but the result is wrong.', js: "function add(a, b) {\n  return a + b;\n}\n\nconsole.log(add(2, 3));\nconsole.log(add(2, '3'));" } },
          { think: { q: 'Why do you write types for parameters, but usually not for variables?', a: 'For a variable, TypeScript sees the value at once. For a parameter, the value comes later, from someone who calls the function. So you must say what is allowed.' } },
          'Error messages often contain the word **assignable**. You will read it a hundred times, so here is what it means:',
          { word: ['Assignable', 'A value fits into a type. `5` is assignable to `number`. `\'5\'` is not.'] },
          'Read such a message like this: "The value that you give has type A. This place wants type B. A does not fit into B." If the message has many lines, start with the **last** one. That is where you find the exact property that does not fit.'
        ]
      },
      {
        title: 'Types for functions and lists',
        body: [
          'A function has a type too. It says what goes in and what comes out. You can write the result behind the round brackets:',
          { lines: { lang: 'ts', rows: [
            ['function double(n: number): number {', 'A number goes in, and a number comes out.'],
            ['  return n * 2;', 'If you return a text here by mistake, the error appears **here**, and not at some other place.'],
            ['}', 'The function ends.'],
            ['function log(text: string): void {', '`void` means: this function gives nothing back.'],
            ['  console.log(text);', 'It only does something.'],
            ['}', 'It has no `return`.']
          ] } },
          'Often you pass a function to another function, as with `map` or a click listener. Then you need the type of the function itself. It looks like an arrow function:',
          { lines: { lang: 'ts', rows: [
            ['type Compare = (a: number, b: number) => number;', 'A function type: two numbers in, one number out. There is no code in it, only the shape.'],
            ['const byPrice: Compare = (a, b) => a - b;', 'Now `a` and `b` are known to be numbers. You do not write it again.'],
            ['function onSave(done: () => void) { … }', 'The parameter `done` is a function without parameters that gives nothing back.'],
            ['function greet(name: string, title?: string) { … }', 'With `?`, a parameter may be left out. Such parameters go at the end.']
          ] } },
          'For lists there are two kinds:',
          { word: ['Tuple', 'An array with a fixed number of places. Each place has its own type.'] },
          { lines: { lang: 'ts', rows: [
            ['const prices: number[] = [20, 900];', 'An **array**: any number of items, all of the same type.'],
            ["const entry: [string, number] = ['pen', 20];", 'A **tuple**: exactly two places. First a text, then a number.'],
            ['const [name, price] = entry;', 'TypeScript knows: `name` is a string, and `price` is a number.']
          ] } },
          'You will meet tuples often. `Object.entries` gives them to you, and in React, `useState` returns one: the value and the function that changes it.',
          { think: { q: 'What is the difference between `(string | number)[]` and `[string, number]`?', a: 'The first one is a list of any length, and each item can be a text or a number. The second one has exactly two places in a fixed order.' } }
        ]
      },
      {
        title: 'Describing objects',
        body: [
          { word: ['Interface', 'You describe which properties an object has, and give this description a name.'] },
          { lines: { lang: 'ts', rows: [
            ['interface User {', 'The name of the type. By convention it begins with a capital letter.'],
            ['  name: string;', 'Every user must have a name.'],
            ['  age: number;', 'And an age.'],
            ['  email?: string;', 'The question mark means: this one may be missing.'],
            ['}', 'The end.'],
            ["const asha: User = { name: 'Asha', age: 25 };", 'Fine. `email` is missing, but that is allowed.'],
            ["const ravi: User = { name: 'Ravi' };", 'Error: Property `age` is missing.']
          ] } },
          'You can also write it with `type`: `type User = { name: string; age: number };`.',
          { word: ['Type alias', 'A name for any type, made with the word `type`. It can name an object, a union, a function or a tuple.'] },
          { table: { title: 'type or interface?', head: ['Question', '`interface`', '`type`'], rows: [['Describe an object?', 'Yes', 'Yes'], ['Name a union, a tuple or a function?', 'No', '**Yes**'], ['Extend another one?', '`interface Admin extends User { … }`', '`type Admin = User & { … }`'], ['Declare it twice?', 'Both are **added together**', 'Error']] } },
          'The last line is the real difference. If two files declare `interface Window`, TypeScript joins them. That is useful when you want to add something to a type from a library. In your own code it can happen by accident.',
          'For a normal object, both are fine. Many teams take `interface` for objects and `type` for everything else. More important than the choice is that the whole team does the same.',
          'The `&` in the table is called an **intersection**: everything from the left **and** everything from the right.',
          '**TypeScript compares the shape, not the name.** If an object has all the properties that `User` needs, it is a `User`. It does not matter how it was made. This is called **structural typing**.',
          'For a list you write `User[]`: an array of users.',
          { think: { q: 'What is the type of `asha.email`?', a: '`string | undefined`. The property may be missing. So TypeScript wants you to check it before you use it.' } }
        ]
      },
      {
        title: 'One of several types',
        body: [
          { word: ['Union', '`string | number` means: a text **or** a number.'] },
          'You can also list exact values. This is one of the most useful things in TypeScript:',
          { word: ['Literal type', 'A type that allows exactly one value. `\'small\'` is a type here, and only the text `\'small\'` fits.'] },
          { lines: { lang: 'ts', rows: [
            ["type Size = 'small' | 'medium' | 'large';", 'Only these three texts are allowed.'],
            ["let size: Size = 'medium';", 'Fine. The editor even suggests the three values.'],
            ["size = 'larg';", 'Error: a typing mistake. In JavaScript nobody would notice it.']
          ] } },
          { word: ['Narrowing', 'With a union, you must first find out which type you have. After the check, TypeScript knows it too.'] },
          { lines: { lang: 'ts', rows: [
            ['function show(id: string | number) {', 'Here `id` can be both.'],
            ["  if (typeof id === 'string') {", 'The check.'],
            ['    return id.toUpperCase();', 'In here, `id` is a string for sure. So this method is allowed.'],
            ['  }', 'The end of the check.'],
            ['  return id.toFixed(2);', 'Only number is left. TypeScript has understood that by itself.'],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'What happens if you write `id.toUpperCase()` without the check?', a: 'An error. A number has no `toUpperCase`. TypeScript allows only what works for **every** type of the union.' } },
          'One trap comes from this. `const size = \'small\'` has the literal type `\'small\'`, because it can never change. But `let size = \'small\'` has the type `string`, because it may become any text later. The same happens in objects:',
          { lines: { lang: 'ts', rows: [
            ["const options = { size: 'small' };", 'The property `size` has the type `string`, because properties can change.'],
            ['setSize(options.size);', 'Error: `string` is not assignable to `Size`.'],
            ["const fixed = { size: 'small' } as const;", 'With `as const`, everything in it stays exactly like this. Now the type is `\'small\'`, and the call works.']
          ] } }
        ]
      },
      {
        title: 'Describing states',
        body: [
          'A page loads data. It is in one of three states: loading, ready or error. Many people write it like this:',
          { code: { label: 'not good', lang: 'ts', src: 'type State = {\n  loading: boolean;\n  data?: User[];\n  error?: string;\n};' } },
          'This allows nonsense, for example `loading` together with an `error`. It is better to describe each state for itself:',
          { lines: { title: 'A discriminated union', lang: 'ts', rows: [
            ['type State =', 'A state is one of these three:'],
            ["  | { status: 'loading' }", 'Loading. There is nothing more.'],
            ["  | { status: 'ready'; data: User[] }", 'Ready. Only here is there `data`.'],
            ["  | { status: 'error'; message: string };", 'Error. Only here is there a `message`.']
          ] } },
          'The property `status` is in all three, with a different value each time. With it you can tell them apart. In a `switch (state.status)`, TypeScript knows in each `case` which properties exist.',
          { figure: 'states' },
          { think: { q: 'Can you use `state.data` when you have not checked the status?', a: 'No. TypeScript reports an error, because `data` does not exist in every state. So you cannot forget the check.' } }
        ]
      },
      {
        title: 'Generics',
        body: [
          'This function gives you the first item of a list. It should work for every kind of list:',
          { lines: { lang: 'ts', rows: [
            ['function first<T>(list: T[]): T | undefined {', '`T` is a placeholder. A list of `T` goes in, and a `T` comes out.'],
            ['  return list[0];', 'If the list is empty, this is `undefined`. That is why it says so above.'],
            ['}', 'The end.'],
            ['first([1, 2, 3]);', 'TypeScript puts in `number` for `T`. The result is a number or undefined.'],
            ["first(['a', 'b']);", 'Now `T` is `string`.']
          ] } },
          { word: ['Generic', 'The type is not fixed. It is filled in when someone uses the function. The name `T` is only a convention.'] },
          'You already use generics without writing them: `Array<User>` is the same as `User[]`, and `Promise<User>` is a promise that gives a user.',
          { think: { q: 'Why not simply use `any` for the list and the result?', a: 'Then TypeScript forgets the type. After `first([1, 2, 3])` it would no longer know that the result is a number, and could not warn you.' } }
        ]
      },
      {
        title: 'any and unknown',
        body: [
          { table: { title: 'Two types for "I do not know"', head: ['Type', 'What you may do with it'], rows: [['`any`', 'Everything. TypeScript checks nothing any more.'], ['`unknown`', 'Nothing, until you have checked what it is.']] } },
          { word: ['unknown', 'The honest answer when a value comes from outside.'] },
          { lines: { lang: 'ts', rows: [
            ['const data: unknown = JSON.parse(text);', 'The text can hold anything.'],
            ['data.name;', 'Error: first you must check it.'],
            ["if (typeof data === 'object' && data && 'name' in data) {", 'Is it an object, not `null`, and does it have a `name`?'],
            ['  console.log(data.name);', 'Now it is allowed.'],
            ['}', 'The end.']
          ] } },
          '`any` is also contagious. Everything that you read from it is `any` too, so the checks disappear in places that you did not think of.',
          'If you use it often, you have the work of TypeScript without the benefit. So turn on `"strict": true` in the file `tsconfig.json`. Then TypeScript also reports a parameter without a type.',
          { think: { q: 'The compiler reports an error, and with `as any` it disappears. Is the problem solved?', a: 'No. You have only switched off the message. The mistake is still in the code.' } }
        ]
      },
      {
        title: 'What TypeScript cannot check',
        body: [
          'Types are removed before the program runs. So nobody checks the data that comes **at run time**, for example from a server:',
          { lines: { lang: 'ts', rows: [
            ["const response = await fetch('/api/user');", 'The server answers.'],
            ['const user: User = await response.json();', 'This is only a **promise from you**. TypeScript believes it and does not look at the data.'],
            ['user.age + 1', 'If the server sends `"25"` as a text, the result is `"251"`.']
          ] } },
          { play: { id: 'runtime', title: 'What really happens', task: 'The age arrives as a text. Add a check: if `typeof user.age` is not `\'number\'`, show "Wrong data".', js: "const text = '{\"name\":\"Asha\",\"age\":\"25\"}';\nconst user = JSON.parse(text);\n\nconsole.log(user.age + 1);", solution: "const text = '{\"name\":\"Asha\",\"age\":\"25\"}';\nconst user = JSON.parse(text);\n\nif (typeof user.age !== 'number') {\n  console.log('Wrong data');\n} else {\n  console.log(user.age + 1);\n}" } },
          'So check data from outside once, directly where it arrives. For large objects there are libraries for this, such as Zod.',
          { think: { q: 'Your code has no type errors. Can the program still fail?', a: 'Yes. The server can send something else, and the logic can be wrong. TypeScript only checks that your code fits your own types.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Never forget a case', body: [
        'With the type `never` you make sure that a `switch` handles every state:',
        { code: { label: 'the check at the end', lang: 'ts', src: "switch (state.status) {\n  case 'loading': return 'Loading…';\n  case 'ready': return `${state.data.length} users`;\n  case 'error': return state.message;\n  default: {\n    const rest: never = state;\n    return rest;\n  }\n}" } },
        'If someone adds a fourth state, `rest` is no longer empty, and TypeScript reports an error exactly here.'
      ] },
      { title: 'Ready-made helpers', body: [
        'TypeScript builds new types from old ones for you. `Partial<User>` makes all properties optional. `Pick<User, \'name\'>` takes only some. `Omit<User, \'email\'>` leaves some out. `Record<string, number>` is an object with texts as keys and numbers as values.'
      ] },
      { title: 'satisfies', body: [
        '`const theme = { main: \'#1d4ed8\' } satisfies Record<string, string>` checks the value, but keeps the exact type. So `theme.main` is known, and `theme.mian` is still an error.'
      ] },
      { title: 'Who checks the types?', body: [
        'Tools such as Vite only **remove** the types. They do not check them. Your editor does, and the command `tsc --noEmit` does it for the whole project. Run this command before every merge.'
      ] }
    ],
    walk: [
      'All parts together: a list of products with a discount.',
      { code: { label: 'price.ts', lang: 'ts', src: "type Discount =\n  | { kind: 'percent'; value: number }\n  | { kind: 'fixed'; amount: number };\n\ninterface Product {\n  name: string;\n  price: number;\n  discount?: Discount;\n}\n\nfunction finalPrice(product: Product): number {\n  const { price, discount } = product;\n  if (!discount) return price;\n  if (discount.kind === 'percent') {\n    return price - (price * discount.value) / 100;\n  }\n  return price - discount.amount;\n}", notes: [
        '**`Discount`** is a discriminated union. `kind` tells you which one it is.',
        '**`discount?`** may be missing. That is why the function checks it first.',
        '**In the `if`**, TypeScript knows: it is a percentage, so there is a `value`. After it, only `fixed` is left, so there is an `amount`.',
        '**`: number`** after the brackets is the type of the result. If you forget a `return`, you get an error.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'TypeScript checks the data from the server.', right: 'It checks only your code. The types are gone at run time. Check the data yourself.' },
      { wrong: 'Removing an error with `any` or `as`.', right: 'That hides the message. Repair the type or the code.' },
      { wrong: 'Writing a type for every variable.', right: 'Inference does that. Write types for parameters and for data.' },
      { wrong: 'One type with many optional properties for all states.', right: 'Use a union with one type per state. Then impossible combinations cannot happen.' },
      { wrong: 'It runs, so the types are right.', right: 'The dev server only removes the types. Run `tsc --noEmit`.' },
      { wrong: '`Size` is `\'small\' | \'large\'`, so I can pass any `string` to it.', right: 'A `string` could be any text. Check the value first, or keep the exact type with `as const`.' },
      { wrong: '`type` and `interface` are completely different things.', right: 'For objects they are nearly the same. Only `type` can name a union, and only an `interface` can be declared twice.' }
    ],
    say: [
      'TypeScript checks my code before it runs, and then the types are removed. I write types for parameters and for objects, and leave the rest to inference.',
      'For values with several possible forms I use unions. For states I use a discriminated union with a common property such as status, and narrow it with a check. So impossible states cannot be written down.',
      'A generic is a placeholder that keeps the type, while any loses it. Data from outside is unknown for me until I have checked it at run time, because TypeScript cannot do that.'
    ],
    follow: [
      ['What is the difference between `type` and `interface`?', 'For objects they are nearly the same. Only `type` can name a union. An `interface` can be declared again to add properties. I follow what the project uses.'],
      ['What is the difference between `any` and `unknown`?', 'Both accept every value. With `any` I can do everything without a check. With `unknown` I have to check first.'],
      ['Should you use `enum`?', 'Mostly I use a union of texts. It disappears completely, while an `enum` creates extra JavaScript.'],
      ['How do you type data from an API?', 'As `unknown` at first. Then I check it where it arrives, by hand or with a library. After that, it has a safe type.'],
      ['`type` or `interface`?', 'For objects, both work. `type` can also name unions, tuples and functions. An `interface` can be declared several times, and the parts are added together. I follow the rule of the team.'],
      ['What is a literal type?', 'A type that allows exactly one value, such as `\'small\'`. Together in a union, literal types describe a fixed list of allowed values. The editor then suggests them, and a typing mistake is an error.'],
      ['What is a tuple?', 'An array with a fixed length and a type for each place, for example `[string, number]`. The return value of `useState` in React is one.'],
      ['What does structural typing mean?', 'TypeScript compares the shape and not the name. An object fits a type if it has all the needed properties with the right types.']
    ],
    quiz: [
      ['What happens to the types when the code runs?', 'They are gone. They are removed before.'],
      ['What does `email?: string` mean?', 'The property may be missing. Its type is `string | undefined`.'],
      ['How do you say that a value is only `\'on\'` or `\'off\'`?', "`type Mode = 'on' | 'off';`"],
      ['What is narrowing?', 'A check such as `typeof` makes the possible types fewer, and TypeScript understands it.'],
      ['What does `first<T>(list: T[])` mean?', 'It works for every type. `T` is filled in from the list that you pass.'],
      ['Why is `unknown` safer than `any`?', 'You cannot use the value before you have checked it.'],
      ['How do you write the type of a function that takes a text and gives back a boolean?', '`(text: string) => boolean`.'],
      ['What does `void` mean as a result?', 'The function gives nothing back that you should use.'],
      ['`let x = \'a\'` and `const y = \'a\'`. Which types do they have?', '`x` is `string`, because it can change. `y` has the literal type `\'a\'`.'],
      ['Which one can name a union, `type` or `interface`?', '`type`.']
    ],
    takeaways: [
      'TypeScript is JavaScript plus types. The types exist only before the code runs.',
      'Write types for parameters and objects, and let inference do the rest.',
      'A union means "one of these". A check narrows it.',
      'Describe states with a discriminated union.',
      'A generic keeps the type, `any` loses it.',
      'Check data from outside at run time.',
      'A function type looks like an arrow function: `(a: number) => string`.',
      'An array has any length. A tuple has fixed places.',
      '`type` can name everything. `interface` is for objects and can be declared twice.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 200', title: 'From TypeScript to JavaScript',
        desc: 'The file user.ts is checked. If there are errors, you see them in the editor. Then the types are removed, and the browser gets user.js.',
        caption: 'First the check, then the types are removed.',
        svg: `${B(110, 8, 140, 44, 'f-blue', 'user.ts')}${A('M140 54 L96 84')}${A('M220 54 L264 84')}${B(10, 88, 160, 60, 'f-red', 'check', 'errors in the editor')}${B(190, 88, 160, 60, 'f-yellow', 'remove types')}${A('M270 150 V168')}${T(270, 188, 'user.js', 'd-bold d-mid')}`
      },
      {
        id: 'states', viewBox: '0 0 360 130', title: 'Three states, each with its own data',
        desc: 'Three boxes: loading without more, ready with data, error with message.',
        caption: 'data exists only when the status is ready.',
        svg: `${B(6, 20, 110, 80, 'f-yellow', 'loading', 'nothing else')}${B(125, 20, 110, 80, 'f-green', 'ready', 'data')}${B(244, 20, 110, 80, 'f-red', 'error', 'message')}`
      }
    ],
    demos: [
      {
        title: 'What is id at this place?',
        intro: 'The function gets `id: string | number`. Choose a line and see which type TypeScript knows there.',
        markup: `<div class="demo-controls"><label>Line <select class="na-s"><option value="0">function show(id: string | number) {</option><option value="1">  if (typeof id === 'string') { … here …</option><option value="2">  after the if with return</option></select></label></div><div class="demo-stage"><p>Type of id: <b class="na-t"></b></p><p>Allowed: <b class="na-a"></b></p></div><p class="demo-readout na-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = [['string | number', 'only what both have, such as id.toString()', 'Nothing has been checked yet.'], ['string', 'id.toUpperCase(), id.length, …', 'The check was true, so it can only be a string.'], ['number', 'id.toFixed(2), id + 1, …', 'The string case has already left the function with return. Only number is left.']];
          function draw() { const r = R[$('.na-s').value]; G.put($('.na-t'), r[0]); G.put($('.na-a'), r[1]); G.put($('.na-r'), r[2]); }
          $('.na-s').addEventListener('change', draw); draw();
        },
        read: 'The type of the same variable changes from line to line. In your editor you can see it when you hold the mouse over the name.'
      },
      {
        title: 'Does TypeScript find this mistake?',
        intro: 'Read the line, decide for yourself, then press a button.',
        markup: `<div class="demo-stage"><div class="fi-c"></div></div><div class="demo-controls"><button type="button" class="fi-y">Yes, it does</button><button type="button" class="fi-n">No, it does not</button><button type="button" class="fi-x">Next</button></div><p class="demo-readout fi-r" aria-live="polite"></p>`,
        css: '.fi-c{font:14px/1.7 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [["finalPrice({ name: 'Pen' })", true, 'The price is missing, and it is not optional.'], ["{ kind: 'percent', amount: 5 }", true, 'With percent, the property is called value.'], ['The server sends "price": "20" as a text.', false, 'This happens at run time. The types are already gone.'], ["discount.kind === 'percnt'", true, 'This text is not one of the two values, so the comparison can never be true.'], ['price + (price * value) / 100   // plus and not minus', false, 'Both are numbers, so the types are fine. The logic is wrong. A test finds this.']];
          let at = 0;
          function draw() { G.put($('.fi-c'), Q[at][0]); G.put($('.fi-r'), 'Line ' + (at + 1) + ' of ' + Q.length + '. What do you think?'); }
          const say = v => G.put($('.fi-r'), (v === Q[at][1] ? 'Right. ' : 'Not quite. ') + Q[at][2]);
          $('.fi-y').addEventListener('click', () => say(true)); $('.fi-n').addEventListener('click', () => say(false));
          $('.fi-x').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'TypeScript finds wrong names, missing properties and wrong types in **your code**. It does not find wrong data and wrong ideas.'
      }
    ],
    prereqs: [['js-basics', 'values, functions and conditions'], ['js-objects-arrays', 'objects and arrays'], ['async-js', '`await` and data from a server']],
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
      ['Node.js: running TypeScript', 'https://nodejs.org/api/typescript.html'],
      ['TypeScript: More on functions', 'https://www.typescriptlang.org/docs/handbook/2/functions.html'],
      ['TypeScript: Object types and tuples', 'https://www.typescriptlang.org/docs/handbook/2/objects.html']
    ],
    portal: {
      good: ['TypeScript checks code before it runs and is then removed. Use unions and discriminated unions to describe states, narrow with checks, and add a `never` check. Generics keep types; `any` loses them.', 'Data from outside is `unknown` until a run-time check has passed. Keep strict mode on and run the type check in the build.'],
      code: { lang: 'ts', tags: ['typescript', 'unions', 'generics', 'narrowing'], src: "type State =\n  | { status: 'loading' }\n  | { status: 'ready'; data: User[] }\n  | { status: 'error'; message: string };\n\nfunction first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst data: unknown = JSON.parse(text); // check before you use it" }
    }
  });
})();
