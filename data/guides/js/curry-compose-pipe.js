(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('curry-compose-pipe', {
    schema: 3,
    id: 'curry-compose-pipe',
    track: 'js',
    order: 15,
    level: 'Medium',
    title: 'Implement curry, compose and pipe, and know when they help',
    concepts: ['javascript', 'functional', 'closures', 'helpers'],
    verified: '2026-12-29',
    goal: 'After this guide you can write `curry`, `pipe` and `compose` in a few lines, and you can say when plain code is better.',
    ask: ['Write **`curry(fn)`**, so that `f(1)(2)(3)`, `f(1, 2)(3)` and `f(1)(2, 3)` all work.', 'Write **`pipe`** and **`compose`**. What about several first arguments, or no functions at all?', 'What is the difference between currying, **partial application** and `bind`?', 'When would you **not** use them?'],
    plain: 'Can you build new functions out of small functions, as you put blocks together?',
    start: {
      know: 'You know closures: a function remembers the variables from the place where it was created.',
      need: 'Here functions are used as **values**. We pass them on, return them, and join them. The code is short, but read it slowly.'
    },
    words: [
      ['Currying', 'A function takes its arguments little by little, until it has enough.'], ['Partial application', 'Some arguments are filled in now, the rest come with the next call.'], ['Arity', 'How many arguments a function expects.'], ['fn.length', 'The arity, as JavaScript reports it.'], ['pipe', 'Joins functions from left to right.'], ['compose', 'Joins functions from right to left.'], ['Pure function', 'Same input, same output, and it changes nothing else.'], ['Tap', 'A step that only looks at the value and passes it on.'],
      ['Point-free', 'Writing a function without naming the value that it works on.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'Two different ideas', head: ['Idea', 'Question', 'Example'], rows: [['`curry`', 'How do I give **one** function its arguments later?', '`add(1)(2)`'], ['`pipe`', 'How do I join **several** functions?', '`pipe(trim, lower)`']] } }
    ],
    lesson: [
      {
        title: 'A function that returns a function',
        body: [
          'This is the basis of everything. `add(1)` does not give a number yet, but a function that waits for the second number:',
          { play: { id: 'ret', title: 'Try it: one argument at a time', wait: 100, js: "const add = a => b => a + b;\n\nconst addTen = add(10);\nconsole.log(typeof addTen);\nconsole.log(addTen(5));\nconsole.log(add(1)(2));\nconsole.log([1, 2, 3].map(add(100)).join(' '));", task: 'Create `const double = multiply(2)` in the same way.' } },
          { lines: { title: 'Reading the arrows', lang: 'js', rows: [
            ['a =>', 'A function that takes `a` …'],
            ['  b =>', '… and returns a function that takes `b` …'],
            ['    a + b', '… and calculates. It still knows `a`: a closure.']
          ] } },
          { word: ['Currying', '`add` is written "curried": each argument has its own pair of brackets.'] },
          { think: { q: 'What do you get if you call `add(1, 2)` here?', a: 'A function. The 2 is ignored, because the first function takes only `a`. This inconvenience is what `curry` solves.' } }
        ]
      },
      {
        title: 'Write curry',
        body: [
          'Now we want a helper that makes **any** function this flexible: `f(1)(2)(3)`, but also `f(1, 2)(3)`.',
          { word: ['Arity', 'The helper must know when it has enough. So it needs the number of arguments expected.'] },
          { word: ['fn.length', '`((a, b, c) => 0).length` is 3. JavaScript counts the parameters for us.'] },
          { play: { id: 'curry', title: 'Your own curry', wait: 100, js: "function curry(fn, arity = fn.length) {\n  function collect(got) {\n    return function (...more) {\n      const all = [...got, ...more];\n      return all.length >= arity ? fn.apply(this, all) : collect(all);\n    };\n  }\n  return collect([]);\n}\n\nconst sum = curry((a, b, c) => a + b + c);\nconsole.log(sum(1)(2)(3), sum(1, 2)(3), sum(1)(2, 3), sum(1, 2, 3));\n\nconst withOne = sum(1);\nconsole.log(withOne(2, 3));\nconsole.log(withOne(10, 10));", task: 'Replace `[...got, ...more]` with `got.push(...more)` and use `got`. What does the last line give then?' } },
          { stepper: 'collect' },
          { think: { q: 'Why does each call make a **new** list?', a: 'So that `withOne` stays reusable. If all calls wrote into the same list, the second use would already find the old values in it.' } }
        ]
      },
      {
        title: 'What fn.length does not count',
        body: [
          { play: { id: 'length', title: 'Try it: count the parameters', wait: 100, js: "console.log(((a, b) => 0).length);\nconsole.log(((a, b = 1) => 0).length);\nconsole.log(((...all) => 0).length);\nconsole.log(((a = 1, b, c) => 0).length);", task: 'First guess all four, then run it.' } },
          'It counts only up to the first **default value**, and it does not count `...all`. So our `curry` accepts the number as a second argument: `curry(fn, 3)`.',
          { word: ['Partial application', 'A different thing: fill in **some** values, and the next call runs in any case.'] },
          { code: { label: 'curry, partial application, bind', lang: 'js', src: "const priceText = (currency, amount) => amount + ' ' + currency;\n\nconst inr1 = curry(priceText)('INR');          // waits until there are 2 values\nconst inr2 = priceText.bind(null, 'INR');      // runs at the next call\nconst inr3 = amount => priceText('INR', amount); // the same, easy to read" } },
          { think: { q: 'Which of the three would you take in daily work?', a: 'Mostly the last one. Everybody understands an arrow function at once, and no helper is needed.' } }
        ]
      },
      {
        title: 'Write pipe and compose',
        body: [
          'Three functions in a row read from the inside to the outside: `dash(lower(trim(text)))`. With `pipe` you write them in the order in which they run.',
          { word: ['pipe', '`pipe(trim, lower, dash)` gives **one new function**. It has not run yet.'] },
          { play: { id: 'pipe', title: 'Your own pipe and compose', wait: 100, js: "function pipe(...fns) {\n  for (const fn of fns) {\n    if (typeof fn !== 'function') throw new TypeError('pipe needs functions');\n  }\n  return function (...args) {\n    if (fns.length === 0) return args[0];\n    let value = fns[0].apply(this, args);\n    for (const fn of fns.slice(1)) value = fn.call(this, value);\n    return value;\n  };\n}\nconst compose = (...fns) => pipe(...fns.reverse());\n\nconst trim = s => s.trim();\nconst lower = s => s.toLowerCase();\nconst dash = s => s.replace(/\\s+/g, '-');\n\nconst slug = pipe(trim, lower, dash);\nconsole.log(slug('  About Us '));\nconsole.log(compose(dash, lower, trim)('  About Us '));\nconsole.log(pipe(Math.max, x => x * 2)(3, 9, 4));\nconsole.log(pipe()('unchanged'));", task: 'Swap `trim` and `dash` in the `pipe`. What does the result look like?' } },
          { word: ['compose', 'The same from right to left, as in mathematics. Redux has a function with this name.'] },
          { figure: 'chain' },
          { think: { q: 'Why may only the **first** function take several arguments?', a: 'A function returns exactly one value. So every later step gets only one.' } }
        ]
      },
      {
        title: 'Two traps',
        body: [
          '**Trap 1: too many arguments.** `map` passes three things, and an optional parameter picks up the place:',
          { play: { id: 'trap', title: 'Try it: the place gets in', wait: 100, js: "const price = (paise, digits = 2) => (paise / 100).toFixed(digits);\n\nconsole.log([5000, 5000, 5000].map(price).join(' | '));\nconsole.log([5000, 5000, 5000].map(p => price(p)).join(' | '));", task: 'Which value gets `digits` in the first line at the third price?' } },
          '**Trap 2: async.** An `async` step gives a promise. The next step would then work with a promise instead of a value. For this you need a version that waits:',
          { play: { id: 'async', title: 'Try it: a pipe that waits', wait: 200, js: "const pipeAsync = (...fns) => async value => {\n  for (const fn of fns) value = await fn(value);\n  return value;\n};\n\nconst load = async id => ({ id, name: 'Pen' });\nconst title = product => product.name + ' #' + product.id;\n\nasync function main() {\n  console.log(await pipeAsync(load, title)(7));\n}\nmain();", task: 'Remove the `await` before `fn(value)`. What does `title` make of a promise?' } },
          { think: { q: 'What does `[1, 2].map(add(10))` do, with `add` from step 1? Is there danger here too?', a: 'No. `add(10)` returns `b => …`, which takes only one argument. The others are ignored.' } }
        ]
      },
      {
        title: 'Point-free: functions without a named value',
        body: [
          'Compare two lines that do the same:',
          { lines: { lang: 'js', rows: [
            ['names.map(name => trim(name))', 'The value has a name: `name`.'],
            ['names.map(trim)', 'You only say **what** should happen. The value is not mentioned.']
          ] } },
          { word: ['Point-free', 'Such a style. "Point" is an old word from mathematics for the value on which a function works.'] },
          '`const slug = pipe(trim, lower, dash)` is point-free as well. The text never appears, because `pipe` hands it from step to step. This is what currying is good for: `cut(20)` is a finished step, without an arrow function around it.',
          '**When is it good?** When the names of the functions say everything. `users.filter(isActive).map(toCard)` reads almost like a sentence.',
          '**When does it hurt?** In three cases:',
          { ordered: ['**Additional arguments.** You know this trap: `list.map(parseInt)`.', '**A lost `this`.** `names.forEach(console.log)` works today, but `ids.map(cache.get)` is an error, because `get` has lost its object.', '**Puzzles.** Somebody writes `pipe(flip(concat)("!"), prop("name"))` only to avoid the word `user`. Nobody can read this.'] },
          { play: { id: 'pf', title: 'Try it', wait: 100, task: 'The first line works. Why does the second one fail? Repair it with an arrow function.', js: "const cache = new Map([[1, 'Pen'], [2, 'Bag']]);\nconst upper = text => text.toUpperCase();\n\nconsole.log(['pen', 'bag'].map(upper));\n\ntry {\n  console.log([1, 2].map(cache.get));\n} catch (error) {\n  console.log(error.name);\n}", solution: "const cache = new Map([[1, 'Pen'], [2, 'Bag']]);\nconst upper = text => text.toUpperCase();\n\nconsole.log(['pen', 'bag'].map(upper));\n\ntry {\n  console.log([1, 2].map(id => cache.get(id)));\n} catch (error) {\n  console.log(error.name);\n}" } },
          { think: { q: 'Is `button.addEventListener(\'click\', save)` point-free too?', a: 'Yes. And here the same question comes up: `save` gets the event as its first argument. If `save` expects something else, write `() => save()`.' } }
        ]
      },
      {
        title: 'Look inside, and decide',
        body: [
          { word: ['Tap', 'Between two steps you cannot set a variable. So you put in a step that prints the value and passes it on unchanged.'] },
          { code: { label: 'tap.js', lang: 'js', src: "const tap = label => value => {\n  console.log(label, value);\n  return value;\n};\n\nconst slug = pipe(trim, tap('after trim'), lower, dash);" } },
          { word: ['Pure function', 'Only such functions are good steps. If a step secretly changes something, the chain is hard to understand.'] },
          { table: { title: 'Chain or normal lines?', head: ['Situation', 'Better'], rows: [['One value goes through several small pure steps', '`pipe`'], ['The list of steps is only known when the program runs', '`pipe`'], ['There is an `if` or an early end', 'normal lines'], ['A later step needs an earlier value again', 'normal lines'], ['The team does not know this style', 'normal lines']] } },
          { demo: 0 },
          { think: { q: 'What is the disadvantage of a chain compared with variables?', a: 'The intermediate values have no **names**. A good name often explains more than the code.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The sign |>', body: [
        'There is a proposal for an operator of its own: `text |> trim(%)`. It is at stage 2 of the committee, so it is not part of JavaScript, and it can still change.'
      ] },
      { title: 'The order of the parameters', body: [
        'The values are filled from the left. So the thing that stays the same must come first: `cut(max, text)`, not `cut(text, max)`. Then `cut(20)` is a useful function.'
      ] },
      { title: 'Types', body: [
        '`pipe` is awkward in TypeScript: you write one version for each number of steps (overloads). Libraries such as lodash bring them along.'
      ] },
      { title: 'Two loops or one', body: [
        '`list.map(a).map(b)` walks through the list twice. `list.map(pipe(a, b))` walks once. You notice this only with very long lists.'
      ] }
    ],
    walk: [
      'All together: a text becomes the last part of an address. The settings are filled in beforehand, and each step stays testable on its own.',
      { play: { id: 'all', title: 'From a title to an address', wait: 100, js: "const curry = (fn, n = fn.length) => {\n  const collect = got => (...more) => {\n    const all = [...got, ...more];\n    return all.length >= n ? fn(...all) : collect(all);\n  };\n  return collect([]);\n};\nconst pipe = (...fns) => value => fns.reduce((v, fn) => fn(v), value);\n\nconst replace = curry((from, to, text) => text.replace(from, to));\nconst cut = curry((max, text) => text.slice(0, max));\n\nconst toPath = pipe(\n  text => text.trim().toLowerCase(),\n  replace(/[^a-z0-9]+/g, '-'),\n  replace(/^-|-$/g, ''),\n  cut(20)\n);\n\nconsole.log(toPath('  Pens & Bags!  '));\nconsole.log(['About us', 'Our books'].map(title => toPath(title)).join(' '));", task: 'Put a `tap` between two steps and look at the value there.' } },
      'Here `pipe` is written with `reduce`. This is the short version that many expect in the interview. The long one from step 4 additionally handles several first arguments and errors.',
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Currying and partial application are the same.', right: 'Curried: waits until there are enough. Partial: runs at the next call.' },
      { wrong: 'Pushing new arguments into the same list.', right: 'Then the function can be used only once. Make a new list each time.' },
      { wrong: '`fn.length` always gives the number of parameters.', right: 'Not with default values and not with `...rest`.' },
      { wrong: '`pipe` with an `async` step.', right: 'You need a version with `await`.' },
      { wrong: 'A chain is always more elegant.', right: 'As soon as there is an `if`, normal lines are clearer.' },
      { wrong: 'Point-free is always shorter and therefore better.', right: 'It is good when the names explain everything. Otherwise a named value helps the reader.' }
    ],
    say: [
      'Curry collects arguments until there are as many as the function expects. I make a new list in each call, so that a half-filled function can be used again, and I allow the number to be passed, because `fn.length` does not count defaults and rest parameters.',
      'Pipe gives all arguments to the first function, and each later one gets the result before it. Compose is the same from right to left.',
      'I use it if one value goes through several pure steps. As soon as there is a condition, or an earlier value is needed again, I write normal lines with good names.'
    ],
    follow: [
      ['How would you build in placeholders, such as `f(_, 2)`?', 'With a special object `_` that marks a free place. The next values fill these places first. In a product I would write an arrow function instead.'],
      ['Is `pipe` slower?', 'One additional call per step. This does not matter in normal code.'],
      ['Where do you meet this in everyday life?', 'Redux middleware is curried: `store => next => action => …`. And event handlers such as `onClick={select(id)}`.'],
      ['How do you test it?', 'Each step on its own, then the chain with two or three examples, because the order can be wrong.'],
      ['What does point-free mean?', 'I write a function without naming its value, for example `map(trim)` or `pipe(trim, lower)`. It is readable with good names, but it brings traps with additional arguments and with `this`.']
    ],
    quiz: [
      ['What does `add(1)` give with `const add = a => b => a + b`?', 'A function that waits for `b`.'],
      ['What is `((a, b = 2) => 0).length`?', '1.'],
      ['In which direction does `compose` run?', 'From right to left.'],
      ['What should `pipe()` without functions do?', 'Return the value unchanged.'],
      ['Why is `map(p => price(p))` safer than `map(price)`?', 'Because `map` also passes the place and the list.'],
      ['What does a tap return?', 'The unchanged value.'],
      ['Why does `ids.map(cache.get)` fail for a `Map`?', '`get` is passed without its object, so its `this` is lost.']
    ],
    takeaways: [
      '`curry`: collect until there are enough, with a new list each time.',
      '`fn.length` stops at the first default value.',
      '`pipe` from left to right, `compose` from right to left.',
      'Only the first step can take several arguments.',
      'With conditions or `async`, think twice before using a chain.',
      'Point-free leaves out the name of the value. Use it only where the function names say everything.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 180', title: 'curry and pipe',
        desc: 'Curry: one function with three places is filled little by little. Pipe: three functions one after the other.',
        caption: 'Above: one function, filled slowly. Below: several functions, joined.',
        svg: `${T(8, 22, 'curry: f(1)(2)(3)', 'd-bold')}${B(8, 34, 80, 40, 'f-blue', '1 _ _')}${A('M88 54 H126')}${B(130, 34, 80, 40, 'f-blue', '1 2 _')}${A('M210 54 H248')}${B(252, 34, 100, 40, 'f-green', '1 2 3', 'runs now')}${T(8, 112, 'pipe(trim, lower, dash)', 'd-bold')}${B(8, 124, 80, 40, 'f-yellow', 'trim')}${A('M88 144 H126')}${B(130, 124, 80, 40, 'f-yellow', 'lower')}${A('M210 144 H248')}${B(252, 124, 100, 40, 'f-yellow', 'dash')}`
      },
      {
        id: 'chain', viewBox: '0 0 360 230', title: 'One value through the chain',
        desc: 'The text About Us with spaces becomes About Us, then about us, then about-us.',
        caption: 'Each step gets the result of the one before.',
        svg: `${B(8, 8, 150, 36, 'f-grey', '"  About Us "')}${A('M83 44 V72')}${T(100, 64, 'trim', 'd-dim d-small d-text')}${B(8, 74, 150, 36, 'f-blue', '"About Us"')}${A('M83 110 V138')}${T(100, 130, 'lower', 'd-dim d-small d-text')}${B(8, 140, 150, 36, 'f-blue', '"about us"')}${A('M83 176 V188')}${B(8, 190, 150, 36, 'f-green', '"about-us"')}${T(180, 60, 'pipe:', 'd-bold')}${T(180, 80, 'trim, lower, dash', 'd-text')}${T(180, 130, 'compose:', 'd-bold')}${T(180, 150, 'dash, lower, trim', 'd-text')}`
      }
    ],
    steppers: [
      {
        id: 'collect', viewBox: '0 0 360 140', title: 'What happens at sum(1)(2)(3)',
        desc: 'The list grows from 1 to 1 2 to 1 2 3, then the function runs and gives 6.',
        svg: frames([
          ['sum expects 3 values. At the beginning the list is empty.', `${T(8, 24, 'needed: 3', 'd-bold')}${B(8, 44, 150, 44, 'f-grey', '[ ]', 'collected')}`],
          ['sum(1): one value, not enough. You get a new function that remembers [1].', `${T(8, 24, 'needed: 3', 'd-bold')}${B(8, 44, 150, 44, 'f-blue', '[1]', 'collected')}${A('M158 66 H196')}${B(200, 44, 150, 44, 'f-yellow', 'a function', 'waits')}`],
          ['(2): two values, still not enough. Again a new function, with a new list.', `${T(8, 24, 'needed: 3', 'd-bold')}${B(8, 44, 150, 44, 'f-blue', '[1, 2]', 'collected')}${A('M158 66 H196')}${B(200, 44, 150, 44, 'f-yellow', 'a function', 'waits')}`],
          ['(3): three values. Now the real function runs.', `${T(8, 24, 'needed: 3', 'd-bold')}${B(8, 44, 150, 44, 'f-blue', '[1, 2, 3]', 'collected')}${A('M158 66 H196')}${B(200, 44, 150, 44, 'f-green', '6', 'result')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Build a chain',
        intro: 'Add steps in any order and watch the value.',
        markup: `<div class="demo-controls"><label>Text <input class="ch-t" value="  About Us  "></label><button type="button" data-s="trim">trim</button><button type="button" data-s="lower">lower</button><button type="button" data-s="dash">dash</button><button type="button" class="ch-x">Empty</button></div><div class="demo-stage"><ol class="ch-l"></ol></div><p class="demo-readout ch-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), F = { trim: s => s.trim(), lower: s => s.toLowerCase(), dash: s => s.replace(/\s+/g, '-') }; let list = ['trim', 'lower', 'dash'];
          function draw() { let v = $('.ch-t').value; $('.ch-l').replaceChildren(...list.map(n => { v = F[n](v); const li = document.createElement('li'); li.textContent = n + ': "' + v + '"'; return li; })); G.put($('.ch-r'), 'pipe(' + list.join(', ') + ') gives "' + v + '"'); }
          for (const b of root.querySelectorAll('[data-s]')) b.addEventListener('click', () => { if (list.length < 6) list.push(b.dataset.s); draw(); });
          $('.ch-x').addEventListener('click', () => { list = []; draw(); }); $('.ch-t').addEventListener('input', draw); draw();
        },
        read: 'Empty it, then take dash before trim. The order counts.'
      },
      {
        title: 'Chain or normal lines?',
        intro: 'What would you choose?',
        markup: `<div class="demo-stage"><b class="cn-q"></b></div><div class="demo-controls"><button type="button" data-a="pipe">pipe</button><button type="button" data-a="lines">Normal lines</button><button type="button" class="cn-n">Next</button></div><p class="demo-readout cn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Clean up a text: trim, lower case, replace spaces', 'pipe', 'One value, small pure steps.'], ['Load a user, stop if there is none, then load the orders', 'lines', 'There is an early end and async work.'], ['The user chooses filters, each one is a function in a list', 'pipe', 'The steps are only known when the program runs.'], ['Total = price + tax, where tax also needs the price', 'lines', 'An earlier value is needed again.']]; let at = 0;
          function draw() { G.put($('.cn-q'), Q[at][0]); G.put($('.cn-r'), 'Example ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.cn-r'), (b.dataset.a === Q[at][1] ? 'Yes. ' : 'I would not. ') + Q[at][2]));
          $('.cn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In the interview, this decision counts more than the short code.'
      }
    ],
    prereqs: [['closures', 'why the function remembers its values'], ['this-rules', '`apply`, `call` and `bind`'], ['map-filter-reduce-spec', 'what `map` passes to its callback']],
    related: ['closures', 'map-filter-reduce-spec', 'this-rules', 'lodash-style-helpers', 'redux-middleware'],
    staff: [
      'Type a `pipe` with overloads, and know that generic steps and long chains reach their limits.',
      'Do not build on `|>` yet: it is at stage 2, and its signs may change.',
      'Make a functional style a decision of the team, and test it with somebody who has never seen the code.',
      'Use lists of functions where steps are chosen at run time, and define first who may stop the chain.'
    ],
    sources: [
      ['MDN: Function length', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length'],
      ['MDN: Function.prototype.bind()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind'],
      ['lodash Docs: curry, flow and flowRight', 'https://lodash.com/docs/4.18.1#curry'],
      ['TC39: the pipe operator proposal', 'https://github.com/tc39/proposal-pipeline-operator'],
      ['TC39: list of active proposals and their stages', 'https://github.com/tc39/proposals'],
      ['TC39: the partial application proposal', 'https://github.com/tc39/proposal-partial-application'],
      ['Redux Docs: compose', 'https://redux.js.org/api/compose']
    ],
    portal: { good: ['`curry` collects arguments in a new list per call until `fn.length` (or a given arity) is reached. `length` skips default values and rest parameters.', '`pipe` gives all arguments to the first step and one value to the others. `compose` is the reverse. Prefer plain lines for conditions, early ends and values that are needed again.'], code: { lang: 'js', tags: ['javascript', 'functional', 'closures'], src: 'const pipe = (...fns) => (...args) => {\n  for (const fn of fns) args = [fn(...args)];\n  return args[0];\n};' } },
  });
})();
