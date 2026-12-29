(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('js-output-prediction', {
    schema: 3,
    id: 'js-output-prediction',
    track: 'rapid',
    order: 3,
    level: 'Medium',
    title: 'JS output prediction: 15 snippets (hoisting, this, closures, the event loop)',
    concepts: ['javascript', 'hoisting', 'closures', 'event loop', 'revision'],
    verified: '2026-12-29',
    goal: 'After this guide you can go through a piece of code step by step, say what it prints, and explain why.',
    ask: ['Does this name already have a **value** on this line?', 'Which **variable** does this function see?', 'What is **`this`** in this call?', 'Is it a **copy** or the same object, and does a type change?', 'What runs **now**, what next, and what later?'],
    plain: '"What does this code print?" With this question you do not have to guess quickly. The interviewer wants to hear **how** you go through it. Here are 15 small pieces of code, sorted by the rule that is behind them.',
    start: {
      know: 'You know `let` and `var`, functions, objects, and you have used `setTimeout` and `await`. You have worked through the output sets. Here all topics come mixed, as in an interview.',
      need: 'There are only **five questions** behind almost all such puzzles. They are listed above. Answer them line by line, aloud, and you will get there.'
    },
    words: [
      ['Hoisting', 'Names are known in the whole scope before the first line runs.'], ['Temporal dead zone', 'The time in which `let` and `const` are known but locked.'], ['Shadowing', 'An inner variable covers an outer one with the same name.'], ['Closure', 'A function remembers the variables around it.'], ['this', 'The object that a function was called on.'], ['Strict mode', 'Stricter rules. In modules and classes they are always on.'], ['Reference', 'The way to an object. Copying it does not copy the object.'], ['Coercion', 'JavaScript turns one type into another by itself.'], ['Microtask', 'Runs right after the present code: `then`, and what comes after `await`.'], ['Task', 'Runs later: for example `setTimeout`.'],
      ['Default parameter', 'A value that a parameter gets if nothing or `undefined` is handed over.']
    ],
    big: [
      { figure: 'questions' },
      'Do it like this: cover the output, say your answer aloud, press "Run", and only then read the explanation. If you were wrong, find the **line** at which you went a different way.'
    ],
    lesson: [
      {
        title: 'Names: snippets 1 to 3',
        body: [
          { word: ['Hoisting', 'Before running, JavaScript goes through the scope and registers all names. What each one **contains** at the beginning differs:'] },
          { table: { title: 'Before their own line', head: ['Created with', 'Value'], rows: [['`var`', '`undefined`'], ['`function name() {}`', 'the finished function'], ['`let`, `const`, `class`', 'locked: using it throws an error']] } },
          { play: { id: 's1', title: 'Snippets 1 and 2', js: "// 1\nconsole.log(typeof a, typeof b);\nvar a = 5;\nfunction b() {}\n\n// 2\nvar city = 'Pune';\nfunction show() {\n  console.log(city);\n  var city = 'Delhi';\n}\nshow();", task: 'Explain snippet 2 in one sentence, with the word "shadowing".' } },
          { word: ['Shadowing', 'In snippet 2 there are **two** variables called `city`. The inner one covers the outer one in the whole function, also before its line. So it is `undefined`.'] },
          { word: ['Temporal dead zone', 'And with `let`? The name is known, but locked until its line:'] },
          { play: { id: 's3', title: 'Snippet 3', js: "let count = 1;\n{\n  try {\n    console.log(count);\n    let count = 2;\n  } catch (error) {\n    console.log(error.name);\n  }\n}\nconsole.log(count);", task: 'If `let` were not hoisted, the first line would print 1. What does that prove?' } },
          { think: { q: 'What does `console.log(typeof x); let x;` print?', a: 'Nothing, it throws a ReferenceError. The otherwise so harmless `typeof` also hits the lock.' } }
        ]
      },
      {
        title: 'Closures: snippets 4 to 6',
        body: [
          { word: ['Closure', 'A function remembers the **variable** and not the value that it had at some point.'] },
          { play: { id: 's4', title: 'Snippets 4 to 6', js: "// 4\nconst first = [], second = [];\nfor (var i = 0; i < 3; i++) first.push(() => i);\nfor (let j = 0; j < 3; j++) second.push(() => j);\nconsole.log(first.map(f => f()), second.map(f => f()));\n\n// 5\nfunction counter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = counter(), b = counter();\na(); a();\nconsole.log(a(), b());\n\n// 6\nlet price = 10;\nconst label = () => 'costs ' + price;\nprice = 20;\nconsole.log(label());", task: 'Say for each function which variable it sees, and how many of them there are.' } },
          { list: ['**4:** with `var` there is **one** `i` for the whole loop. At the end it is 3. With `let` each round has its own `j`.', '**5:** each call of `counter()` makes a new `n`. So `a` and `b` do not disturb each other.', '**6:** `label` looks only when it is called. By then the price is 20.'] },
          { think: { q: 'How did people solve snippet 4 before `let` existed?', a: 'With a function around it, called at once: `(function (k) { first.push(() => k); })(i)`. The parameter `k` is new in each round.' } }
        ]
      },
      {
        title: 'this: snippets 7 to 9',
        body: [
          { word: ['this', 'Do not look at where the function is **written**. Look at the call: what is to the left of the dot?'] },
          { word: ['Strict mode', 'If nothing is to the left of the dot, `this` is `undefined` in strict mode. In old scripts it is the window. Say beforehand which one you assume.'] },
          { play: { id: 's7', title: 'Snippets 7 to 9', js: "'use strict';\n// 7\nconst shop = {\n  name: 'Pen shop',\n  hello() { return this?.name; },\n};\nconst hello = shop.hello;\nconsole.log(shop.hello(), hello());\n\n// 8\nconst team = {\n  name: 'Blue',\n  members: ['Asha', 'Ravi'],\n  list() { return this.members.map(m => m + ' in ' + this.name); },\n};\nconsole.log(team.list());\n\n// 9\nconst bound = shop.hello.bind({ name: 'first' });\nconsole.log(bound.call({ name: 'second' }));", task: 'In snippet 8 replace the arrow function by `function (m) { … }`. What happens?' } },
          { list: ['**7:** `hello()` has nothing in front of the dot. The connection to `shop` is lost.', '**8:** an arrow function has no `this` of its own. It takes that of `list`.', '**9:** what `bind` has fixed cannot be changed again by `call`.'] },
          { think: { q: 'What does `setTimeout(shop.hello, 0)` do with `this`?', a: 'Only the function is handed over, not the `shop.` in front of it. So as in snippet 7. Better: `setTimeout(() => shop.hello(), 0)`.' } }
        ]
      },
      {
        title: 'Values: snippets 10 to 12',
        body: [
          { word: ['Reference', 'With objects and lists, `=` copies only the way to it. `{ ...x }` copies one level, and anything deeper is still shared.'] },
          { word: ['Coercion', 'With `+`, one text is enough and everything becomes text. With `-` everything becomes a number.'] },
          { play: { id: 's10', title: 'Snippets 10 to 12', js: "// 10\nconst one = { name: 'Asha', tags: ['new'] };\nconst two = { ...one };\ntwo.name = 'Ravi';\ntwo.tags.push('vip');\nconsole.log(one.name, one.tags);\n\n// 11\nconsole.log('5' + 2, '5' - 2, null + 1, undefined + 1, [] + 1);\n\n// 12\nconsole.log([10, 9, 1].sort());\nconsole.log([10, 9, 1].sort((a, b) => a - b));\nconsole.log([1, 2, 3].map(parseInt));", task: 'Which arguments does `parseInt` get in the last line? Write the three calls down.' } },
          { list: ['**10:** `name` was copied, but `tags` is one list for both.', '**11:** text wins with `+`. `null` counts as 0, `undefined` becomes `NaN`, an empty list becomes an empty text.', '**12:** without a function, `sort` compares **as text**. And `map` also gives the position: `parseInt(\'2\', 1)` is `NaN`.'] },
          { think: { q: 'How do you write the last line so that it is right?', a: '`.map(Number)` or `.map(text => parseInt(text, 10))`. Then the position does not get in the way.' } }
        ]
      },
      {
        title: 'Functions: three more snippets',
        body: [
          { word: ['Default parameter', "`function f(a, b = 2)`: `b` becomes 2 if it is **missing or `undefined`**. With `null`, 0 or `''` it stays what was handed over."] },
          { play: { id: 's16', title: 'Try it: Snippets 16 to 18', task: 'Say for 18 how many lists are created altogether.', js: "// 16\nfunction greet(name = 'you') { return 'Hello ' + name; }\nconsole.log(greet(), '|', greet(undefined), '|', greet(null), '|', greet(''));\n\n// 17\nlet calls = 0;\nconst next = () => ++calls;\nfunction id(n = next()) { return n; }\nconsole.log(id(), id(50), id(), 'calls:', calls);\n\n// 18\nfunction add(item, list = []) { list.push(item); return list; }\nconsole.log(add('a'), add('b'));\nconst mine = ['x'];\nadd('y', mine);\nconsole.log(mine);" } },
          { list: ['**16:** only a missing value and `undefined` get the default. `null` becomes the text "null".', '**17:** the default is calculated at **each** call, and only when it is needed. With `id(50)` `next` does not run at all.', '**18:** each call without a list gets a **new** one. In Python this is different, and therefore a popular trap. A list that was handed over is changed.'] },
          'A detail for the follow-up question: defaults may use the parameters to their left, `(a, b = a * 2)`. The other way round, `(a = b, b = 2)`, throws an error, because `b` is not ready at that time.',
          { think: { q: 'What does `f.length` give for `function f(a, b = 2, c) {}`?', a: '1. Only the parameters before the first default count.' } }
        ]
      },
      {
        title: 'Order: snippets 13 to 15',
        body: [
          'Make three columns on paper: **now**, **next**, **later**.',
          { word: ['Microtask', 'Column "next": `then`, `queueMicrotask`, and everything **after** an `await`.'] },
          { word: ['Task', 'Column "later": `setTimeout`, clicks, answers from the network.'] },
          { stepper: 'columns' },
          { play: { id: 's13', title: 'Snippet 13 and 14', js: "// 13\nconsole.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');\n\n// 14\nasync function meet(name) {\n  console.log(name, 1);\n  await null;\n  console.log(name, 2);\n}\nmeet('Asha');\nmeet('Ravi');\nconsole.log('end');", task: 'Write the whole output on paper first, both snippets together. The order of the last lines is worth it.' } },
          { list: ['**13:** first all of "now", then all of "next", then "later". So A, D, C, B.', '**14:** up to the first `await`, an async function runs **at once**. So Asha 1, Ravi 1, end, and then both second halves.'] },
          { play: { id: 's15', title: 'Snippet 15', js: "const p = new Promise(resolve => {\n  console.log('inside');\n  resolve('done');\n  console.log('after resolve');\n});\np.then(value => console.log(value));\nconsole.log('outside');", task: 'Which of the four lines surprises most people, and why?' } },
          { think: { q: 'Does `resolve()` end the function in the promise?', a: 'No. It only sets the result. The rest of the function runs on. Anyone who wants to end it writes `return resolve(…)`.' } }
        ]
      },
      {
        title: 'A method for any snippet',
        body: [
          'What do you do if a snippet comes that is on no list? Work with paper, always in the same order:',
          { ordered: ['**Names.** Go over the code once and note what exists before the first line runs: `var` with `undefined`, functions finished, `let` locked.', '**Boxes and arrows.** Draw each object once. Draw arrows from the names to it. Two arrows to the same box: a change through one is seen through the other.', '**Columns.** Now, next, later. Put each `console.log` into its column.', '**For each function that runs later:** which variable does it see, and what is in it **at that time**?'] },
          { play: { id: 'method', title: 'Try it: use the four steps', task: 'First on paper. Then change `var` to `let`.', js: "var box = { n: 1 };\nconst other = box;\nfor (var i = 0; i < 2; i++) setTimeout(() => console.log('later', i, box.n), 0);\nPromise.resolve().then(() => { box.n = 5; console.log('next', other.n); });\nbox = { n: 100 };\nconsole.log('now', other.n, box.n);" } },
          'Did you get the last lines right? `other` still points at the first box, `box` at the new one. The promise changes the **new** box to 5. So "next" shows 1 (the old one), and "later" shows 5 (the new one).',
          'Anyone who draws the arrows cannot fall into this trap. Anyone who only reads nearly always does.',
          { think: { q: 'You have three minutes and the snippet has 40 lines. Where do you begin?', a: 'At the output lines, and go backwards from there: which value do I need, and who changes it? What influences no output, you may skip.' } }
        ]
      },
      {
        title: 'Say it aloud',
        body: [
          'In the interview the way counts more than the result. A good answer sounds like this:',
          { lines: { title: 'An example for snippet 4', lang: 'text', rows: [
            ['"First the names: i is created with var."', 'Name the rule.'],
            ['"So there is one i for the whole loop."', 'What does it mean here?'],
            ['"All three functions see this one, and it is 3 at the end."', 'The result.'],
            ['"I would write let, then each round has its own."', 'And how you would write it.']
          ] } },
          { demo: 0 },
          'If you are stuck: say what you know, and how you would find out the rest. "I am sure about the first three lines. With the fourth one I would look whether `sort` compares as text."',
          { demo: 1 },
          { think: { q: 'Why add how you would write it yourself?', a: 'Because the interviewer does not want such code in the project. It shows that you understand puzzles, but do not build any.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which comes first in Node?', body: [
        '`process.nextTick` comes even before the promises, but only in Node. Both come before every timer.'
      ] },
      { title: 'Arrow functions as methods', body: [
        '`{ name: \'x\', hello: () => this.name }` does not work as one hopes: the arrow takes `this` from outside the object. For methods take the short form `hello() {}`.'
      ] },
      { title: 'A var in a block', body: [
        '`var` does not care about `{}` of an `if` or a `for`. It belongs to the whole function. This is where many of the old puzzles come from.'
      ] },
      { title: 'How to practise', body: [
        'Take code from your own project, cover the right half, and predict. Three snippets a day are better than thirty on the evening before.'
      ] }
    ],
    walk: [
      'And now a larger one that mixes several rules. First read it, and write down your answer:',
      { code: { label: 'mixed', lang: 'js', src: "const list = ['Pen'];\nconst copy = list;\ncopy.push('Bag');\n\nfor (var i = 0; i < 2; i++) {\n  setTimeout(() => console.log('timer', i), 0);\n}\n\n(async () => {\n  console.log('start', list.length);\n  const more = await ['Book'];\n  console.log('after await', more[0]);\n})();\n\nPromise.resolve().then(() => console.log('then', i));\nconsole.log('end', typeof copy);" } },
      { lines: { title: 'Line by line', lang: 'text', rows: [
        ['start 2', '**Now.** `copy` is the same list, so there are two articles. Up to `await` the function runs at once.'],
        ['end object', '**Now.** A list is of the type "object".'],
        ['after await Book', '**Next.** Was queued first. `await` also accepts something that is not a promise.'],
        ['then 2', '**Next.** The loop has long since finished, and there is only one `i`.'],
        ['timer 2', '**Later.** `var`: the same `i` for both.'],
        ['timer 2', '**Later.** The same once more.']
      ] } },
      { play: { id: 'mixed', title: 'Check it', js: "const list = ['Pen'];\nconst copy = list;\ncopy.push('Bag');\n\nfor (var i = 0; i < 2; i++) {\n  setTimeout(() => console.log('timer', i), 0);\n}\n\n(async () => {\n  console.log('start', list.length);\n  const more = await ['Book'];\n  console.log('after await', more[0]);\n})();\n\nPromise.resolve().then(() => console.log('then', i));\nconsole.log('end', typeof copy);", task: 'Change `var` to `let`. One line now throws an error. Which one, and why?' } },
      'All five questions occurred in it. If you got it right, you know the rules. If not, you now know which one to look at again.'
    ],
    mistakes: [
      { wrong: 'Guessing the result at a glance.', right: 'Line by line, and say each step aloud.' },
      { wrong: '"async, so it comes later."', right: 'Up to the first `await` it runs at once.' },
      { wrong: '"A closure saves the value."', right: 'It keeps the variable.' },
      { wrong: '"this is the object where the function is written."', right: 'It is what is to the left of the dot at the call.' },
      { wrong: '"let is not hoisted."', right: 'It is, but it is locked until its line.' }
    ],
    say: [
      'I go through it line by line. First the names: var is known and empty, functions are ready, let and const are locked until their line.',
      'A function remembers the variable and not the value. And this depends on the call: what is to the left of the dot? Arrow functions take it from outside.',
      'For the order I make three columns: now, next, later. Everything after an await comes before every timer.',
      'And then I say how I would write it more clearly.'
    ],
    follow: [
      ['What would snippet 7 print in an old script without strict mode?', 'There `this` is the window for a bare call, and `window.name` is mostly an empty text. That is why I say beforehand which mode I assume.'],
      ['Can hoisting be useful?', 'With functions, yes: you can put the important thing at the top and the helpers below. With variables I do not want to rely on it.'],
      ['What is the difference between `let` in a loop and in front of it?', 'In the head of the `for` there is a new one for each round. In front of the loop there is one for all.'],
      ['Why is `typeof null` "object"?', 'An old mistake from the first version of JavaScript. It was never repaired, because too many pages rely on it.'],
      ['When does a default parameter apply?', 'If the argument is missing or `undefined`. Not with `null`, 0 or an empty text. It is calculated again at each call.']
    ],
    quiz: [
      ['Which value does a `var` have before its line?', '`undefined`.'],
      ['What does a closure remember?', 'The variable, not the value.'],
      ['What is `this` in `const f = obj.f; f()` in strict mode?', '`undefined`.'],
      ['What does `[10, 9, 1].sort()` give?', '`[1, 10, 9]`: it compares as text.'],
      ['When does the code after `await` run?', 'After the present code, before every timer.'],
      ['What do you say at the end?', 'How you would write it more clearly.'],
      ['What does `(a = 1) => a` return for `null`?', '`null`. Only `undefined` triggers the default.']
    ],
    takeaways: [
      'Five questions: name, variable, this, copy, order.',
      '`var`: one box. `let`: one per round.',
      'For `this` look at the call.',
      'Now, next, later.',
      'The way counts more than the result.'
    ],
    figures: [
      {
        id: 'questions', viewBox: '0 0 360 250', title: 'Five questions for each line',
        desc: '1 does the name have a value yet, 2 which variable, 3 what is left of the dot, 4 copy or the same, 5 now, next or later.',
        caption: 'With these five you can solve all 15 snippets.',
        svg: `${[['1', 'Does the name have a value?'], ['2', 'Which variable is seen?'], ['3', 'What is left of the dot?'], ['4', 'A copy, or the same one?'], ['5', 'Now, next or later?']].map(([a, b], i) => B(6, 6 + i * 48, 46, 40, 'f-yellow', a) + B(62, 6 + i * 48, 292, 40, 'f-blue', b)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'columns', viewBox: '0 0 360 200', title: 'Snippet 13 in three columns',
        desc: 'Now: A, D. Next: C. Later: B. First now is worked off, then next, then later.',
        svg: frames([[1, 'The first line prints A at once.'], [2, '`setTimeout` puts B in the column "later".'], [3, '`then` puts C in the column "next".'], [4, 'The last line prints D at once. Now the present code is finished.'], [5, 'First "next" is emptied: C.'], [6, 'Then "later": B. Result: A D C B.']].map(([n, t]) => [t.replace(/`/g, ''), `${[['now', 6], ['next', 126], ['later', 246]].map(([s, x]) => T(x + 54, 20, s, 'd-dim d-small d-mid')).join('')}${B(6, 30, 108, 40, 'f-green', 'A')}${n > 3 ? B(6, 78, 108, 40, 'f-green', 'D') : ''}${n > 2 ? B(126, 30, 108, 40, n > 4 ? 'f-green' : 'f-yellow', 'C') : ''}${n > 1 ? B(246, 30, 108, 40, n > 5 ? 'f-green' : 'f-blue', 'B') : ''}${T(180, 170, 'printed: ' + ['A', 'A', 'A', 'A D', 'A D C', 'A D C B'][n - 1], 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Which question helps?',
        intro: 'You do not have to know the output, only the rule.',
        markup: `<div class="demo-stage"><code class="wq-c"></code></div><div class="demo-controls"><label>Question <select class="wq-s"><option value="0">1: has the name a value?</option><option value="1">2: which variable?</option><option value="2">3: left of the dot?</option><option value="3">4: copy or the same?</option><option value="4">5: now, next, later?</option></select></label><button type="button" class="wq-g">Check</button><button type="button" class="wq-n">Next</button></div><p class="demo-readout wq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['const hi = user.hi; hi();', 2, 'Nothing is left of the dot. this is undefined.'], ['console.log(x); var x = 1;', 0, 'The name is known, but still empty: undefined.'], ['const b = a; b.push(3); console.log(a);', 3, 'The same list. The 3 is in a as well.'], ['fetchIt().then(show); console.log(1);', 4, 'First 1, then show.'], ['let n = 1; const f = () => n; n = 2; f();', 1, 'The function sees the variable, so 2.']]; let at = 0;
          function draw() { G.put($('.wq-c'), Q[at][0]); G.put($('.wq-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          $('.wq-g').addEventListener('click', () => G.put($('.wq-r'), (+$('.wq-s').value === Q[at][1] ? 'Right. ' : 'I would take question ' + (Q[at][1] + 1) + '. ') + Q[at][2])); $('.wq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Anyone who finds the question has almost found the answer.'
      },
      {
        title: 'Text or number?',
        intro: 'What comes out?',
        markup: `<div class="demo-stage"><code class="tn-c"></code></div><div class="demo-controls"><button type="button" class="tn-h">Show the answer</button><button type="button" class="tn-n">Next</button></div><p class="demo-readout tn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [["1 + 2 + '3'", "'33': from left to right. First 3, then text."], ["'3' * '4'", '12: with * everything becomes a number.'], ['true + true', '2: true counts as 1.'], ["[] == ''", 'true: the empty list becomes an empty text. That is why you use ===.'], ['0.1 + 0.2 === 0.3', 'false: 0.30000000000000004. For money count in paise.']]; let at = 0;
          function draw() { G.put($('.tn-c'), Q[at][0]); G.put($('.tn-r'), 'Line ' + (at + 1) + ' of ' + Q.length + '. Say your answer aloud first.'); }
          $('.tn-h').addEventListener('click', () => G.put($('.tn-r'), Q[at][1])); $('.tn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'You do not have to know such things by heart, only the two rules for + and for the rest.'
      }
    ],
    prereqs: [['let-var', 'let, const and var'], ['event-loop', 'now, next and later'], ['shallow-deep-copy', 'a copy or the same object']],
    related: ['let-var', 'event-loop', 'js-rapid-fire', 'shallow-deep-copy', 'execution-context-tdz', 'output-promises-order', 'output-scope-closures'],
    staff: [
      'Ask about mistakes that really happened.',
      'Let a rule catch what surprises people.',
      'Explain big bugs with small snippets.',
      'Never build on the order of a queue.'
    ],
    sources: [
      ['MDN: Hoisting', 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting'],
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'],
      ['MDN: this', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this'],
      ['MDN: Using microtasks in JavaScript', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'],
      ['MDN: Array.prototype.sort()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort'],
      ['Jake Archibald: Tasks, microtasks, queues and schedules', 'https://jakearchibald.com/2015/tasks-microtasks-queues-and-schedules/']
    ],
    portal: {
      good: ['Five questions: 1) has the name a value yet (var undefined, function ready, let/const locked), 2) which variable does the closure see (var one, let one per round), 3) what is left of the dot (arrow: from outside; first bind wins), 4) copy or same object, does a type change (+ glues text, sort compares as text), 5) now / next / later.', 'Inside new Promise and an async function up to the first await run now; then/after await = microtasks, all before the next timer. Speak line by line, name the rule, then say how you would write it so nobody has to puzzle.'],
      code: { lang: 'js', tags: ['hoisting', 'closures', 'event loop'], src: "console.log(typeof a, typeof b);                 // undefined function\nvar a = 5; function b() {}\n\nconst first = [], second = [];\nfor (var i = 0; i < 3; i++) first.push(() => i);     // one i\nfor (let j = 0; j < 3; j++) second.push(() => j);    // one per round\nconsole.log(first.map(f => f()), second.map(f => f()));   // 3 3 3, 0 1 2\n\nconst shop = { name: 'Pen shop', hello() { return this?.name; } }, hello = shop.hello;\nconsole.log(shop.hello(), hello());              // Pen shop undefined (module)\n\nconst one = { name: 'Asha', tags: ['new'] }, two = { ...one };\ntwo.name = 'Ravi'; two.tags.push('vip');\nconsole.log(one.name, one.tags.length);          // Asha 2\n\nconsole.log('5' + 2, '5' - 2, null + 1, undefined + 1, [10, 9, 1].sort());  // 52 3 1 NaN, 1 10 9\n\nsetTimeout(() => console.log('later'), 0);\nconst meet = async n => { console.log(n, 1); await null; console.log(n, 2); };\nmeet('Asha'); meet('Ravi'); console.log('end');  // Asha 1, Ravi 1, end, Asha 2, Ravi 2, later" }
    }
  });
})();
