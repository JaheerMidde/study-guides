(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('equality-coercion', {
    schema: 3,
    id: 'equality-coercion',
    track: 'js',
    order: 2,
    level: 'Easy',
    title: '== vs ===, type coercion, and the equality results that surprise people',
    concepts: ['javascript', 'equality', 'coercion', 'types'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what `==` does behind the scenes, avoid the usual traps, and turn text into numbers safely.',
    ask: ['What is the difference between `==`, `===` and `Object.is`?', 'Which steps does `==` follow, and why is `[] == false` true?', 'Why is `NaN` not equal to itself, and why are two equal-looking objects not equal?', 'How do you turn **text from a form** into a number safely?'],
    plain: 'Why does JavaScript sometimes say that two different things are equal?',
    start: {
      know: 'You know the types `string`, `number` and `boolean`, and you can write an `if`.',
      need: 'Guess every result before you press **Run**. You will be wrong sometimes, and that is exactly how you learn this topic.'
    },
    words: [
      ['Primitive', 'A simple value: a text, a number, true or false, `null`, `undefined`.'], ['Coercion', 'JavaScript changes the type of a value by itself.'], ['Strict equality', '`===` compares without changing the types.'], ['Loose equality', '`==` changes the types first, if they are different.'], ['NaN', 'The result of a calculation that makes no sense.'], ['Truthy', 'A value that counts as true in an `if`.'], ['Falsy', 'A value that counts as false in an `if`.'],
      ['SameValueZero', 'The comparison that Map, Set and includes use. It is like ===, but NaN equals NaN.']
    ],
    big: [
      'JavaScript wants to be helpful. If the types do not fit, it often does not report an error. It changes one of the values and goes on. This is called **coercion**.',
      { lines: { lang: 'js', rows: [
        ["'5' * 2", '10. The text becomes a number.'],
        ["'5' + 2", "`'52'`. This time the number becomes a text."],
        ["'5' == 5", 'true. The text becomes a number for the comparison.']
      ] } },
      'You cannot keep all the results in your head. You do not have to. There are a few rules behind them, and one habit that avoids nearly all the problems: **use `===`.**',
      { figure: 'which' }
    ],
    lesson: [
      {
        title: 'Which type do you have?',
        body: [
          { word: ['Primitive', 'There are seven kinds: string, number, boolean, undefined, null, bigint, symbol. Everything else is an object.'] },
          'You find out the type with `typeof`:',
          { play: { id: 'typeof', title: 'Try it', task: 'Guess each type. Two results are surprising.', js: "console.log(typeof 'hello');\nconsole.log(typeof 5);\nconsole.log(typeof true);\nconsole.log(typeof undefined);\nconsole.log(typeof null);\nconsole.log(typeof [1, 2]);\nconsole.log(typeof NaN);" } },
          '`typeof null` gives `object`. This is an old mistake in the language. It cannot be repaired, because old websites depend on it. An array is an object too. For arrays, use `Array.isArray(value)`.',
          { think: { q: '`NaN` stands for "not a number". What is its type?', a: '`number`. It is the special number for "this calculation has no result".' } }
        ]
      },
      {
        title: '=== compares strictly',
        body: [
          { word: ['Strict equality', 'First the types are compared. If they are different, the answer is false at once. If they are the same, the values are compared.'] },
          'This is easy to understand, and it is what you want nearly always. There are only two special cases:',
          { word: ['NaN', '`NaN === NaN` is **false**. To check for it, use `Number.isNaN(value)`.'] },
          'And with **objects**, `===` does not compare the content. It asks: is it the same object?',
          { play: { id: 'strict', title: 'Try it', task: 'Guess all five.', js: "console.log(5 === '5');\nconsole.log(NaN === NaN);\nconsole.log(Number.isNaN(NaN));\nconsole.log({ a: 1 } === { a: 1 });\n\nconst x = { a: 1 };\nconst y = x;\nconsole.log(x === y);" } },
          { think: { q: 'How do you check whether two arrays have the same content?', a: 'Not with `===`. Compare the length and each item, for example `a.length === b.length && a.every((v, i) => v === b[i])`.' } }
        ]
      },
      {
        title: '== changes the types',
        body: [
          { word: ['Loose equality', 'If both types are the same, `==` works exactly like `===`. If they are different, it follows a list of steps.'] },
          { word: ['Coercion', 'The change of the type. Nearly always, `==` tries to make **numbers** out of both sides.'] },
          { ordered: ['`null` and `undefined` are equal to each other, and to nothing else.', 'Number and text: the text becomes a number.', 'true or false: it becomes 1 or 0.', 'Object and simple value: the object becomes a simple value. Then start again from the top.'] },
          { demo: 0 },
          { think: { q: 'Why is `\'1\' == true`, but `\'2\' == true` is not?', a: '`true` becomes 1. The text `\'1\'` becomes 1, so they are equal. The text `\'2\'` becomes 2, and 2 is not 1.' } }
        ]
      },
      {
        title: 'Objects become simple values',
        body: [
          'What does JavaScript do with an array or an object, when it needs a simple value? Usually it makes a text from it:',
          { table: { title: 'The text of an object', head: ['Value', 'Becomes'], rows: [['`[]`', '`\'\'` (an empty text)'], ['`[1, 2]`', '`\'1,2\'`'], ['`[7]`', '`\'7\'`'], ['`{ a: 1 }`', '`\'[object Object]\'`']] } },
          'Now you can explain the famous question: why is `[] == false` true?',
          { figure: 'steps' },
          'So it is not magic. Each step follows a rule. But nobody wants to think about this in normal code. That is why we use `===`.',
          { think: { q: 'You see the text `[object Object]` on your page. What happened?', a: 'Somewhere an object was put into a text. You probably wanted one of its properties, such as `user.name` in place of `user`.' } }
        ]
      },
      {
        title: 'Comparing with < and >',
        body: [
          'There is no strict version of `<`, `>`, `<=` and `>=`. They always change types. So here `===` thinking does not help you, and you need the rule:',
          { ordered: ['If both sides are objects or other things, they first become simple values.', 'If **both** are texts, they are compared letter by letter, as in a dictionary.', 'In all other cases, both become numbers.', 'If one of them is `NaN`, the answer is always false.'] },
          { table: { title: 'What comes out', head: ['Comparison', 'Result', 'Why'], rows: [["`'10' < '9'`", '**true**', 'Two texts. The first letter `1` comes before `9`.'], ["`'10' < 9`", 'false', 'One number, so both are numbers: 10 and 9.'], ["`'b' > 'a'`", 'true', 'Dictionary order'], ["`'a' > 'B'`", '**true**', 'Capital letters come before small ones in the code table.'], ['`undefined > 0`', 'false', '`undefined` becomes `NaN`.'], ['`null >= 0`', '**true**', '`null` becomes 0.']] } },
          '**The strange case of null.** `null == 0` is false, and `null > 0` is false. But `null >= 0` is **true**. How can that be?',
          'The two signs follow different rules. `==` has the special rule: `null` equals only `undefined`. It never makes a number out of `null`. But `>=` makes a number, and `null` becomes 0. And 0 >= 0 is true.',
          { play: { id: 'less', title: 'Try it', task: 'Guess all six. Then repair the sorting by converting to numbers.', js: "console.log('10' < '9');\nconsole.log('10' < 9);\nconsole.log(null == 0, null > 0, null >= 0);\nconsole.log(undefined == 0, undefined >= 0);\n\nconst sizes = ['10', '9', '100'];\nconsole.log(sizes.toSorted((a, b) => (a < b ? -1 : 1)));", solution: "console.log('10' < '9');\nconsole.log('10' < 9);\nconsole.log(null == 0, null > 0, null >= 0);\nconsole.log(undefined == 0, undefined >= 0);\n\nconst sizes = ['10', '9', '100'];\nconsole.log(sizes.toSorted((a, b) => Number(a) - Number(b)));" } },
          'In practice this hurts with values from forms: `if (age < limit)` compares two texts, and `\'9\'` is then larger than `\'18\'`. Convert first, then compare.',
          'Dates are a nice exception. Two `Date` objects can be compared with `<`, because each becomes a number, the milliseconds since 1970. But `===` between two dates is false, because they are two objects. Use `a.getTime() === b.getTime()`.',
          { think: { q: 'A price is `undefined`, because the server did not send it. What does `if (price < 100) showOffer()` do?', a: 'Nothing. `undefined` becomes `NaN`, and every comparison with `NaN` is false. But `if (!(price >= 100))` would show the offer. So check for the missing value first.' } },
          { word: ['SameValueZero', 'One more rule with a name. `Map`, `Set` and `includes` compare like `===`, but there `NaN` is equal to itself. You find the details under "Going deeper".'] }
        ]
      },
      {
        title: 'The plus sign is special',
        body: [
          'All other signs, such as `-`, `*` and `/`, always calculate. They turn both sides into numbers. The `+` has two jobs: it adds, and it puts texts together.',
          '**The rule:** if one side is a text, `+` puts them together.',
          { play: { id: 'plus', title: 'Try it', task: 'Guess all five. Then explain the last one: JavaScript works from left to right.', js: "console.log('5' + 2);\nconsole.log('5' - 2);\nconsole.log('5' * '2');\nconsole.log('abc' * 2);\nconsole.log(1 + 2 + '3');" } },
          'This is the reason for a very common mistake. The value of an input field is **always a text**. So `price + shipping` becomes `\'1020\'` and not 30.',
          { think: { q: 'What does `1 + 2 + \'3\'` give, and what does `\'1\' + 2 + 3` give?', a: 'The first gives `\'33\'`: first 1 + 2 = 3, then the text. The second gives `\'123\'`, because there is a text from the beginning.' } }
        ]
      },
      {
        title: 'Truthy and falsy',
        body: [
          'In an `if`, any value can stand. JavaScript turns it into true or false:',
          { word: ['Falsy', 'There are only a few: `false`, `0`, `\'\'`, `null`, `undefined`, `NaN` (and the rare `-0` and `0n`).'] },
          { word: ['Truthy', 'Everything else. Also `\'0\'`, `\'false\'`, `[]` and `{}`.'] },
          { play: { id: 'truthy', title: 'Try it', task: 'Which of these count as true?', js: "for (const value of [0, '0', '', ' ', [], null, NaN]) {\n  console.log([value], value ? 'truthy' : 'falsy');\n}" } },
          'The trap is the number 0. `if (count)` is false when the count is 0, although 0 is a valid number. Say what you mean: `if (count !== undefined)`, or `if (count > 0)`.',
          'It is the same with replacement values. `count || 10` replaces 0 too. `count ?? 10` replaces only `null` and `undefined`.',
          { think: { q: '`if (list)` should check whether a list has items. Why is this wrong?', a: 'An empty array is truthy. Write `if (list.length > 0)`.' } }
        ]
      },
      {
        title: 'Converting on purpose',
        body: [
          'Do not wait until JavaScript changes something. Do it yourself, at one clear place:',
          { table: { title: 'From text to number', head: ['Text', '`Number(text)`', '`parseInt(text, 10)`'], rows: [['`\'42\'`', '42', '42'], ['`\'3.7\'`', '3.7', '3'], ['`\'12px\'`', 'NaN', '12'], ['`\'\'`', '**0**', 'NaN'], ['`\'abc\'`', 'NaN', 'NaN']] } },
          '`Number` wants the whole text to be a number. `parseInt` reads from the front as far as it can. **Careful:** `Number(\'\')` is 0. So check first whether the field is empty.',
          { lines: { title: 'Reading a number from a form', lang: 'js', rows: [
            ['const text = input.value.trim();', 'Remove spaces at both ends.'],
            ["if (text === '') return 'Please enter a number.';", 'The empty field is its own case.'],
            ['const n = Number(text);', 'Convert.'],
            ["if (Number.isNaN(n)) return 'This is not a number.';", 'Check the result.'],
            ['return n;', 'From here on, you have a real number.']
          ] } },
          { think: { q: 'A user leaves the field "age" empty. Your code uses `Number(input.value)`. What does it store?', a: '0. The user did not say anything, and your data says that they are 0 years old.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Object.is', body: [
        'It compares like `===`, with two differences: `NaN` is equal to itself, and `0` and `-0` are different. React uses `Object.is` to find out whether a state has changed.'
      ] },
      { title: 'Which comparison do Map and includes use?', body: [
        'The rule is called SameValueZero. `[NaN].includes(NaN)` is true, but `[NaN].indexOf(NaN)` gives -1, because `indexOf` uses `===`. `Map` and `Set` use the same rule as `includes`. So a `Set` keeps only one `NaN`.',
        'With this you know all four ways to compare: `==`, `===`, `Object.is` and SameValueZero. They differ only in changing types, in `NaN`, and in `0` and `-0`.',
        { table: { title: 'The four ways', head: ['', "`'5'` and `5`", '`NaN` and `NaN`', '`0` and `-0`'], rows: [['`==`', 'equal', 'not equal', 'equal'], ['`===`', 'not equal', 'not equal', 'equal'], ['`Object.is`', 'not equal', 'equal', '**not equal**'], ['SameValueZero', 'not equal', 'equal', 'equal']] } }
      ] },
      { title: 'The one good use of ==', body: [
        '`value == null` is true for `null` **and** for `undefined`. Many teams allow exactly this one case, because it is short and clear. The long form is `value === null || value === undefined`.'
      ] },
      { title: 'How an object becomes a simple value', body: [
        'JavaScript first looks for the method `Symbol.toPrimitive`, then for `valueOf`, then for `toString`. When it needs a text, it takes `toString` before `valueOf`. A date is special: with `+` and `==` it becomes a text.'
      ] },
      { title: 'isNaN and Number.isNaN', body: [
        'The old function `isNaN(\'abc\')` converts first and says true, although `\'abc\'` is a text. `Number.isNaN(\'abc\')` does not convert and says false. Use the newer one.'
      ] }
    ],
    walk: [
      'A small calculator for a shopping cart. First the version with the mistake, then the right one:',
      { code: { label: 'cart.js', lang: 'js', src: "// wrong: both values are texts\nfunction total(price, shipping) {\n  return price + shipping;\n}\ntotal('10', '20'); // '1020'\n\n// right\nfunction toNumber(text) {\n  const clean = text.trim();\n  const n = Number(clean);\n  if (clean === '' || Number.isNaN(n)) {\n    throw new Error(`\"${text}\" is not a number`);\n  }\n  return n;\n}\n\nfunction total(price, shipping) {\n  return toNumber(price) + toNumber(shipping);\n}\ntotal('10', '20'); // 30", notes: [
        '**`toNumber`** does the conversion at one place, with all checks.',
        '**An error** is better than a wrong result. Somebody notices it.',
        '**After that**, the `+` has two real numbers and adds them.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write `isEmpty(value)`. It is true for `null`, `undefined`, an empty text and an empty array. It is **false** for 0 and for false.', js: "function isEmpty(value) {\n  \n}\n\nfor (const v of [null, undefined, '', [], 0, false, 'a', [1]]) {\n  console.log([v], isEmpty(v));\n}", solution: "function isEmpty(value) {\n  if (value === null || value === undefined) return true;\n  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;\n  return false;\n}\n\nfor (const v of [null, undefined, '', [], 0, false, 'a', [1]]) {\n  console.log([v], isEmpty(v));\n}" } }
    ],
    mistakes: [
      { wrong: 'Using `==`, because it is shorter.', right: 'It changes types and surprises you. Use `===`.' },
      { wrong: '`value === NaN`', right: 'This is always false. Use `Number.isNaN(value)`.' },
      { wrong: '`if (count)` to check whether there is a number.', right: '0 counts as false. Write `count !== undefined`.' },
      { wrong: 'Comparing two objects with `===` by content.', right: 'It only checks whether it is the same object. Compare the properties.' },
      { wrong: 'Adding the values of input fields directly.', right: 'They are texts. Convert them with `Number` first, and check for an empty field.' },
      { wrong: "`'10' < '9'` is false, because 10 is larger.", right: 'Two texts are compared letter by letter, so it is true. Convert to numbers first.' },
      { wrong: 'Looking for `NaN` with `indexOf`.', right: '`indexOf` uses `===` and never finds it. Use `includes`, or `findIndex(Number.isNaN)`.' }
    ],
    say: [
      'Three equal signs compare without a conversion. Two equal signs convert first when the types are different, mostly to numbers. null and undefined are equal only to each other. I use three signs, and at most value == null as a short check for both.',
      'NaN is not equal to itself, so I use Number.isNaN. Objects are compared by reference and not by content.',
      'The plus sign puts texts together as soon as one side is a text, and the other signs calculate. Values from forms are always texts, so I convert them once, with a check for an empty field, because Number of an empty text is 0.'
    ],
    follow: [
      ['Why is `[] == false` true?', '`false` becomes 0. The array becomes an empty text, and the empty text becomes 0. Then 0 equals 0.'],
      ['Is `typeof null === \'object\'` correct?', 'It is an old mistake that must stay for old websites. I check with `value === null`.'],
      ['When do you use `Object.is`?', 'When `NaN` should be equal to itself. React does it this way for the state.'],
      ['What is the difference between `Number` and `parseInt`?', '`Number` wants the whole text to be a number. `parseInt` reads the beginning and drops the rest, and it gives only whole numbers.'],
      ['Why is `null >= 0` true, but `null == 0` false?', '`>=` turns both sides into numbers, and `null` becomes 0. `==` has its own rule: `null` is equal only to `null` and `undefined`.'],
      ['How do `includes` and `indexOf` differ with `NaN`?', '`includes` uses SameValueZero, so it finds `NaN`. `indexOf` uses `===`, and `NaN` is not equal to itself there.']
    ],
    quiz: [
      ["What does `'5' - 2` give?", '3. The minus always calculates.'],
      ["What does `'5' + 2` give?", "The text `'52'`."],
      ['Is `null == undefined`? And `null === undefined`?', 'The first is true, the second is false, because the types are different.'],
      ['Which of these are falsy: `0`, `\'0\'`, `[]`, `\'\'`?', "`0` and `''`."],
      ["What is `Number('')`?", '0. That is a trap for empty fields.'],
      ['How do you check for `NaN`?', '`Number.isNaN(value)`.'],
      ["What is `'2' > '12'`?", 'true. Both are texts, and `2` comes after `1`.'],
      ['How many items does `new Set([NaN, NaN, 0, -0])` have?', 'Two: one `NaN` and one 0.']
    ],
    takeaways: [
      'Use `===`. It never changes the types.',
      '`==` changes types, mostly into numbers.',
      '`NaN` is not equal to itself, and objects are compared by reference.',
      '`+` puts texts together when one side is a text.',
      'Only a few values are falsy. Think of 0 and the empty text.',
      'Convert values from forms yourself, at one place.',
      '`<` and `>` always change types. Two texts are compared like words in a dictionary.',
      '`Map`, `Set` and `includes` treat `NaN` as equal to itself.'
    ],
    figures: [
      {
        id: 'steps', viewBox: '0 0 360 230', title: 'Why [] == false is true',
        desc: 'Four lines. Line 1: empty array and false. Line 2: empty array and 0. Line 3: empty text and 0. Line 4: 0 and 0, so true.',
        caption: 'In each line, one side is changed. At the end there are two equal numbers.',
        svg: [['[ ]', 'false', 'different types'], ['[ ]', '0', 'false becomes 0'], ["' '", '0', 'the array becomes a text'], ['0', '0', 'the text becomes 0: true']].map(([a, b, t], i) => B(8, 6 + i * 56, 56, 42, i === 2 ? 'f-yellow' : i === 3 ? 'f-green' : 'f-blue', i === 2 ? "''" : a) + T(80, 32 + i * 56, '==') + B(96, 6 + i * 56, 62, 42, i === 1 ? 'f-yellow' : i === 3 ? 'f-green' : 'f-blue', b) + T(170, 32 + i * 56, t, 'd-text')).join('')
      },
      {
        id: 'which', viewBox: '0 0 360 120', title: 'Three ways to compare',
        desc: 'Three boxes. == changes the types. === compares strictly. Object.is also treats NaN as equal to itself.',
        caption: 'For your daily work, take the one in the middle.',
        svg: `${B(6, 20, 110, 70, 'f-red', '==', 'changes types')}${B(125, 20, 110, 70, 'f-green', '===', 'strict')}${B(244, 20, 110, 70, 'f-grey', 'Object.is', 'NaN is NaN')}`
      }
    ],
    demos: [
      {
        title: 'Look inside ==',
        intro: 'Choose two values and see each step.',
        markup: `<div class="demo-controls"><label>Left <select class="eq-a"></select></label><label>Right <select class="eq-b"></select></label></div><div class="demo-stage"><ol class="eq-l"></ol></div><p class="demo-readout eq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const V = [["'5'", '5'], ['5', 5], ["''", ''], ['0', 0], ['true', true], ['false', false], ['null', null], ['undefined', undefined], ['[ ]', []], ['[5]', [5]]];
          for (const s of ['.eq-a', '.eq-b']) V.forEach(([t], i) => { const o = document.createElement('option'); o.value = i; o.textContent = t; $(s).append(o); });
          const show = v => typeof v === 'string' ? "'" + v + "'" : Array.isArray(v) ? '[' + v + ']' : String(v), kind = v => v === null ? 'null' : typeof v;
          function draw() {
            let a = V[$('.eq-a').value][1], b = V[$('.eq-b').value][1]; const strict = a === b, L = [show(a) + ' == ' + show(b)]; let r;
            for (;;) {
              const ka = kind(a), kb = kind(b), none = k => k === 'null' || k === 'undefined';
              if (none(ka) || none(kb)) { r = none(ka) && none(kb); L.push(r ? 'null and undefined are equal to each other' : 'null and undefined are equal to nothing else'); break; }
              if (ka === kb) { r = a === b; L.push(ka === 'object' ? (r ? 'the same object' : 'two different objects') : 'the same type, compare: ' + show(a) + ' and ' + show(b)); break; }
              if (ka === 'boolean') { a = Number(a); L.push('the boolean becomes a number: ' + show(a) + ' == ' + show(b)); }
              else if (kb === 'boolean') { b = Number(b); L.push('the boolean becomes a number: ' + show(a) + ' == ' + show(b)); }
              else if (ka === 'object') { a = String(a); L.push('the array becomes a text: ' + show(a) + ' == ' + show(b)); }
              else if (kb === 'object') { b = String(b); L.push('the array becomes a text: ' + show(a) + ' == ' + show(b)); }
              else { a = Number(a); b = Number(b); L.push('the text becomes a number: ' + show(a) + ' == ' + show(b)); }
            }
            $('.eq-l').replaceChildren(...L.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
            G.put($('.eq-r'), 'With == the result is ' + r + '. With === it is ' + strict + '.');
          }
          $('.eq-a').value = '8'; $('.eq-b').value = '5'; for (const s of ['.eq-a', '.eq-b']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Try `null` with 0, and `[5]` with `\'5\'`. If you can explain the steps, you can answer every question about `==`.'
      }
    ],
    prereqs: [['js-basics', 'types, comparing and `if`'], ['js-objects-arrays', 'references']],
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
      good: ['`===` never converts. `==` converts: null and undefined match each other, strings and booleans become numbers, objects become primitives.', 'Objects are compared by identity. Convert input once with checks and use `===`; `== null` is the one common exception.'],
      code: { lang: 'js', tags: ['javascript', 'equality', 'coercion'], src: "console.log('7' === 7, '7' == 7); // false true\nconsole.log(Object.is(NaN, NaN)); // true\nconsole.log(Number(''), parseInt('', 10)); // 0 NaN" }
    }
  });
})();
