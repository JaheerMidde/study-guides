(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the check being made, the type before and after it.
  const fr = (check, before, after, note, k = 'd-dim', c = 'f-green') => `${T(360, 24, check, 'd-mono d-mid')}
    ${B(16, 48, 320, 80, 'f-yellow', [before, M], ['before', S])}${A('M340 88 H380', c === 'f-red' ? '-bad' : '-good')}${B(384, 48, 320, 80, c, [after, M], ['after', S])}${T(360, 170, note, k + ' d-mid')}`;

  registerGuide('unknown', {
    schema: 2,
    id: 'unknown', track: 'ts', order: 1, level: 'Easy',
    title: 'What is the difference between any, unknown and never?',
    concepts: ['typescript', 'types', 'any', 'unknown', 'never', 'type safety'],
    verified: '2026-12-24',
    goal: 'A beekeeper collects readings from sensors in his hives. One sensor is updated and starts to send the temperature as text. The program still compiles without one complaint, and it crashes at night. You will know which word in TypeScript allowed this, what `unknown` would have done, where `never` fits in, and a rule for choosing between them in daily work.',
    question: ['What is the difference between `any`, `unknown` and `never`?'],
    ask: [
      'What does `any` switch off, and how does it **spread**?',
      'Why is `unknown` safer for data from outside, and how do you **narrow** it?',
      'Where does `never` appear, and how does it check that you handled **every case**?',
      'Which of these types can be **assigned** to which?'
    ],
    plain: 'Three special types. One stops checking, one demands a check first, and one means there is no value at all.',
    expects: [
      'That you say `any` turns **checking off** and that this spreads to other values.',
      'That you use `unknown` for **outside data** and check it before using it.',
      'That you know a type guard is a **promise** the compiler does not check.',
      'That you can show an **exhaustive check** with `never`.',
      'That you can tell `void`, `undefined` and `never` apart.'
    ],
    words: [
      ['Type', 'A description of which values are allowed, such as `number`.'],
      ['Compiler', 'The program, `tsc`, that checks your types and writes JavaScript.'],
      ['Type check', 'Looking for mistakes before the program runs.'],
      ['Run time', 'When the program runs. Types are gone by then.'],
      ['any', 'A type that turns checking off for a value.'],
      ['unknown', 'A type for a value you know nothing about yet.'],
      ['never', 'A type with no values at all.'],
      ['Narrowing', 'Using a check in your code so TypeScript can tell a more exact type.'],
      ['Type guard', 'A function whose return type says `value is Something`.'],
      ['Union', 'A type that is one of several, written with `|`.'],
      ['Discriminated union', 'A union of objects that each carry a different label, such as `kind`.'],
      ['Assignable', 'A value of one type may be put into a variable of another.'],
      ['Implicit any', 'An `any` that appears because no type was written and none could be worked out.'],
      ['Lint rule', 'A check by a second tool, ESLint, about how code is written.']
    ],
    prereqs: [['ts-basics', 'types, unions and narrowing'], ['js-objects-arrays', 'objects, arrays and JSON']],
    analogy: {
      title: 'the sealed jar at the honey stall',
      paras: [
        'A beekeeper gets jars from other people. A jar with no label could hold honey, syrup or glue. Calling it `any` is like pouring it into the tea without looking. It may be fine, and nobody will stop you, until the day it is glue.',
        '`unknown` is the same jar with a rule: open it, smell it, then use it. You may carry it about, but not eat from it before you have looked. `never` is different. It is the shelf label for a jar that cannot exist. If something lands on that shelf, somebody has made a mistake, and you want to hear about it at once.'
      ]
    },
    figures: [
      {
        id: 'spread', viewBox: '0 0 720 232', title: 'How any spreads',
        desc: 'JSON.parse returns a value of type any. Reading a property of it gives any. Putting that into a list gives a list of any. Adding one to it gives any. At each step nothing is checked.',
        caption: 'One `any` at the door makes **everything derived from it** unchecked too.',
        svg: `${B(16, 30, 200, 60, 'f-red', ['JSON.parse(text)', M], ['any', S])}${A('M220 60 H256', '-bad')}${B(260, 30, 200, 60, 'f-red', ['reading.temp', M], ['any', S])}${A('M464 60 H500', '-bad')}${B(504, 30, 200, 60, 'f-red', ['[temp]', M], ['any[]', S])}
          ${A('M360 94 V128', '-bad')}${B(260, 132, 200, 60, 'f-red', ['temp + 1', M], ['any', S])}${T(360, 220, 'no error anywhere, also for a spelling mistake', 'd-bad d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 300', title: 'The order of the types',
        desc: 'unknown at the top: every value can go into it. Below it the ordinary types such as string, number and objects. never at the bottom: it can go into anything, and nothing can go into it except never. any stands to one side and breaks the order: it goes in and out of almost everything.',
        caption: '`unknown` takes **everything**, `never` takes **nothing**, and `any` ignores the order.',
        svg: `${B(180, 16, 280, 52, 'f-blue', ['unknown', 'd-bold'], ['every value fits in', S])}${B(60, 124, 150, 52, 'f-grey', ['string', M])}${B(245, 124, 150, 52, 'f-grey', ['number', M])}${B(430, 124, 150, 52, 'f-grey', ['{ temp }', M])}${B(180, 232, 280, 52, 'f-green', ['never', 'd-bold'], ['no value fits in', S])}
          ${A('M135 120 L270 72', '-good')}${A('M320 120 V72', '-good')}${A('M505 120 L370 72', '-good')}${A('M270 228 L135 180', '-good')}${A('M320 228 V180', '-good')}${A('M370 228 L505 180', '-good')}
          <rect class="f-red" x="604" y="96" width="106" height="108" rx="8"/>${T(657, 132, 'any', 'd-bold d-mid')}${T(657, 156, 'in and out', 'd-small d-mid')}${T(657, 172, 'of the rest', 'd-small d-mid')}`
      },
      {
        id: 'door', viewBox: '0 0 720 220', title: 'Check at the door',
        desc: 'Sensor messages arrive as text. JSON.parse gives a value that is kept as unknown. A check, isReading, either returns a Reading or throws an error. Only checked readings reach the rest of the program.',
        caption: 'Outside data gets **one check**, at one place. The rest of the program trusts it.',
        svg: `${B(16, 60, 140, 70, 'f-grey', ['sensor', 'd-bold'], ['text', S])}${A('M160 95 H196')}${B(200, 60, 150, 70, 'f-yellow', ['unknown', M], ['not yet used', S])}${A('M354 95 H390')}${B(394, 60, 150, 70, 'f-blue', ['isReading', M], ['the check', S])}${A('M548 95 H584', '-good')}${B(588, 60, 116, 70, 'f-green', ['Reading', M], ['safe', S])}
          ${A('M469 134 V166', '-bad')}${B(360, 170, 218, 38, 'f-red', ['error: not a reading', 'd-small'])}`
      },
      {
        id: 'guard', viewBox: '0 0 720 232', title: 'A type guard is your promise',
        desc: 'Left: a guard that checks only typeof x equals object but claims x is a Reading. The compiler believes it and the program crashes. Right: a guard that checks every field. The claim is true.',
        caption: 'The compiler **does not verify** the body of a type guard. A lazy one is as dangerous as `any`.',
        svg: `${T(180, 24, 'lazy check', 'd-bad d-mid d-bold')}${T(540, 24, 'full check', 'd-good d-mid d-bold')}
          ${B(16, 40, 328, 52, 'f-red', ["typeof x === 'object'", M])}${B(376, 40, 328, 52, 'f-green', ['object, not null, fields', M])}${A('M180 96 V128', '-bad')}${A('M540 96 V128', '-good')}${B(16, 132, 328, 44, 'f-red', ['claims: x is Reading', M])}${B(376, 132, 328, 44, 'f-green', ['claims: x is Reading', M])}
          ${T(180, 212, 'crashes on { hive: "Rowan" }', 'd-bad d-mid')}${T(540, 212, 'rejects it with a message', 'd-good d-mid')}`
      },
      {
        id: 'exhaust', viewBox: '0 0 720 250', title: 'never at the end of a switch',
        desc: 'An alert can be cold, light or silent. Each case removes one member, so in the default branch nothing is left and its type is never. If a new member swarm is added and not handled, it reaches the default branch and the compiler reports an error.',
        caption: 'Forget a case and the **compiler tells you**, at the line that expects nothing.',
        svg: `${['cold', 'light', 'silent'].map((k, i) => B(16 + i * 150, 30, 130, 46, 'f-blue', [k, M]) + A(`M${81 + i * 150} 80 V112`, '-good') + B(16 + i * 150, 116, 130, 40, 'f-green', ['handled', 'd-small'])).join('')}
          ${B(466, 30, 130, 46, 'f-orange', ['swarm', M])}${A('M531 80 V180', '-bad')}${B(380, 184, 300, 50, 'f-red', ['const rest: never = alert', M])}${T(624, 58, 'new', 'd-warn')}${T(200, 214, 'default: nothing should be left', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'narrow', viewBox: '0 0 720 190', title: 'Narrowing one message, step by step',
      desc: 'Seven frames. The value starts as unknown. typeof object narrows it to object or null. Not null narrows to object. The in check adds a property temp of type unknown. typeof number narrows temp to number. Then hive and weight are checked the same way. The last frame shows that the Rowan message with temp as text fails.',
      svg: `<g class="step-frame" data-caption="Step 1: after JSON.parse the value is kept as unknown. You may not read anything from it yet.">${fr('const value: unknown = JSON.parse(text)', 'any', 'unknown', 'no property may be read', 'd-warn', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 2: typeof value === 'object' is true for objects, and also for null. So the type is now object or null.">${fr("typeof value === 'object'", 'unknown', 'object | null', 'null is still possible')}</g>
        <g class="step-frame" data-caption="Step 3: value !== null removes null. What remains is an object.">${fr('value !== null', 'object | null', 'object', 'but we know nothing about its fields')}</g>
        <g class="step-frame" data-caption="Step 4: 'temp' in value proves that the property exists. Its type is still unknown.">${fr("'temp' in value", 'object', 'value.temp: unknown', 'the field exists, its kind is not known')}</g>
        <g class="step-frame" data-caption="Step 5: typeof value.temp === 'number' narrows that field to number. Now toFixed is allowed.">${fr("typeof value.temp === 'number'", 'value.temp: unknown', 'value.temp: number', 'now the field is safe to use', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the same checks run for hive (a string) and weight (a number). After all of them, the guard may say: value is Reading.">${fr('return ... for every field', 'partly checked', 'Reading', 'the promise is now true', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the Rowan sensor sends temp as the text 33.2. The typeof check is false, the guard returns false and the program says: not a reading.">${fr('typeof value.temp === \'number\'', 'temp: "33.2"', 'false: error', 'a bad message stops at the door', 'd-bad', 'f-red')}</g>`
    }],
    bigPicture: [
      'TypeScript checks your code **before** it runs, and it can only check what it knows. Data that comes from outside, such as a sensor message, is something it cannot know. These three types are three answers to "what do we do about it, and what if nothing is possible?".',
      { figure: 'order' },
      'The story: a beekeeper has hives called **Linden**, **Clover** and **Rowan**. Each sensor sends a message with the hive name, the temperature in °C and the weight in kg. Linden reports 35.1 °C and 41.5 kg. After an update, Rowan sends its temperature as the **text** "33.2" with 38.5 kg. He wants an alarm when a hive is below 34 °C.',
      'The guide `web/ts-basics` introduces types and unions with a pottery studio. Here we go deeper on these three types. Compiler messages are quoted from TypeScript 7.1.2, where `strict` is on by default.'
    ],
    stepsIntro: ['We start with the dangerous one, make it safe with `unknown`, then meet `never`.'],
    steps: [
      {
        title: 'see what any switches off',
        body: [
          'Normally TypeScript compares what you write with the type it knows. If `temp` is a `number`, then `temp.toUpperCase()` is refused, because numbers have no such method. With `any`, that comparison is simply skipped.',
          'A value of type `any` may be used in **any way at all**. You can read any property, call it, add to it or store it in a `number`. TypeScript says nothing.',
          '`const reading = JSON.parse(text);` gives `reading` the type `any`. So `reading.temp.toFixed(1)` compiles, and so does `reading.wieght`, spelled wrongly. For Linden it prints `35.1`. For Rowan, `temp` is text, text has no `toFixed`, and the program stops with `TypeError: temp.toFixed is not a function`. The compiler had no chance to warn you.',
          'Notice the order in the first walk: Linden works, the misspelt weight silently prints `undefined`, and only then Rowan crashes. A program can be wrong long before it breaks.',
          'Read `any` as "I promise, do not check". The compiler cannot test that promise.',
          'Think of what you give up. Spelling mistakes are not found. Wrong argument types are not found. The editor can no longer suggest property names, because it does not know them. Renaming a field with the editor will miss the places that go through `any`. All of this happens quietly.',
          '`any` also works as a target. A function with a parameter `(value: any)` accepts everything, and inside it nothing is checked either. In our program such a function could take the Rowan text where a number was meant, and the first sign would be a crash or a strange result much later.'
        ]
      },
      {
        title: 'watch any spread and find where it comes from',
        body: [
          'What you get from an `any` is also `any`. The property `reading.temp` is `any`, a list of it is `any[]`, and `temp + 1` is `any`. An error type would be noisy. `any` is silent, so the unchecked area grows without a sign.',
          { figure: 'spread' },
          'It is rarely written by hand. It comes in through doors you did not notice.',
          { table: { title: 'Where any comes from', head: ['Source', 'What you get'], rows: [['`JSON.parse(text)`', '`any`'], ['`await response.json()` in browser code', '`any`'], ['A parameter with no type', 'implicit `any`, an error when `strict` is on'], ['A package without types', 'an error when `strict` is on; `any` without it'], ['A callback in `.catch(...)` on a promise', '`any`'], ['A written `: any` or `as any`', 'your own choice']] } },
          'Two of these have messages worth knowing. A parameter without a type gives `Parameter \'v\' implicitly has an \'any\' type.` A package without type files gives `Could not find a declaration file for module \'beescale\'.` followed by the reason `implicitly has an \'any\' type.`',
          'One surprise: in a project that uses only the Node.js types, `response.json()` returns `Promise<unknown>`, while the browser types give `Promise<any>`. Check which one you have by hovering over it.',
          'When you meet an `any` you did not write, do not spread it further. Give it a safe type at the line where it appears: `const data: unknown = await response.json();`. That one word stops the spread, and every later use has to be proven.'
        ]
      },
      {
        title: 'use unknown to force a check',
        body: [
          'Write `const value: unknown = JSON.parse(text);` and everything changes. You can still keep the value, pass it on and compare it. But you may not **use** it. Reading `value.temp` gives `\'value\' is of type \'unknown\'.` and putting it into a `number` gives `Type \'unknown\' is not assignable to type \'number\'.`',
          'So `unknown` means "there is something here, look before you touch it". It costs a few lines, and in return the compiler guards you.',
          'There are a few things you may still do without a check. You can compare the value with `===`, use `typeof` on it, pass it to a function that accepts `unknown`, or store it in a list declared as `unknown[]`. Nothing here depends on what the value is, so nothing can go wrong.',
          'A function that accepts input from anywhere should use `unknown` for its parameter, as `isReading` does. Every caller can pass anything, and the function must look before it uses it.',
          'Narrowing works step by step. Each check removes possibilities, and TypeScript remembers them inside that branch only. After `if (typeof value === \'object\' && value !== null)` you have an `object`, and `value.temp` is still refused with `Property \'temp\' does not exist on type \'object\'.` You first have to prove the property exists.',
          'Narrow it with ordinary checks. `typeof value === \'number\'` gives a number. `\'temp\' in value` proves a property exists. `Array.isArray(value)` proves a list, but note that it gives `any[]`, so each item is unchecked again. Store items as `unknown` before you use them.',
          { stepper: 'narrow' }
        ]
      },
      {
        title: 'collect the checks in a type guard',
        body: [
          'Many checks in one place become a function with a special return type: `function isReading(value: unknown): value is Reading`. After `if (isReading(value))`, TypeScript treats `value` as a `Reading` there.',
          'Keep one thing in mind. The compiler **does not check the body** against the claim. A guard that only tests `typeof value === \'object\'` compiles, and then `value.temp.toFixed(1)` throws `Cannot read properties of undefined (reading \'toFixed\')` for a message without `temp`.',
          { figure: 'guard' },
          'Read the guard in the walk line by line. It first asks for an object, then removes `null`, then asks for each of the three fields in turn and for the kind of each. The `&&` operator stops at the first check that is false, so later checks only run when earlier ones passed.',
          'So write guards carefully and test them with bad input. For larger data, a schema library such as Zod writes the check and the type together, which the guide `ts/ts-branded-zod` covers. An `as Reading` assertion is weaker still: it checks nothing at all.',
          'An assertion with `as` is a way of saying "trust me". It changes only what the compiler believes; the value at run time is the same. TypeScript refuses a few obvious cases, such as `5 as string`, but `value as Reading` on an `unknown` is always accepted. Use a guard instead, and keep `as` for cases where you know something the compiler cannot.',
          { figure: 'door' }
        ]
      },
      {
        title: 'handle errors in catch as unknown',
        body: [
          'In JavaScript you can `throw` anything: an error, a string, a number. So under `strict` the variable in `catch (error)` is `unknown`. Writing `error.message` straight away gives `\'error\' is of type \'unknown\'.`',
          'Check first: `if (error instanceof Error) console.log(error.message); else console.log(String(error));`. You may write `catch (e: any)` or `catch (e: unknown)`, and nothing else: `catch (e: Error)` is refused with `Catch clause variable type annotation must be \'any\' or \'unknown\' if specified.`',
          'In our program the message for a bad Rowan reading comes from `throw new Error(...)`, so it is an `Error`. But code you call might throw a string. The check costs one line and covers both, and the log is never just `undefined`.',
          'A callback in `promise.catch(...)` is different. Its parameter is `any`, so write `(e: unknown)` yourself.'
        ]
      },
      {
        title: 'understand never, the type with no values',
        body: [
          'No value has the type `never`. That sounds useless, but it describes places the program cannot reach.',
          'Compare it with `unknown`. An `unknown` variable could hold any of millions of values. A `never` variable could hold none, so a piece of code that has one in its hands can never actually run. When TypeScript shows `never` where you did not expect it, it is telling you that your types leave no possible value, which usually means a mistake in an earlier line.',
          'A function that **never returns**, because it always throws or loops for ever, can say so: `function fail(message: string): never`. After a call to it, TypeScript knows the code below does not run. An arrow function that only throws gets `never` on its own; a `function` declaration without a written type gets `void`, so write it.',
          'It also appears when nothing fits. `string & number` is `never`, because no value is both, so `const n: string & number = 1;` gives `Type \'1\' is not assignable to type \'never\'.` A filtered union can end up `never`, and a `never` member disappears from a union: `never | string` is just `string`.',
          'The most useful place is the end of a `switch`. Each case removes one member of a union. In `default` nothing should remain, so `const rest: never = alert;` compiles. Add a fourth kind, `swarm`, and forget its case, and you get `Type \'{ kind: "swarm"; }\' is not assignable to type \'never\'.`',
          'This is why the members of `Alert` each carry a `kind`. Such a union is called **discriminated**, and the `switch` on `kind` lets TypeScript narrow step by step: after the `cold` case there are two members left, after `light` one, and after `silent` none.',
          { figure: 'exhaust' }
        ]
      },
      {
        title: 'know which type goes into which',
        body: [
          'This table was produced by compiling one assignment for each box, with TypeScript 7.1.2 and `strict` on. Read a row as "a value of this type" and a column as "into a variable of that type".',
          { table: { title: 'May the row type be assigned to the column type?', head: ['from \\ to', '`string`', '`unknown`', '`any`', '`never`', '`void`'], rows: [['`string`', 'yes', 'yes', 'yes', 'no', 'no'], ['`unknown`', 'no', 'yes', 'yes', 'no', 'no'], ['`any`', 'yes', 'yes', 'yes', 'no', 'yes'], ['`never`', 'yes', 'yes', 'yes', 'yes', 'yes'], ['`undefined`', 'no', 'yes', 'yes', 'no', 'yes']] } },
          'Read three things from it. `unknown` can go only into `unknown` or `any`. `never` can go anywhere, but into `never` only `never` goes. And `any` goes almost everywhere, which is why it can carry text into a `number` variable. The one exception is that `any` cannot go into `never`.',
          'Two other types are sometimes mistaken for `unknown`. `{}` accepts a string or a number, but not `null` or `undefined`, and `unknown` cannot be assigned to it. `object` accepts arrays and objects but not strings or numbers. When you mean "anything at all", write `unknown`.',
          'In unions and intersections the same order shows: `unknown | string` is `unknown`, `unknown & string` is `string`, `never & string` is `never`, and `any | string` is `any`.',
          '**void, undefined and never** differ too. `undefined` is a real value. `void` is the return type of a function whose result you should not use, so `const y: undefined = x;` fails when `x` came from a `void` function. `never` means the function does not come back at all.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A rule for daily work' },
      { ordered: ['Data from outside (network, files, storage, forms): start with `unknown`.', 'Check once, at the edge, and hand on a real type.', 'Do not write `any`. If a library forces it, keep it in one small function and give it a type there.', 'End a `switch` over a union with a `never` check.', 'Turn on lint rules so new `any` is noticed.'] },
      { table: { title: 'Lint rules in typescript-eslint', head: ['Rule', 'What it reports'], rows: [['`no-explicit-any`', 'a written `any`'], ['`no-unsafe-assignment`, `no-unsafe-member-access`, `no-unsafe-call`, `no-unsafe-return`, `no-unsafe-argument`', 'an `any` being used'], ['`use-unknown-in-catch-callback-variable`', 'a `.catch` callback that is not `unknown`, in the strict set']] } },
      'The `no-unsafe` rules need type information, so use `tseslint.configs.recommendedTypeChecked`. Linters need TypeScript below 6.1 at the moment, because typescript-eslint 8.77.0 asks for that, so they may not work next to TypeScript 7.'
    ],
    staffIntro: 'A stronger answer adds four points about how a team keeps types honest.',
    staffPoints: [
      { title: 'Guard the edges, not the middle', body: [
        'Types cannot protect you from data you did not check. Put validation where data enters, and make the inside strict.',
        'In the beehive program the edge is the one function `read`. Everything after it receives a `Reading` and needs no more checks. If a second source of data appears, such as a file from an old sensor, it gets its own check and returns the same type.',
        { callout: { kind: 'staff', paras: ['Ask in review: where does this value come from, and who proved its shape?'] } }
      ] },
      { title: 'Treat any as a debt with a date', body: [
        'When migrating JavaScript, `any` is sometimes practical. Count it, forbid new ones with lint, and remove them file by file.',
        'Prefer `unknown` even in temporary code, since it forces you to think.',
        'A rule that only applies to new code is easy to agree on. A rule that demands rewriting everything today is usually switched off again.'
      ] },
      { title: 'Keep checks and types together', body: [
        { callout: { kind: 'warn', paras: ['A hand-written guard can drift when the type gains a field. A schema that produces both cannot drift.'] } },
        'For a few fields a guard is fine; test it with wrong input.'
      ] },
      { title: 'Know your settings and versions', body: [
        { callout: { kind: 'version', paras: ['Checked with TypeScript 7.1.2. With `strict` off, `catch` variables are `any` and missing parameter types are not reported.'] } }
      ] }
    ],
    walks: [
      { label: 'any-readings.ts: compiles, then crashes', lang: 'ts', code: `// any-readings.ts: compiles without one error, and fails when it runs
const messages = [
  '{"hive":"Linden","temp":35.1,"weight":41.5}',
  '{"hive":"Rowan","temp":"33.2","weight":38.5}'
];

for (const text of messages) {
  const reading = JSON.parse(text);          // any
  const temp = reading.temp;                 // any again
  console.log(reading.hive, temp.toFixed(1), reading.wieght);
}`,
        notes: [
          'It compiles with no error. Run with Node.js, it prints `Linden 35.1 undefined` and then `TypeError: temp.toFixed is not a function`.',
          'The `undefined` comes from the spelling mistake `wieght`.'
        ] },
      { label: 'unknown-readings.ts: check, then use', lang: 'ts', code: `// unknown-readings.ts: nothing is used before it has been checked
type Reading = { hive: string; temp: number; weight: number };

function isReading(value: unknown): value is Reading {
  return typeof value === 'object' && value !== null
    && 'hive' in value && typeof value.hive === 'string'
    && 'temp' in value && typeof value.temp === 'number'
    && 'weight' in value && typeof value.weight === 'number';
}

function read(text: string): Reading {
  const value: unknown = JSON.parse(text);
  if (!isReading(value)) throw new Error('not a reading: ' + text);
  return value;
}

for (const text of [
  '{"hive":"Linden","temp":35.1,"weight":41.5}',
  '{"hive":"Rowan","temp":"33.2","weight":38.5}'
]) {
  try {
    const r = read(text);
    console.log(r.hive, r.temp.toFixed(1), r.weight);
  } catch (error) {                          // error is unknown
    console.log(error instanceof Error ? error.message : String(error));
  }
}`,
        notes: [
          'Output: `Linden 35.1 41.5`, then `not a reading: {"hive":"Rowan","temp":"33.2","weight":38.5}`.',
          'The `catch` checks `instanceof Error` before reading `message`.'
        ] },
      { label: 'alerts.ts: every kind handled', lang: 'ts', code: `// alerts.ts: never proves that every kind of alert is handled
type Alert =
  | { kind: 'cold'; temp: number }
  | { kind: 'light'; weight: number }
  | { kind: 'silent' };

function fail(message: string): never {
  throw new Error(message);
}

function describe(alert: Alert): string {
  switch (alert.kind) {
    case 'cold':
      return \`too cold: \${alert.temp} °C\`;
    case 'light':
      return \`low on food: \${alert.weight} kg\`;
    case 'silent':
      return 'no signal';
    default: {
      const rest: never = alert;             // nothing should be left
      return fail('unknown alert ' + JSON.stringify(rest));
    }
  }
}

console.log(describe({ kind: 'cold', temp: 33.2 }));
console.log(describe({ kind: 'light', weight: 24.5 }));
console.log(describe({ kind: 'silent' }));`,
        notes: [
          'It prints `too cold: 33.2 °C`, `low on food: 24.5 kg` and `no signal`.',
          '`fail` returns `never`, so TypeScript accepts that this branch produces no `string`.',
          'Add `| { kind: \'swarm\' }` to `Alert` without a case and the compiler reports the line with `rest`.'
        ] },
      { label: 'eslint.config.mjs: stop any spreading', lang: 'js',
        code: `// eslint.config.mjs: rules that stop any from spreading
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } }
);`,
        notes: [
          'Run with `npx eslint` on `any-readings.ts`, using ESLint 9 and TypeScript 5.9, it reported 7 problems, such as `Unsafe member access .wieght on an \`any\` value`.',
          'None of them is a type error. The linter sees what the compiler was told to ignore.'
        ] }
    ],
    demos: [
      {
        title: 'What may you do with the temperature?',
        intro: 'The Rowan sensor sent the text "33.2". Choose the type of `temp` and what you do with it. The messages are the real compiler messages.',
        markup: `<div class="demo-controls"><label>temp has type <select class="ty-type"><option value="any">any</option><option value="unknown">unknown</option><option value="narrowed">unknown, after typeof check</option></select></label><label>You write <select class="ty-op"><option value="fix">temp.toFixed(1)</option><option value="assign">const n: number = temp</option><option value="pass">const u: unknown = temp</option></select></label></div>
          <div class="demo-stage"><p class="ty-compile"></p><p class="ty-run"></p></div><p class="demo-readout ty-read" aria-live="polite"></p>`,
        css: '.ty-compile,.ty-run{margin:0 0 .4em;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const t = $('.ty-type').value, o = $('.ty-op').value;
            let compile = 'compiles', run = 'runs fine', text = 'Nothing goes wrong: keeping or passing a value is always allowed.';
            if (t === 'any' && o === 'fix') { run = 'TypeError: temp.toFixed is not a function'; text = 'No warning, then a crash. any turned the check off.'; }
            else if (t === 'any' && o === 'assign') { run = 'n holds the text "33.2"'; text = 'A variable typed number now holds text. The mistake travels on.'; }
            else if (t === 'unknown' && o === 'fix') { compile = "'temp' is of type 'unknown'."; run = 'not run: fix the error first'; text = 'The compiler stops you before the program runs.'; }
            else if (t === 'unknown' && o === 'assign') { compile = "Type 'unknown' is not assignable to type 'number'."; run = 'not run: fix the error first'; text = 'unknown cannot be put into a number.'; }
            else if (t === 'narrowed' && o !== 'pass') { run = 'the branch is skipped, because temp is text'; text = 'Inside if (typeof temp === "number") the type is number, and Rowan never gets in.'; }
            G.put($('.ty-compile'), 'Compiler: ' + compile); G.put($('.ty-run'), 'At run time: ' + run); G.put($('.ty-read'), text);
          }
          ['.ty-type', '.ty-op'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'With `any`, `toFixed` crashes and the assignment silently puts text into a number variable. With `unknown` the first two are compile errors. After a `typeof` check, the code compiles and the Rowan text simply skips the branch. Passing on to `unknown` works with all three.'
      },
      {
        title: 'Run the guard on a message',
        intro: 'Pick a message. The demo runs the same checks as `isReading`, in order, and stops at the first one that is false.',
        markup: `<div class="demo-controls"><label>Message <select class="gd-msg"><option value='{"hive":"Linden","temp":35.1,"weight":41.5}'>Linden</option><option value='{"hive":"Rowan","temp":"33.2","weight":38.5}'>Rowan (text temperature)</option><option value='{"hive":"Clover","temp":34.6}'>Clover, no weight</option><option value="null">null</option><option value="[1,2]">a list</option></select></label></div>
          <div class="demo-stage"><p class="gd-text"></p><ol class="gd-steps"></ol></div><p class="demo-readout gd-read" aria-live="polite"></p>`,
        css: '.gd-text{margin:0;font-family:ui-monospace,Menlo,monospace}.gd-steps .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .gd-steps .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const checks = [['it is an object', v => typeof v === 'object'], ['it is not null', v => v !== null], ['hive is a string', v => 'hive' in v && typeof v.hive === 'string'], ['temp is a number', v => 'temp' in v && typeof v.temp === 'number'], ['weight is a number', v => 'weight' in v && typeof v.weight === 'number']];
          function draw() {
            const text = $('.gd-msg').value, value = JSON.parse(text), rows = []; let failed = '';
            for (const [name, ok] of checks) {
              const pass = ok(value); rows.push(G.el('li', { class: pass ? null : 'is-bad' }, name + ': ' + (pass ? 'yes' : 'no')));
              if (!pass) { failed = name; break; }
            }
            G.put($('.gd-text'), text); G.put($('.gd-steps'), rows);
            G.put($('.gd-read'), failed ? 'Rejected. The check "' + failed + '" is false.' : 'Accepted as a Reading.');
          }
          $('.gd-msg').addEventListener('change', draw);
          draw();
        },
        read: 'Linden passes all five checks. Rowan stops at "temp is a number", Clover at "weight is a number", `null` at "it is not null", and the list at "hive is a string", because a list is an object too.'
      }
    ],
    mistakes: [
      { wrong: '`any` just means "I do not know the type yet".', right: 'It means "stop checking". For "I do not know yet", use `unknown`.' },
      { wrong: '`JSON.parse` returns the type I expect.', right: 'It returns `any`. Keep it `unknown` until you have checked it.' },
      { wrong: 'I write `as Reading` and the data is checked.', right: 'An assertion changes the type only. Nothing runs at run time.' },
      { wrong: 'A type guard is checked by the compiler.', right: 'The body is not compared with the claim. Test it yourself.' },
      { wrong: '`never` is the same as `void`.', right: '`void` returns, and its result should not be used. `never` does not return.' },
      { wrong: '`catch (e)` gives me an `Error`.', right: 'It is `unknown`, because anything can be thrown.' },
      { wrong: 'Types protect my program from bad data.', right: 'Types are removed before the program runs. Only your checks do that.' }
    ],
    say: [
      'any switches off type checking for a value, and it spreads to everything I take from it. It comes from JSON.parse, from some libraries and from missing types.',
      'unknown is the safe version. It accepts every value but lets me do nothing with it until I narrow it, with typeof, in, Array.isArray or a type guard.',
      'never is the type with no values. I see it in functions that always throw, in impossible intersections and in exhaustive switch checks.',
      'For outside data I start with unknown and check it once at the edge, and I forbid any with lint rules.'
    ],
    follow: [
      ['Why is `unknown` safer than `any`?', 'Both accept every value. `any` also lets you do anything with it, while `unknown` lets you do nothing until you have checked. The compiler then enforces the check for you.'],
      ['What does an exhaustive check protect you from?', 'From a new member being added to a union without handling it. The compiler points at the `never` line, which is much cheaper than finding it in production.'],
      ['Is a type guard as good as a schema library?', 'For a few fields it can be. The guard is your own promise, and it can get out of date when the type changes. A schema keeps the check and the type together.'],
      ['When is `any` acceptable?', 'In a short migration, or to wrap a library with bad types. Keep it in one place, give the result a proper type, and add a comment saying why.'],
      ['Why does `never` disappear from a union?', 'A union means one of the members. `never` has no values, so it adds nothing to the choice.']
    ],
    quiz: [
      ['`const a: any = "5"; const n: number = a;` Is there an error?', 'No. `n` holds text although it says `number`.'],
      ['`const u: unknown = 5; u.toFixed();`', 'Error: `\'u\' is of type \'unknown\'.` Check `typeof u === \'number\'` first.'],
      ['What is the type of `string & number`?', '`never`. No value is both.'],
      ['Can you assign `never` to `string`?', 'Yes. `never` fits everywhere, and there is no value to cause trouble.'],
      ['After `Array.isArray(value)` on an `unknown`, what is the type?', '`any[]`, so the items are unchecked. Treat each one as `unknown`.'],
      ['A guard returns `typeof x === \'object\'` but says `x is Reading`. Does it compile?', 'Yes. The compiler trusts the claim, so a missing field crashes later.'],
      ['`Alert` gets a new kind and you forgot its case. What do you see?', 'An error at the `never` line saying the new shape is not assignable to `never`.']
    ],
    takeaways: [
      '`any` turns checking off, and it spreads.',
      '`JSON.parse` and browser `response.json()` give `any`.',
      '`unknown` accepts everything and lets you use nothing until you check.',
      'A type guard is your promise; the compiler does not verify it.',
      'Treat errors in `catch` as `unknown`.',
      '`never` has no values and marks places that cannot be reached.',
      'A `never` check in a `switch` finds forgotten cases.',
      'Start outside data as `unknown` and check once at the edge.'
    ],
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
    portal: {
      good: [
        '`any` turns checking off and spreads; `unknown` must be narrowed before use; `never` has no values.',
        'Start outside data as `unknown`, check it once, and use `never` for exhaustive switches.'
      ],
      code: { lang: 'ts', tags: ['typescript', 'unknown', 'never'], src: "const value: unknown = JSON.parse(text);\nif (typeof value === 'number') value.toFixed(1);" }
    }
  });
})();
