(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('output-types-equality', {
    schema: 3,
    id: 'output-types-equality',
    track: 'rapid',
    order: 8,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Output questions 3: types, equality and coercion (12 snippets)',
    concepts: ['javascript', 'coercion', 'equality', 'numbers', 'output questions'],
    goal: 'After this guide you can predict 12 snippets in which JavaScript converts a value into another type, and name the conversion.',
    ask: ['Which **operator** is it, and which type does it want?', 'What does an object or an array become as a **primitive**?', 'Is the value **truthy** or **falsy**?', 'Is it `NaN`, `null` or `undefined`, for which special rules hold?'],
    plain: '`[] + []`, `"5" - 2`, `null >= 0`: such lines look random. They are not. There are a few fixed conversion rules. Which ones are they, and in which order do they run?',
    start: {
      know: 'You know the types of JavaScript, `===` and `==`.',
      need: 'Nobody has to know a table by heart. Ask for each operator: "Which type does it want?" Then convert both sides, one step at a time.'
    },
    words: [
      ['Primitive', 'A value that is not an object: string, number, bigint, boolean, undefined, null, symbol.'], ['Coercion', 'JavaScript converts a value into another type by itself.'], ['ToPrimitive', 'The step that turns an object into a primitive: it asks `valueOf`, then `toString`.'], ['Truthy and falsy', 'How a value counts in a condition. There are only a few falsy values, and everything else is truthy.'], ['NaN', 'Not a number: the result of a failed number conversion. It is not equal to anything, not even to itself.'], ['Nullish', 'Either `null` or `undefined`.'], ['Short circuit', 'The right side of `&&`, `||` and `??` runs only if it is needed.']
    ],
    big: [
      'Each operator wants a certain type. That is the whole secret:',
      { table: { title: 'What does the operator want?', head: ['Operator', 'Conversion'], rows: [['`-`, `*`, `/`, `%`, `**`, unary `+`', 'both sides become numbers'], ['`+`', 'one side is a string: both become strings. Otherwise numbers'], ['`<`, `>`, `<=`, `>=`', 'both are strings: compare as text. Otherwise numbers'], ['`==`', 'same type: like `===`. Otherwise mostly numbers'], ['`===`', 'no conversion at all'], ['`if`, `!`, `&&`, `||`', 'truthy or falsy']] } },
      { figure: 'path' }
    ],
    lesson: [
      { title: 'Plus and the other operators', body: [
        { word: ['Coercion', '`+` is the only arithmetic operator that also joins strings. So it is the only one that prefers strings.'] },
        { play: { id: 'q1', title: 'Question 1', task: 'Go from left to right. Each line has two operators or a surprise.', js: 'console.log(1 + 2 + \'3\');\nconsole.log(\'1\' + 2 + 3);\nconsole.log(\'6\' / \'2\');\nconsole.log(\'6\' - - \'2\');\nconsole.log(+\'\' , +\' 12 \', +\'12px\');' } },
        { think: { q: 'Why is the first line "33" and the second one "123"?', a: '`+` works from left to right. In line 1, `1 + 2` is still 3, and then a string follows. In line 2, the first step is already `"1" + 2`, so it is a string from the start.' } },
        { play: { id: 'q2', title: 'Question 2', task: '`null` and `undefined` become different numbers. Which ones?', js: 'console.log(null + 1);\nconsole.log(undefined + 1);\nconsole.log(true + true);\nconsole.log(\'a\' + null);\nconsole.log(Number(null), Number(undefined), Number([]), Number({}));' } },
        { think: { q: 'Why is `Number([])` 0, but `Number({})` is `NaN`?', a: 'Both become a string first. An empty array becomes the empty string, and the empty string counts as 0. An object becomes "[object Object]", and this text is not a number.' } }
      ] },
      { title: 'Objects become primitives', body: [
        { word: ['ToPrimitive', 'If an operator needs a primitive and gets an object, JavaScript calls `valueOf()`. If this does not give a primitive, it calls `toString()`. For a template string, `toString()` comes first.'] },
        { word: ['Primitive', 'Only then does the actual operator work with the two primitives.'] },
        { play: { id: 'q3', title: 'Question 3', task: 'What does each side become as a string?', js: 'console.log([] + []);\nconsole.log([1, 2] + [3]);\nconsole.log([] + {});\nconsole.log([10] * [2]);' } },
        { think: { q: 'The first line is empty. Why?', a: 'The string of an array is its elements joined with commas. For an empty array, that is the empty string, and two empty strings together are still empty. `[1, 2] + [3]` becomes "1,2" + "3".' } },
        { play: { id: 'q4', title: 'Question 4', task: 'This object has both methods. Which one is called in each line?', js: 'const price = {\n  valueOf() { return 42; },\n  toString() { return \'forty-two\'; }\n};\nconsole.log(price + 1);\nconsole.log(price + \'\');\nconsole.log(`${price}`);\nconsole.log(price > 41);' } },
        { think: { q: 'Why does `price + ""` give "42" and not "forty-two"?', a: '`+` first asks for a primitive without a preference, so `valueOf` comes first and gives 42. Only then it sees the string and turns 42 into "42". The template string asks for a string directly, so `toString` comes first.' } }
      ] },
      { title: 'Loose and strict equality', body: [
        '`===` never converts. `==` converts if the types differ, and there is one special rule: `null` and `undefined` are loosely equal to each other and to nothing else.',
        { play: { id: 'q5', title: 'Question 5', task: 'Convert to numbers wherever the types differ, except in the special case.', js: 'console.log(0 == \'\');\nconsole.log(0 == \'0\');\nconsole.log(\'\' == \'0\');\nconsole.log(null == undefined, null == 0);\nconsole.log([] == false, [] == ![]);' } },
        { think: { q: 'How can `[] == ![]` be true?', a: '`![]` runs first. An array is truthy, so this is `false`. Now `[] == false` is left. `false` becomes 0, `[]` becomes the empty string and then 0. So the last step is `0 == 0`.' } },
        { word: ['NaN', 'It never equals anything. So `===` cannot find it, and special functions are needed.'] },
        { play: { id: 'q6', title: 'Question 6', task: 'Four ways to compare. Which ones find `NaN`?', js: 'console.log(NaN === NaN, Object.is(NaN, NaN));\nconsole.log([NaN].indexOf(NaN), [NaN].includes(NaN));\nconsole.log(isNaN(\'abc\'), Number.isNaN(\'abc\'));\nconsole.log(0 === -0, Object.is(0, -0));' } },
        { think: { q: 'What is the difference between `isNaN` and `Number.isNaN`?', a: '`isNaN` first converts its argument to a number, so it says true for every text that is not a number. `Number.isNaN` converts nothing. It is true only for the value `NaN` itself. Use this one.' } }
      ] },
      { title: 'Truthy, falsy and short circuits', body: [
        { word: ['Truthy and falsy', 'The falsy values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`. Every object is truthy, also an empty array.'] },
        { play: { id: 'q7', title: 'Question 7', task: 'Which of these run the `if`?', js: 'const values = [0, \'0\', \'\', \' \', [], {}, null, NaN, \'false\'];\nconsole.log(values.filter(Boolean));' } },
        { think: { q: 'A list is `[]`. Does `if (list)` tell you whether it has items?', a: 'No. An array is an object and always truthy. Ask `list.length > 0`. In JSX, write `list.length > 0 && …` with the comparison, because `0 && …` gives 0, and React shows this 0 on the page.' } },
        { word: ['Short circuit', '`a && b` and `a || b` return one of the two **values**, not `true` or `false`.'] },
        { word: ['Nullish', '`??` goes to the right side only for `null` and `undefined`. `||` does it for every falsy value.'] },
        { play: { id: 'q8', title: 'Question 8', task: 'Which value comes out of each expression?', js: 'console.log(0 || 5, 0 ?? 5);\nconsole.log(\'\' || \'none\', \'\' ?? \'none\');\nconsole.log(null ?? undefined ?? \'last\');\nconsole.log(1 && 0 && 2);\nlet n = 0;\nfalse && n++;\ntrue || n++;\nconsole.log(n);' } },
        { think: { q: 'A user may set the volume to 0. Which operator do you use for the default?', a: '`volume ?? 50`. With `||`, the 0 would count as falsy and be replaced by 50, although the user chose it on purpose.' } }
      ] },
      { title: 'Comparing sizes', body: [
        'If both sides are strings, `<` compares them character by character. In all other cases it compares numbers.',
        { play: { id: 'q9', title: 'Question 9', task: 'Text or number? Decide it for each line first.', js: 'console.log(\'10\' < \'9\', \'10\' < 9);\nconsole.log(\'b\' > \'a\', \'B\' > \'a\');\nconsole.log(3 > 2 > 1);\nconsole.log(null > 0, null == 0, null >= 0);' } },
        { think: { q: 'How can `null >= 0` be true, if both other comparisons are false?', a: '`>` and `>=` convert `null` to 0, and `0 >= 0` is true. `==` has the special rule that `null` equals only `null` and `undefined`, so it does not convert. The three operators use different rules.' } },
        { play: { id: 'q10', title: 'Question 10', task: '`sort` without a function has its own rule. What is it?', js: 'console.log([1, 10, 9, 2].sort());\nconsole.log([true, \'b\', 3, null, undefined, \'a\'].sort());\nconsole.log(Math.max(), Math.max(1, null, \'3\'), Math.max(1, undefined));' } },
        { think: { q: 'What does `sort()` do with the values?', a: 'It turns each one into a string and compares the strings. So 10 stands before 2, and `null` is sorted as the text "null". `undefined` always goes to the end. For numbers, give a function: `(a, b) => a - b`.' } }
      ] },
      { title: 'Numbers and typeof', body: [
        { stepper: 'steps' },
        { play: { id: 'q11', title: 'Question 11', task: 'Which of these are a problem in a price calculation?', js: 'console.log(0.1 + 0.2 === 0.3, 0.1 + 0.2);\nconsole.log(parseInt(\'12px\'), Number(\'12px\'));\nconsole.log([\'1\', \'2\', \'3\'].map(parseInt));\nconsole.log((1.005).toFixed(2), 5 / 0, 0 / 0);' } },
        { think: { q: 'Why does `map(parseInt)` go wrong?', a: '`map` calls the function with the element **and** its index. `parseInt` takes the second argument as the base of the number system. So the calls are `parseInt("1", 0)`, `parseInt("2", 1)` and `parseInt("3", 2)`. Base 1 does not exist, and base 2 has no digit 3.' } },
        { play: { id: 'q12', title: 'Question 12', task: 'One answer is a famous old mistake of the language.', js: 'console.log(typeof null, typeof [], typeof function () {});\nconsole.log(typeof NaN, typeof typeof 1);\nconsole.log(typeof class {}, typeof undefined, typeof 10n);' } },
        { think: { q: 'How do you check for an array, and for a real object?', a: '`Array.isArray(x)` for an array. For an object: `typeof x === "object" && x !== null`. `typeof null` is "object" because of a mistake in the first version of JavaScript. Changing it would break old pages.' } }
      ] }
    ],
    deeper: [
      { title: 'The exact steps of ==', body: [
        { ordered: ['Same type: compare like `===`.', '`null` and `undefined`: equal to each other.', 'Number and string: the string becomes a number.', 'A boolean on one side: it becomes a number.', 'An object against a primitive: the object becomes a primitive (ToPrimitive).'] },
        'After each step it starts again at the top. So `[1] == true` becomes `[1] == 1`, then `"1" == 1`, then `1 == 1`.'
      ] },
      { title: 'Why 0.1 + 0.2 is not 0.3', body: [
        'Numbers are stored in base 2 with 53 significant bits. 0.1 has no exact form in base 2, as 1/3 has none in base 10. So a tiny rounding error is stored. For money, calculate in the smallest unit, for example 1999 paise, and format only for display.'
      ] },
      { title: 'The limit of whole numbers', body: [
        'Above `Number.MAX_SAFE_INTEGER` (9,007,199,254,740,991) not every whole number can be stored. `9007199254740993` becomes `9007199254740992`. This matters for long ids from a server: send them as strings, or use `BigInt`.'
      ] },
      { title: 'When == is acceptable', body: [
        '`value == null` is true for exactly `null` and `undefined`. Many teams allow this one case in their lint rules (`eqeqeq` with `null: "ignore"`), because it is short and has no other surprise.'
      ] }
    ],
    walk: [
      'A small function with three hidden conversions. What does it print for these inputs?',
      { play: { id: 'mix', title: 'All together', task: 'Find the line that turns a wrong input into a wrong price instead of an error.', js: 'function total(price, quantity) {\n  const count = quantity || 1;\n  return price + price * (count - 1);\n}\nconsole.log(total(10, 3));\nconsole.log(total(10, 0));\nconsole.log(total(\'10\', 3));\nconsole.log(total(10, \'two\'));' } },
      { lines: { title: 'What happens in each call', lang: 'js', rows: [
        ['total(10, 0)', 'The 0 is falsy, so `||` replaces it by 1. The customer pays for one item. Use `??`.'],
        ["total('10', 3)", '`price * 2` becomes the number 20. But then `"10" + 20` joins strings: "1020".'],
        ["total(10, 'two')", '`"two" - 1` is `NaN`, and every calculation with `NaN` stays `NaN`.'],
        ['Number(price)', 'The repair: convert once at the border of the program, check with `Number.isFinite`, and use only numbers inside.']
      ] } }
    ],
    mistakes: [
      { wrong: '"`+` always adds."', right: 'If one side is a string, it joins.' },
      { wrong: '`x === NaN`', right: '`Number.isNaN(x)`.' },
      { wrong: '`count || 10` for a default.', right: '`count ?? 10`, so that 0 stays 0.' },
      { wrong: '"An empty array is falsy."', right: 'Every object is truthy. Check `length`.' },
      { wrong: 'Learning a table of results by heart.', right: 'Ask which type the operator wants, and convert step by step.' }
    ],
    say: [
      'I ask which type the operator wants. Plus joins if one operand is a string, all other arithmetic operators convert to numbers, and an object is first converted to a primitive with valueOf and then toString.',
      'Strict equality never coerces. Loose equality converts mostly to numbers, with one special case: null and undefined equal only each other.',
      'In real code I avoid the question. I convert input once at the border, use strict equality, and use the nullish operator for defaults, because zero and the empty string can be valid values.'
    ],
    follow: [
      ['Which values are falsy?', '`false`, `0`, `-0`, `0n`, the empty string, `null`, `undefined` and `NaN`. Browsers also treat the old `document.all` as falsy. Everything else is truthy.'],
      ['How do you compare two objects?', '`===` compares references, so two equal-looking objects are different. I compare the fields that matter, or use a deep equal function. `JSON.stringify` depends on the order of the keys and loses some types.'],
      ['Why does `{} + []` sometimes print 0 in the console?', 'At the beginning of a line, `{}` can be read as an empty block. Then only `+[]` is left, and that is 0. In brackets or after `=`, it is an object, and the result is "[object Object]".'],
      ['How do you convert a string to a number safely?', '`Number(text)` rejects "12px", but it turns the empty string into 0. So I check for an empty string first and use `Number.isFinite` on the result.']
    ],
    quiz: [
      ['What is `"3" * "4"`?', '12. `*` wants numbers.'],
      ['What is `1 + "2" - 1`?', '11. First "12", then the number 12 minus 1.'],
      ['Is `null == false`?', 'No. `null` is loosely equal only to `null` and `undefined`.'],
      ['What does `0 ?? 7` give?', '0, because 0 is not nullish.'],
      ['How does `[5, 40].sort()` order the numbers?', '`[40, 5]`, because it compares as text.'],
      ['What does `typeof []` give?', '"object". Use `Array.isArray`.']
    ],
    takeaways: [
      'Which type does the operator want?',
      '`+` prefers strings, all others want numbers.',
      '`null == undefined`, and nothing else equals them.',
      '`NaN` equals nothing. Use `Number.isNaN`.',
      '`??` for defaults, `===` for comparisons.'
    ],
    figures: [
      { id: 'path', viewBox: '0 0 360 200', title: 'The way of an object through +', desc: 'An object is asked for valueOf, then toString. The primitive goes to the operator. One string: join. Otherwise: add numbers.', caption: 'First a primitive, then the question "is one of them a string?"',
        svg: `${B(110, 4, 140, 36, 'f-blue', 'object or array')}${A('M180 42 V58')}${B(60, 60, 240, 36, 'f-yellow', 'valueOf(), then toString()')}${A('M180 98 V114')}${T(180, 130, 'is one side a string?', 'd-bold d-mid')}${A('M120 138 L84 154')}${A('M240 138 L276 154')}${B(4, 156, 160, 40, 'f-green', 'yes: join as text')}${B(196, 156, 160, 40, 'f-purple', 'no: add numbers')}` }
    ],
    steppers: [
      { id: 'steps', viewBox: '0 0 360 110', title: '[] == ![] in five steps', desc: 'not array is false; false becomes 0; array becomes empty string; empty string becomes 0; 0 equals 0.',
        svg: frames([['[]', '![]', 'The question.'], ['[]', 'false', 'The ! runs first. An array is truthy, so ![] is false.'], ['[]', '0', 'A boolean becomes a number: false is 0.'], ['""', '0', 'The array becomes a primitive: the empty string.'], ['0', '0', 'The empty string becomes the number 0. Both sides are equal: true.']].map(([a, b, t]) => [t, `${B(40, 26, 110, 54, 'f-blue', a)}${T(180, 60, '==', 'd-bold d-mid')}${B(210, 26, 110, 54, 'f-green', b)}`])) }
    ],
    demos: [],
    prereqs: [['equality-coercion', 'equality and conversion'], ['js-basics', 'the types'], ['output-scope-closures', 'the way to answer']],
    related: ['equality-coercion', 'js-output-prediction', 'optional-chaining-edge-cases', 'deep-equal', 'output-objects-arrays'],
    staff: ['Convert and validate at the border: form, URL and server response.', 'Turn on the lint rule `eqeqeq`, and TypeScript\'s strict mode, so that these cases do not occur.', 'Explain the rule in one sentence, and then say how you avoid it.'],
    sources: [
      ['MDN: Type coercion', 'https://developer.mozilla.org/en-US/docs/Glossary/Type_coercion'],
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['MDN: Falsy', 'https://developer.mozilla.org/en-US/docs/Glossary/Falsy'],
      ['ECMAScript: IsLooselyEqual', 'https://tc39.es/ecma262/#sec-islooselyequal']
    ],
    portal: { good: ['Ask which type the operator wants: `+` joins if one side is a string, other arithmetic wants numbers, and an object first becomes a primitive (`valueOf`, then `toString`).', '`===` never converts; `null` and `undefined` are loosely equal only to each other; `NaN` equals nothing. Use `??` for defaults.'], code: { lang: 'js', tags: ['coercion', 'equality', 'output'], src: '1 + 2 + \'3\';      // \'33\': left to right, then a string\n\'6\' / \'2\';        // 3: / wants numbers\n[] == false;      // true: \'\' becomes 0\nnull >= 0;        // true, but null == 0 is false\n0 || 5;           // 5, but 0 ?? 5 is 0' } }
  });
})();
