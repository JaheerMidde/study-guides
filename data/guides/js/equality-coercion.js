(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame of the comparison chosen == false. lines: what has happened so far.
  const fr = (lines, k = 'f-blue', note = '', nk = 'd-dim') => `${T(360, 24, 'const chosen = [];    if (chosen == false) ...', 'd-mono d-mid')}${lines.map(([a, b], i) => `${B(150, 40 + i * 52, 420, 36, i === lines.length - 1 ? k : 'f-grey', [a, M])}${b ? T(590, 63 + i * 52, b, 'd-dim d-small') : ''}${i ? A(`M360 ${24 + i * 52} V${38 + i * 52}`) : ''}`).join('')}${T(360, 366, note, nk + ' d-mid')}`;
  const chain = [['[] == false', ''], ['[] == 0', 'false became 0'], ["[].valueOf() gives an object", 'not primitive yet'], ["'' == 0", 'toString gave \'\''], ['0 == 0', "'' became 0"], ['true', 'same type']];
  const upto = n => chain.slice(0, n);

  registerGuide('equality-coercion', {
    schema: 2,
    id: 'equality-coercion', track: 'js', order: 2, level: 'Easy',
    title: '== vs ===, type coercion, and the equality results that surprise people',
    concepts: ['javascript', 'equality', 'coercion', 'types'],
    verified: '2026-12-24',
    goal: 'At a jumble sale, the raffle desk has a small program. The drum gives ticket 7, the volunteer types 7 into a box, and the screen says "No winner". The count of sold tickets jumps from 3 to 32. By the end of this guide you will know why both happen, what `===`, `==` and `Object.is` really do, how JavaScript turns one kind of value into another, and how to convert on purpose so that nothing surprises you.',
    question: ['== vs ===, type coercion, and the equality results that surprise people.'],
    ask: [
      'What is the difference between `==`, `===` and `Object.is`?',
      'Which steps does `==` follow, and why is `[] == false` true?',
      'Why is `NaN` not equal to itself, and why are two equal-looking objects not equal?',
      'How do you turn **text from a form** into a number safely?'
    ],
    plain: 'Two values can look the same on screen and still be different kinds of thing, such as the number 7 and the text 7. How does JavaScript compare them, when does it quietly change one, and how can you stay in control?',
    expects: [
      'That you compare with `===` and can say that it never converts.',
      'That you know `==` converts, and can walk through its steps for a given pair.',
      'That you know the special values: `NaN`, `-0`, `null` and `undefined`.',
      'That you say objects are compared by **identity**, not by contents.',
      'That you convert text on purpose, and check the result before using it.'
    ],
    words: [
      ['Type', 'The kind of a value: string, number, boolean, object and so on.'],
      ['Operator', 'A symbol that does work on values, such as `+`, `==` or `??`.'],
      ['Strict equality', '`===`. It returns `false` for different types and never converts.'],
      ['Loose equality', '`==`. It may convert one side before comparing.'],
      ['Coercion', 'JavaScript changing a value from one type to another by itself.'],
      ['Explicit conversion', 'You change the type yourself, for example with `Number(text)`.'],
      ['Primitive', 'A simple value: string, number, boolean, `null`, `undefined`, bigint or symbol.'],
      ['Object', 'Everything else, including arrays and functions.'],
      ['Identity', 'Being the very same object, not just one that looks the same.'],
      ['`NaN`', '"Not a number": the result of a failed number conversion or sum.'],
      ['`-0`', 'A second zero with a minus sign. It exists because of how numbers are stored.'],
      ['Truthy and falsy', 'How a value behaves where a yes or no is needed.'],
      ['Nullish', 'A value that is `null` or `undefined`.'],
      ['Hint', 'A word, `number`, `string` or `default`, that says what kind of primitive is wanted from an object.']
    ],
    prereqs: [['js-basics', 'types, conditions and the `typeof` operator'], ['var-let-const', 'how names hold values']],
    analogy: {
      title: 'the two slips of paper',
      paras: [
        'At the raffle desk the drum gives a **ball** with the number 7. The buyer hands over a **slip** with a 7 written on it. A careful clerk says: "A ball and a slip are different things, they are not the same." That is `===`.',
        'A helpful clerk says: "Let me read the slip as a number first." That is `==`. It is kind, but it also reads an **empty** slip as 0, and a slip that says `0` as the same as "false". The helpful clerk is the source of the surprises. The cure is to be the careful clerk, and to read each slip into a number yourself, once, when it arrives.'
      ]
    },
    figures: [
      {
        id: 'form', viewBox: '0 0 720 200', title: 'A form always gives text',
        desc: 'A form field with 7 typed in it sends the string 7 to the program. The drum gives the number 7. Comparing the two with three equals signs gives false, because the types differ.',
        caption: 'Both look like 7. One is **text**, one is a **number**.',
        svg: `${B(20, 36, 150, 56, 'f-grey', ['form field', 'd-bold'], ['ticket: 7', S])}${A('M174 64 H226')}${B(230, 36, 150, 56, 'f-yellow', ["'7'", M], ['a string', S])}
          ${B(20, 118, 150, 56, 'f-grey', ['raffle drum', 'd-bold'], ['ball: 7', S])}${A('M174 146 H226')}${B(230, 118, 150, 56, 'f-blue', ['7', M], ['a number', S])}
          ${A('M384 64 L446 96')}${A('M384 146 L446 114')}${B(450, 78, 250, 56, 'f-red', ["'7' === 7", M], ['false: types differ', 'd-bad'])}`
      },
      {
        id: 'ladder', viewBox: '0 0 720 354', title: 'The questions == asks, in order',
        desc: 'Six rows read from top to bottom. 1: same type, then compare like three equals signs. 2: null and undefined, true. 3: number and string, turn the string into a number. 4: a boolean, turn it into a number. 5: object and primitive, turn the object into a primitive. 6: anything else, false. After rows 3, 4 and 5 the list starts again with the new values.',
        caption: 'The first row that fits decides. Rows 3 to 5 **change one value** and start over.',
        svg: `${[['same type?', 'compare like ===', 'f-green'], ['null and undefined?', 'true', 'f-green'], ['number and string?', 'string becomes number', 'f-yellow'], ['a boolean?', 'boolean becomes number', 'f-yellow'], ['object and string, number...?', 'object becomes primitive', 'f-yellow'], ['anything else', 'false', 'f-red']].map(([a, b, k], i) => `${T(20, 36 + i * 56, String(i + 1), 'd-dim d-mid')}${B(48, 14 + i * 56, 310, 40, 'f-grey', [a, 'd-bold'])}${A(`M362 ${34 + i * 56} H406`)}${B(410, 14 + i * 56, 290, 40, k, [b])}`).join('')}`
      },
      {
        id: 'three', viewBox: '0 0 720 300', title: 'Three ways to compare',
        desc: 'A table of six pairs compared with two equals, three equals and Object.is. String 7 and number 7: true, false, false. Empty string and 0: true, false, false. null and undefined: true, false, false. null and 0: false, false, false. NaN and NaN: false, false, true. 0 and minus 0: true, true, false.',
        caption: '`===` and `Object.is` differ for **`NaN`** and **`-0`** only.',
        svg: `${T(330, 24, '==', 'd-mono d-bold d-mid')}${T(470, 24, '===', 'd-mono d-bold d-mid')}${T(610, 24, 'Object.is', 'd-mono d-bold d-mid')}${[["'7' and 7", 'TFF'], ["'' and 0", 'TFF'], ['null and undefined', 'TFF'], ['null and 0', 'FFF'], ['NaN and NaN', 'FFT'], ['0 and -0', 'TTF']].map(([n, r], i) => `${T(16, 64 + i * 42, n, M)}${[...r].map((v, j) => B(275 + j * 140, 44 + i * 42, 110, 32, v === 'T' ? 'f-green' : 'f-grey', [v === 'T' ? 'true' : 'false', M])).join('')}`).join('')}`
      },
      {
        id: 'prim', viewBox: '0 0 720 250', title: 'How an object becomes a primitive',
        desc: 'First, if the object has a Symbol.toPrimitive method, it is called with a hint and decides. If not, for the hint string the order is toString then valueOf; for the hints number and default it is valueOf then toString. The first one that returns a primitive wins. If neither does, a TypeError is thrown.',
        caption: 'An ordinary object asks **`valueOf`** first, except when text is wanted.',
        svg: `${B(20, 24, 330, 52, 'f-purple', ['[Symbol.toPrimitive](hint)', M], ['if it exists, it decides', S])}${A('M185 80 V106')}${T(196, 98, 'if not', 'd-dim')}
          ${B(20, 110, 330, 52, 'f-blue', ['hint number or default', 'd-bold'], ['valueOf, then toString', M])}${B(370, 110, 330, 52, 'f-yellow', ['hint string', 'd-bold'], ['toString, then valueOf', M])}${A('M185 166 V190')}${A('M535 166 V190')}${B(20, 194, 680, 40, 'f-green', ['first primitive result wins, otherwise TypeError'])}`
      },
      {
        id: 'plus', viewBox: '0 0 720 230', title: '+ is the odd one out',
        desc: 'The plus operator: if either side is a string, the two are joined, so 3 plus string 2 gives string 32. The minus, times and divide operators always convert to numbers, so string 7 minus 2 gives the number 5.',
        caption: '`+` **joins** when it sees a string. The other sums always make **numbers**.',
        svg: `${T(180, 24, '+', 'd-title d-mid d-mono')}${B(30, 44, 300, 46, 'f-grey', ["3 + '2'", M])}${A('M180 94 V124', '-bad')}${B(30, 128, 300, 46, 'f-red', ["'32'", M])}${T(180, 204, 'joined, because one side is text', 'd-bad d-mid')}
          ${T(540, 24, '-  *  /', 'd-title d-mid d-mono')}${B(390, 44, 300, 46, 'f-grey', ["'7' - 2", M])}${A('M540 94 V124', '-good')}${B(390, 128, 300, 46, 'f-green', ['5', M])}${T(540, 204, 'the string becomes a number', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'empty', viewBox: '0 0 720 380', title: 'Is an empty list of tickets false?',
      desc: 'Seven frames that follow chosen == false when chosen is an empty array. false becomes 0. The array is asked for a primitive: valueOf returns the array itself, then toString returns the empty string. The empty string becomes 0. 0 equals 0, so the answer is true, although the array itself is truthy.',
      svg: `<g class="step-frame" data-caption="Step 1: Ravi has not picked any tickets, so chosen is an empty array. The code asks chosen == false. The two types are object and boolean.">${fr(upto(1))}</g>
        <g class="step-frame" data-caption="Step 2: one side is a boolean, so it becomes a number first. false turns into 0. Now the question is [] == 0.">${fr(upto(2), 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 3: an object and a number. The array must become a primitive. valueOf is asked first, and for an array it returns the array itself, which is not a primitive.">${fr(upto(3), 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 4: so toString is asked next. An empty array joins to the empty string. Now the question is '' == 0.">${fr(upto(4), 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 5: a string and a number. The string becomes a number, and an empty string becomes 0.">${fr(upto(5), 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: now both sides are numbers, so they are compared like ===. 0 equals 0, and chosen == false is true.">${fr(upto(6), 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: yet if (chosen) runs its body, because every object is truthy. == and if use different rules. To ask whether no ticket was picked, write chosen.length === 0.">${fr(upto(6), 'f-green', 'but Boolean(chosen) is true', 'd-warn')}</g>`
    }],
    bigPicture: [
      'JavaScript values have **types**. When two types meet, a language must either refuse, or convert one of them. JavaScript often converts, and the rules for doing so are fixed. You can learn them, but the better habit is to convert yourself and never rely on them.',
      { figure: 'form' },
      'The story is a **raffle** at a jumble sale. Gail runs the desk. Ravi holds ticket 7, and the drum picks 7. Three tickets have been sold, and Gail types 2 more into a box. Everything typed into a form arrives as **text**, even when it looks like a number.'
    ],
    stepsIntro: ['The walks below were run in Node.js 26, and their output is quoted. Comparisons in this guide follow the ECMAScript specification, the rule book of the language, so browsers agree.'],
    steps: [
      {
        title: 'know what kind of value you hold',
        body: [
          'Before you compare, ask what each side is. `typeof` answers: `\'string\'`, `\'number\'`, `\'boolean\'`, `\'undefined\'`, `\'bigint\'`, `\'symbol\'`, `\'object\'` or `\'function\'`. One famous mistake in the language: `typeof null` is `\'object\'`, although `null` is a primitive.',
          'Text arrives from many places: a form field, the address bar, a file, `localStorage`, a server response that was not decoded. A field of type `number` in a page is no exception: its `value` is still a string. So the program has to turn `\'7\'` into `7` before it can treat it as a number.',
          'Why does it matter so much? The two kinds behave differently with the same signs. A number 7 plus 2 is 9. A string `\'7\'` plus 2 is `\'72\'`. Numbers are ordered by size, but two strings are ordered character by character, so `\'10\' < \'9\'` is `true`: the first character `1` comes before `9`. A list of ticket numbers kept as text would sort in a strange order for the same reason.',
          'The count of sold tickets shows the problem at once. `sold` is the number 3, and `form.extra` is the string `\'2\'`. The line `sold = sold + form.extra` does not add. It joins, and `sold` becomes the string `\'32\'`. The winner check `form.ticket === drawn` compares a string with a number and answers `false`.',
          { callout: { kind: 'warn', paras: ['Nothing threw an error in either line. That is why coercion bugs are found late: the program keeps running with the wrong values.'] } }
        ]
      },
      {
        title: 'compare with === and know its special cases',
        body: [
          '`===` is **strict equality**. If the two sides have different types, the answer is `false` at once. If they have the same type, it compares the values: two strings must have the same characters, two numbers the same number.',
          'Two number cases surprise. `NaN === NaN` is `false`. `NaN` means "this was meant to be a number and failed", and the standard for decimal numbers says it equals nothing, not even itself. To test for it, write `Number.isNaN(x)`. Do not confuse it with the older global function `isNaN`, which converts its argument first: `isNaN(\'abc\')` is `true`, but `Number.isNaN(\'abc\')` is `false`, because a string is not the value `NaN`. And `0 === -0` is `true`. A negative zero can appear without you asking, for example from `Math.round(-0.4)`. The two zeros are separate values, which you can tell apart because `1 / -0` is `-Infinity`.',
          '`Object.is(a, b)` is a third comparison. It behaves like `===` except for these two cases: `Object.is(NaN, NaN)` is `true`, and `Object.is(0, -0)` is `false`.',
          { figure: 'three' },
          'For **objects** and arrays, `===` asks whether both sides are the very same object. `{ number: 7 } === { number: 7 }` is `false`, because there are two objects that only look alike. Two names that point to one object are equal. To compare contents, you compare the fields you care about, or use a deep-equality helper.'
        ]
      },
      {
        title: 'follow the steps of ==',
        body: [
          '`==` is **loose equality**. It asks a fixed list of questions, in order, and stops at the first that fits. These are the rules from the specification, in short form.',
          { figure: 'ladder' },
          'Take the rows one at a time. Row 1: two sides of the same type are compared exactly as `===` would, so `==` changes nothing there. Row 2: `null == undefined` is `true`. Neither of them equals anything else: `null == 0` is `false`, and so is `null == false`, because no rule turns `null` into a number here.',
          'Rows 3 and 4. A number and a string: the string becomes a number with the same rules as `Number()`. That is why `\'\' == 0` is `true`. A **boolean** on either side becomes a number first: `true` is 1 and `false` is 0. So `\'0\' == false` is `true`: `false` becomes 0, then the string `\'0\'` becomes 0.',
          'Row 5 covers an object beside a string, a number, a bigint or a symbol: the object is turned into a primitive, and the list starts again. Row 6 is everything else, such as `null` beside `false`, and the answer is `false`. This short form leaves out two special rows for bigint values.',
          { stepper: 'empty' },
          'The same steps explain the famous line `[] == ![]`. The `!` runs first and turns the empty array into `false`, since every object is truthy. What is left is `[] == false`, which is the case in the pictures, and it is `true`.',
          'These rules are not symmetrical in the way people expect. `\'\' == 0` is `true` and `\'0\' == 0` is `true`, but `\'\' == \'0\'` is `false`, because two strings are compared as strings.',
          { table: { title: 'Pairs worth knowing with ==', head: ['Comparison', 'Result', 'Why'], rows: [['`\'7\' == 7`', '`true`', 'String becomes number'], ['`\'\' == 0`', '`true`', '`Number(\'\')` is 0'], ['`\'0\' == false`', '`true`', 'Both end as 0'], ['`\'\' == \'0\'`', '`false`', 'Two strings, compared as text'], ['`null == undefined`', '`true`', 'A special rule'], ['`null == 0`', '`false`', 'No rule for it'], ['`NaN == NaN`', '`false`', '`NaN` equals nothing']], note: '`null >= 0` is `true` even though `null == 0` is `false`. Comparisons with `<` and `>=` convert `null` to 0, but `==` does not.' } }
        ]
      },
      {
        title: 'turn objects into primitives',
        body: [
          'When an object meets a number or a string in `==`, or appears in a sum, JavaScript needs a **primitive** from it. It passes along a **hint** that says what kind it wants.',
          { figure: 'prim' },
          'If the object has a method under the key `Symbol.toPrimitive`, that method receives the hint and returns the primitive. Otherwise JavaScript calls `valueOf` and `toString` in an order set by the hint. For the hints `number` and `default`, `valueOf` comes first; for `string`, `toString` comes first. The first call that returns a primitive wins.',
          '`==` and `+` use the hint `default`. `-`, `*` and `/` ask for a number. A template literal or `String(x)` asks for a string. For a plain object or array, `valueOf` returns the object itself, so the job falls to `toString`: an array gives its items joined with commas, and a plain object gives `\'[object Object]\'`. That is why `[7] == 7` is `true`.',
          'One built-in type differs: a `Date` treats `default` like `string`. So `date + 1` gives text, while `date - 1` gives a number of milliseconds.'
        ]
      },
      {
        title: 'watch + against the other operators',
        body: [
          'The `+` sign has two jobs. It first turns both sides into primitives. If either one is then a **string**, it joins them. Otherwise it adds numbers. The other sums, `-`, `*`, `/`, `%` and `**`, only know numbers, and convert both sides.',
          { figure: 'plus' },
          'Order matters, because `+` works from left to right. `1 + 2 + \'3\'` is `\'33\'`: first 1 + 2 makes 3, then 3 joins with `\'3\'`. `\'1\' + 2 + 3` is `\'123\'`: the first step already makes a string.',
          'Never use `-` or `+` in front of a value as a trick to force a number. Write `Number(x)`. The next reader should not have to guess what you meant.',
          'At the raffle this is the difference between a right count and a wrong one. With `sold` equal to 3, `sold + \'2\'` gives `\'32\'`, while `sold - \'2\'` gives the number 1. The same pair of values, and two completely different results.'
        ]
      },
      {
        title: 'know truthy and falsy, and choose ?? or ||',
        body: [
          'In an `if`, a value is treated as yes or no. These are **falsy**: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined` and `NaN`. Every other value is **truthy**, including `\'0\'`, `\'false\'`, `[]` and `{}`. The one odd exception is `document.all`, an old browser object that behaves like `undefined` so that old scripts keep working. You will not create it yourself.',
          '`a || b` gives `a` if `a` is truthy, and otherwise `b`. `a ?? b` gives `b` only if `a` is `null` or `undefined`. This matters at the raffle. A buyer may choose 0 extra tickets. With `quantity || 1` the 0 is replaced by 1 and the buyer is charged for a ticket he did not want. With `quantity ?? 1` the 0 stays.',
          '`??` cannot be mixed with `||` or `&&` without brackets. `a || b ?? c` is a `SyntaxError`, which forces you to say what you mean.'
        ]
      },
      {
        title: 'convert on purpose',
        body: [
          'Do the conversion once, where the data enters, and check the result. Then the rest of the program compares numbers with `===`.',
          '`Number(text)` reads the whole text. Spaces around it are ignored, and text that is not one complete number gives `NaN`: `Number(\'12p\')` is `NaN`. But an empty string or a string of spaces gives **0**, so test for it first. `parseInt(text, 10)` reads digits from the start and stops at the first other character: `parseInt(\'12p\', 10)` is 12, and `parseInt(\'3.9\', 10)` is 3. It also gives `NaN` for an empty string.',
          { table: { title: 'The same text, two readers', head: ['Text', '`Number(text)`', '`parseInt(text, 10)`'], rows: [['`\'\'`', '0', '`NaN`'], ['`\'  42  \'`', '42', '42'], ['`\'12p\'`', '`NaN`', '12'], ['`\'3.9\'`', '3.9', '3'], ['`\'1e3\'`', '1000', '1']], note: 'For a ticket number you want the whole text to be a whole number, so use `Number` and then `Number.isInteger`.' } },
          'A second place where the choice of equality hides is arrays. `[7, NaN].indexOf(NaN)` gives -1, because `indexOf` uses the rules of `===`. `[7, NaN].includes(NaN)` gives `true`, because `includes`, like `Set` and `Map` keys, treats `NaN` as equal to itself.',
          'There is one use of `==` that many teams accept. `if (x == null)` is true when `x` is `null` or `undefined`, and for no other value you are likely to meet. It is shorter than `x === null || x === undefined`, and it says exactly that.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a comparison surprises you' },
      { ordered: ['Print both sides and their types: `console.log(a, typeof a, b, typeof b)`.', 'If one is a string that should be a number, find where it came in and convert there.', 'If you see `==`, change it to `===` and see what breaks. It shows the hidden conversion.', 'If a result is `NaN`, find the first conversion that failed.', 'For objects, ask whether you meant "same object" or "same contents".'] }
    ],
    staffIntro: 'A senior answer is less about the odd cases and more about where conversion should happen, and how to keep it out of the rest of the code.',
    staffPoints: [
      { title: 'Convert at the edge of the program', body: [
        'Every entry point, such as a form, a query string, or a response from another service, is where text becomes typed data. Put the checks there, in one function per shape, and reject bad values with a clear message. Code further in can then assume that a ticket number is a number.',
        'Libraries that check shapes at run time can do this for larger data. The principle is the same: **parse once, then trust**.'
      ] },
      { title: 'Let tools forbid the loose form', body: [
        'The ESLint rule `eqeqeq` reports `==`. It has an option, `smart`, that allows the `null` comparison and a few other safe cases. TypeScript can also report comparisons between types that cannot be equal, such as a string with a number. A rule in a tool is better than a warning in a review.'
      ] },
      { title: 'Equality decides what re-renders', body: [
        'Many libraries decide whether something changed by comparing with `Object.is`. React does that for state. A new object with the same contents counts as a change, and the same object mutated in place does not.',
        'This is the same identity rule as in step 2, and it explains why you copy an object before changing it.'
      ] },
      { title: 'Numbers have more traps than equality', body: [
        '`0.1 + 0.2 === 0.3` is `false`, because decimal fractions are stored in binary. For money, count in pence or cents, as whole numbers. Very large whole numbers beyond `Number.MAX_SAFE_INTEGER` lose precision, so keep long identifiers as strings and compare them as strings.',
        { callout: { kind: 'staff', paras: ['An order number read as a number can change its last digits without any error. Treat identifiers as text, even if they look like numbers.'] } }
      ] }
    ],
    walks: [
      { label: 'raffle.js: the first version', lang: 'js',
        code: `// raffle.js: the first version of the raffle desk
const drawn = 7;              // the number pulled from the drum
const form = { ticket: '7', extra: '2' };  // a form always gives text

let sold = 3;
sold = sold + form.extra;
console.log('tickets sold:', sold);

if (form.ticket === drawn) {
  console.log('Winner!');
} else {
  console.log('No winner.');
}

// Output:
// tickets sold: 32
// No winner.`,
        notes: [
          '`form.extra` is a string, so `+` joins: `3` and `\'2\'` become `\'32\'`.',
          '`===` sees a string and a number and says `false`, so Ravi does not get his hamper.',
          'Changing `===` to `==` would fix the second bug, but not the first one.'
        ] },
      { label: 'raffle-fixed.js: convert once, then use ===', lang: 'js',
        code: `// raffle-fixed.js: turn the text into a number once, where it arrives
function readWhole(text) {
  const trimmed = text.trim();
  if (trimmed === '') return null;          // Number('') would give 0
  const value = Number(trimmed);
  return Number.isInteger(value) && value >= 1 && value <= 100 ? value : null;
}

const drawn = 7;
for (const typed of ['7', ' 7 ', '', 'seven', '7.5', '12p']) {
  const ticket = readWhole(typed);
  const result = ticket === null ? 'ask again' : ticket === drawn ? 'winner' : 'no prize';
  console.log(JSON.stringify(typed), ticket, result);
}

let sold = 3;
sold += readWhole('2') ?? 0;
console.log('tickets sold:', sold);

// Output:
// "7" 7 winner
// " 7 " 7 winner
// "" null ask again
// "seven" null ask again
// "7.5" null ask again
// "12p" null ask again
// tickets sold: 5`,
        notes: [
          'The empty check comes **before** `Number`, because `Number(\'\')` is 0.',
          '`Number.isInteger` rejects `NaN` and `7.5`, and the range keeps out numbers that are not on any ticket. The raffle has tickets 1 to 100.',
          'The function returns `null` for bad input. `??` then adds 0 instead of `null`.',
          'After this line, the comparison `ticket === drawn` needs no tricks.'
        ] },
      { label: 'compare.js: the same pairs, three ways', lang: 'js',
        code: `// compare.js: the same pairs, three ways
const pairs = [
  ["'7' and 7", '7', 7],
  ["'' and 0", '', 0],
  ["'0' and false", '0', false],
  ['null and undefined', null, undefined],
  ['null and 0', null, 0],
  ['NaN and NaN', NaN, NaN],
  ['0 and -0', 0, -0]
];

for (const [name, a, b] of pairs) {
  console.log(name.padEnd(20), a == b, a === b, Object.is(a, b));
}

const mine = { number: 7 };
const yours = { number: 7 };
console.log(mine === yours, mine === mine);
console.log([7, NaN].indexOf(NaN), [7, NaN].includes(NaN));

// Output (columns: ==, ===, Object.is):
// '7' and 7            true false false
// '' and 0             true false false
// '0' and false        true false false
// null and undefined   true false false
// null and 0           false false false
// NaN and NaN          false false true
// 0 and -0             true true false
// false true
// -1 true`,
        notes: [
          'The columns are in the order `==`, `===`, `Object.is`.',
          '`mine` and `yours` look alike, but they are two objects, so they are not equal.',
          'The last line shows that `indexOf` and `includes` use different rules for `NaN`.'
        ] },
      { label: 'objects.js: which method is called', lang: 'js',
        code: `// objects.js: how an object turns into a primitive
const ticket = {
  number: 7,
  valueOf() { console.log('  valueOf'); return this.number; },
  toString() { console.log('  toString'); return 'ticket ' + this.number; }
};

console.log(ticket == 7);
console.log(ticket + 1);
console.log(\`\${ticket}\`);

const book = {
  [Symbol.toPrimitive](hint) {
    return hint === 'number' ? 50 : 'a book of 5 tickets';
  }
};

console.log(book * 2);
console.log(book + ' here');
console.log(String(book));

// Output:
//   valueOf
// true
//   valueOf
// 8
//   toString
// ticket 7
// 100
// a book of 5 tickets here
// a book of 5 tickets`,
        notes: [
          '`==` and `+` call `valueOf` first, so `ticket` behaves like the number 7.',
          'The template literal wants text, so `toString` comes first.',
          '`book` decides by itself. `*` sends the hint `number`, `+` sends `default`, and `String` sends `string`.',
          'Few programs need these methods. Know them to explain surprises, not to use them for cleverness.'
        ] }
    ],
    demos: [
      {
        title: 'Compare any two values',
        intro: 'Choose two values. The demo compares them with all three operators and shows the steps that `==` takes.',
        markup: `<div class="demo-controls"><label>a <select class="eq-a"></select></label><label>b <select class="eq-b"></select></label></div><div class="demo-stage"><ol class="eq-steps"></ol></div><p class="demo-readout eq-read" aria-live="polite"></p>`,
        css: '.eq-steps{margin:0;padding-left:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const values = [["0", () => 0], ["-0", () => -0], ["1", () => 1], ["7", () => 7], ["NaN", () => NaN], ["''", () => ''], ["' '", () => ' '], ["'0'", () => '0'], ["'1'", () => '1'], ["'7'", () => '7'], ["true", () => true], ["false", () => false], ["null", () => null], ["undefined", () => undefined], ["[]", () => []], ["[7]", () => [7]], ["{}", () => ({})]];
          const show = v => Object.is(v, -0) ? '-0' : typeof v === 'string' ? "'" + v + "'" : Array.isArray(v) ? '[' + v.join() + ']' : v !== null && typeof v === 'object' ? '{}' : String(v);
          const kind = v => v === null ? 'null' : typeof v;
          function trace(x, y, out) {
            if (kind(x) === kind(y)) { const r = x === y; out.push('Same type (' + kind(x) + '), so compare like ===: ' + r + (kind(x) === 'object' ? ' (two separate objects)' : '') + '.'); return r; }
            if ((x === null && y === undefined) || (x === undefined && y === null)) { out.push('null and undefined: true.'); return true; }
            const next = (a, b, why) => { out.push(why + ', giving ' + show(a) + ' == ' + show(b) + '.'); return trace(a, b, out); };
            if (kind(x) === 'number' && kind(y) === 'string') return next(x, Number(y), 'The string becomes a number');
            if (kind(x) === 'string' && kind(y) === 'number') return next(Number(x), y, 'The string becomes a number');
            if (kind(x) === 'boolean') return next(Number(x), y, 'The boolean becomes a number');
            if (kind(y) === 'boolean') return next(x, Number(y), 'The boolean becomes a number');
            const plain = o => { const v = o.valueOf(); return v !== null && typeof v === 'object' ? o.toString() : v; };
            if (kind(y) === 'object' && (kind(x) === 'string' || kind(x) === 'number')) return next(x, plain(y), 'The object becomes a primitive');
            if (kind(x) === 'object' && (kind(y) === 'string' || kind(y) === 'number')) return next(plain(x), y, 'The object becomes a primitive');
            out.push('No rule fits: false.'); return false;
          }
          for (const sel of ['.eq-a', '.eq-b']) G.put($(sel), values.map(([name], i) => G.el('option', { value: i }, name)));
          function update() {
            const a = values[$('.eq-a').value][1](), b = values[$('.eq-b').value][1]();
            const out = []; trace(a, b, out);
            G.put($('.eq-steps'), out.map(s => G.el('li', {}, s)));
            G.put($('.eq-read'), 'a == b is ' + (a == b) + '. a === b is ' + (a === b) + '. Object.is(a, b) is ' + Object.is(a, b) + '.');
          }
          $('.eq-a').value = '14'; $('.eq-b').value = '11';
          ['.eq-a', '.eq-b'].forEach(s => $(s).addEventListener('change', update));
          update();
        },
        read: 'At the start the demo compares `[]` with `false`, and lists the changes that lead to `true`. The three answers below are the real results from your browser. Try `\'\'` with `\'0\'`, `null` with `0`, and `NaN` with `NaN`. Picking `[]` twice makes two separate arrays.'
      },
      {
        title: 'The raffle desk',
        intro: 'Type what the volunteer typed in the two boxes. The winning number is 7, and three tickets have been sold.',
        markup: `<div class="demo-controls"><label>Ticket number typed <input type="text" class="rf-in" value="7" autocomplete="off"></label><label>Extra tickets typed <input type="text" class="rf-extra" value="2" autocomplete="off"></label></div><div class="demo-stage"><table><thead><tr><th scope="col">Code</th><th scope="col">Result</th></tr></thead><tbody class="rf-rows"></tbody></table></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-rows th{font-weight:400;font-family:monospace;text-align:left}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const readWhole = text => { const t = text.trim(); if (t === '') return null; const v = Number(t); return Number.isInteger(v) && v >= 1 && v <= 100 ? v : null; };
          function update() {
            const typed = $('.rf-in').value, value = readWhole(typed), extra = $('.rf-extra').value;
            const rows = [['Number(typed)', Number(typed)], ['parseInt(typed, 10)', parseInt(typed, 10)], ['typed === 7', typed === 7], ['typed == 7', typed == 7], ['readWhole(typed)', value], ['3 + extra', 3 + extra], ['3 + (readWhole(extra) ?? 0)', 3 + (readWhole(extra) ?? 0)]];
            G.put($('.rf-rows'), rows.map(([code, v]) => G.el('tr', {}, G.el('th', { scope: 'row' }, code), G.el('td', {}, typeof v === 'string' ? "'" + v + "'" : String(v)))));
            G.put($('.rf-read'), value === null ? 'Not a ticket number from 1 to 100: ask again.' : value === 7 ? 'Ticket 7 wins the hamper.' : 'Ticket ' + value + ' does not win.');
          }
          $('.rf-in').addEventListener('input', update); $('.rf-extra').addEventListener('input', update);
          update();
        },
        read: 'With `7` in the box, `typed === 7` is false, but `readWhole` gives the number 7 and the ticket wins. Empty the ticket box: `Number` says 0, `parseInt` says `NaN`, and `readWhole` asks again. Try `12p`, `7.0` and `007`. In the second box, `3 + extra` joins text, while the converted line adds.'
      }
    ],
    mistakes: [
      { wrong: '`===` checks type and value, `==` checks only value.', right: 'Both look at types. `==` converts when they differ, `===` returns `false`.' },
      { wrong: '`if (x == false)` means "x is falsy".', right: '`==` follows its own steps. `[] == false` is true although `[]` is truthy. Write `if (!x)` or test what you really mean.' },
      { wrong: 'Use `x === NaN` to find a bad number.', right: 'That is always false. Use `Number.isNaN(x)`.' },
      { wrong: 'Two objects with the same fields are `===`.', right: 'They are two objects. Compare the fields, or keep one object and pass it around.' },
      { wrong: '`Number(\'\')` is `NaN`, so an empty box will be caught.', right: 'It is 0. Check for an empty string before converting.' },
      { wrong: '`||` and `??` are the same.', right: '`||` replaces any falsy value, including 0 and `\'\'`. `??` replaces only `null` and `undefined`.' },
      { wrong: 'I should fix the bug by using `==` so that the types do not matter.', right: 'Convert the text once, where it enters, and compare numbers with `===`.' }
    ],
    say: [
      'With ===, different types are simply not equal. With ==, JavaScript may convert: null and undefined equal each other, strings and booleans become numbers, and objects are turned into primitives.',
      'Object.is is like === but says NaN equals NaN and that 0 and minus zero differ. React uses it to decide whether state changed.',
      'Objects are compared by identity, so two equal-looking objects are not ===.',
      'In practice I convert input once at the edge with Number plus checks, use === everywhere else, and allow == null only as a short way of saying null or undefined.'
    ],
    follow: [
      ['Why does `[] + []` give an empty string?', 'Both arrays become primitives with the hint `default`. `valueOf` returns the array, so `toString` is used, which gives an empty string for an empty array. Two empty strings joined are still empty. It is the same machinery as in `==`.'],
      ['Is `typeof null === \'object\'` a feature?', 'No. It is an old mistake that cannot be removed, because old pages rely on it. To test for `null`, compare with `=== null`.'],
      ['When would you choose `Object.is` over `===`?', 'When `NaN` should count as equal to itself, for example to detect whether a cached number changed, or when the sign of zero matters, which is rare. React uses it for state, so a state that stays `NaN` does not cause an update.'],
      ['How would you compare two objects by contents?', 'For small, known shapes I compare the fields. For arbitrary data I use a deep-equality function, and I decide what counts: order of array items, `undefined` fields, dates and `NaN`. Comparing `JSON.stringify` results is fragile, because key order matters and some values are lost.'],
      ['Should a team ban `==` completely?', 'A linter rule with the `smart` option is a good default. It keeps `== null`, which is clear and common. Banning everything is also fine, if the team writes `=== null || === undefined` consistently. Consistency matters more than the choice.']
    ],
    quiz: [
      ['What is `\'5\' + 2`, and what is `\'5\' - 2`?', '`\'52\'` and `3`. `+` joins when it sees a string; `-` converts to numbers.'],
      ['Is `0 == \'\'` true? Is `\'\' == \'0\'` true?', 'The first is `true`, because `\'\'` becomes 0. The second is `false`: two strings are compared as text.'],
      ['What does `null == 0` give?', '`false`. `null` equals only `undefined` under `==`.'],
      ['`const a = [1]; const b = [1];` What are `a == b` and `a === b`?', 'Both `false`. Two arrays, so two different objects.'],
      ['What is `Object.is(-0, 0)`?', '`false`. With `===` it would be `true`.'],
      ['The volunteer leaves the box empty. What does `Number(\'\')` give, and what should the program do?', '0, so check for the empty string first and ask again.'],
      ['What is `count || 1` when `count` is 0, and what is `count ?? 1`?', '1 and 0. `??` keeps the zero.']
    ],
    takeaways: [
      'A form gives text, even from a number field.',
      '`===` never converts; `==` converts by fixed steps.',
      '`null == undefined` is true, and neither equals anything else.',
      '`NaN === NaN` is false, so use `Number.isNaN`; `Object.is` treats `NaN` as equal.',
      'Objects are equal only if they are the same object.',
      '`+` joins when one side is a string; other sums make numbers.',
      '`??` keeps 0 and empty text, `||` replaces them.',
      'Convert once at the edge, check the result, and compare with `===`.'
    ],
    related: ['var-let-const', 'this-rules', 'optional-chaining-edge-cases', 'deep-equal', 'js-basics'],
    staff: [
      'Parse and check input once, at the edge, and keep typed values inside.',
      'Turn on the `eqeqeq` rule with `smart`, so that only safe `==` passes.',
      'Keep long identifiers as strings; numbers lose digits silently.',
      'Remember that change detection by identity makes mutation invisible.'
    ],
    sources: [
      ['ECMAScript: IsLooselyEqual', 'https://tc39.es/ecma262/#sec-islooselyequal'],
      ['ECMAScript: ToPrimitive', 'https://tc39.es/ecma262/#sec-toprimitive'],
      ['ECMAScript: the + operator', 'https://tc39.es/ecma262/#sec-applystringornumericbinaryoperator'],
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['MDN: Number() constructor', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/Number'],
      ['MDN: parseInt', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt'],
      ['MDN: HTMLAllCollection (document.all)', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLAllCollection']
    ],
    portal: {
      good: [
        '`===` never converts. `==` converts: null and undefined match each other, strings and booleans become numbers, objects become primitives.',
        'Objects are compared by identity. Convert input once with checks and use `===`; `== null` is the one common exception.'
      ],
      code: { lang: 'js', tags: ['javascript', 'equality', 'coercion'], src: "console.log('7' === 7, '7' == 7); // false true\nconsole.log(Object.is(NaN, NaN)); // true\nconsole.log(Number(''), parseInt('', 10)); // 0 NaN" }
    }
  });
})();
