(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the running line on top, the functions on the left, their variables on the right.
  const fr = (code, north, northVars, south, southVars, note, k = 'd-dim') => `${T(360, 24, code, 'd-mono d-mid')}${T(152, 56, 'functions you can call', 'd-dim d-mid')}${T(548, 56, 'variables of one call', 'd-dim d-mid')}
    ${north ? B(40, 70, 224, 52, 'f-blue', [north, M]) : ''}${northVars ? B(436, 70, 224, 52, northVars[0], [northVars[1], M]) : ''}${north && northVars ? A('M264 96 H428') : ''}
    ${south ? B(40, 140, 224, 52, 'f-purple', [south, M]) : ''}${southVars ? B(436, 140, 224, 52, southVars[0], [southVars[1], M]) : ''}${south && southVars ? A('M264 166 H428') : ''}${T(360, 224, note, k + ' d-mid')}`;

  registerGuide('closures', {
    schema: 2,
    id: 'closures', track: 'js', order: 4, level: 'Easy',
    title: 'What a closure is, with three practical uses',
    concepts: ['javascript', 'closures', 'scope', 'functions'],
    verified: '2026-12-24',
    goal: 'An ice rink has a turnstile at the north gate and another at the south gate. Each one counts its own skaters, and nothing else in the program can change the number by accident. There is no class and no global variable. By the end of this guide you will be able to say what a closure is in one sentence, draw what a function remembers, use closures in three practical ways, and avoid the three surprises that catch beginners: the loop, the old value and the memory that is never let go.',
    question: ['What a closure is, with three practical uses.'],
    ask: [
      'What is a **closure**, in words a beginner can follow?',
      'Does a closure keep a **copy** of a value, or the **variable** itself?',
      'Show **three practical uses**: private state, a function prepared with settings, and remembering something between calls.',
      'What goes wrong with closures in **loops**, with **old values** and with **memory**?'
    ],
    plain: 'A function is written inside another function. Later, when the outer one has finished, the inner one still uses its variables. How is that possible, what is it good for, and where does it surprise people?',
    expects: [
      'That you say a closure is a **function together with the variables of the place where it was written**.',
      'That you know it keeps the **variable**, so a later change is visible.',
      'That you can show that **each call** of the outer function makes a new set of variables.',
      'That you name real uses, not only a definition.',
      'That you know a closure can **keep data in memory**, and how to let go of it.'
    ],
    words: [
      ['Function', 'A named piece of code that you can run many times. You can also store it in a variable and pass it around.'],
      ['Variable', 'A name that stands for a value, such as `let count = 0`.'],
      ['Scope', 'The part of the code in which a name can be used.'],
      ['Lexical scope', 'The rule that the scope is decided by **where the code is written**, not by where it is called from.'],
      ['Outer function', 'The function that declares the variables and creates another function inside it.'],
      ['Inner function', 'A function written inside another function. It can use the outer variables.'],
      ['Closure', 'A function together with the variables of the place where it was written.'],
      ['Call', 'One run of a function, started with `()`. Each call gets fresh local variables.'],
      ['Private state', 'Data that only certain functions can reach, so that nothing else can change it.'],
      ['Factory', 'A function that makes and returns a new thing, often a new function.'],
      ['Callback', 'A function that you hand to other code, so that it can call it later.'],
      ['Cache', 'A store of answers that were already worked out, kept to save work next time.'],
      ['Event listener', 'A function that the browser calls when something happens, such as a click.'],
      ['Garbage collector', 'The part of the JavaScript engine that frees memory that the program can no longer reach.']
    ],
    prereqs: [['js-basics', 'variables, functions and the first look at scope'], ['var-let-const', 'how `let`, `const` and `var` differ'], ['js-objects-arrays', 'returning several functions in one object']],
    analogy: {
      title: 'the clicker at the gate',
      paras: [
        'At an ice rink, a person at each gate holds a small clicker. Each skater who passes is one press. The number lives **inside the clicker**. You cannot reach in and change it. You can only press the button, or look at the window. When the rink buys a second clicker for the south gate, it starts at zero and counts on its own. The first clicker does not notice.',
        'A closure works in the same way. A function makes a variable, then makes another function that uses it, and hands that inner function out. The variable stays with the function, like the number inside the clicker. Nobody else can touch it. Each new call of the outer function is like buying a new clicker. So when you wonder what a function can still see, look at **where it was written**, and ask which call made it.'
      ]
    },
    figures: [
      {
        id: 'carry', viewBox: '0 0 720 240', title: 'A function and what it remembers',
        desc: 'On the left is the finished call makeTurnstile north, which has returned. In the middle is the function that it returned, stored in the variable north. An arrow goes from the function to a box of variables on the right, holding gate equal to north and count equal to 3.',
        caption: 'The outer call is **over**, but the function still holds on to its variables. Function plus variables is the closure.',
        svg: `${B(12, 70, 190, 96, 'f-grey d-dash', ['makeTurnstile', M], ['has returned', S])}${B(264, 70, 190, 96, 'f-blue', ['north', 'd-mono d-bold'], ['function push()', M])}${B(520, 70, 188, 96, 'f-green', ['gate = "north"', M], ['count = 3', M])}${A('M202 118 H256')}${T(229, 106, 'gives', 'd-dim d-mid d-small')}${A('M454 118 H512', '-good')}${T(483, 106, 'uses', 'd-good d-mid d-small')}<rect class="f-none d-dash" x="252" y="56" width="466" height="124" rx="10"/>${T(485, 44, 'the closure', 'd-accent d-mid d-bold')}${T(360, 220, 'the variables are kept because a function can still use them', 'd-dim d-mid')}`
      },
      {
        id: 'two', viewBox: '0 0 720 230', title: 'Two gates, two sets of variables',
        desc: 'The same function makeTurnstile was called twice. The first call made a box with gate north and count 3, used only by the function north. The second call made a box with gate south and count 1, used only by the function south.',
        caption: 'Each **call** of the outer function makes new variables. Counting at one gate never changes the other.',
        svg: `${B(260, 12, 200, 44, 'f-grey', ['makeTurnstile', M])}${A('M300 56 L170 86')}${A('M420 56 L550 86')}${T(178, 66, 'first call', S + ' d-end')}${T(542, 66, 'second call', S)}${B(70, 90, 200, 46, 'f-blue', ['north()', M])}${B(450, 90, 200, 46, 'f-purple', ['south()', M])}${A('M170 136 V160', '-good')}${A('M550 136 V160', '-good')}${B(70, 166, 200, 52, 'f-green', ['count = 3', M], ['gate = "north"', S])}${B(450, 166, 200, 52, 'f-green', ['count = 1', M], ['gate = "south"', S])}`
      },
      {
        id: 'copy', viewBox: '0 0 720 236', title: 'The variable, or a copy of its value',
        desc: 'The variable inside first holds 3. A constant called copy is made from it and holds 3 for ever. The function oldSign reads copy and says 3. Then inside is changed to 5. The function liveSign reads inside itself and says 5.',
        caption: 'A closure looks at the **variable** when it runs. If you copied the value first, it sees the copy.',
        svg: `${B(40, 36, 200, 62, 'f-grey', ['const copy = 3', M], ['taken earlier', S])}${B(40, 140, 200, 62, 'f-green', ['let inside = 5', M], ['was 3, is now 5', S])}${B(330, 36, 150, 62, 'f-blue', ['oldSign()', M])}${B(330, 140, 150, 62, 'f-blue', ['liveSign()', M])}${A('M330 67 H248')}${A('M330 171 H248', '-good')}${T(510, 72, 'says "skaters: 3"', 'd-bad d-mono')}${T(510, 176, 'says "skaters: 5"', 'd-good d-mono')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 262', title: 'One variable for the loop, or one for each turn',
        desc: 'Left: with var, three functions gate 1, gate 2 and gate 3 all point to one box, i equal to 4. Right: with let, each function points to its own box, n equal to 1, 2 and 3.',
        caption: '`var` gives the loop **one** variable, which ends at 4. `let` gives **each turn** its own.',
        svg: `${T(176, 24, 'for (var i ...)', 'd-mono d-mid')}${T(542, 24, 'for (let n ...)', 'd-mono d-mid')}${L('M360 12 V250')}${[0, 1, 2].map(i => B(20, 44 + i * 66, 130, 46, 'f-blue', ['gate button ' + (i + 1), 'd-small'])).join('')}${[0, 1, 2].map(i => A(`M150 ${67 + i * 66} L224 ${133 + (i - 1) * 10}`, '-bad')).join('')}${B(232, 102, 108, 62, 'f-red', ['i = 4', M])}${[0, 1, 2].map(i => B(380, 44 + i * 66, 130, 46, 'f-blue', ['gate button ' + (i + 1), 'd-small']) + A(`M510 ${67 + i * 66} H570`, '-good') + B(578, 44 + i * 66, 120, 46, 'f-green', ['n = ' + (i + 1), M])).join('')}${T(186, 246, 'says 4, 4, 4', 'd-bad d-mid')}${T(542, 246, 'says 1, 2, 3', 'd-good d-mid')}`
      },
      {
        id: 'letgo', viewBox: '0 0 720 236', title: 'What keeps the log alive',
        desc: 'A chain from left to right: the door, which the program still holds, keeps its list of listeners; the list holds the listener function; the function uses the log. After the listener is removed with abort, the chain is cut between the door and the function, and the log may be freed.',
        caption: 'Memory stays while something can **still reach** it. Cut the chain, and the engine **may** free the rest.',
        svg: `${[['door', 'still in use', 'f-grey'], ['its listeners', 'a list', 'f-grey'], ['listener', 'a function', 'f-blue'], ['log', 'grows', 'f-orange']].map(([a, b, k], i) => B(14 + i * 184, 30, 140, 62, k, [a, 'd-bold'], [b, S]) + (i < 3 ? A(`M${154 + i * 184} 61 H${190 + i * 184}`) : '')).join('')}${[['door', 'still in use', 'f-grey'], ['its listeners', 'empty now', 'f-green'], ['listener', 'unreachable', 'f-grey d-dash'], ['log', 'may be freed', 'f-grey d-dash']].map(([a, b, k], i) => B(14 + i * 184, 148, 140, 62, k, [a, 'd-bold'], [b, S]) + (i === 0 || i === 2 ? A(`M${154 + i * 184} 179 H${190 + i * 184}`) : '')).join('')}${L('M346 162 L374 196', ' d-bad')}${L('M374 162 L346 196', ' d-bad')}${T(360, 122, 'after controller.abort()', 'd-mono d-mid')}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 244', title: 'The life of two turnstiles',
      desc: 'Seven frames. The top line shows the running code. Functions that can be called are on the left, and the variables of each call on the right. makeTurnstile is called for the north gate, the inner function is returned, it is pressed three times, and then a second turnstile is made for the south gate with its own variables.',
      svg: `<g class="step-frame" data-caption="Step 1: the file has been read. makeTurnstile exists, but it has not been called. There is no count yet.">${fr('function makeTurnstile(gate) { ... }', '', null, '', null, 'nothing has been counted, because nothing has run')}</g>
        <g class="step-frame" data-caption="Step 2: makeTurnstile('north') is running. It creates its own variables: gate is 'north', and count is 0.">${fr('makeTurnstile("north")', '', ['f-orange', 'gate north, count 0'], '', null, 'a new set of variables for this call')}</g>
        <g class="step-frame" data-caption="Step 3: still inside the call, the function push is created. It remembers the place where it was written, so it can use gate and count.">${fr('return function push() { ... }', 'push', ['f-orange', 'gate north, count 0'], '', null, 'the new function is linked to these variables', 'd-accent')}</g>
        <g class="step-frame" data-caption="Step 4: makeTurnstile has returned push, and we call it north. The call is over, but count is not thrown away, because north can still use it.">${fr('const north = makeTurnstile("north")', 'north', ['f-green', 'gate north, count 0'], '', null, 'the outer call has finished, the variables stay', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: north() runs for the first time. It adds 1 to the kept count and answers 'north gate: 1'.">${fr('north()', 'north', ['f-green', 'gate north, count 1'], '', null, 'answer: "north gate: 1"')}</g>
        <g class="step-frame" data-caption="Step 6: north() runs two more times. It works on the same count, which is now 3. Nothing outside can write to it.">${fr('north(); north();', 'north', ['f-green', 'gate north, count 3'], '', null, 'the same variable each time: 1, 2, 3')}</g>
        <g class="step-frame" data-caption="Step 7: makeTurnstile is called again for the south gate. This call makes new variables, so south counts 1 while north stays at 3.">${fr('const south = makeTurnstile("south"); south()', 'north', ['f-green', 'gate north, count 3'], 'south', ['f-green', 'gate south, count 1'], 'two calls, two separate counts', 'd-good')}</g>`
    }],
    bigPicture: [
      'A function in JavaScript does not only contain instructions. It also remembers **where it was written**. When it runs, and it meets a name that it did not declare itself, it looks in the variables of that place. It can do this long after that place has finished running.',
      { figure: 'carry' },
      { figure: 'two' },
      'This function together with those variables is called a **closure**. You do not switch closures on. Every function has this link from the moment it is created. We usually use the word when the link matters, for example when the function is returned or kept for later.'
    ],
    stepsIntro: ['The story is an ice rink. There is a turnstile at each gate, season tickets for regular skaters, a few prices, and a small shelf of rented skates. Each step adds one idea and uses the same numbers.'],
    steps: [
      {
        title: 'know where a function looks for a name',
        body: [
          'When JavaScript meets a name, such as `count`, it searches in a fixed order. First it looks inside the current function or block. If the name is not there, it looks in the place **around** it in the code, then in the place around that, and at last in the global scope. If it is nowhere, you get a `ReferenceError`.',
          'This is **lexical scope**. "Lexical" means "decided by the text of the program". If you can see the code, you can tell which variable a name means. It does not matter from where the function is later called.',
          'Look at `push` inside `makeTurnstile`. It uses `count` and `gate`, but declares neither. So it looks one level out, and finds them in `makeTurnstile`. That is all the lookup does. What is special comes next: the lookup still works after `makeTurnstile` has finished.',
          'The reverse direction does not work. Code outside `makeTurnstile` cannot see `count`. In the walk code, `typeof count` at the bottom prints `undefined`, because no name `count` exists there. This one-way view is what makes private state possible.'
        ]
      },
      {
        title: 'return a function, and watch the variables stay',
        body: [
          { stepper: 'life' },
          'Normally you would think that the local variables of a function disappear when it returns. For many functions that is what you observe. But here `makeTurnstile` returns a function that still uses `count`. JavaScript cannot throw the variable away while somebody can still use it.',
          'So the line `const north = makeTurnstile(\'north\')` gives you more than a function. It gives you a function with its own `gate` and its own `count`. You call `north()` three times and get 1, 2 and 3.',
          'The word "closure" means this pair: the function and the variables around its creation. In an interview, say it in your own words, but keep those two parts.'
        ]
      },
      {
        title: 'keep the variable, not a picture of the value',
        body: [
          { figure: 'copy' },
          'This is the point that most people get wrong. A closure does not take a photo of the value when the function is created. It keeps a link to the **variable**. When the function runs, it reads what the variable holds **now**.',
          'So when `north()` runs for the second time, it reads 1, not the 0 that was there when `north` was created. If two functions use the same variable, one of them can change it and the other will see the change. The season ticket below uses exactly this.',
          'It goes wrong when you make a copy yourself. If you write `const copy = inside;` and then use `copy` in your function, the function looks at `copy`, which never changes. The sign at the rink then shows 3 while 5 skaters are inside. The closure did its job. The number that it kept was already a copy.',
          'So when a value looks old, ask: which variable does this function read? Is it the one that changes, or a copy that was made earlier? In React this question has a name, the **stale closure**. Each render makes new variables, and an old function still reads the old ones. The guide on a countdown that stops at 59 follows that case in detail.'
        ]
      },
      {
        title: 'use one: keep state private',
        body: [
          'A regular skater at the rink buys a season ticket with 10 visits. The program must count the visits down. It must not be possible to type a new number by mistake, somewhere else in the program.',
          '`makeSeasonTicket(\'Noor\', 10)` returns an object with two functions, `use` and `left`. Both were written inside the same call, so both see the same `visits`. `use` takes one away. `left` reads it. There is no property called `visits` on the object, so nothing outside can set it.',
          'Try to cheat: `noor.visits = 500`. It does not fail. It only creates a new property on the object, which `use` and `left` never look at. After two visits, `noor.left()` still answers 8.',
          'The same idea hides a private helper. If both functions needed a shared rule, you could write it inside `makeSeasonTicket` and not return it. Only the functions in the returned object could use it.',
          { callout: { kind: 'staff', paras: ['Private fields in classes, written with `#`, give similar privacy. Use whichever reads better. A closure fits well when you want only a few functions and no `this`. A class fits when you have many objects and want their methods to be shared.'] } }
        ]
      },
      {
        title: 'use two: prepare a function with settings',
        body: [
          'The rink charges €8 for an adult, which the program keeps as 800 cents. Students pay 25% less, and children 50% less. You could write two nearly equal functions. Better, write one that **builds** them.',
          '`makeDiscount(percent)` returns a function that takes a price in cents. The `percent` is fixed when you call the outer function. `student` remembers 25 and `child` remembers 50. So `student(800)` is 600 and `child(800)` is 400.',
          'This is often called a **factory**. You see it when a button handler needs to know which button it belongs to: `button.addEventListener(\'click\', makeHandler(3))`.',
          'Why not pass `percent` every time? The caller does not need to know the setting. You configure once, and pass the finished function to the code that uses it.'
        ]
      },
      {
        title: 'use three: remember something between calls',
        body: [
          'At opening time the rink switches on the lights and the music. This must happen **once**, even if two buttons both call for it. A small helper called `once` keeps two variables, `done` and `result`. The first call runs the real function and stores the answer. Every later call returns the stored answer and runs nothing.',
          'Another helper, `remember`, keeps a `Map` of answers. The rental desk asks for the shelf of skate size 38 three times in a row. The real search runs one time, and the next two calls are answered from the cache. In the walk code, `searches` ends at 1.',
          'Both helpers have the same shape: an outer function that declares some memory, and an inner function that checks it first. Debounce and throttle, which limit how often something runs, also keep a timer in a closure. The guide on debounce builds one.',
          { table: { title: 'The three uses side by side', head: ['Use', 'What the closure keeps', 'At the rink'], rows: [['Private state', 'A value that only a few functions may change', 'visits on a season ticket, count at a gate'], ['Prepared function', 'A setting chosen once', 'student and child prices'], ['Memory between calls', 'A flag, a result or a cache', 'lights on once, shelf for size 38']] } },
          'A cache grows. `remember` never throws an entry away, which is fine for a few skate sizes and bad for thousands of different keys. Give a long-running cache a limit, or a way to empty it.'
        ]
      },
      {
        title: 'meet the loop surprise and the memory surprise',
        body: [
          { figure: 'loop' },
          'Suppose the program makes three gate buttons in a loop, and each button should say its number. With `var i`, the loop has **one** variable. All three functions look at it. By the time anybody clicks, the loop has finished and `i` is 4, so every button says "gate 4".',
          'With `let n` in the loop, each turn gets its own `n`. Each function keeps the variable of its turn, and you get 1, 2 and 3. This is the reason to prefer `let` and `const`. The guide `js/var-let-const` explains the difference in full, and the guide on closures in loops goes deeper into the rules.',
          { figure: 'letgo' },
          'The second surprise is memory. A closure keeps its variables **as long as the function can still be reached**. Suppose a listener on a door collects a log of entries. While the door holds that listener, the listener and its log stay. If the screen is closed but the listener stays, the log goes on growing.',
          'You let go by removing what holds the function. Call `removeEventListener`, or call `abort()` on an `AbortController` whose signal you gave when you added it. For a timer, call `clearInterval`. For your own variable that holds the function, set it to `null` or let its scope end. After that, nothing can reach the data, so the garbage collector **may** free it. JavaScript does not say when.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a value or a memory looks wrong' },
      { ordered: ['Find the function and the place where it is **written**.', 'List the names it uses but does not declare. These come from outside.', 'For each one, ask which **call** created it. A new call means new variables.', 'Ask whether it reads the variable itself or a copy made earlier.', 'For memory, ask who can still reach the function: a listener, a timer, a cache or a variable.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how much an engine really keeps, when closures share variables, what closures cost, and how to make cleanup a normal part of the design.',
    staffPoints: [
      { title: 'The engine may drop what no function needs', body: [
        'The language describes each function as holding on to the whole environment in which it was created. An engine does not have to keep every variable of that place. If no inner function can ever use a variable, it may free it. This is an optimisation and not a promise of the language, so do not write code that depends on it.',
        { callout: { kind: 'warn', paras: ['A large value used by **one** inner function can stay alive because **another** inner function from the same call is still alive. This happens in engines where sibling functions share one record of variables. The guide on closures in loops and sibling leaks shows it.'] } }
      ] },
      { title: 'Functions built from text are different', body: [
        'One kind of function does not close over the place where it was created. A function made with `new Function(...)` sees only global names and its own parameters. It is rarely needed, and it is a security risk if the text comes from a user.',
        'This is worth knowing because it shows the rule from the other side: the closure comes from the **position in the source code**, and code built from a string has no such position inside your function.'
      ] },
      { title: 'Cost is real but usually small', body: [
        'Each call to `makeTurnstile` creates one new function and one set of variables. For two gates this is nothing. For many thousands of objects it can matter, because a class can share one method among all objects, while a factory creates new functions each time.',
        'Do not guess about this. If a page feels slow or uses a lot of memory, take a heap snapshot in the browser developer tools and look at what keeps objects alive. The tools show which closure holds a value.'
      ] },
      { title: 'Design the way out together with the way in', body: [
        'Every function that you hand to something long-lived needs an answer to "when is it removed?". This includes listeners on `window`, timers, subscriptions and global caches.',
        'A good habit is that the function which adds them **returns a function that removes them**, as `watchDoor` does in the walk code. The caller cannot forget where the cleanup is, and in React the effect can simply return it.'
      ] }
    ],
    walks: [
      { label: 'turnstile.js: one counter for each gate', lang: 'js',
        code: `// turnstile.js: one counter for each gate of the ice rink
function makeTurnstile(gate) {
  let count = 0;
  return function push() {
    count += 1;
    return gate + ' gate: ' + count;
  };
}

const north = makeTurnstile('north');
const south = makeTurnstile('south');

console.log(north()); // north gate: 1
console.log(north()); // north gate: 2
console.log(north()); // north gate: 3
console.log(south()); // south gate: 1
console.log(typeof count); // undefined`,
        notes: [
          '`let count = 0` belongs to one call of `makeTurnstile`. The word `let` says it will change.',
          'The inner function `push` uses `count` and `gate`, which it does not declare. That is where the closure comes from.',
          'The two calls make two independent counters, so `south` starts at 1.',
          'The last line shows that `count` is not visible outside. It only exists for `push`.'
        ] },
      { label: 'tickets.js: private state and prepared prices', lang: 'js',
        code: `// tickets.js: a season ticket, and prices prepared in advance
function makeSeasonTicket(holder, visits) {
  return {
    use() {
      if (visits === 0) return holder + ': no visits left';
      visits -= 1;
      return holder + ': ' + visits + ' visits left';
    },
    left: () => visits
  };
}

const noor = makeSeasonTicket('Noor', 10);
console.log(noor.use());  // Noor: 9 visits left
console.log(noor.use());  // Noor: 8 visits left
noor.visits = 500;        // a new property, not the hidden variable
console.log(noor.left()); // 8

const makeDiscount = percent => cents => cents - cents * percent / 100;
const student = makeDiscount(25);
const child = makeDiscount(50);
console.log(student(800), child(800)); // 600 400`,
        notes: [
          '`holder` and `visits` are parameters. Parameters are local variables too, so the inner functions can close over them.',
          '`use` and `left` share the same `visits`, because they were made in the same call. A change by `use` is visible to `left`.',
          'The line `noor.visits = 500` adds a property that nothing reads. The hidden variable is not the property.',
          '`makeDiscount` is two arrow functions, one inside the other. The inner one remembers `percent`.'
        ] },
      { label: 'remember.js: run once, and cache answers', lang: 'js',
        code: `// remember.js: run once, and remember answers
function once(fn) {
  let done = false;
  let result;
  return function (...args) {
    if (!done) {
      result = fn(...args);
      done = true;
    }
    return result;
  };
}

function remember(fn) {
  const cache = new Map();
  return function (key) {
    if (!cache.has(key)) cache.set(key, fn(key));
    return cache.get(key);
  };
}

const openRink = once(() => {
  console.log('lights and music on');
  return 'open';
});
console.log(openRink(), openRink()); // prints the line once, then: open open

let searches = 0;
const shelfFor = remember(size => {
  searches += 1;
  return 'shelf ' + (size - 30);
});
console.log(shelfFor(38), shelfFor(38), shelfFor(38)); // shelf 8 shelf 8 shelf 8
console.log('searches:', searches); // searches: 1`,
        notes: [
          '`once` needs a flag `done` as well as `result`, because the real function may return `undefined`.',
          '`...args` passes on whatever arguments the first call received. This simple version does not pass on `this`.',
          '`done = true` comes after the call. If `fn` throws an error, the next call tries again. Decide whether you want that.',
          '`remember` calls `fn` only when the key is new. It compares keys as a `Map` does, so two different objects are two keys.'
        ] },
      { label: 'gates.js: the loop, the old sign, and letting go', lang: 'js',
        code: `// gates.js: two surprises, and how to let go
const withVar = [];
for (var i = 1; i <= 3; i++) withVar.push(() => 'gate ' + i);
console.log(withVar.map(f => f()).join(', ')); // gate 4, gate 4, gate 4

const withLet = [];
for (let n = 1; n <= 3; n++) withLet.push(() => 'gate ' + n);
console.log(withLet.map(f => f()).join(', ')); // gate 1, gate 2, gate 3

let inside = 3;
const copy = inside;
const oldSign = () => 'skaters: ' + copy;
const liveSign = () => 'skaters: ' + inside;
inside = 5;
console.log(oldSign(), '|', liveSign()); // skaters: 3 | skaters: 5

const door = new EventTarget();
function watchDoor() {
  const log = [];
  const controller = new AbortController();
  door.addEventListener('enter', () => {
    log.push(Date.now());
    console.log('entries:', log.length);
  }, { signal: controller.signal });
  return () => controller.abort();
}

const stopWatching = watchDoor();
door.dispatchEvent(new Event('enter')); // entries: 1
stopWatching();
door.dispatchEvent(new Event('enter')); // prints nothing`,
        notes: [
          'The first loop shares one `i`. The second makes a new `n` for each turn.',
          '`copy` is a second variable that got the value 3. Changing `inside` later does not touch it.',
          '`EventTarget` is the same base as page elements, so this also runs in Node.',
          '`watchDoor` returns the way to clean up. After `stopWatching`, the door no longer holds the listener.'
        ] }
    ],
    demos: [
      {
        title: 'Two turnstiles with their own counts',
        intro: 'Press the gates, and watch that each one keeps its own number. Then install a new north turnstile, and see that it starts again.',
        markup: `<div class="demo-controls"><button type="button" class="ct-north">North gate</button><button type="button" class="ct-south">South gate</button><button type="button" class="ct-sign">Write the north sign</button><button type="button" class="ct-new">New north turnstile</button></div>
          <div class="demo-stage"><p>Kept by north: <strong class="ct-n"></strong></p><p>Kept by south: <strong class="ct-s"></strong></p><p>North sign: <strong class="ct-copy"></strong></p></div><p class="demo-readout ct-read" aria-live="polite"></p>`,
        css: '.ct-n,.ct-s,.ct-copy{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function makeTurnstile() { let count = 0; return { push() { count += 1; return count; }, read: () => count }; }
          let north = makeTurnstile(); const south = makeTurnstile(); let sign = null;
          function show(text) {
            G.put($('.ct-n'), String(north.read())); G.put($('.ct-s'), String(south.read()));
            G.put($('.ct-copy'), sign === null ? 'not written yet' : sign()); G.put($('.ct-read'), text);
          }
          $('.ct-north').addEventListener('click', () => show('North counts ' + north.push() + '. South stays at ' + south.read() + '.'));
          $('.ct-south').addEventListener('click', () => show('South counts ' + south.push() + '. North stays at ' + north.read() + '.'));
          $('.ct-sign').addEventListener('click', () => { const copy = north.read(); sign = () => 'skaters: ' + copy; show('The sign kept a copy of ' + copy + '. Press the north gate again and compare.'); });
          $('.ct-new').addEventListener('click', () => { north = makeTurnstile(); show('A new call made a new count, so north is at 0. The south count is untouched.'); });
          show('Press a gate.');
        },
        read: 'The page has no property holding the counts that you could edit: each one lives in a variable inside its own call. The sign keeps the number it copied when you wrote it, even after the gate has counted further or been replaced.'
      },
      {
        title: 'Once, and a small cache',
        intro: 'This rink uses `once` for the lights and `remember` for the skate shelves. Ask for the same size several times and look at the number of real searches.',
        markup: `<div class="demo-controls"><button type="button" class="co-open">Open the rink</button><label>Skate size <select class="co-size"><option>36</option><option selected>38</option><option>40</option><option>42</option></select></label><button type="button" class="co-ask">Ask for the shelf</button><button type="button" class="co-drop">Make a new cache</button></div>
          <div class="demo-stage"><p>Lights switched on: <strong class="co-lights">0</strong> times</p><p>Real shelf searches: <strong class="co-count">0</strong></p><p>Sizes in the cache: <strong class="co-keys">none</strong></p></div><p class="demo-readout co-read" aria-live="polite"></p>`,
        css: '.co-lights,.co-count,.co-keys{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s); let lights = 0, searches = 0;
          function once(fn) { let done = false, result; return () => { if (!done) { result = fn(); done = true; } return result; }; }
          function makeShelf() {
            const cache = new Map();
            return { ask(size) { const hit = cache.has(size); if (!hit) { searches += 1; cache.set(size, 'shelf ' + (size - 30)); } return { hit, shelf: cache.get(size) }; }, keys: () => [...cache.keys()].join(', ') || 'none' };
          }
          const openRink = once(() => { lights += 1; return 'open'; });
          let desk = makeShelf();
          function show(text) { G.put($('.co-lights'), String(lights)); G.put($('.co-count'), String(searches)); G.put($('.co-keys'), desk.keys()); G.put($('.co-read'), text); }
          $('.co-open').addEventListener('click', () => { const before = lights; const state = openRink(); show(lights > before ? 'The lights went on. The rink is ' + state + '.' : 'Already done. The stored answer is "' + state + '", and nothing ran.'); });
          $('.co-ask').addEventListener('click', () => { const size = Number($('.co-size').value), r = desk.ask(size); show((r.hit ? 'Size ' + size + ' was remembered: ' : 'Size ' + size + ' was searched: ') + r.shelf + '.'); });
          $('.co-drop').addEventListener('click', () => { desk = makeShelf(); show('The old cache can no longer be reached, so the engine may free it. The lights flag is untouched.'); });
          show('Open the rink, or ask for a shelf.');
        },
        read: 'Open the rink twice: the count of lights stays at 1. Ask for size 38 three times: one search. A new cache forgets the sizes, but not the number of searches, which is a separate variable.'
      }
    ],
    mistakes: [
      { wrong: 'A closure copies the values at the moment the function is created.', right: 'It keeps a link to the variable. When the function runs, it reads the value that the variable holds then.' },
      { wrong: 'A closure is a special kind of function that I have to declare.', right: 'Every function keeps a link to the place where it was written. We say "closure" when that link matters.' },
      { wrong: 'The local variables are gone as soon as the outer function returns.', right: 'A variable stays while some function that can still be reached uses it.' },
      { wrong: 'All turnstiles share the `count` of `makeTurnstile`.', right: 'Each call creates its own `count`. Two calls give two independent counters.' },
      { wrong: 'With `var` in a loop, each function remembers the number of its turn.', right: 'There is one `var` for the whole loop, so all functions read its last value. Use `let`.' },
      { wrong: 'A closure is a memory leak.', right: 'Keeping data is what it is for. It becomes a leak when you no longer need the data but something still reaches the function.' },
      { wrong: 'After `abort()` the memory is freed at once.', right: 'The data becomes unreachable and may be freed. The engine decides when.' }
    ],
    say: [
      'A closure is a function together with the variables of the place where it was written. So an inner function can still use them after the outer function has returned. It keeps the variables themselves, not copies of their values, and each call of the outer function makes a new set.',
      'I use it in three ways. First, private state, like a counter or a ticket whose number only its own functions can change. Second, factories that fix a setting once, such as a discount. Third, memory between calls, such as once or a small cache.',
      'The things I watch are loops with var, where all functions share one variable, values that were copied too early and look stale, and long-lived listeners or timers that keep data in memory, which I remove when I no longer need them.'
    ],
    follow: [
      ['Does every function have a closure?', 'In the sense of the language, every function keeps a link to the scope where it was created, so yes. In conversation people say "closure" when the function uses variables from outside, especially when it is called after that outer code has finished. A function that uses only its own parameters has nothing interesting to remember.'],
      ['Would you use a closure or a class for private data?', 'Both work. A class with `#` fields shares its methods among all instances and supports `this` and inheritance. A closure-based factory needs no `this`, so you can pass its functions around without binding them, but it creates new functions for each object. For a few objects I choose what reads best; for many, I would check memory before deciding.'],
      ['How is a closure related to `this`?', 'They are different things. A closure finds names by where the function is written. `this` is mostly decided by how a normal function is called. An arrow function has no `this` of its own, so it takes it from the surrounding scope, much like a variable. The guide on `this` explains the call rules.'],
      ['Why does a React effect sometimes see old state?', 'Each render creates new variables, and an effect that does not run again keeps the function from an earlier render, which reads the old ones. This is a stale closure. The fix is to list the value as a dependency, or use the functional form `setCount(c => c + 1)`, which receives the newest value.'],
      ['How would you find out what keeps memory alive?', 'I would take a heap snapshot in the browser developer tools before and after the action, compare them, and look at the path of references that keeps the object. If a listener or a timer is on the path, I remove it when the component or page part goes away.']
    ],
    quiz: [
      ['After `const north = makeTurnstile(\'north\')`, you call `north()` twice and then `makeTurnstile(\'north\')()`. What does the last call say?', '"north gate: 1". The last call makes a new set of variables, so its count starts at 0 and goes to 1. The old `north` stays at 2.'],
      ['`let price = 800; const show = () => price; price = 900;` What does `show()` give?', '900. The function reads the variable when it runs, not when it was created.'],
      ['`noor.visits = 500` was run. Does `noor.use()` now have 500 visits to use?', 'No. It made a new property. `use` reads the hidden variable from the outer call, which is not that property.'],
      ['Three buttons are made with `for (var i = 1; i <= 3; i++)`. What does each say when clicked, and why?', 'All say 4. There is one `i`, and the loop ended with it at 4 before anybody clicked.'],
      ['`const openRink = once(switchOn)` and you call `openRink()` three times. How often does `switchOn` run?', 'Once. `once` remembers that it has run and returns the stored result afterwards.'],
      ['A panel adds a listener to `window` that uses a large list. The panel is closed and the list stays in memory. Why?', '`window` still holds the listener, and the listener uses the list. Remove the listener when the panel closes.'],
      ['Is it right to say that a variable is deleted as soon as nothing uses it?', 'No. It may be freed once nothing can reach it. The engine decides when, and you cannot force it from normal code.']
    ],
    takeaways: [
      'A closure is a function together with the variables of the place where it was written.',
      'It keeps the variable itself, so it reads the current value.',
      'Each call of the outer function creates a new, independent set of variables.',
      'Closures give private state, prepared functions and memory between calls.',
      'In a loop, `let` gives each turn its own variable; `var` shares one.',
      'A value copied before the change stays old.',
      'Data stays while the function can be reached; remove listeners and timers when done.'
    ],
    related: ['var-let-const', 'this-rules', 'closures-loops-sibling-leak', 'stale-closure-countdown', 'debounce'],
    staff: [
      'Treat what an engine keeps as an implementation detail, and measure with heap snapshots.',
      'Return a cleanup function from any setup that registers something long-lived.',
      'Give a cache a size limit or a way to empty it.',
      'Do not rely on closures for security against someone who controls the page.'
    ],
    sources: [
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management'],
      ['MDN: for statement', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for'],
      ['MDN: the Function constructor', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function'],
      ['ECMAScript specification: function objects', 'https://tc39.es/ecma262/#sec-ecmascript-function-objects']
    ],
    portal: {
      good: [
        'A closure is a function plus the variables of the place where it was written. It keeps the variables, not copies, and each outer call makes new ones.',
        'Uses: private state, prepared functions, memory between calls. Watch `var` in loops, stale copies, and listeners that keep data alive.'
      ],
      code: { lang: 'js', tags: ['javascript', 'closures'], src: "function makeTurnstile(gate) {\n  let count = 0;\n  return () => gate + ' gate: ' + ++count;\n}\nconst north = makeTurnstile('north');\nnorth(); // north gate: 1" }
    }
  });
})();
