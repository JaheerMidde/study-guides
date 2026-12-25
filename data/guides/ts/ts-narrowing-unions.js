(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', N = 'd-mono d-small', S = 'd-dim d-small', D = 'd-bold';
  // One stepper frame: the line of code, what the compiler believes, and what is really there.
  const fr = (code, name, k1, type, k2, value, note, kn = 'd-dim') => `${T(12, 26, code, M)}${T(12, 74, 'the compiler believes', D)}${B(210, 46, 498, 46, k1, [name + ': ' + type, M])}${T(12, 134, 'really there', D)}${B(210, 106, 498, 46, k2, [value, M])}${T(360, 186, note, kn + ' d-mid')}`;

  registerGuide('ts-narrowing-unions', {
    schema: 2,
    id: 'ts-narrowing-unions', track: 'ts', order: 2, level: 'Medium',
    title: 'Narrowing, discriminated unions and exhaustive checks',
    concepts: ['typescript', 'narrowing', 'unions', 'discriminated unions', 'type guards', 'exhaustive checks'],
    verified: '2026-12-25',
    goal: 'A museum is in a tower, and a screen beside the lift says what the lift is doing. One morning the screen shows "Moving to floor 7" while the lift stands still with an open door and a fault. The program had compiled without an error. By the end of this guide you will know how TypeScript follows your checks, how to describe data so that such a state cannot be written, how the compiler finds every place that a new case needs, what happens when the data is newer than your program, and in which places the compiler forgets what you have checked, or believes something that is no longer true.',
    question: ['How do narrowing, discriminated unions and exhaustive checks work in TypeScript?'],
    ask: [
      'Which checks **narrow** a type, and where is a truthiness check a trap?',
      'Why is a **discriminated union** better than an object with many optional fields?',
      'How do you make the compiler report **every place** that a new case needs?',
      'When is narrowing **lost**, and when is it kept although it is **wrong**?'
    ],
    plain: 'A value can have one of several shapes. How does the compiler find out which one you have in your hand, how do you describe the shapes well, and how do you make sure that nobody forgets one?',
    expects: [
      'That you explain narrowing as **following the control flow**, and not as a list of tricks.',
      'That you design types in which **impossible states** cannot be written.',
      'That you know several ways to an exhaustive check, and what each does **at run time**.',
      'That you say that a type guard is **believed**, in both of its branches.',
      'That you name cases in which narrowing is lost, and one in which it is **out of date**.'
    ],
    words: [
      ['Union', 'A type that allows one of several types, written with `|`.'],
      ['Member', 'One of the types in a union.'],
      ['Narrowing', 'After a check, the compiler works with a smaller type than the declared one.'],
      ['Control flow analysis', 'The compiler follows `if`, `return`, `switch` and assignments, and keeps a type for each place in the code.'],
      ['Truthiness check', 'A check such as `if (floor)`. It fails for `0`, `""`, `NaN`, `null`, `undefined` and `false`, among others.'],
      ['Discriminant', 'A field that all members have, with a different literal value in each, such as `kind`.'],
      ['Discriminated union', 'A union of objects with a discriminant.'],
      ['Impossible state', 'A combination of values that the program allows and that never makes sense.'],
      ['`never`', 'The type without values. It is what remains when every case has been dealt with.'],
      ['Exhaustive', 'Complete: every member of the union is handled.'],
      ['`satisfies`', 'Checks that a value fits a type, without changing the type of the value.'],
      ['Type predicate', 'The return type `m is Waiting`. The function answers yes or no, and the compiler narrows.'],
      ['Assertion function', 'A function with `asserts m is Moving`. It throws, or the compiler narrows for the rest.'],
      ['Border', 'The place where data enters the program, for example from a network or a file.']
    ],
    prereqs: [['unknown', 'what `unknown` and `never` mean, and a first type guard'], ['ts-basics', 'object types, unions and literal types'], ['refactor-form-usereducer', 'why several flags drift apart in a form']],
    analogy: {
      title: 'the four signs in the lift office',
      paras: [
        'Bertil looks after the lift. In the old days there were five small signs on a board: "moving", "door open", "floor ...", "going to ...", "fault". Whoever came by turned the signs they thought of. One day "moving", "door open" and "fault" were all showing, and no visitor knew what to believe.',
        'Now there are four large cards, and only **one** hangs on the hook. The card "moving" has a line for the target, and the card "waiting" has a line for the floor. A fault card has no line for a floor, so nobody can fill in a wrong one. If you want to know what you may read, look at the title of the card first. That is a discriminated union. And when a fifth card is printed, somebody has to walk past every place where cards are read. In TypeScript, this walk is done by the compiler.'
      ]
    },
    figures: [
      {
        id: 'flow', viewBox: '0 0 720 250', title: 'Each check leaves fewer possibilities',
        desc: 'Three rows. At first the message m can have four kinds: moving, waiting, doorOpen and outOfOrder. After the check that floor is in m, two remain: waiting and doorOpen. After an early return for doorOpen, only waiting remains.',
        caption: 'The variable has **one declared type**, and at each place in the code its own narrowed one.',
        svg: `${[['m: LiftMessage', [1, 1, 1, 1]], ["if ('floor' in m)", [0, 1, 1, 0]], ["if (m.kind === 'doorOpen') return", [0, 1, 0, 0]]].map(([c, on], r) => { const y = 12 + r * 80; return T(12, y + 16, c, M) + ['moving', 'waiting', 'doorOpen', 'outOfOrder'].map((k, i) => B(12 + i * 176, y + 26, 168, 38, on[i] ? 'f-green' : 'f-none', [k, on[i] ? M : 'd-mono d-faint'])).join(''); }).join('')}`
      },
      {
        id: 'truthy', viewBox: '0 0 720 230', title: 'The entrance hall is floor 0',
        desc: 'The value floor is a number or undefined. Three real values are shown: 7, 0 and undefined. With the check if floor, 7 goes to the first branch, and both 0 and undefined go to the else branch. With floor not equal to undefined, 7 and 0 go to the first branch, and only undefined to the else branch.',
        caption: 'The compiler knows it: in the `else` of `if (floor)` the type is still `number | undefined`.',
        svg: `${[['if (floor)', [['7', 1], ['0', 0], ['undefined', 0]], 'f-red'], ['if (floor !== undefined)', [['7', 1], ['0', 1], ['undefined', 0]], 'f-green']].map(([c, vs, k], r) => { const x = 12 + r * 358; return `${T(x, 28, c, M)}${B(x, 44, 338, 74, 'f-grey')}${T(x + 12, 66, 'then: number', N)}${B(x, 134, 338, 74, 'f-grey')}${T(x + 12, 156, r ? 'else: undefined' : 'else: number | undefined', N)}` + [1, 0].map(b => vs.filter(v => v[1] === b).map(([v], i) => B(x + 12 + i * 108, b ? 74 : 164, 100, 34, v === '0' ? k : 'f-blue', [v, M])).join('')).join(''); }).join('')}`
      },
      {
        id: 'states', viewBox: '0 0 720 236', title: '32 combinations for four situations',
        desc: 'Left: a grid of 32 squares for the old type with two yes or no fields and three optional fields. Four squares are green: moving with a target, a floor alone, door open with a floor, and a fault alone. The other 28 are red. Right: four green cards, moving with from and to, waiting with floor, doorOpen with floor and seconds, outOfOrder with reason.',
        caption: 'Nothing in the left type says **which four** are meant. On the right nothing else can be written.',
        svg: `${T(12, 24, 'two flags, three optional fields', D)}${Array.from({ length: 32 }, (_, i) => `<rect class="${[18, 4, 12, 1].includes(i) ? 'f-green' : 'f-red'}" x="${12 + (i % 8) * 40}" y="${44 + Math.floor(i / 8) * 40}" width="32" height="32" rx="4"/>`).join('')}${T(12, 226, '4 are meant, 28 are not', 'd-bad')}
          ${T(400, 24, 'one union', D)}${[['moving', 'from, to'], ['waiting', 'floor'], ['doorOpen', 'floor, seconds'], ['outOfOrder', 'reason']].map(([k, f], i) => `${B(400, 40 + i * 41, 308, 34, 'f-green')}${T(412, 62 + i * 41, k, M)}${T(696, 62 + i * 41, f, 'd-mono d-small d-end')}`).join('')}${T(400, 226, '4 can be written', 'd-good')}`
      },
      {
        id: 'border', viewBox: '0 0 720 226', title: 'A newer controller, an older screen',
        desc: 'The controller of the lift has been updated and sends a new kind, reserved. Above: the message goes directly into text. There is no case for it, and the screen shows undefined or the program stops. Below: the message goes through parseMessage, which turns it into the own kind unsupported, and the screen says Please ask at the desk.',
        caption: 'The compiler checks the program against the **type**. Only code at the border checks the **data**.',
        svg: `${B(12, 20, 172, 62, 'f-blue', ['controller', D], ["'reserved'", M])}${A('M188 51 H372', '-bad')}${T(280, 40, 'as LiftMessage', N + ' d-mid')}${B(380, 20, 130, 62, 'f-red', ['text(m)', M], ['no such case', S])}${A('M514 51 H548', '-bad')}${B(556, 20, 152, 62, 'f-red', ['undefined', M], ['or an error', S])}
          ${L('M12 104 H708', ' d-dash')}
          ${B(12, 130, 172, 62, 'f-blue', ['controller', D], ["'reserved'", M])}${A('M188 161 H206', '-good')}${B(214, 130, 150, 62, 'f-yellow', ['parseMessage', M], ["'unsupported'", N])}${A('M368 161 H386', '-good')}${B(394, 130, 116, 62, 'f-green', ['text(m)', M], ['has a case', S])}${A('M514 161 H530', '-good')}${B(538, 130, 170, 62, 'f-green', ['Please ask', 'd-text'], ['at the desk', 'd-text'])}`
      },
      {
        id: 'guard', viewBox: '0 0 720 236', title: 'A no is also an answer',
        desc: 'The guard goesUp claims m is moving, but it also checks that the target is above the start. A message moving from 0 to 7 goes to the yes branch, which is right. A message moving from 7 to 0 goes to the no branch. There the compiler believes that m is waiting, doorOpen or outOfOrder, and never moving. This is false.',
        caption: '`m is Moving` means: yes **if and only if** it is moving. An extra condition makes the `else` branch a lie.',
        svg: `${B(12, 30, 190, 50, 'f-blue', ['moving, 0 to 7', M])}${B(12, 150, 190, 50, 'f-blue', ['moving, 7 to 0', M])}${B(250, 72, 150, 86, 'f-yellow', ['goesUp(m)', M], ['m is Moving', N])}
          ${A('M206 55 H226 V100 H242')}${A('M206 175 H226 V130 H242')}${A('M404 100 H424 V55 H444', '-good')}${A('M404 130 H424 V175 H444', '-bad')}
          ${B(452, 20, 256, 70, 'f-green', ['yes: moving', M], ['type and value agree', S])}${B(452, 126, 256, 98, 'f-red', ['no: "never moving"', M], ['waiting, doorOpen, outOfOrder', N], ['but the lift is moving', S])}`
      }
    ],
    steppers: [{
      id: 'stale', viewBox: '0 0 720 200', title: 'What is believed, and what is there',
      desc: 'Seven frames with the line of code on top, below it the type that the compiler believes, and the real value. The message in lift.last is checked as waiting. A function call replaces it with a moving one, and the compiler does not notice. Reading the floor fails at run time. In the repaired version the message is first stored in a constant.',
      svg: `<g class="step-frame" data-caption="Step 1: the object lift has a field last with the latest message. The lift is waiting on floor 3. For the compiler all four kinds are possible.">${fr('const lift: { last: LiftMessage }', 'lift.last', 'f-grey', 'LiftMessage', 'f-blue', 'waiting, floor 3', 'nothing has been checked')}</g>
        <g class="step-frame" data-caption="Step 2: the check narrows lift.last. This works for a path such as lift.last too, not only for a variable.">${fr("if (lift.last.kind === 'waiting') {", 'lift.last', 'f-green', 'waiting', 'f-green', 'waiting, floor 3', 'belief and value agree', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: a function is called that stores a new message in the same object. The compiler does not look into it, and keeps what it believed.">${fr('  refresh();', 'lift.last', 'f-green', 'waiting', 'f-red', 'moving, 3 to 9', 'the belief is out of date', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: this line compiles. At run time there is no floor, and the program stops: Cannot read properties of undefined.">${fr('  lift.last.floor.toFixed()', 'floor', 'f-green', 'number', 'f-red', 'undefined', "Cannot read properties of undefined (reading 'toFixed')", 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the repair begins before the check. The message is stored in a constant. Nobody can replace what a constant points to.">${fr('const last = lift.last;', 'last', 'f-grey', 'LiftMessage', 'f-blue', 'waiting, floor 3', 'one message, held fast')}</g>
        <g class="step-frame" data-caption="Step 6: after the check, refresh runs again. It replaces lift.last. Our constant still points to the message that was checked.">${fr("if (last.kind === 'waiting') { refresh();", 'last', 'f-green', 'waiting', 'f-green', 'waiting, floor 3', 'lift.last is moving now, last is not affected', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: a callback that runs later may use the constant as well. With lift.last the compiler would forget the check inside the callback.">${fr('  setTimeout(() =&gt; show(last.floor))', 'last', 'f-green', 'waiting', 'f-green', 'waiting, floor 3', 'narrowing is kept in the callback', 'd-good')}</g>`
    }],
    bigPicture: [
      'TypeScript reads your code like a careful colleague who follows with a finger. At each line it asks what the value can still be. A check removes possibilities, and an assignment brings new ones.',
      { figure: 'flow' },
      'The better the type describes the real situations, the more this colleague can do for you. So the first half of this guide is about **following** checks and **designing** types. The second half is about the two limits: data that does not keep to the type, and beliefs that are out of date.',
      'The museum tower has twelve floors, 0 to 11, and floor 0 is the entrance hall. Solveig writes the program for the screen. The controller of the lift sends messages.'
    ],
    stepsIntro: ['All messages were seen in **TypeScript 7.1.2** in strict mode, and the programs ran in Node.js 26.15.1. The guide `ts/unknown` explains `unknown`, `never` and a first guard. "Types from values" is the next guide of this track and shows how a union can be derived from a list.'],
    steps: [
      {
        title: 'follow the type through the code',
        body: [
          'Narrowing is not a special syntax. You write ordinary JavaScript, and the compiler understands certain checks. It also understands `return`, `throw` and `break`: after `if (m.kind === "moving") return;`, the rest of the function deals with the other three kinds.',
          { table: { title: 'Checks that narrow', head: ['Check', 'Good for', 'Take care'], rows: [['`typeof x === "string"`', 'Primitive values', '`typeof null` is `"object"`, and the compiler knows it'], ['`x === y`, `switch`', 'Literals, `null`', '`x != null` removes `null` and `undefined`'], ['`"floor" in m`', 'Objects without a common field', 'An optional field stays optional'], ['`x instanceof Date`', 'Classes', 'False after JSON, and for objects from another frame'], ['`Array.isArray(x)`', 'Lists', 'From `unknown` you get `any[]`'], ['`if (x)`', '`null` and `undefined`', 'Also catches `0` and `""`']], note: 'The result of a check may be stored first: `const stands = m.kind === "waiting"`, then `if (stands)`. This works with `const`, and not with `let`.' } },
          'Without a check you may use only what **all** members have. `m.floor` gives `Property \'floor\' does not exist on type \'LiftMessage\'`. The second line of the message names a member that lacks it.'
        ]
      },
      {
        title: 'do not ask "is it there?" with a truthiness check',
        body: [
          'Solveig wrote `if (floor) show(floor); else show("position unknown")`. It worked on every floor except in the entrance hall, where most visitors stand.',
          { figure: 'truthy' },
          'The compiler does not call this an error, since the code is legal. But it gives you a hint: the type in the `else` branch is still `number | undefined`. If you had expected `undefined` there, look again.',
          'The same trap exists for text. A fault with an empty `reason` is still a fault. So ask exactly what you mean: `floor !== undefined`, `reason !== ""`. The short form ``floor && `floor ${floor}` `` has the same weakness. Its type is `string | 0 | undefined`, and on floor 0 the screen shows a bare 0.'
        ]
      },
      {
        title: 'describe the situations, not the fields',
        body: [
          'The old type was `{ moving: boolean; doorOpen: boolean; floor?: number; target?: number; fault?: string }`. Each field is reasonable. Together they allow a lift that is moving with an open door and a fault.',
          { figure: 'states' },
          'A discriminated union turns this around. First list the situations, then give each its own fields. The field `kind` has another literal value in each member, and one check of `kind` tells the compiler everything else.',
          'Now the mistake cannot be written: a floor on `outOfOrder` gives `Object literal may only specify known properties, and \'floor\' does not exist in type ...`. A spelling mistake in a comparison is found too: `This comparison appears to be unintentional`.',
          'Three details matter. The discriminant must be a **literal** type. An object that is stored in a variable first has `kind: string` and no longer fits. It may also be `true` and `false`, as in `{ ok: true; value } | { ok: false; error }`. And do not add `| { kind: string }` for "anything else". Then `kind === "waiting"` could be that member as well, and `m.floor` is an error again. Step 5 shows a better way.'
        ]
      },
      {
        title: 'let the compiler find the forgotten case',
        body: [
          'In spring the controller learns a fifth kind: `reserved`, for school classes. Solveig adds it to the type. Which places in the program have to change? If each place is **exhaustive**, the compiler prints the list.',
          { table: { title: 'Four ways, and what they say when a kind is missing', head: ['Way', 'Message', 'At run time'], rows: [['`default: m satisfies never`', '`Type \'...\' does not satisfy the expected type \'never\'`', 'Nothing by itself: add a `throw`'], ['`return assertNever(m)`', '`Argument of type \'...\' is not assignable to parameter of type \'never\'`', 'The helper throws'], ['No `default`, but a return type `: string`', '`Function lacks ending return statement and return type does not include \'undefined\'`', 'Returns `undefined`'], ['`Record<Kind, ...>`', '`Property \'reserved\' is missing in type ...`', 'The lookup gives `undefined`']], note: 'In our program, one new member led to three errors: in the switch, in the table of colours, and in the parser.' } },
          'Take the `Record` if each kind only needs a value, such as a colour or an icon. Take the `switch` if each case needs the fields of its member.',
          'Two forms catch nothing. A function that returns `void` may simply end, so a missing case is no error there. And `default: return "The lift is standing"` swallows every future kind. A `default` that gives a normal answer is a decision about cases that you do not know yet.'
        ]
      },
      {
        title: 'plan for a kind that your program does not know',
        body: [
          'The compiler checks your program against your type. The controller has never seen that type. If it is updated before the screen, `reserved` arrives in a program that knows only four kinds. A `switch` without `default` returned `undefined`, and with a `throw` the screen would go dark.',
          { figure: 'border' },
          'Both are bad for a visitor. The better place for the decision is the **border**. `parseMessage` takes `unknown`, checks each field, and returns one of our own types. For a kind that it does not know, it returns `{ kind: "unsupported", name }`. This is a normal member of the union, so every `switch` has to deal with it.',
          'Treat two cases differently. An **unknown kind** is expected, because programs are updated at different times. A **known kind with broken fields**, such as `floor: "3"`, is an error that somebody should hear about, so there the parser throws.',
          '`JSON.parse(text) as LiftMessage` does none of this. It compiles for every text in the world. If there are many message types, a schema library does the same work: `z.discriminatedUnion` from Zod checks `kind` first and then the fields of that member.'
        ]
      },
      {
        title: 'write guards that are true in both directions',
        body: [
          'If the built-in checks are not enough, you write a function with a **type predicate**: `(m: LiftMessage): m is Moving`. The compiler does not compare the claim with the body. A guard that only checks `typeof m === "object"` may claim anything.',
          'Less well known is that the **no** is believed as well.',
          { figure: 'guard' },
          'In the `else` branch of `goesUp`, the compiler excludes `moving`. A comparison with `"moving"` there is even reported as an error, although it would be true. So a guard with an additional condition should return a simple `boolean`.',
          'Often you need no predicate at all. Since version 5.5, TypeScript **infers** it for a function with a single `return`, without a written return type, whose parameter is not reassigned. `list.filter(m => m.kind === "moving")` gives a list of moving messages. `floors.filter(f => f !== undefined)` gives `number[]`. But `floors.filter(f => !!f)` does not, and rightly so: a no could also mean 0. The inferred predicate is safer than a written one, because the compiler has checked both directions.',
          'An **assertion function** throws instead of answering no: `asserts m is Moving`. It must be a `function` declaration, or a constant with a written type. Otherwise you get `Assertions require every name in the call target to be declared with an explicit type annotation`.'
        ]
      },
      {
        title: 'know where the knowledge ends',
        body: [
          'Sometimes the compiler forgets a check for good reason. Sometimes it remembers one that is no longer true. The second is worse, because there is no message.',
          { stepper: 'stale' },
          'TypeScript could forget everything at each function call. Then nearly every check on a property would be useless. The team chose the practical way and describes the trade-off openly in issue 9998. An assignment that the compiler **sees**, such as `lift.last = next`, does reset the type.',
          { table: { title: 'Kept or lost?', head: ['Situation', 'Result'], rows: [['Callback uses a `const` or an unchanged parameter', 'Kept'], ['Callback uses a `let` that is assigned again later', 'Lost'], ['Callback uses a property, `lift.last`', 'Lost, even with `readonly`'], ['`lifts[key]` with a `const` key', 'Kept, since 5.5'], ['`lifts[key]` with a `let` key, or `lifts[s.key]`', 'Lost'], ['`map.has(id)`, then `map.get(id)`', 'Not connected'], ['`const { kind, value } = e`, then a check of `kind`', '`value` is narrowed'], ['The same with `let`, a default value, or `...rest`', 'Lost']], note: 'Each row was compiled. Destructuring needs fields that every member has: `const { kind, floor } = msg` is an error.' } },
          'One remedy fits nearly all rows: store the value in a `const` **before** the check, and use only this constant.',
          'Avoid `!` and `as` as a remedy. They silence the message and check nothing.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'In this order' },
      { ordered: ['List the situations, and give each a `kind` and its own fields.', 'Check `unknown` data at the border, and give unknown kinds a member of their own.', 'Make each `switch` and each table exhaustive.', 'Prefer built-in checks and inferred predicates. Write a guard only if you must.', 'Store what you check in a `const`.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: the order of releases, rules for a whole team, tests for types, and the cases in which a union is the wrong tool.',
    staffPoints: [
      { title: 'A new kind is a change of a contract', body: [
        'For the sender, a new kind looks like an addition. For a receiver with an exhaustive `switch` it breaks something. So first release receivers that can deal with unknown kinds, then the sender.',
        { callout: { kind: 'staff', paras: ['I would count `unsupported` messages by name. A number that jumps after a release shows which screens are too old.'] } }
      ] },
      { title: 'Agree on one way', body: [
        'One name for the discriminant in all messages, one helper for the impossible case, and no `default` that hides new members. The lint rule `switch-exhaustiveness-check` of typescript-eslint can require this. It needs type information, and it was not run for this guide.'
      ] },
      { title: 'Test the types that others rely on', body: [
        'A type can become wrong without any test failing. When `outOfOrder` got an optional `floor` as an experiment, all 14 run-time tests stayed green. Only `tsc` complained: `Unused \'@ts-expect-error\' directive`.',
        { callout: { kind: 'warn', paras: ['`vitest run` removes the types and does not check them. Type tests work only if `tsc --noEmit` runs in the pipeline, or Vitest with `--typecheck`, which its makers still call experimental.'] } }
      ] },
      { title: 'Not everything is a union', body: [
        'A union is strong when the **kinds** are few and known, and many functions work with them. If outsiders are to add kinds of their own, such as plug-ins, a common interface with methods is better, because no central list has to change.',
        { callout: { kind: 'version', paras: ['Checked with TypeScript 7.1.2. Destructured unions are narrowed since 4.6, unlisted properties with `in` since 4.9, closures after the last assignment since 5.4, and constant keys and inferred predicates since 5.5.'] } }
      ] }
    ],
    walks: [
      { label: 'lift.ts: the type, the text and the colours', lang: 'ts', code: `// lift.ts: the messages of the lift, and what the screen shows
export type LiftMessage =
  | { kind: 'moving'; from: number; to: number }
  | { kind: 'waiting'; floor: number }
  | { kind: 'doorOpen'; floor: number; seconds: number }
  | { kind: 'outOfOrder'; reason: string };

/** Our own kind, for a message that this version does not know. */
export type Shown = LiftMessage | { kind: 'unsupported'; name: string };

const place = (floor: number) => (floor === 0 ? 'the entrance hall' : \`floor \${floor}\`);

export function text(m: Shown): string {
  switch (m.kind) {
    case 'moving':
      return \`Moving to \${place(m.to)}\`;
    case 'waiting':
      return \`Waiting at \${place(m.floor)}\`;
    case 'doorOpen':
      return \`Door open at \${place(m.floor)}, \${m.seconds} s left\`;
    case 'outOfOrder':
      return m.reason === '' ? 'Out of order' : \`Out of order: \${m.reason}\`;
    case 'unsupported':
      return 'Please ask at the desk';
    default:
      m satisfies never;
      throw new Error('no text for ' + JSON.stringify(m));
  }
}

export const colour: Record<Shown['kind'], 'green' | 'yellow' | 'red'> = {
  moving: 'yellow', waiting: 'green', doorOpen: 'green', outOfOrder: 'red', unsupported: 'yellow'
};`,
        notes: [
          '`LiftMessage` is what the controller sends. `Shown` adds the one kind that only our program creates.',
          '`floor === 0` and `reason === ""` are asked exactly. A truthiness check would fail in the entrance hall.',
          '`m satisfies never` is the check for the compiler, and the `throw` is the one for run time.',
          'The `Record` has the same effect for `colour`. A missing or an additional key is an error.'
        ] },
      { label: 'parse.ts: from unknown to our own type', lang: 'ts', code: `// parse.ts: the only door for messages from the controller
import type { LiftMessage, Shown } from './lift.ts';

type Kind = LiftMessage['kind'];
type Fields = Record<string, unknown>;

function floor(fields: Fields, key: string): number {
  const value = fields[key];
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 11) {
    throw new TypeError(\`\${key} must be a floor from 0 to 11, got \${JSON.stringify(value)}\`);
  }
  return value;
}

const readers: { [K in Kind]: (f: Fields) => Extract<LiftMessage, { kind: K }> } = {
  moving: f => ({ kind: 'moving', from: floor(f, 'from'), to: floor(f, 'to') }),
  waiting: f => ({ kind: 'waiting', floor: floor(f, 'floor') }),
  doorOpen: f => ({
    kind: 'doorOpen', floor: floor(f, 'floor'),
    seconds: typeof f.seconds === 'number' ? Math.max(0, f.seconds) : 0
  }),
  outOfOrder: f => ({ kind: 'outOfOrder', reason: typeof f.reason === 'string' ? f.reason : '' })
};

const isKind = (name: string): name is Kind => Object.hasOwn(readers, name);

export function parseMessage(raw: unknown): Shown {
  if (typeof raw !== 'object' || raw === null || !('kind' in raw) || typeof raw.kind !== 'string') {
    throw new TypeError('not a lift message');
  }
  return isKind(raw.kind) ? readers[raw.kind]({ ...raw }) : { kind: 'unsupported', name: raw.kind };
}`,
        notes: [
          'The first `if` narrows step by step: an object, not `null`, with a `kind`, which is a string.',
          '`readers` has one function for each kind. Because of the mapped type, each must return exactly its member, and none may be missing.',
          '`isKind` is a hand-written guard. Its answer comes from the same table that it protects, so the two cannot drift apart. `Object.hasOwn` matters: with `in`, the kind `"toString"` would be accepted.',
          'Decide for each field how strict you are. A wrong floor is refused. Missing seconds become 0, since the screen can live with that.'
        ] },
      { label: 'day.ts: inferred predicate and assertion function', lang: 'ts', code: `// day.ts: guards at work on the messages of one morning
import { text, type LiftMessage } from './lift.ts';

const morning: LiftMessage[] = [
  { kind: 'waiting', floor: 0 },
  { kind: 'moving', from: 0, to: 7 },
  { kind: 'doorOpen', floor: 7, seconds: 5 },
  { kind: 'moving', from: 7, to: 0 },
  { kind: 'outOfOrder', reason: 'door blocked' }
];

// inferred: (m: LiftMessage) => m is the two members that have a floor
const stands = (m: LiftMessage) => m.kind === 'waiting' || m.kind === 'doorOpen';
console.log(morning.filter(stands).map(m => m.floor));

// written by hand: the function says what it has proved by not throwing
function assertMoving(m: LiftMessage | undefined): asserts m is Extract<LiftMessage, { kind: 'moving' }> {
  if (m?.kind !== 'moving') throw new Error('expected a moving lift, got ' + m?.kind);
}

const second = morning[1];
assertMoving(second);
console.log(second.to - second.from, 'floors up');

try {
  const last = morning.at(-1);
  assertMoving(last);
  console.log(last.to);
} catch (error) {
  console.log(error instanceof Error ? error.message : String(error));
}

console.log(morning.map(text).join('\\n'));

/* output with Node.js 26.15.1:
[ 0, 7 ]
7 floors up
expected a moving lift, got outOfOrder
Waiting at the entrance hall
Moving to floor 7
Door open at floor 7, 5 s left
Moving to the entrance hall
Out of order: door blocked */`,
        notes: [
          '`stands` has no return type, and exactly this allows the inference. With `: boolean` the narrowing would be gone.',
          'After `assertMoving(second)`, the type of `second` is narrowed for the rest of the block. `second.to` needs no `if`.',
          '`m?.kind !== "moving"` also covers `undefined`, which `morning[1]` can be with `noUncheckedIndexedAccess`.',
          'The variable `error` in `catch` is `unknown`, so it is narrowed with `instanceof`.'
        ] },
      { label: 'lift.test.ts: values and types', lang: 'ts', code: `// lift.test.ts: run-time tests and type tests side by side
import { describe, expect, expectTypeOf, it } from 'vitest';
import { text, type LiftMessage } from './lift.ts';
import { parseMessage } from './parse.ts';

describe('at the border', () => {
  it.each([
    [{ kind: 'waiting', floor: 0 }, 'Waiting at the entrance hall'],
    [{ kind: 'moving', from: 0, to: 7 }, 'Moving to floor 7'],
    [{ kind: 'outOfOrder', reason: '' }, 'Out of order'],
    [{ kind: 'reserved', group: 'class 4b' }, 'Please ask at the desk'],
    [{ kind: 'toString' }, 'Please ask at the desk']
  ])('%o', (raw, shown) => {
    expect(text(parseMessage(raw))).toBe(shown);
  });

  it.each([null, 'waiting', [], {}, { kind: 3 }, { kind: 'waiting' }, { kind: 'waiting', floor: '3' },
    { kind: 'moving', from: 0, to: 12 }])('refuses %o', raw => {
    expect(() => parseMessage(raw)).toThrow(TypeError);
  });
});

it('keeps the fields where they belong', () => {
  type At<K> = Extract<LiftMessage, { kind: K }>;
  expectTypeOf<At<'waiting'>>().toEqualTypeOf<{ kind: 'waiting'; floor: number }>();
  expectTypeOf(parseMessage).parameter(0).toBeUnknown();

  // @ts-expect-error a lift that is out of order has no floor
  const wrong: LiftMessage = { kind: 'outOfOrder', reason: 'door blocked', floor: 7 };
  expect(wrong.kind).toBe('outOfOrder');
});`,
        notes: [
          'The first table contains a future kind, an empty reason, and floor 0.',
          'The second table contains only broken data. The parser must refuse all of it with a `TypeError`.',
          '`toEqualTypeOf` compares types. At run time it does nothing.',
          '`@ts-expect-error` turns the test around: the next line **must** be an error. If somebody weakens the type, the comment itself becomes one.',
          'The run was made with Vitest 5.1.2.'
        ] }
    ],
    demos: [
      {
        title: 'Who goes into which branch?',
        intro: 'Choose a check. You see the type that the compiler works with in each branch, and where the real values go.',
        markup: `<div class="demo-controls"><label>Check <select class="nb-check"><option value="f1">if (floor)</option><option value="f2">if (floor !== undefined)</option><option value="r1">if (reason)</option><option value="r2">if (typeof reason === 'object')</option><option value="m1">if (m.kind === 'waiting')</option><option value="m2">if ('floor' in m)</option><option value="m3">if (goesUp(m))</option></select></label></div>
          <div class="demo-stage"><p>Declared: <code class="nb-decl"></code></p><table><thead><tr><th scope="col">Branch</th><th scope="col">Type</th><th scope="col">Values</th></tr></thead><tbody class="nb-rows"></tbody></table></div><p class="demo-readout nb-read" aria-live="polite"></p>`,
        css: '.nb-rows td{font-family:ui-monospace,monospace}.nb-rows .is-odd{color:#f87171;font-weight:700}:root[data-theme="light"] .nb-rows .is-odd{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), floors = [7, 0, undefined], reasons = ['door blocked', '', null];
          const ms = [{ kind: 'waiting', floor: 0 }, { kind: 'moving', from: 0, to: 7 }, { kind: 'moving', from: 7, to: 0 }, { kind: 'doorOpen', floor: 7 }, { kind: 'outOfOrder', reason: 'door blocked' }];
          const F = 'floor: number | undefined', R = 'reason: string | null', L = 'm: LiftMessage';
          const all = {
            f1: [F, floors, v => v, 'number', 'number | undefined', v => v === 0, 'Floor 0 is in the else branch, together with undefined.'],
            f2: [F, floors, v => v !== undefined, 'number', 'undefined', () => false, 'Exactly what was meant: only undefined is in the else branch.'],
            r1: [R, reasons, v => v, 'string', 'string | null', v => v === '', 'The empty text is treated like a missing one.'],
            r2: [R, reasons, v => typeof v === 'object', 'null', 'string', () => false, 'typeof null is "object", and the compiler knows it.'],
            m1: [L, ms, v => v.kind === 'waiting', 'waiting', 'doorOpen | moving | outOfOrder', () => false, 'One comparison, and all fields of the member are known.'],
            m2: [L, ms, v => 'floor' in v, 'doorOpen | waiting', 'moving | outOfOrder', () => false, 'Two members have a floor. The name kind was not needed.'],
            m3: [L, ms, v => v.kind === 'moving' && v.to > v.from, 'moving', 'doorOpen | outOfOrder | waiting', v => v.kind === 'moving' && v.to < v.from, 'The guard says m is Moving, but asks for more. In the else branch there is a moving lift that cannot be there according to the type.']
          };
          const show = v => v && v.kind ? v.kind + (v.kind === 'moving' ? ' ' + v.from + ' to ' + v.to : '') : typeof v === 'string' ? '"' + v + '"' : String(v);
          function draw() {
            const [decl, values, test, yes, no, odd, text] = all[$('.nb-check').value];
            G.put($('.nb-decl'), decl);
            G.put($('.nb-rows'), [['then', yes, values.filter(v => test(v))], ['else', no, values.filter(v => !test(v))]].map(([n, t, vs]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, t), G.el('td', {}, vs.map((v, i) => G.el('span', { class: odd(v) ? 'is-odd' : null }, (i ? ', ' : '') + show(v)))))));
            G.put($('.nb-read'), text);
          }
          $('.nb-check').addEventListener('change', draw); draw();
        },
        read: 'Compare the first two entries, and look where 0 goes. Then choose `goesUp`: the lift from 7 to 0 is in a branch whose type excludes it. The types were taken from TypeScript 7.1.2, with only the `kind` shown for messages. The values are really sorted by the check in your browser.'
      },
      {
        title: 'The controller has been updated',
        intro: 'Three versions of the screen program get the same messages. All three compile. See what a visitor reads.',
        markup: `<div class="demo-controls"><label>Program <select class="nu-prog"><option value="plain">as LiftMessage, switch without default</option><option value="throw">as LiftMessage, default throws</option><option value="parse">parseMessage at the border</option></select></label><label>Message <select class="nu-msg"><option value="0">waiting, floor 0</option><option value="1">reserved, class 4b</option><option value="2">waiting, floor missing</option><option value="3">waiting, floor "3" as text</option></select></label></div>
          <div class="demo-stage"><p>Message: <code class="nu-raw"></code></p><p>Screen: <strong class="nu-screen"></strong></p></div><p class="demo-readout nu-read" aria-live="polite"></p>`,
        css: '.nu-raw{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), raws = [{ kind: 'waiting', floor: 0 }, { kind: 'reserved', group: 'class 4b' }, { kind: 'waiting' }, { kind: 'waiting', floor: '3' }];
          const place = f => f === 0 ? 'the entrance hall' : 'floor ' + f;
          function text(m, strict) {
            switch (m.kind) {
              case 'waiting': return 'Waiting at ' + place(m.floor);
              case 'unsupported': return 'Please ask at the desk';
              default: if (strict) throw new Error('no text for ' + JSON.stringify(m));
            }
          }
          function parse(raw) {
            if (raw.kind !== 'waiting') return { kind: 'unsupported', name: raw.kind };
            const v = raw.floor;
            if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 11) throw new TypeError('floor must be a floor from 0 to 11, got ' + JSON.stringify(v));
            return { kind: 'waiting', floor: v };
          }
          function draw() {
            const prog = $('.nu-prog').value, i = Number($('.nu-msg').value), raw = raws[i]; let screen, say;
            G.put($('.nu-raw'), JSON.stringify(raw));
            try { screen = String(text(prog === 'parse' ? parse(raw) : raw, prog !== 'plain')); } catch (e) { screen = '(nothing new)'; say = e.name + ': ' + e.message; }
            say ||= i === 0 ? 'A message as the type describes it. All three programs are right.' : i === 1 ? (prog === 'parse' ? 'The new kind has become unsupported, and there is a text for it.' : 'No case fits, and the function returns undefined.') : 'The type promised a number. Nobody has looked, so the mistake reaches the screen' + (i === 3 ? ', and here it even looks right.' : '.');
            G.put($('.nu-screen'), screen); G.put($('.nu-read'), say);
          }
          ['.nu-prog', '.nu-msg'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Go through the four messages with each program. The `throw` finds an unknown kind and stops, but it does not notice a missing floor. Only the check at the border tells the two cases apart. The demo contains just the `waiting` part of the real program.'
      }
    ],
    mistakes: [
      { wrong: '`if (floor)` checks whether there is a floor.', right: 'It also excludes 0. Write `floor !== undefined`.' },
      { wrong: 'Optional fields are more flexible than a union.', right: 'They allow combinations that never make sense, and every reader has to guess which ones are meant.' },
      { wrong: 'My `switch` has a `never` check, so an unknown message cannot arrive.', right: 'The check compares code with a type. Data from outside does not know your type. Check it at the border.' },
      { wrong: 'A `default` with a sensible answer makes the `switch` safe.', right: 'It hides every kind that is added later. Use it for `never`, and let the compiler complain.' },
      { wrong: 'A guard may check a little more than its type says.', right: 'Then the no is wrong: the compiler excludes the member in the `else` branch. Return a plain `boolean`.' },
      { wrong: 'I checked `lift.last` one line ago, so it is still right.', right: 'A function call in between can replace it, and the compiler does not notice. Check a `const` copy.' },
      { wrong: 'The tests are green, so the types are right.', right: 'Vitest removes the types. Run `tsc --noEmit` in the pipeline too.' }
    ],
    say: [
      'Narrowing means that the compiler follows my control flow. After typeof, an equality check, in, instanceof or a return, it works with a smaller type. I avoid truthiness checks for numbers and text, because 0 and the empty string are values.',
      'I model situations as a discriminated union: one literal field called kind, and in each member only the fields that belong to it. Two flags and three optional fields allow 32 combinations, and only four of them were meant.',
      'Every switch ends with satisfies never and a throw, and simple tables are a Record over the kinds. When I add a kind, the compiler lists the places. For data from outside that is not enough. I parse unknown at the border, and a kind I do not know becomes a member of its own.',
      'Two things I watch. A type guard is believed in both branches, so I prefer inferred predicates. And narrowing of a property survives a function call that changes it, so I copy the value into a const before I check it.'
    ],
    follow: [
      ['`satisfies never` or a helper `assertNever`: which do you prefer?', 'Both find the missing case. The helper throws by itself, so nobody can forget the behaviour at run time, and the text of the error is the same everywhere. `satisfies never` needs no import and works in an `if` chain too, but on its own it does nothing when the program runs. In a team I would choose the helper.'],
      ['When would you use `in` rather than a discriminant?', 'For types that I do not control and that have no common field. It looks at the structure, so it can go wrong later: if another member gets a field with the same name, the branch silently means two things. If I can change the type, I add a `kind`.'],
      ['Why does TypeScript not forget narrowing at each function call?', 'Because most calls change nothing, and after each `log()` you would have to repeat the check. The price is the case in which a call does change the object. A `const` copy avoids it at no cost.'],
      ['Would you write the parser by hand or use a schema library?', 'For four small messages by hand, since there is nothing to install and each error text is ours. With twenty types, or if the same schema also serves a form or a document, I take a library and derive the type from the schema.'],
      ['Does a discriminated union cost anything at run time?', 'Almost nothing. All types are removed. That is also why it works well with JSON: the discriminant travels with the data, which a class instance does not.']
    ],
    quiz: [
      ['`declare const s: string | undefined; if (!s) { /* type of s? */ }`', '`string | undefined`. The empty text also gets here.'],
      ['A function returns `void` and has a `switch` without `default`. A kind is added. Is there an error?', 'No. A `void` function may simply end. Add `m satisfies never` in the `default`.'],
      ['`const m = { kind: "waiting", floor: 3 }; show(m);` is refused. Why?', '`kind` was widened to `string`. Write the type of the variable, or use `as const` or `satisfies LiftMessage`.'],
      ['`const isWaiting = (m: LiftMessage): boolean => m.kind === "waiting"`. Does `if (isWaiting(m))` narrow?', 'No. The written `boolean` prevents the inferred predicate. Leave it out.'],
      ['`if (lifts.has(id)) lifts.get(id).kind` is an error. What do you write?', '`const lift = lifts.get(id); if (lift) lift.kind`. `has` and `get` are not connected for the compiler. Here truthiness is fine, since an object is never falsy.'],
      ['The controller sends `kind: "cleaning"`, which your version does not know. Which line should decide what happens?', 'The parser at the border. It turns the message into a member such as `unsupported`, and the screen has a text for that.'],
      ['A date was checked with `instanceof Date` before it was sent as JSON. Does the check work on the other side?', 'No. JSON has no dates, so a string arrives. Check the string and create a `Date` at the border.']
    ],
    takeaways: [
      'Narrowing follows the control flow: checks remove possibilities, assignments bring them back.',
      'Do not use truthiness for numbers and text. `0` and `""` are values.',
      'Describe situations with a discriminated union, so that impossible states cannot be written.',
      'End a `switch` with `satisfies never` and a `throw`, or use a `Record` over the kinds.',
      'The compiler checks code against types. Data must be checked at the border.',
      'Give unknown kinds a member of their own, and reject broken fields.',
      'A type predicate is believed in both branches. Prefer inferred ones.',
      'Store a value in a `const` before you check it, above all if it is a property.'
    ],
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
      good: [
        'Model situations as a discriminated union with a literal `kind`, end each `switch` with `satisfies never` plus a `throw`, and parse `unknown` data at the border with a member for unknown kinds.',
        'A type predicate is believed in both branches, truthiness loses `0` and `""`, and narrowing of a property survives a call that changes it: check a `const` copy.'
      ],
      code: { lang: 'ts', tags: ['typescript', 'narrowing', 'unions'], src: "type LiftMessage =\n  | { kind: 'moving'; from: number; to: number }\n  | { kind: 'waiting'; floor: number };\n\nfunction text(m: LiftMessage): string {\n  switch (m.kind) {\n    case 'moving': return `Moving to floor ${m.to}`;\n    case 'waiting': return `Waiting at floor ${m.floor}`;\n    default:\n      m satisfies never;\n      throw new Error('no text for ' + JSON.stringify(m));\n  }\n}" }
    }
  });
})();
