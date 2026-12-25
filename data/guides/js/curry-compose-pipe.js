(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Stepper: the three steps of title on top, the value below, a note at the bottom.
  const fr = (on, value, saved, note, k = 'd-dim', c = 'f-green') => `${['tidy', 'upper', 'cut(14)'].map((n, i) => `${B(20 + i * 238, 20, 204, 48, i === on ? 'f-yellow' : i < on ? 'f-grey' : 'f-blue', [n, M])}${i < 2 ? A(`M${224 + i * 238} 44 H${250 + i * 238}`) : ''}`).join('')}
    ${on >= 0 && on < 3 ? A(`M${122 + on * 238} 68 V96`) : ''}${B(20, 104, 440, 48, c, [value, M])}${B(480, 104, 220, 48, 'f-orange', ['saved in cut(14): ' + saved, 'd-text'])}${T(360, 184, note, k + ' d-mid')}`;

  registerGuide('curry-compose-pipe', {
    schema: 2,
    id: 'curry-compose-pipe', track: 'js', order: 15, level: 'Medium',
    title: 'Implement curry, compose and pipe, and know when they help',
    concepts: ['javascript', 'functional', 'closures', 'helpers'],
    verified: '2026-12-25',
    goal: 'Anouk runs a small tea company and prints the labels for the tins. On each label there is a name, a weight, a price and a country, and every part goes through a few small steps: tidy the spaces, write it in capitals, cut it if it is too long. By the end of this guide you will be able to write `curry`, `pipe` and `compose` with all their edge cases, find a mistake in the middle of a chain, type a `pipe` in TypeScript, and say honestly **when three plain lines are the better choice**.',
    question: ['Implement curry, compose and pipe, and know when they help.'],
    ask: [
      'Write **`curry(fn)`**, so that `f(1)(2)(3)`, `f(1, 2)(3)` and `f(1)(2, 3)` all work.',
      'Write **`pipe`** and **`compose`**. What about several first arguments, or no functions at all?',
      'What is the difference between currying, **partial application** and `bind`?',
      'When would you **not** use them?'
    ],
    plain: 'Build three small tools. One lets you give a function its values bit by bit. The other two join small functions into one. Then say when joining makes code clearer, and when it only looks clever.',
    expects: [
      'That you collect arguments in a **new list** each time, so that a half-filled function can be used again.',
      'That you know what **`fn.length`** does not count.',
      'That you handle **empty**, wrong and `async` steps on purpose.',
      'That you can explain why `map(parseInt)` goes wrong.',
      'That you can argue **against** these tools as well as for them.'
    ],
    words: [
      ['Currying', 'Turning a function of several arguments into one that takes them bit by bit.'],
      ['Partial application', 'Filling in some arguments now and getting a function that waits for the rest.'],
      ['Arity', 'The number of arguments that a function expects.'],
      ['`fn.length`', 'The number of parameters before the first one with a default value or a rest parameter.'],
      ['Rest parameter', '`...parts` in the head of a function. It collects all remaining arguments.'],
      ['`pipe`', 'Joins functions from left to right. The result of one is the input of the next.'],
      ['`compose`', 'The same from right to left, as in mathematics.'],
      ['Closure', 'A function together with the variables of the place where it was made.'],
      ['Pure function', 'A function whose result depends only on its arguments and that changes nothing outside.'],
      ['Point-free', 'Naming a function without writing its argument: `names.map(tidy)`.'],
      ['Tap', 'A step that only looks at the value and passes it on.'],
      ['Overload', 'In TypeScript, one of several type signatures for the same function.'],
      ['Placeholder', 'A sign that keeps a place free for an argument that comes later.'],
      ['TC39', 'The committee that decides what is added to JavaScript. Its stages go from 0 to 4.']
    ],
    prereqs: [['closures', 'how a returned function remembers the values so far'], ['this-rules', '`apply`, `bind`, and why `this` gets lost'], ['map-filter-reduce-spec', 'which arguments `map` hands to its callback']],
    analogy: {
      title: 'the label machine',
      paras: [
        'In Anouk\'s workshop stands a stamp with little wheels. For a label it needs two settings: how many characters fit on the tin, and the name of the tea. The tins are all the same size, so Anouk turns the first wheel to 14 on Monday morning and leaves it there. From then on the stamp needs **only the name**. This is a partly filled function. Nothing is printed when you turn the first wheel. The machine only remembers.',
        'Next to it stand two other small machines, one that tidies and one that makes capitals. Anouk puts the three in a row and connects them with a chute: this is `pipe`. One name goes in on the left, a finished title comes out on the right. As long as each machine passes on exactly **one thing** that fits into the next, the row is a joy. But if a tea is sold out and needs no label, or if one machine needs two things at once, people build strange extra chutes. Then it is better to carry the tin by hand.'
      ]
    },
    figures: [
      {
        id: 'words', viewBox: '0 0 720 236', title: 'Three ways to give values early',
        desc: 'Three rows. Currying turns print of a, b and c into calls with one value after the other, and the last one runs the function. Partial application fills in a now, and one more call with b and c runs it, whether b and c are complete or not. bind does partial application and also fixes this.',
        caption: 'Currying **waits until enough** has come. Partial application waits for exactly **one more call**.',
        svg: `${[['currying', ['f(a)', 'f(b)', 'f(c)'], 'runs when 3 values are there'], ['partial application', ['fill in a', '(b, c)'], 'runs at the next call'], ['bind', ['f.bind(me, a)', '(b, c)'], 'the same, and this is fixed']].map(([n, parts, end], i) => { const y = 14 + i * 76, w = parts.length === 3 ? 84 : 134; return `${T(12, y + 32, n, 'd-bold')}${parts.map((p, j) => `${B(166 + j * (w + 28), y, w, 52, j ? 'f-blue' : 'f-yellow', [p, M])}${A(`M${166 + w + j * (w + 28)} ${y + 26} h20`)}`).join('')}${B(166 + parts.length * (w + 28), y, 708 - (166 + parts.length * (w + 28)), 52, 'f-green', [end, 'd-text'])}`; }).join('')}`
      },
      {
        id: 'len', viewBox: '0 0 720 250', title: 'What fn.length counts',
        desc: 'Five functions with their length. Two plain parameters, max and text, give 2. With a default value for text the length is 1. A rest parameter gives 0. One destructured object with name and grams gives 1. A parameter after a default value is not counted either, so sign, places equal 2, cents gives 1.',
        caption: 'Counting **stops at the first default value**, and a rest parameter never counts.',
        svg: `${T(230, 20, 'function', 'd-dim d-mid')}${T(490, 20, 'length', 'd-dim d-mid')}${T(630, 20, 'curry waits for', 'd-dim d-mid')}${[['(max, text) =&gt; ...', 2, 'both', 'f-green'], ["(max, text = '') =&gt; ...", 1, 'max only', 'f-red'], ['(sign, places = 2, cents) =&gt; ...', 1, 'sign only', 'f-red'], ['(...parts) =&gt; ...', 0, 'nothing', 'f-red'], ['({ name, grams }) =&gt; ...', 1, 'one object', 'f-green']].map(([a, n, b, k], i) => `${B(12, 30 + i * 44, 430, 36, 'f-grey', [a, M])}${B(454, 30 + i * 44, 72, 36, k, [String(n), M])}${B(538, 30 + i * 44, 170, 36, k, b)}`).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 230', title: 'The order of the steps matters',
        desc: 'Two chains with the same tea name, green mountain with extra spaces. The first chain is tidy, then upper, then cut to 14, and gives GREEN MOUNTAIN. The second is cut to 14 first, then tidy, then upper. The spaces use up the room, and the result is GREEN MOU with an ellipsis.',
        caption: 'Each dot is a space. In the second row the spaces use up the room. `compose(cut(14), upper, tidy)` is the **first row, written backwards**.',
        svg: `${[[['tidy', 'upper', 'cut(14)'], ['green mountain', 'GREEN MOUNTAIN', 'GREEN MOUNTAIN'], 'f-green'], [['cut(14)', 'tidy', 'upper'], ['··green···mou…', 'green mou…', 'GREEN MOU…'], 'f-red']].map(([names, vals, k], r) => { const y = 14 + r * 110; return names.map((n, i) => `${B(12 + i * 240, y, 206, 40, 'f-blue', [n, M])}${i < 2 ? A(`M${218 + i * 240} ${y + 20} H${244 + i * 240}`) : ''}${B(12 + i * 240, y + 50, 206, 36, i === 2 ? k : 'f-grey', [vals[i], M])}`).join(''); }).join('')}`
      },
      {
        id: 'map', viewBox: '0 0 720 214', title: 'map gives more than you think',
        desc: 'The texts 100, 250 and 50 go through map with parseInt. map calls parseInt with the text and the position. parseInt of 100 with 0 gives 100. parseInt of 250 with 1 gives NaN, since there is no base 1. parseInt of 50 with 2 gives NaN, since 5 is no binary digit.',
        caption: "`['100', '250', '50'].map(parseInt)` uses the **position as the number base**.",
        svg: `${[['parseInt("100", 0)', 'base 0 means: decide yourself', '100', 'f-green'], ['parseInt("250", 1)', 'there is no base 1', 'NaN', 'f-red'], ['parseInt("50", 2)', '5 is not a binary digit', 'NaN', 'f-red']].map(([a, b, c, k], i) => `${B(12, 14 + i * 66, 220, 50, 'f-blue', [a, M])}${A(`M232 ${39 + i * 66} H262`)}${B(270, 14 + i * 66, 290, 50, 'f-grey', b)}${A(`M560 ${39 + i * 66} H590`, k === 'f-red' ? '-bad' : '-good')}${B(598, 14 + i * 66, 110, 50, k, [c, M])}`).join('')}`
      },
      {
        id: 'error', viewBox: '0 0 720 206', title: 'A tea without a name',
        desc: 'The value undefined enters the chain. The step tidy calls trim on it and throws a TypeError. upper and cut never run. Without help, the message says only that trim cannot be read from undefined. With named steps, it says: step tidy failed for undefined.',
        caption: 'The first step that cannot use the value throws. Often the mistake was made **one step earlier**.',
        svg: `${B(12, 18, 120, 50, 'f-orange', ['undefined', M])}${A('M132 43 H164')}${B(172, 18, 150, 50, 'f-red', ['tidy', M])}${B(362, 18, 150, 50, 'f-none', ['upper', 'd-mono d-faint'])}${B(552, 18, 156, 50, 'f-none', ['cut(14)', 'd-mono d-faint'])}${T(536, 90, 'these never run', 'd-dim d-small d-mid')}
          ${T(12, 126, 'without names', 'd-text')}${B(152, 104, 556, 36, 'f-red', ["Cannot read properties of undefined (reading 'trim')", M])}
          ${T(12, 176, 'with step()', 'd-text')}${B(152, 154, 556, 36, 'f-green', ['step "tidy" failed for undefined', M])}`
      }
    ],
    steppers: [{
      id: 'chain', viewBox: '0 0 720 196', title: 'title = pipe(tidy, upper, cut(14))',
      desc: 'Seven frames. cut with 14 saves the number and returns a function. pipe joins three functions and runs nothing. Then smoky evening blend goes through tidy, upper and cut, and becomes SMOKY EVENING with an ellipsis. A second tea goes through the same chain, and the saved list in cut still holds only 14.',
      svg: `<g class="step-frame" data-caption="Step 1: cut(14) is called. cut needs two values and has one, so it does not run. It saves 14 and returns a function that waits for the text.">${fr(-1, 'cut(14) is a function', '14', '1 of 2 values', 'd-dim', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: pipe gets three functions and checks that each one really is a function. It returns a new function, title. Still nothing has run.">${fr(-1, 'title is a function', '14', 'only connected, nothing has run', 'd-dim', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: title is called with the name of a tea that somebody typed in a hurry. tidy turns the double space into a single one.">${fr(0, 'smoky evening blend', '14', 'tidy(&quot;smoky··evening blend&quot;), each dot is a space')}</g>
        <g class="step-frame" data-caption="Step 4: the result of tidy is the input of upper. Each step gets exactly one value, and does not know its neighbours.">${fr(1, 'SMOKY EVENING BLEND', '14', '19 characters, too long for the tin', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: now the text reaches cut(14). The saved 14 and the text make two values, so cut runs. It keeps 13 characters and adds an ellipsis.">${fr(2, 'SMOKY EVENING…', '14', 'cut(14, &quot;SMOKY EVENING BLEND&quot;): 2 of 2 values', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the next tea goes through the same chain. GREEN MOUNTAIN has exactly 14 characters and stays as it is.">${fr(2, 'GREEN MOUNTAIN', '14', '14 characters, it fits', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the saved list still holds only 14, because each call made a new list. A version that pushes into the saved list prints SMOKY EVENING… on every tin from now on.">${fr(3, 'ready for the next tea', '14', 'nothing was left behind', 'd-good', 'f-grey')}</g>`
    }],
    bigPicture: [
      'The three tools solve two everyday problems. You have a function with settings that hardly ever change, and you do not want to repeat them. Or you have a value that must pass through several small steps, and `cut(14, upper(tidy(name)))` has to be read from the inside out.',
      { figure: 'words' },
      'All three are a few lines long. The questions behind them are more interesting. When is a function "full"? What does a chain do with nothing, with an error, with a promise? And what does the next person see who has to repair it?'
    ],
    stepsIntro: ['All examples come from `labels.mjs`: `tidy`, `upper`, `cut(max, text)` and `money(sign, cents)`. A tin has room for 14 characters, spaces included.'],
    steps: [
      {
        title: 'keep the four words apart',
        body: [
          'People mix up these words, and interviewers like to ask. **Currying** changes the form of a function: the values may come one by one, and it runs as soon as there are enough. **Partial application** fills in some values once. The next call runs the function, even if something is still missing.',
          '`cut.bind(null, 14)` is partial application, built into the language. It needs no helper, but it also fixes `this`, and it can only fill from the left. An arrow function can do everything: `text => cut(14, text)`. It is the most honest form, since you see exactly what goes where.',
          'In strict theory, a curried function takes only one value at a time. The version in lodash is more relaxed and accepts several. This is what most interviewers want to see.'
        ]
      },
      {
        title: 'write curry: collect, count, copy',
        body: [
          'Keep a list of the values so far. Each call adds its own. If there are as many as `fn` expects, call `fn`. If not, return a function that remembers the longer list.',
          { table: { title: 'cut needs two values', head: ['Call', 'Collected', 'What happens'], rows: [['`cut(14, name)`', '2 of 2', 'runs'], ['`cut(14)`', '1 of 2', 'returns a function'], ['`cut()(14)()(name)`', '0, 1, 1, 2', 'empty calls add nothing, then it runs'], ['`cut(14, name, \'extra\')`', '3 of 2', 'runs, and `extra` is passed on too']], note: 'The last row is a trap. Step 3 shows why.' } },
          '**Copy, do not push.** `[...saved, ...more]` makes a new list. If you push into `saved`, then `cut(14)` can be used only once: the name of the first tea stays in the list, and each later call prints it again.',
          'And `this`? The function that receives the last value is a normal function, and it hands its own `this` to `fn`. In `shop.price(2, 850)` this works. In `shop.price(2)(850)` the second call has no object in front of it, so `this` is lost. Curried functions and `this` do not go well together. Use functions that need only their arguments.'
        ]
      },
      {
        title: 'know what fn.length does not count',
        body: [
          '`curry` asks `fn.length` how many values to wait for. That number is less reliable than it looks.',
          { figure: 'len' },
          'So a second parameter helps: `curry(fn, arity = fn.length)`. For a function with default values or `...parts` you say yourself how many values it needs.',
          'Now the trap with too many values. Suppose Anouk adds a third parameter: `money(sign, cents, places = 2)`. The length is still 2. Then `[850, 1490, 620].map(money(\'€\'))` prints `€9`, `€14.9` and `€6.20`. Nobody passed `places`, except `map`: it always gives the value, **the position** and the list. The position 0 became the number of decimal places.',
          { figure: 'map' },
          'It is the same trap as the famous `map(parseInt)`. The cure is an arrow function that takes one value and passes one value on: `prices.map(cents => euro(cents))`.'
        ]
      },
      {
        title: 'write pipe, and get compose for free',
        body: [
          'Usually you see `pipe` as a `reduce` over functions. The version here uses a loop and a small trick: the arguments are always a **list**. The first function gets the whole list. Its result is packed into a list with one entry, and so on. In this way the first step may take several values, and no step needs a special case.',
          { figure: 'order' },
          { list: ['**No functions:** `pipe()(42)` returns 42. The loop does nothing. The popular one-liner `fns.reduce((f, g) => …)` throws here, because `reduce` has nothing to begin with.', '**Something that is not a function:** check when the chain is **built**. Otherwise a wrong import shows up only later, with the first tea, in another file.', '**More than one result:** a function returns one value. If the next step needs two things, return an object and take it apart there.'] },
          '`compose` is `pipe` with the list turned round. In mathematics, f(g(x)) runs `g` first, and `compose(f, g)` keeps this order of writing. For most readers `pipe` is easier. You meet `compose` in Redux, for example, where it joins store enhancers.'
        ]
      },
      {
        title: 'follow one name through the chain',
        body: [
          { stepper: 'chain' },
          'Two moments are easy to confuse. **Building** the chain runs nothing. **Calling** it runs everything, step by step, on the same call. A `pipe` is not a queue: if the third step takes long, the caller waits.',
          'The stepper also shows what makes a chain pleasant. Every step takes a text and returns a text. As soon as the kind of value changes at each step, you have to know all the steps in order to understand one.'
        ]
      },
      {
        title: 'find the mistake in the middle',
        body: [
          'In plain lines you set a breakpoint and look at a variable. In a chain there is no variable. Three habits help.',
          { figure: 'error' },
          '**Name your steps.** With `const tidy = …` the name appears in the error report. An arrow function written directly into `pipe(…)` appears only as a line number. **Look inside with `tap`.** It runs a function such as `console.log` and passes the value on. **Wrap risky steps** in `step(name, fn)`, which adds the name and the value and keeps the original error as `cause`. Careful with personal data: this value ends up in your logs.',
          '**Async steps** need their own tool. In a normal `pipe`, an `async` step returns a promise, and the next step gets the promise instead of the text. If you are lucky, it throws. If not, the tin says `Label: [object Promise]`. `pipeAsync` waits after each step. An error in any step rejects the whole call, so one `catch` at the end is enough.'
        ]
      },
      {
        title: 'decide whether a chain helps',
        body: [
          'This is the part of the question that many people skip. The two forms in the walk `two-forms.mjs` do the same. Then a new wish arrives: "No label if the tea is sold out." The plain version gets **one line**. The chain has no place for "stop here". Every later step would have to understand an empty value.',
          { table: { title: 'Chain or plain lines?', head: ['Situation', 'I would take', 'Reason'], rows: [['One value, same kind, 3 or more pure steps', '`pipe`', 'The names tell the story'], ['The same steps are used in several places', '`pipe`', 'The chain gets a name and a test'], ['Steps are chosen while the program runs', '`pipe`', 'A list of functions is data'], ['There is an `if`, an early end or a loop', 'plain lines', 'A chain has no fork'], ['A later step needs an earlier value', 'plain lines', 'A chain forgets it'], ['Two steps, used once', 'plain lines', 'Nothing is saved']], note: '`label` in the walk is a mixture: the title is a chain, and the rest is one plain line.' } },
          'For `curry` the rule is stricter. If one setting stays the same, an arrow function or a small factory `const cutTo = max => text => …` is enough. It says clearly what comes first, it types well, and it does not depend on `fn.length`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to check before you say you are finished' },
      { ordered: ['A half-filled function gives the right result twice.', 'Default values and rest parameters: the arity can be passed.', '`pipe()` returns its input, and a wrong step fails at once.', 'The first step gets all arguments, the others get one.', '`this` reaches the steps, or you say that it does not.', 'You have named one case in which you would not use it.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what types can and cannot do here, what is coming into the language, what a team pays for its own style, and where chains really carry weight.',
    staffPoints: [
      { title: 'Types follow a chain only so far', body: [
        'TypeScript has no simple type for "each function fits the next". Libraries write one overload for each number of steps. This works well up to that number. With the version in this guide, a fourth step gives "Expected 1-3 arguments, but got 4".',
        { callout: { kind: 'warn', paras: ['Two more limits were seen with TypeScript 7.1.2. The first step must have its parameter typed, or it is `unknown`. And a generic function such as `<T>(list: T[]) => list[0]` lost its `T` in this version of `pipe`. A wrong order is found, but the message pointed at the function **before** the one that did not fit.'] } }
      ] },
      { title: 'The language may get its own pipe', body: [
        'There is a proposal for an operator, `|>`. In its present form you write the place of the value yourself: `name |> tidy(%) |> cut(14, %)`. Then nobody needs `curry` for it, and `await` works in the middle. The sign `%` is not final.',
        { callout: { kind: 'version', paras: ['In December 2026 the operator is at **stage 2** in the list of TC39, where it has been since 2021. So it is not part of JavaScript, and no browser runs it without a build step. A related idea, partial application with placeholders for free places, is at stage 1. lodash and Ramda have had placeholders in their `curry` for years.'] } }
      ] },
      { title: 'A style has a price for everybody', body: [
        'A file full of `curry`, `flip` and `converge` is a language of its own. Whoever joins the team has to learn it before the first repair. This can be worth it, but it should be a decision and not a habit of one person.',
        'A fair test: give the code to somebody who has never seen it, and ask what happens with a tea without a name. If the answer takes longer than with plain lines, the style has not paid off.'
      ] },
      { title: 'Where a list of functions is strong', body: [
        'Chains are at their best when the steps are **not known** in advance: middleware for requests, plugins of a build tool, checks for a form that depend on the country, rules that a customer switches on. There a list of functions replaces a long row of `if`.',
        'In such a place think about the interface first: what goes in, what comes out, may a step stop the chain, and who handles its error? These four answers matter more than the ten lines of `pipe`.'
      ] }
    ],
    walks: [
      { label: 'fp.mjs: all the helpers', lang: 'js',
        code: `// fp.mjs: curry, pipe, compose, and two helpers for finding mistakes
export function curry(fn, arity = fn.length) {
  function collect(saved) {
    return function (...more) {
      const args = [...saved, ...more];        // a new list each time
      return args.length >= arity ? fn.apply(this, args) : collect(args);
    };
  }
  return collect([]);
}

function check(fns) {
  const bad = fns.findIndex(fn => typeof fn !== 'function');
  if (bad >= 0) throw new TypeError(\`step \${bad + 1} is not a function\`);
}

export function pipe(...fns) {
  check(fns);
  return function (...args) {
    for (const fn of fns) args = [fn.apply(this, args)];
    return args[0];
  };
}

export const compose = (...fns) => pipe(...fns.reverse());

export function pipeAsync(...fns) {
  check(fns);
  return async function (...args) {
    for (const fn of fns) args = [await fn.apply(this, args)];
    return args[0];
  };
}

// Look at the value and pass it on unchanged.
export const tap = look => value => {
  look(value);
  return value;
};

// Give a step a name that appears in the error.
export const step = (name, fn) => value => {
  try {
    return fn(value);
  } catch (cause) {
    throw new Error(\`step "\${name}" failed for \${JSON.stringify(value)}\`, { cause });
  }
};`,
        notes: [
          '`collect` returns a new function for every new list. Nothing is ever changed, so each half-filled function can be used again and again.',
          'In `pipe`, `args` is a list from the first to the last round. With no functions at all, `args[0]` is simply the input.',
          '`check` runs when the chain is built. The error says which step is wrong, counted from 1. In `compose` it counts from the right, in the order in which the steps run.',
          '`curry`, `pipe` and `compose` were compared with `curry`, `flow` and `flowRight` of lodash-es 4.18.1 on many thousand random calls, and gave the same results.'
        ] },
      { label: 'labels.mjs: the labels for the tins', lang: 'js',
        code: `// labels.mjs: the labels of a small tea company
import { curry, pipe, tap } from './fp.mjs';

const tidy = text => text.trim().replace(/\\s+/g, ' ');
const upper = text => text.toUpperCase();
const cut = curry((max, text) =>
  text.length > max ? text.slice(0, max - 1) + '…' : text);
const money = curry((sign, cents) => sign + (cents / 100).toFixed(2));

const title = pipe(tidy, upper, cut(14));      // 14 characters fit on the tin
const euro = money('€');

const label = tea =>
  [title(tea.name), tea.grams + ' g', euro(tea.cents), tea.origin].join(' | ');

const teas = [
  { name: '  green   mountain ', grams: 100, cents: 850, origin: 'Nepal' },
  { name: 'smoky  evening blend', grams: 250, cents: 1490, origin: 'China' }
];
console.log(teas.map(tea => label(tea)));
// [ 'GREEN MOUNTAIN | 100 g | €8.50 | Nepal',
//   'SMOKY EVENING… | 250 g | €14.90 | China' ]

// The same steps in another order, with a look inside:
const wrong = pipe(cut(14), tap(console.log), tidy, upper);
console.log(wrong('  green   mountain '));     // "  green   mou…", then GREEN MOU…`,
        notes: [
          '`cut` takes the setting first and the text last. This order is what makes it useful in a chain: what changes most often comes last.',
          'In `SMOKY EVENING…` the ellipsis counts as one character. So `slice` keeps 13.',
          '`label` is not a chain. It needs four fields of the same tea, and a chain would have to carry them all along.',
          'The last lines show `tap` at work. It proves in one line that `cut` has counted the spaces.'
        ] },
      { label: 'two-forms.mjs: a chain and plain lines', lang: 'js',
        code: `// two-forms.mjs: the same job, once as a chain and once as plain lines
import { pipeAsync, step } from './fp.mjs';

const loadTea = async id => {                  // stands for a request to the shop
  if (id !== 7) throw new Error('no tea with number ' + id);
  return { name: 'Green Mountain', grams: 100, stock: 12 };
};
const makeLabel = tea => tea.name.toUpperCase() + ' | ' + tea.grams + ' g';
const print = async text => 'printed: ' + text;

const printChain = pipeAsync(loadTea, step('label', makeLabel), print);

async function printPlain(id) {
  const tea = await loadTea(id);
  if (tea.stock === 0) return 'sold out, no label';
  const text = makeLabel(tea);
  return print(text);
}

console.log(await printChain(7));              // printed: GREEN MOUNTAIN | 100 g
console.log(await printPlain(7));              // printed: GREEN MOUNTAIN | 100 g
await printChain(8).catch(error => console.log(error.message)); // no tea with number 8`,
        notes: [
          'Both print the same for tea number 7. `printChain` has no line for "sold out", and there is no good place to add one.',
          'In `printPlain` each value has a name. You can stop at each line, and `tea` is still there when you need it later.',
          '`step(\'label\', …)` protects a step that is not async. For an async step, `step` would need an `await` inside, because a rejected promise is not caught by a plain `try`.',
          'Errors from `loadTea` arrive at the caller in both forms.'
        ] },
      { label: 'pipe.ts: types for up to three steps', lang: 'ts',
        code: `// pipe.ts: one overload for each number of steps
type Fn<A extends unknown[], R> = (...args: A) => R;

export function pipe<A extends unknown[], B>(ab: Fn<A, B>): Fn<A, B>;
export function pipe<A extends unknown[], B, C>(
  ab: Fn<A, B>, bc: (b: B) => C): Fn<A, C>;
export function pipe<A extends unknown[], B, C, D>(
  ab: Fn<A, B>, bc: (b: B) => C, cd: (c: C) => D): Fn<A, D>;
export function pipe(...fns: Fn<any[], any>[]): Fn<any[], any> {
  return (...args) => {
    for (const fn of fns) args = [fn(...args)];
    return args[0];
  };
}

const tidy = (text: string) => text.trim().replace(/\\s+/g, ' ');
const euro = (cents: number) => '€' + (cents / 100).toFixed(2);

export const title = pipe(tidy, text => text.toUpperCase()); // text is a string
export const price = pipe(euro, tidy);         // (cents: number) => string

// @ts-expect-error: tidy gives a string, euro wants a number
export const wrong = pipe(tidy, euro);`,
        notes: [
          'Each overload uses the same letter twice: `B` comes out of the first step and goes into the second. That is the whole trick.',
          '`A` is a list of types, so the first step may take several arguments.',
          'The real function below uses `any`. Callers never see this signature, they see only the overloads.',
          'The file passes `tsc --strict` with TypeScript 7.1.2. `@ts-expect-error` would complain if the wrong order were accepted.'
        ] }
    ],
    demos: [
      {
        title: 'When is it full?',
        intro: 'Choose a function and the way it is called. The real `curry` of this guide runs here, and the table shows what it has collected after each call.',
        markup: `<div class="demo-controls"><label>Function <select class="cu-fn"><option value="cut">cut(max, text)</option><option value="line">line(name, grams, origin)</option><option value="money">money(sign, cents, places = 2)</option><option value="join">join(...parts)</option></select></label><label>Calls <select class="cu-how"><option value="one">one value per call</option><option value="all">all values at once</option><option value="gap">an empty call first</option><option value="more">one value per call, and one too many in the last</option></select></label><label>arity <select class="cu-ar"><option value="">fn.length</option><option value="3">3</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Call</th><th scope="col">Collected</th><th scope="col">Result</th></tr></thead><tbody class="cu-rows"></tbody></table></div><p class="demo-readout cu-read" aria-live="polite"></p>`,
        css: '.cu-rows td{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88rem}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const fns = {
            cut: { f: (max, text) => text.length > max ? text.slice(0, max - 1) + '…' : text, v: [14, 'SMOKY EVENING BLEND'] },
            line: { f: (name, grams, origin) => name + ', ' + grams + ' g, ' + origin, v: ['Green Mountain', 100, 'Nepal'] },
            money: { f: (sign, cents, places = 2) => sign + (cents / 100).toFixed(places), v: ['€', 850] },
            join: { f: (...parts) => parts.join(' + '), v: ['Nepal', 'China'] }
          };
          function curry(fn, arity, seen) { const collect = saved => function (...more) { const args = [...saved, ...more]; seen.push(args.length); return args.length >= arity ? fn.apply(this, args) : collect(args); }; return collect([]); }
          const q = v => typeof v === 'string' ? '"' + v + '"' : String(v);
          function draw() {
            const { f, v } = fns[$('.cu-fn').value], how = $('.cu-how').value, arity = Number($('.cu-ar').value) || f.length, seen = [];
            const groups = how === 'all' ? [v] : how === 'gap' ? [[], ...v.map(x => [x])] : v.map((x, i) => how === 'more' && i === v.length - 1 ? [x, 0] : [x]);
            let g = curry(f, arity, seen), done = false; const rows = [];
            for (const a of groups) { const text = '(' + a.map(q).join(', ') + ')'; if (done) { rows.push([text, '', 'not possible: the result is no function']); break; } const r = g(...a); if (typeof r === 'function') { rows.push([text, seen.at(-1) + ' of ' + arity, 'a function that waits']); g = r; } else { rows.push([text, seen.at(-1) + ' of ' + arity, q(r)]); done = true; g = r; } }
            G.put($('.cu-rows'), rows.map(r => G.el('tr', {}, r.map(c => G.el('td', {}, c)))));
            const last = rows[rows.length - 1];
            G.put($('.cu-read'), 'fn.length is ' + f.length + '. ' + (last[2].startsWith('not possible') ? 'It ran too early, because it did not know that more was coming.' : done ? 'It ran at call ' + rows.length + '.' : 'It is still waiting: ' + last[1] + '.'));
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); draw();
        },
        read: 'Choose `join(...parts)` with one value per call: its length is 0, so it runs at the first call. Then choose `money` with one too many in the last call. The extra 0 becomes the number of decimal places, and 8.50 is printed as 9. This is what `map` does with its position.'
      },
      {
        title: 'Build your own chain',
        intro: 'Put three steps in any order and send a name through them. The table shows the value after each step, as `tap` would. One of the steps has a mistake that is easy to make.',
        markup: `<div class="demo-controls"><label>Name <input class="pc-name" type="text" value="  green   mountain " autocomplete="off"></label><label>First <select class="pc-s"><option>tidy</option><option>upper</option><option>cut(14)</option><option>forgetful</option><option>none</option></select></label><label>Second <select class="pc-s"><option>tidy</option><option selected>upper</option><option>cut(14)</option><option>forgetful</option><option>none</option></select></label><label>Third <select class="pc-s"><option>tidy</option><option>upper</option><option selected>cut(14)</option><option>forgetful</option><option>none</option></select></label><label>Joined with <select class="pc-how"><option value="pipe">pipe</option><option value="compose">compose</option></select></label></div>
          <div class="demo-stage"><p><code class="pc-code"></code></p><table><thead><tr><th scope="col">Step</th><th scope="col">Value afterwards</th></tr></thead><tbody class="pc-rows"></tbody></table></div><p class="demo-readout pc-read" aria-live="polite"></p>`,
        css: '.pc-code{white-space:pre-wrap}.pc-rows td{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem;white-space:pre-wrap}.pc-rows .is-bad td{color:#f87171}:root[data-theme="light"] .pc-rows .is-bad td{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const steps = { tidy: t => t.trim().replace(/\s+/g, ' '), upper: t => t.toUpperCase(), 'cut(14)': t => t.length > 14 ? t.slice(0, 13) + '…' : t, forgetful: t => { t.trim(); } };
          const q = v => typeof v === 'string' ? '"' + v + '"' : String(v);
          function draw() {
            const names = [...root.querySelectorAll('.pc-s')].map(s => s.value).filter(n => n !== 'none'), how = $('.pc-how').value;
            const order = how === 'compose' ? [...names].reverse() : names; let value = $('.pc-name').value, failed = ''; const rows = [['input', q(value), '']];
            for (const n of order) { try { value = steps[n](value); rows.push([n, q(value), value === undefined ? 'is-bad' : '']); } catch (e) { failed = n; rows.push([n, e.name + ': the step got ' + q(value), 'is-bad']); break; } }
            G.put($('.pc-code'), how + '(' + names.join(', ') + ')(' + q($('.pc-name').value) + ')');
            G.put($('.pc-rows'), rows.map(([a, b, c]) => G.el('tr', { class: c || null }, G.el('th', { scope: 'row' }, a), G.el('td', {}, b))));
            G.put($('.pc-read'), failed ? '"' + failed + '" threw the error, but the step before it forgot to return something.' : value === undefined ? 'The last step returned nothing. There is no error at all, and the label says undefined.' : 'Result: ' + q(value) + (order.length ? '' : '. No steps, so the input comes out unchanged.'));
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); $('.pc-name').addEventListener('input', draw); draw();
        },
        read: 'Put `cut(14)` first and the name gets shorter than it needs to be. Switch to `compose` and the same three steps run from right to left. Then try "forgetful" in the first place: it has no `return`, and the error appears one step later. In the last place there is no error at all.'
      }
    ],
    mistakes: [
      { wrong: 'Currying and partial application are two names for the same thing.', right: 'A curried function waits until it has enough values, however many calls that takes. A partly applied one runs at the next call.' },
      { wrong: 'I push the new arguments into the saved list, that saves memory.', right: 'Then the half-filled function works only once. Make a new list in each call.' },
      { wrong: '`fn.length` tells me how many parameters a function has.', right: 'It stops at the first default value and does not count rest parameters. Allow the arity to be passed.' },
      { wrong: '`prices.map(euro)` is shorter and therefore better than an arrow function.', right: '`map` also passes the position and the list. If `euro` ever gets an optional parameter, the position lands in it.' },
      { wrong: 'I can put an `async` step into a normal `pipe`, the promise will sort itself out.', right: 'The next step gets the promise itself. Use a version that waits after each step.' },
      { wrong: 'A chain is always cleaner than variables.', right: 'A chain has no names for the values, no fork and no early end. With one `if`, plain lines are usually clearer.' },
      { wrong: 'JavaScript has `|>` now, so nobody needs `pipe`.', right: 'The operator is a proposal at stage 2. It runs only with a build step, and its form may still change.' }
    ],
    say: [
      '`curry` collects arguments until there are as many as the function expects. I copy the list in each call, so a half-filled function can be used again, and I let the caller pass the arity, because `fn.length` does not count default values and rest parameters.',
      '`pipe` calls the first function with all arguments and each later one with the result before it. `compose` is the same from right to left. With no functions it returns its input, and I check at the beginning that every step is a function.',
      'I watch out for three things. `map` passes three arguments, so point-free code can go wrong, as with `parseInt`. An `async` step needs a version that awaits. And errors in a chain are harder to place, so I name the steps and use a `tap` to look inside.',
      'In daily work I use `pipe` when one value goes through several pure steps of the same kind, or when the steps are a list that is only known at run time. As soon as there is a condition, or a later step needs an earlier value, I write plain lines with good names. For fixed settings, a small arrow function is usually enough.'
    ],
    follow: [
      ['Why does the text come last in `cut(max, text)`?', 'Because the values are filled from the left. The settings that stay the same must come first, so that the half-filled function waits for exactly the thing that changes. lodash has a separate edition, `lodash/fp`, in which the order of the arguments was turned round for this reason. If the order does not fit, I write an arrow function instead of a helper that swaps arguments.'],
      ['How would you add placeholders?', 'I would export one special object, for example `_`, and look for it in the list. Values of a later call first fill the free places from the left, and the rest goes to the end. The function runs when the first `arity` places hold no placeholder. It is about ten more lines. In a product I would not build it: `name => line(name, 100, origin)` says the same without a special sign.'],
      ['Is a `pipe` slower than plain lines?', 'There is one extra call for each step and a small list, so for normal work you will not notice it. In big loops a different effect matters more: `list.map(a).map(b)` walks along the list twice and makes a list in between, while `list.map(x => b(a(x)))` walks once. I would measure before I change readable code.'],
      ['Can a chain stop early?', 'Not by itself. You can let every step return an object that says "go on" or "stop", and let `pipe` look at it. This is how some libraries handle results without exceptions. For a single place it is too much, and an early `return` in plain code does the same.'],
      ['How do you test such code?', 'Each step alone, with a few inputs, since pure functions need no preparation. Then the finished chain with two or three real names, because the order is the thing that can be wrong. I would not test `pipe` through the labels: it gets its own tests with an empty chain, several first arguments, a wrong step and an error in the middle.']
    ],
    quiz: [
      ['`const f = curry((a, b = 1, c) => a + b + c)`. What does `f(5)` do?', 'It runs at once, because `length` is 1. `c` is missing, so the result is `NaN`. Pass the arity 3.'],
      ['`compose(upper, tidy)(name)`. Which function runs first?', '`tidy`. `compose` runs from right to left.'],
      ['`const add = curry((a, b, c) => a + b + c)`. Do `add(1)(2, 3)` and `add(1, 2)(3)` give the same?', 'Yes, both give 6. Only the number of values counts, not how they are divided into calls.'],
      ['`pipe(loadTea, makeLabel)(7)`, and `loadTea` is `async`. What does `makeLabel` get?', 'A promise, not a tea. `tea.name` is then `undefined`, and `toUpperCase` throws.'],
      ['`cut.bind(null, 14)` or `curry(cut)(14)`: which one runs with a missing text?', 'The one with `bind`. Its next call runs `cut` in any case, and `text.length` throws. The curried one goes on waiting.'],
      ['The chain returns `undefined`, and there is no error. Where do you look?', 'At the last step first. Its `return` is probably missing, for example after adding curly brackets to an arrow function.'],
      ['Anouk wants a red label if the price is above 20 euros. The labels are made by a `pipe`. What do you suggest?', 'Plain code for the decision, and chains for its parts. Choose the finished chain with an `if`, and do not hide the `if` in a step.']
    ],
    takeaways: [
      '`curry` collects values until there are enough, partial application fills some in and runs at the next call.',
      'Copy the collected list in every call, or a half-filled function works only once.',
      '`fn.length` ignores default values and rest parameters, so allow an explicit arity.',
      '`pipe` runs from left to right and `compose` from right to left. Only the first step can get several arguments.',
      '`map` passes value, position and list: use an arrow function when in doubt.',
      'Name the steps, use `tap` to look inside, and keep the first error as `cause`.',
      'A step that is `async` needs a chain that awaits.',
      'Take plain lines as soon as there is a condition, an early end or a value that is needed again later.'
    ],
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
    portal: {
      good: [
        '`curry` collects arguments in a new list per call until `fn.length` (or a given arity) is reached. `length` skips default values and rest parameters.',
        '`pipe` gives all arguments to the first step and one value to the others. `compose` is the reverse. Prefer plain lines for conditions, early ends and values that are needed again.'
      ],
      code: { lang: 'js', tags: ['javascript', 'functional', 'closures'], src: "const pipe = (...fns) => (...args) => {\n  for (const fn of fns) args = [fn(...args)];\n  return args[0];\n};" }
    }
  });
})();
