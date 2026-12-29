(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-narrowing-unions', {
    schema: 3,
    id: 'ts-narrowing-unions',
    track: 'ts',
    order: 2,
    level: 'Medium',
    title: 'Narrowing, discriminated unions and exhaustive checks',
    concepts: ['typescript', 'narrowing', 'unions', 'discriminated unions', 'type guards', 'exhaustive checks'],
    verified: '2026-12-29',
    goal: 'After this guide you can work safely with a value that may have several types, and let TypeScript remind you of forgotten cases.',
    ask: ['What does **narrowing** mean?', 'Why is a **discriminated union** better than many optional fields?', 'How do you make TypeScript report **every forgotten case**?', 'When does narrowing go **wrong**?'],
    plain: 'A value can be a text **or** a number. How does TypeScript know which one it is in this line?',
    start: {
      know: 'You know `string | number`, object types and literal types such as `\'red\'`.',
      need: 'With a union you may at first do only what works for **all** possibilities. You check something, and TypeScript thinks along. That is what this guide is about.'
    },
    words: [
      ['Union', 'Several possible types: `string | number`.'], ['Narrowing', 'After a check, fewer types are possible.'], ['Truthiness check', '`if (x)`: a check that also excludes 0 and the empty text.'], ['Discriminant', 'One field with a fixed text that tells which case it is.'], ['Discriminated union', 'A union of objects that have such a field.'], ['Impossible state', 'A combination that must never happen.'], ['never', 'The type with no value: nothing is left.'], ['Exhaustive', 'All cases are dealt with.'], ['Type guard', 'A function of your own that narrows: `x is Pen`.'],
      ['Assertion function', 'A function that throws if something is wrong. After the call, TypeScript knows that it is right.'],
      ['Result type', 'A union of success and failure, instead of throwing an error.']
    ],
    big: [
      { stepper: 'flow' },
      'TypeScript reads your code from top to bottom, like you. After each `if`, `return` and `===` it knows more about the value. This is **narrowing**.'
    ],
    lesson: [
      {
        title: 'The checks that TypeScript understands',
        body: [
          { word: ['Union', '`value: string | number` means: one of the two. `value.toUpperCase()` is an error, because a number does not have it.'] },
          { word: ['Narrowing', 'You check with normal JavaScript. In this branch the type is then smaller.'] },
          { lines: { title: 'Five ways', lang: 'ts', rows: [
            ["typeof value === 'string'", 'For text, number, boolean, function.'],
            ['value === null', 'For exact values.'],
            ["'price' in value", 'Does the object have this field?'],
            ['value instanceof Date', 'Was it created with this class?'],
            ['Array.isArray(value)', 'Is it an array?']
          ] } },
          { code: { label: 'format.ts', lang: 'ts', src: "function format(value: string | number | null): string {\n  if (value === null) return '-';          // null is out\n  if (typeof value === 'number') {\n    return value.toFixed(2);               // number\n  }\n  return value.toUpperCase();              // only string is left\n}" } },
          { think: { q: 'Why does the last line need no check?', a: '`null` and `number` have already left the function with `return`. Only `string` is left.' } }
        ]
      },
      {
        title: 'The trap with 0 and the empty text',
        body: [
          { word: ['Truthiness check', '`if (value)` is short, but it means "not one of the falsy values". 0 and `\'\'` are falsy too.'] },
          { play: { id: 'zero', title: 'Try it: the missing zero', js: "function wrong(stock) {\n  if (stock) return stock + ' pieces';\n  return 'unknown';\n}\nfunction right(stock) {\n  if (stock !== undefined) return stock + ' pieces';\n  return 'unknown';\n}\n\nfor (const stock of [5, 0, undefined]) {\n  console.log(stock, '|', wrong(stock), '|', right(stock));\n}", task: 'In which line do the two differ?' } },
          'TypeScript does not warn you here, because both are allowed. So write what you mean: `!== undefined` or `!== null`.',
          { think: { q: 'What does `value != null` (with only one `=`) check?', a: '`null` **and** `undefined` at once. This is the one place where many teams allow `!=`.' } }
        ]
      },
      {
        title: 'Describe the cases, not the fields',
        body: [
          'You load data. There are three situations: loading, finished, error. Many begin like this:',
          { code: { label: 'many optional fields', lang: 'ts', src: "type State = {\n  loading: boolean;\n  data?: Product[];\n  error?: string;\n};" } },
          { word: ['Impossible state', '`{ loading: true, data: [...], error: \'…\' }` is allowed here. What should the page show then? Nobody knows.'] },
          { word: ['Discriminant', 'Better: write down each case, and give each one a name in the same field.'] },
          { word: ['Discriminated union', 'Each case has exactly the fields that belong to it:'] },
          { code: { label: 'three cases', lang: 'ts', src: "type State =\n  | { status: 'loading' }\n  | { status: 'done'; data: Product[] }\n  | { status: 'error'; message: string };\n\nif (state.status === 'done') {\n  state.data.length;        // only here does data exist\n}" } },
          { figure: 'cases' },
          { demo: 0 },
          { think: { q: 'Can you now read `state.message` without a check?', a: 'No, it is an error. First check `state.status === \'error\'`. TypeScript forces you to think of the case.' } }
        ]
      },
      {
        title: 'Never forget a case again',
        body: [
          { word: ['Exhaustive', 'Next month someone adds a fourth case: `empty`. Where in the program must something be changed? The compiler should tell you.'] },
          { word: ['never', 'When all cases are gone, nothing is left. TypeScript calls this type `never`.'] },
          { lines: { title: 'text.ts', lang: 'ts', rows: [
            ['function text(state: State): string {', 'The function gets one of several states and gives back a text.'],
            ['  switch (state.status) {', 'Decide by the field `status`.'],
            ['    case \'loading\': return \'Loading…\';', 'In this case there is no data.'],
            ['    case \'done\':    return state.data.length + \' products\';', 'Here TypeScript knows that `data` exists.'],
            ['    case \'error\':   return state.message;', 'And here that there is a `message`.'],
            ['    default:', 'We should never get here.'],
            ['      state satisfies never;', '`never` is the type for "nothing". If you forget a case, something is left, and this line is an error.'],
            ['      throw new Error(\'Unknown state\');', 'In case something unexpected arrives while the program runs.'],
            ['  }', ''],
            ['}', '']
          ] } },
          '`state satisfies never` says: "Here nothing may be left." As soon as `empty` is added to the type, this line becomes red, in every such `switch`.',
          { demo: 1 },
          { think: { q: 'Why is `default: return \'\'` worse?', a: 'It swallows every new case quietly. Nobody notices, and the page stays empty.' } }
        ]
      },
      {
        title: 'Errors as a value: the Result type',
        body: [
          'A function that can fail usually throws. But look at its type: `function loadUser(id: number): Promise<User>`. Nothing in it says that it can fail. Anyone who calls it forgets the `try … catch`, and TypeScript stays silent.',
          { word: ['Result type', 'Give the failure **back**, as one of two cases. It is a discriminated union, with `ok` as the name of the case.'] },
          { code: { label: 'result.ts', lang: 'ts', src: "type Result<T, E> =\n  | { ok: true; value: T }\n  | { ok: false; error: E };\n\ntype LoadError =\n  | { kind: 'offline' }\n  | { kind: 'not-found'; id: number }\n  | { kind: 'server'; status: number };\n\nasync function loadUser(id: number): Promise<Result<User, LoadError>> { … }\n\nconst result = await loadUser(7);\nresult.value;                       // error: perhaps there is none\nif (result.ok) result.value.name;   // fine", notes: ['Now nobody can overlook it. You only get at the value if you have looked at `ok` before.'] } },
          'And because the error is a union as well, a `switch` with the `never` check makes sure that each kind gets its message. In a `catch` this is impossible: there, `error` is always `unknown`, because in JavaScript anything can be thrown.',
          { play: { id: 'result', title: 'Try it: load, and explain the failure', task: 'Add the kind `timeout`. Where must you change something?', js: "async function loadUser(id) {\n  if (id === 0) return { ok: false, error: { kind: 'offline' } };\n  if (id > 100) return { ok: false, error: { kind: 'not-found', id } };\n  return { ok: true, value: { id, name: 'Asha' } };\n}\nfunction explain(error) {\n  switch (error.kind) {\n    case 'offline': return 'You are not connected.';\n    case 'not-found': return 'Person ' + error.id + ' does not exist.';\n    default: throw new Error('forgotten: ' + error.kind);\n  }\n}\nfor (const id of [7, 0, 404]) {\n  loadUser(id).then(r => console.log(r.ok ? 'Hello ' + r.value.name : explain(r.error)));\n}" } },
          'Do not use it everywhere. The rule is the same as for assertions: **expected** failures come back as a value, **unexpected** ones are thrown. A wrong password is expected. A missing variable is not.',
          { think: { q: 'Must you write `Result` for every small function?', a: 'No. `find` simply gives `undefined`, and TypeScript already forces you to check that. The type is worth it if there are several reasons, and the caller must tell them apart.' } }
        ]
      },
      {
        title: 'Your own type guard',
        body: [
          { word: ['Type guard', 'A check in a function of your own. The return type `x is Product` tells TypeScript what a `true` means.'] },
          { lines: { title: 'isProduct.ts', lang: 'ts', rows: [
            ['type Product = { id: number; name: string };', 'The shape that we expect.'],
            ['function isProduct(x: unknown): x is Product {', '`x is Product` is the promise: if the answer is `true`, then `x` is a product.'],
            ['  return typeof x === \'object\' && x !== null', 'First check that it is an object. `typeof null` is `\'object\'` too, so exclude it.'],
            ['    && \'id\' in x && typeof x.id === \'number\'', 'Is there an `id`, and is it a number?'],
            ['    && \'name\' in x && typeof x.name === \'string\';', 'Is there a `name`, and is it a text?'],
            ['}', ''],
            ['const data: unknown = await response.json();', 'Data from outside has the type `unknown`.'],
            ['if (isProduct(data)) {', 'Ask the function.'],
            ['  data.name;', 'In here, TypeScript knows the fields.'],
            ['}', '']
          ] } },
          'Attention: TypeScript **believes** you. If the function checks the wrong thing, nobody notices. So test it, or use a library such as Zod.',
          'For simple filters you no longer need one. TypeScript finds it out by itself:',
          { code: { label: 'filter', lang: 'ts', src: "const list: (string | undefined)[] = ['Pen', undefined, 'Bag'];\nconst names = list.filter(x => x !== undefined);   // string[]" } },
          { think: { q: 'Why does data from a server need `unknown`?', a: 'TypeScript only sees your code, not the server. What really arrives, only a check while the program is running can say.' } }
        ]
      },
      {
        title: 'Check and throw: asserts',
        body: [
          'Often you do not want an `if`. You want to say: "This must be right here. If not, stop." In JavaScript you write a function that throws. TypeScript has a return type of its own for it:',
          { word: ['Assertion function', '`asserts x is Product` means: if this function comes to its end without an error, `x` is a `Product`. From the **next line** on, the type is smaller.'] },
          { lines: { title: 'Two forms', lang: 'ts', rows: [
            ['function assert(ok: unknown, message: string): asserts ok {', 'The general form: "ok must be true".'],
            ['  if (!ok) throw new Error(message);', 'If not: stop with a clear message.'],
            ['}', 'The end.'],
            ['function assertProduct(x: unknown): asserts x is Product {', 'The special form for one type.'],
            ["  if (!isProduct(x)) throw new Error('This is no product');", 'Uses the guard from above.'],
            ['}', 'The end.'],
            ["const button = document.querySelector('button');", 'Type: `HTMLButtonElement | null`.'],
            ["assert(button, 'There is no button on the page');", 'After this line it cannot be `null` any more.'],
            ['button.disabled = true;', 'No error, and no `!` necessary.']
          ] } },
          'Compare this with `button!`. The exclamation mark also takes `null` away, but it only **claims**. If the button is missing, you get "Cannot set properties of null" somewhere. With `assert` you get your own sentence at the right place.',
          { play: { id: 'assert', title: 'Try it: which message helps more?', task: 'Change the second call so that it succeeds.', js: "function assert(ok, message) { if (!ok) throw new Error(message); }\nconst find = name => ({ save: { label: 'Save' } })[name] ?? null;\n\ntry { console.log(find('delete').label); }\ncatch (e) { console.log('without:', e.message); }\n\ntry { const b = find('delete'); assert(b, 'Button \"delete\" is missing in the menu'); console.log(b.label); }\ncatch (e) { console.log('with:   ', e.message); }" } },
          'A small trap: the function must have a **written type** where it is used. `const assert = (ok: unknown): asserts ok => …` gives an error at the call. Use `function`, then it works.',
          { think: { q: 'Guard or assertion: which one for data that a user has typed into a form?', a: 'A guard. A wrong input is normal, and you want to show a message. An assertion is for "this can never happen, and if it does, stop".' } }
        ]
      },
      {
        title: 'When narrowing deceives you',
        body: [
          'Two cases, once too strict and once too trusting.',
          '**Too strict:** in a function that runs later, the knowledge is lost if the variable can still change:',
          { code: { label: 'lost', lang: 'ts', src: "let name: string | null = getName();\nif (name !== null) {\n  button.onclick = () => name.length;    // error: name can be null by then\n}\nname = null;" } },
          '**Too trusting:** a function call in between can change an object, and TypeScript does not notice:',
          { code: { label: 'wrongly kept', lang: 'ts', src: "if (cart.last !== null) {\n  clear(cart);              // sets cart.last to null\n  cart.last.name;           // no error, but it crashes\n}" } },
          'The same repair helps with both: copy the value into a `const` and check that one.',
          { code: { label: 'the repair', lang: 'ts', src: "const last = cart.last;\nif (last !== null) {\n  clear(cart);\n  last.name;                // certain\n}" } },
          { think: { q: 'Why does a `const` help?', a: 'It can never be given another value. So what was checked once remains true.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A table instead of a switch', body: [
        'If each case only needs a text, a `Record<State[\'status\'], string>` is shorter. There a missing entry is an error as well.'
      ] },
      { title: 'Unknown cases from outside', body: [
        'The `never` check only compares your code with your type. A server can send `status: \'paused\'` tomorrow. So check at the border, and plan a case for "unknown".'
      ] },
      { title: 'No cost', body: [
        'Types disappear when the program is built. What is left is a normal object with a `status` field, and a normal `switch`.'
      ] },
      { title: 'Unions for props', body: [
        'A button is either a link with `href` or a button with `onClick`. As a union, TypeScript forbids both at the same time.'
      ] }
    ],
    walk: [
      'A reducer with a discriminated union for the actions. Here it pays off most:',
      { code: { label: 'cart.ts', lang: 'ts', src: "type Item = { id: number; quantity: number };\n\ntype Action =\n  | { type: 'add'; id: number }\n  | { type: 'remove'; id: number }\n  | { type: 'clear' };\n\nfunction reducer(items: Item[], action: Action): Item[] {\n  switch (action.type) {\n    case 'add':\n      return [...items, { id: action.id, quantity: 1 }];\n    case 'remove':\n      return items.filter(item => item.id !== action.id);\n    case 'clear':\n      return [];                       // action.id does not exist here\n    default:\n      action satisfies never;\n      throw new Error('Unknown action');\n  }\n}", notes: [
        '**`type` is the discriminant.** In each `case`, TypeScript knows exactly which fields there are.',
        '**A typing mistake** such as `dispatch({ type: \'claer\' })` is an error in the editor.',
        '**The `throw`** is for the moment when wrong data arrives from outside all the same.'
      ] } },
      'The same program runs as plain JavaScript. Try the unknown action:',
      { play: { id: 'reducer', title: 'Try it: the reducer', js: "function reducer(items, action) {\n  switch (action.type) {\n    case 'add':    return [...items, { id: action.id, quantity: 1 }];\n    case 'remove': return items.filter(item => item.id !== action.id);\n    case 'clear':  return [];\n    default:       throw new Error('Unknown action: ' + action.type);\n  }\n}\n\nlet items = reducer([], { type: 'add', id: 7 });\nitems = reducer(items, { type: 'add', id: 8 });\nconsole.log(items);\nconsole.log(reducer(items, { type: 'remove', id: 7 }));\ntry { reducer(items, { type: 'claer' }); } catch (e) { console.log(e.message); }", task: 'Add a case `double` that doubles the quantity of one product.' } }
    ],
    mistakes: [
      { wrong: '`if (count)` checks whether there is a number.', right: 'It also excludes 0. Write `count !== undefined`.' },
      { wrong: 'Many optional fields are flexible.', right: 'They allow combinations that must not exist. Write down the cases.' },
      { wrong: 'A `default` with an empty text makes the `switch` safe.', right: 'It hides new cases. Use `satisfies never`.' },
      { wrong: 'My type guard compiles, so it is right.', right: 'TypeScript believes it. Test it.' },
      { wrong: 'The server sends what my type says.', right: 'Begin with `unknown` and check.' },
      { wrong: '`element!.focus()` to silence the compiler.', right: 'Use an `assert` with a message, or handle the case. The `!` only claims.' }
    ],
    say: [
      'Narrowing means that TypeScript follows my checks: after typeof, an equality check, in or a return, fewer types are left. I avoid if (x) for numbers and text, because of 0 and the empty text.',
      'I describe situations as a discriminated union: one field with a fixed text, and per case only its own fields. So impossible states cannot even be written down.',
      'Every switch ends with satisfies never, so that a new case shows all places that must be changed. Data from outside is unknown and gets checked at the border.'
    ],
    follow: [
      ['`satisfies never` or a function `assertNever(x: never)`?', 'Both do the same. The function also gives you the `throw`, `satisfies` needs no import.'],
      ['When do you use `in`?', 'With outside types that have no common field. For your own types, a discriminant is clearer.'],
      ['Why does TypeScript not forget the narrowing at each function call?', 'Then you would have to check again after every line. It chose convenience, and so you need the `const` copy.'],
      ['May the discriminant be a number or a boolean?', 'Yes, any literal type. Texts are the easiest to read.'],
      ['What does `asserts x is T` do?', 'The function throws if the check fails. After the call, TypeScript treats `x` as `T` without an `if`.'],
      ['Why return errors and not throw them?', 'The type of a function does not show what it throws. In a result union the failure is visible, and the caller must check `ok` first. I do this for expected failures.']
    ],
    quiz: [
      ['What is narrowing?', 'After a check, fewer types are possible.'],
      ['Which check do you use for `string | number`?', '`typeof value === \'string\'`'],
      ['What is wrong with `if (stock)`?', '0 is treated as if it were missing.'],
      ['What is a discriminant?', 'A field with a fixed text that tells which case it is.'],
      ['What does `satisfies never` do?', 'It reports an error if a case has not been dealt with.'],
      ['What does `x is Product` mean?', 'If the function returns `true`, `x` is a `Product`.'],
      ['Which type does `error` have in a `catch`?', '`unknown`, with strict settings. Anything can be thrown.']
    ],
    takeaways: [
      'Check, and TypeScript thinks along.',
      '`!== undefined` instead of `if (x)`.',
      'Write down the cases, each with its own fields.',
      'End every `switch` with `satisfies never`.',
      'Copy into a `const`, then check.'
    ],
    figures: [
      {
        id: 'cases', viewBox: '0 0 360 180', title: 'Cases instead of optional fields',
        desc: 'Left: one box with three fields, of which any combination is allowed. Right: three boxes, one per case with its own fields.',
        caption: 'Right, a mixture cannot even be written down.',
        svg: `${T(8, 18, 'optional fields', 'd-bold')}${B(8, 28, 140, 130, 'f-red', 'loading', 'data? error?')}${T(182, 18, 'cases', 'd-bold')}${B(182, 28, 170, 38, 'f-green', 'loading')}${B(182, 74, 170, 40, 'f-green', 'done', 'data')}${B(182, 122, 170, 40, 'f-green', 'error', 'message')}`
      }
    ],
    steppers: [
      {
        id: 'flow', viewBox: '0 0 360 200', title: 'TypeScript reads along',
        desc: 'At the beginning string, number, null. After the null check string and number. After the number check only string.',
        svg: frames([
          ['At the beginning, all three are possible.', `${B(8, 10, 104, 40, 'f-blue', 'string')}${B(128, 10, 104, 40, 'f-blue', 'number')}${B(248, 10, 104, 40, 'f-blue', 'null')}${T(8, 90, 'value: string | number | null', 'd-text')}`],
          ['if (value === null) return: from here on, null is gone.', `${B(8, 10, 104, 40, 'f-blue', 'string')}${B(128, 10, 104, 40, 'f-blue', 'number')}${B(248, 10, 104, 40, 'f-grey d-dash', 'null')}${T(8, 90, 'if (value === null) return', 'd-text')}${T(8, 116, 'value: string | number', 'd-bold')}`],
          ['The same with number. Only string is left.', `${B(8, 10, 104, 40, 'f-green', 'string')}${B(128, 10, 104, 40, 'f-grey d-dash', 'number')}${B(248, 10, 104, 40, 'f-grey d-dash', 'null')}${T(8, 90, "if (typeof value === 'number') return", 'd-text')}${T(8, 116, 'value: string', 'd-bold')}`],
          ['Now value.toUpperCase() is allowed.', `${B(8, 10, 104, 40, 'f-green', 'string')}${B(128, 10, 104, 40, 'f-grey d-dash', 'number')}${B(248, 10, 104, 40, 'f-grey d-dash', 'null')}${T(8, 90, 'value.toUpperCase()', 'd-bold')}${T(8, 116, 'no error', 'd-text')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Optional fields: what is allowed?',
        intro: 'Tick the fields. With optional fields, everything is allowed. Does it make sense?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="os-l"> loading</label><label><input type="checkbox" class="os-d"> data</label><label><input type="checkbox" class="os-e"> error</label></div><div class="demo-stage"><p>As one type with optional fields: <b>allowed</b></p><p>As a union of three cases: <b class="os-u"></b></p></div><p class="demo-readout os-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = ['.os-l', '.os-d', '.os-e'].filter(s => $(s).checked).length; G.put($('.os-u'), n === 1 ? 'allowed' : 'error in the editor'); G.put($('.os-r'), n === 1 ? 'A clear case. The page knows what to show.' : n === 0 ? 'Nothing at all. What should the page show?' : 'Several at once. Should it show the data, the error or the loading text?'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Three switches give 8 combinations. Only 3 of them make sense.'
      },
      {
        title: 'A new case is added',
        intro: 'Someone adds the case "empty" to the type. What happens in the switch?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="nc-a"> the type has a new case "empty"</label><label>default <select class="nc-d"><option value="s">return an empty text</option><option value="n">satisfies never</option></select></label></div><div class="demo-stage"><p>Editor: <b class="nc-e"></b></p><p>Page with "empty": <b class="nc-p"></b></p></div><p class="demo-readout nc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = $('.nc-a').checked, n = $('.nc-d').value === 'n'; G.put($('.nc-e'), a && n ? "Type '{ status: \"empty\" }' does not satisfy the expected type 'never'." : 'no error'); G.put($('.nc-p'), !a ? 'does not exist yet' : n ? 'is not released, because the build stops' : 'shows nothing'); G.put($('.nc-r'), a && !n ? 'Nobody notices anything until a user complains.' : a ? 'The compiler shows every place that must be extended.' : 'All three cases are dealt with.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'An error in the editor is a present: it comes before the release.'
      }
    ],
    prereqs: [['unknown', '`unknown` and `never`'], ['ts-basics', 'unions and literal types'], ['refactor-form-usereducer', 'actions with a `type`']],
    related: ['unknown', 'ts-types-from-values', 'ts-generics-utility', 'refactor-form-usereducer', 'ts-basics'],
    staff: [
      'Release receivers that can deal with unknown kinds before the sender that creates them.',
      'Agree on one name for the discriminant and one helper for the impossible case.',
      'Run `tsc --noEmit` in the pipeline, because test runners remove types without checking them.',
      'Use a common interface, and not a union, if outsiders are to add kinds.'
    ],
    sources: [
      ['TypeScript Handbook: Narrowing', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'],
      ['TypeScript 5.5: Inferred type predicates, constant indexed accesses', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html'],
      ['TypeScript 5.4: Narrowing in closures after the last assignment', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html'],
      ['TypeScript 4.6: Destructured discriminated unions', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html'],
      ['TypeScript 3.7: Assertion functions', 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html'],
      ['TypeScript issue 9998: Trade-offs in control flow analysis', 'https://github.com/microsoft/TypeScript/issues/9998'],
      ['Vitest: Testing types', 'https://vitest.dev/guide/testing-types'],
      ['typescript-eslint: switch-exhaustiveness-check', 'https://typescript-eslint.io/rules/switch-exhaustiveness-check/']
    ],
    portal: {
      good: ['Model situations as a discriminated union with a literal `status`, end each `switch` with `satisfies never` plus a `throw`, and parse `unknown` data at the border.', 'A type guard is believed without a check, `if (x)` loses `0` and `\'\'`, and narrowing of a property survives a call that changes it: check a `const` copy.'],
      code: { lang: 'ts', tags: ['typescript', 'narrowing', 'unions'], src: "type State =\n  | { status: 'loading' }\n  | { status: 'done'; data: string[] }\n  | { status: 'error'; message: string };\n\nfunction text(state: State): string {\n  switch (state.status) {\n    case 'loading': return 'Loading…';\n    case 'done': return state.data.length + ' products';\n    case 'error': return state.message;\n    default:\n      state satisfies never;      // error if a case is missing\n      throw new Error('Unknown state');\n  }\n}" }
    }
  });
})();
