(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: a whiteboard with the code line, the box for i, and the three posters waiting.
  const fr = (code, boxes, later, note, k = 'd-dim') => `<rect class="f-none" x="8" y="8" width="704" height="244" rx="10"/>${T(360, 36, code, 'd-mono d-mid d-bold')}
    ${T(24, 92, 'i', 'd-mono d-bold')}${boxes}${T(24, 172, 'timers', 'd-bold')}${later}${T(360, 236, note, k + ' d-mid')}`;
  const one = (v, c = 'f-yellow') => B(150, 66, 120, 44, c, [v, 'd-mono d-bold']);
  const three = c => [1, 2, 3].map((n, i) => B(150 + i * 180, 66, 120, 44, c, ['i = ' + n, 'd-mono d-bold'])).join('');
  const waits = (words, c) => words.map((w, i) => B(150 + i * 180, 148, 120, 48, c, [w, 'd-mono'])).join('');

  registerGuide('let-var', {
    schema: 2,
    id: 'let-var', track: 'rapid', order: 1, level: 'Easy',
    title: 'var, let and const in one minute',
    concepts: ['language'],
    verified: '2026-12-25',
    goal: 'A small circus has a printer number its posters: poster 1, poster 2, poster 3. The script printed "poster 4" three times. An interviewer asks you to explain this, and the three keywords, in one minute. By the end of this guide you will have a sixty-second answer, a twenty-second one, a whiteboard drawing for the loop, and exact replies to the four questions that usually come next.',
    question: ['var, let and const in one minute.'],
    ask: [
      'What is the difference between `var`, `let` and `const`?',
      'Why does a `var` loop print the **same number** every time?',
      'What is the **temporal dead zone**?',
      'Is a `const` object **unchangeable**?'
    ],
    plain: 'Give a short, correct and calm answer to a very common question, and survive the follow-ups.',
    expects: [
      'That you start with a **headline** and then give scope, reassignment and the dead zone.',
      'That you say `let` and `const` are **block scoped**, and `var` is scoped to the function.',
      'That you can draw the **loop** problem and say that all callbacks share one `i`.',
      'That you say `const` locks the **name**, not the object.',
      'That you admit what you are **not sure** of, and say how you would check.'
    ],
    words: [
      ['Declaration', 'A line that creates a name, such as `var n = 1;`.'],
      ['Scope', 'The part of the program where a name can be used.'],
      ['Block', 'Code between `{` and `}`, such as the body of a loop or an `if`.'],
      ['Function scope', 'The name works throughout the function around it.'],
      ['Block scope', 'The name works only inside the nearest block.'],
      ['Reassign', 'Give an existing name a new value.'],
      ['Mutate', 'Change something inside an object while the name still holds the same object.'],
      ['Hoisting', 'An informal word: the names of a scope are set up before its code runs.'],
      ['Temporal dead zone', 'The time in which a `let` or `const` name exists but cannot be used yet.'],
      ['Callback', 'A function that you give to something else to run later.'],
      ['Closure', 'A function together with the variables it can still see.'],
      ['Script', 'A classic file loaded with `<script>`. It shares the global scope.'],
      ['Module', 'A file with its own scope, loaded with `type="module"` or `import`.'],
      ['Lint rule', 'A check that a tool such as ESLint runs on your code.']
    ],
    prereqs: [['var-let-const', 'the full explanation, with drawings and examples'], ['closures', 'what a callback remembers'], ['js-basics', 'values, names and functions']],
    analogy: {
      title: 'the elevator pitch for a ringmaster',
      paras: [
        'A ringmaster has one minute before the show to tell a new helper how things work. A good one does not start with the history of the tent. They say the one thing the helper needs, then the three rules, then the one trap: "Three rules for the posters. Here is the one mistake everybody makes."',
        'Your answer in an interview works the same way. Say the **headline** first (they differ in scope, reassignment and what happens before the line). Then give the rules in that order, then the trap (the loop), then your own habit. If the interviewer wants more, they ask, and you have the follow-ups ready. A long story that never reaches the trap is the common failure.'
      ]
    },
    figures: [
      {
        id: 'minute', viewBox: '0 0 720 196', title: 'The long answer, drawn to scale',
        desc: 'A bar for the 146 words of the answer, divided in proportion: headline 19 words, scope 27, reassigning 20, before the line 37, loop 27, and habit 16.',
        caption: 'The **headline** takes a few seconds and tells the listener what is coming.',
        svg: `${[['headline', 19, 'f-blue'], ['scope', 27, 'f-green'], ['reassign', 20, 'f-yellow'], ['before line', 37, 'f-purple'], ['loop', 27, 'f-red'], ['habit', 16, 'f-grey']].reduce((acc, [n, w, c]) => { const x = 8 + acc.t * 4.83, width = w * 4.83; acc.t += w; acc.out += `<rect class="${c}" x="${x}" y="56" width="${width - 3}" height="62" rx="6"/>${T(x + width / 2, 84, n, 'd-mid d-small')}${T(x + width / 2, 104, String(w), 'd-dim d-mid d-small')}`; return acc; }, { t: 0, out: '' }).out}${T(8, 40, 'words in each part: 146 in all', 'd-dim')}${L('M8 140 H714')}${T(8, 164, '0 s', 'd-dim d-small')}${T(714, 164, 'about 58 to 67 s', 'd-dim d-small d-end')}`
      },
      {
        id: 'short', viewBox: '0 0 720 224', title: 'What survives into twenty seconds',
        desc: 'On the left the long answer has six parts. On the right the short answer keeps four of them: scope, what happens before the line, reassigning, and the habit. The headline and the loop are dropped.',
        caption: 'Short answers keep the **facts** and drop the **story**. Offer the loop if they want it.',
        svg: `${['headline', 'scope', 'before line', 'reassign', 'loop', 'habit'].map((n, i) => B(20, 12 + i * 32, 190, 26, i === 0 || i === 4 ? 'f-grey' : 'f-green', [n, 'd-small'])).join('')}${[['scope', 1], ['before line', 2], ['reassign', 3], ['habit', 5]].map(([n, src], k) => `${A(`M214 ${25 + src * 32} C300 ${25 + src * 32} 340 ${45 + k * 38} 446 ${45 + k * 38}`, '-good')}${B(450, 30 + k * 38, 250, 30, 'f-green', [n, 'd-small'])}`).join('')}${T(20, 218, '6 parts', 'd-dim d-small')}${T(450, 218, '4 parts', 'd-dim d-small')}`
      },
      {
        id: 'now', viewBox: '0 0 720 250', title: 'Now and later: the var loop',
        desc: 'A time line. First the loop runs completely: i is 1, then 2, then 3, then 4, and the loop stops. Only after that do the three timers run. Each reads the one variable i, which is now 4, so each prints poster 4.',
        caption: 'The loop finishes **now**. The timers read `i` **later**, when it is already 4.',
        svg: `${T(12, 24, 'now: the loop', 'd-bold')}${[1, 2, 3, 4].map((n, i) => B(12 + i * 90, 40, 80, 40, n === 4 ? 'f-red' : 'f-blue', ['i = ' + n, M])).join('')}${L('M390 14 V236')}${T(402, 24, 'later: the timers', 'd-bold')}${[0, 1, 2].map(i => `${B(410 + i * 100, 150, 90, 54, 'f-red', ['poster', M], ['4', M])}${A(`M322 82 C340 ${108 + i * 8} ${455 + i * 100} ${104 + i * 8} ${455 + i * 100} 146`, '-bad')}`).join('')}${T(150, 140, 'one variable i', 'd-bad d-mid')}${T(150, 160, 'for the whole loop', 'd-bad d-mid')}${T(560, 232, 'three timers, one answer', 'd-dim d-mid')}`
      },
      {
        id: 'follow', viewBox: '0 0 720 262', title: 'The four questions that come next',
        desc: 'In the centre, your answer. Four boxes lead from it: the loop with a timer, the temporal dead zone, const with objects, and top-level var on window and in modules.',
        caption: 'Each one has a **one-sentence** reply. Have all four ready before you go in.',
        svg: `${B(260, 101, 200, 60, 'f-blue', ['your answer', 'd-bold'])}${[['loop with a timer', 'one i, or one per turn', 12, 12], ['temporal dead zone', 'name set up, not ready', 468, 12], ['const objects', 'name locked, inside open', 12, 176], ['top-level var', 'window in scripts only', 468, 176]].map(([a, b, x, y]) => `${B(x, y, 240, 70, 'f-yellow', [a, 'd-bold'], [b, S])}`).join('')}${A('M262 112 L232 86')}${A('M458 112 L488 86')}${A('M262 150 L232 176')}${A('M458 150 L488 176')}`
      },
      {
        id: 'top', viewBox: '0 0 720 228', title: 'Where does a top-level var go?',
        desc: 'A table of three kinds of file. In a classic browser script, var total appears as window.total, but let and const do not. In a browser module neither does. In Node.js neither does in CommonJS or ES module files.',
        caption: 'Only **`var`** in a **classic script** becomes a property of `window`.',
        svg: `${['kind of file', 'var total', 'let / const'].map((h, i) => T([20, 410, 590][i], 28, h, 'd-title' + (i ? ' d-mid' : ''))).join('')}${[['classic browser script', 'window.total is 5', 'f-red', 'not on window'], ['module (browser)', 'not on window', 'f-green', 'not on window'], ['Node.js file', 'not on globalThis', 'f-green', 'not on globalThis']].map(([n, a, c, b], i) => `${T(20, 74 + i * 56, n, 'd-bold')}${B(315, 46 + i * 56, 190, 44, c, [a, 'd-small'])}${B(515, 46 + i * 56, 150, 44, 'f-green', [b, S])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'board', viewBox: '0 0 720 260', title: 'Draw the loop on a whiteboard',
      desc: 'Seven frames of a whiteboard drawing. First the loop line is written. Then a single box for i is drawn. The turns of the loop move i from 1 to 4. The three timers wait and then all read 4. Then var is changed to let, three boxes appear, and each timer reads its own box.',
      svg: `<g class="step-frame" data-caption="Step 1: write only the loop line. Say: here the printer numbers three posters, and each number is printed by a timer a moment later.">${fr('for (var i = 1; i &lt;= 3; i++) setTimeout(print, 0)', '', '', 'write less code, talk more')}</g>
        <g class="step-frame" data-caption="Step 2: draw one box and label it i. Say: with var there is one i for the whole loop.">${fr('for (var i = 1; i &lt;= 3; i++) setTimeout(print, 0)', one('i = 1'), '', 'one box: this is the key drawing', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: cross out the number each turn. The box goes 1, 2, 3 and then 4, and the loop stops because 4 is not less than or equal to 3.">${fr('for (var i = 1; i &lt;= 3; i++) setTimeout(print, 0)', one('1, 2, 3, 4', 'f-red'), waits(['waiting', 'waiting', 'waiting'], 'f-grey'), 'the loop is over before any timer runs', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: now the timers run. All three look into the same box and read 4, so the screen shows poster 4 three times.">${fr('for (var i = 1; i &lt;= 3; i++) setTimeout(print, 0)', one('4', 'f-red'), waits(['poster 4', 'poster 4', 'poster 4'], 'f-red'), 'same box, same answer', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: rub out var and write let. Say: with let, each turn of the loop gets a new i of its own.">${fr('for (let i = 1; i &lt;= 3; i++) setTimeout(print, 0)', three('f-blue'), waits(['waiting', 'waiting', 'waiting'], 'f-grey'), 'three boxes, one for each turn', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: draw a line from each timer to its own box. Each reads its own number.">${fr('for (let i = 1; i &lt;= 3; i++) setTimeout(print, 0)', three('f-green'), waits(['poster 1', 'poster 2', 'poster 3'], 'f-green') + [0, 1, 2].map(i => A(`M${210 + i * 180} 146 V114`, '-good')).join(''), 'each timer keeps its own i', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: end with one sentence: the difference is one shared variable against a new variable for each turn. Then stop talking.">${fr('var: one i. let: one i per turn.', three('f-green'), waits(['poster 1', 'poster 2', 'poster 3'], 'f-green'), 'one sentence, then wait', 'd-good')}</g>`
    }],
    bigPicture: [
      'This is one of the most common JavaScript interview questions. It is short, so the interviewer is judging **how** you answer as much as **what** you know: whether you lead with the point, use the right words and notice when you are guessing. This guide is about that performance. For the full explanation, with drawings and examples, read **var, let and const: scope, hoisting and the temporal dead zone** in the JavaScript track.',
      { figure: 'minute' },
      'Our story: a small circus, **Bellamy\'s**, has posters for three towns. A script numbers them with a loop and prints each number from a timer. With `var`, all three say "poster 4". With `let`, they say 1, 2 and 3. Keep that story to hand: it is short enough to tell, and it shows the one thing interviewers ask about.'
    ],
    stepsIntro: ['Seven steps: the order of the answer, the two spoken versions, the drawing, the follow-ups, the honest "I am not sure", and the code review.'],
    steps: [
      {
        title: 'give the headline first, then keep one order',
        body: [
          'Start with one sentence that tells the listener what you will compare: "All three declare a name. They differ in scope, reassignment and what happens before the line." Now you have a plan and they can follow it. If you start with "var is old and weird", you have told them a feeling and not a fact.',
          'Then keep this order: **scope**, **reassignment** (with the `const` object point), **before the line**, the **loop**, and your **habit**. The order goes from the general to the trap. It also means that if the interviewer cuts you off after 20 seconds, they have already heard the most important facts.',
          'Use the exact words. Say "function scoped" and "block scoped", not "global-ish" or "local". Say "reassign" for a new value in the name, and "mutate" for a change inside an object. Interviewers notice when these two are mixed, because the mix-up is the root of the `const` mistake.'
        ]
      },
      {
        title: 'learn the sixty-second version',
        body: [
          'Here is the full answer. It has 146 words, which takes about 67 seconds at 130 words a minute and about 58 at 150. Learn the **order** and the key sentences, not every word. It is also in the box near the end of this guide.',
          { callout: { kind: 'say', paras: ['"All three declare a name. They differ in scope, in reassignment, and in what happens before the declaring line. `var` is scoped to the whole function, so a block such as an `if` does not hold it. `let` and `const` are scoped to the nearest block. A `let` can take a new value and a `const` cannot, although an object behind a `const` can still change.', 'All three are set up before the code of their scope runs. A `var` reads as `undefined` there, but `let` and `const` throw if you touch them before their line. That gap is the temporal dead zone.', 'It matters in loops: `var` gives one variable for the whole loop, `let` gives a new one for each turn, so each callback keeps its own value. In new code I use `const` by default, `let` when the value changes, and no `var`."'] } },
          'Time yourself with the first demo. Speaking is slower than reading in your head, and nerves usually make it faster. If you run over, drop the words about the `if` first. They are correct, but the least needed.'
        ]
      },
      {
        title: 'learn the twenty-second version',
        body: [
          'Sometimes the interviewer says "quickly". Have a second version ready, 46 words, about 20 seconds:',
          { callout: { kind: 'say', paras: ['"`var` is scoped to the function and starts as `undefined`. `let` and `const` are scoped to the block and cannot be used before their line. `let` can be reassigned and `const` cannot, though an object behind a `const` can still change. I use `const` by default."'] } },
          { figure: 'short' },
          'Do not try to say the long answer faster. A rushed answer sounds unsure. Choose the short one and offer the rest: "I can show the loop example if you like." That offer also tells them you know the trap.'
        ]
      },
      {
        title: 'draw the loop on a whiteboard',
        body: [
          'If they give you a pen, draw the loop. Use the stepper below and copy its shape: the code on top, the box for `i`, and the three waiting timers. Keep the drawing small.',
          { stepper: 'board' },
          { figure: 'now' },
          'The sentence that earns the mark is "with `var` there is one `i` for the whole loop, and the callbacks run after it has finished". Do not say "timers are slow". A timer with a delay of 0 still waits until the running code has finished, so the delay is not the reason. Sharing is the reason.',
          'Note the number. With the condition `i <= 3` the final value is **4**, because the loop stops when `i` is 4. In the version of the question with `i < 3` the printout is 3, 3, 3. Read the condition before you answer.'
        ]
      },
      {
        title: 'have the four follow-ups ready',
        body: [
          { figure: 'follow' },
          '**The loop.** "Why does `let` fix it?" Each turn of a `for` loop with `let` has its own `i`, and the callback made in that turn remembers it. If you cannot use `let`, give the value as an extra argument to `setTimeout`, or wrap the body in a function that receives it. All three of these printed poster 1, 2 and 3 when run.',
          '**The dead zone.** "What is it?" From the start of the block until the declaration has run, a `let` or `const` name exists but throws a `ReferenceError` when used. Even `typeof` throws there.',
          '**Const objects.** "Can I push into a `const` array?" Yes. Only the name is locked. `Object.freeze` stops changes to the object\'s own properties, one level deep. A frozen object ignores a write silently in a sloppy script and throws a `TypeError` in strict mode or a module.',
          '**Top-level `var`.** "Where does it go?" In a classic browser script it becomes a property of `window`. In a module it does not, and neither `let` nor `const` ever does, although a later classic script can still use their names. In a Node.js file none of them lands on `globalThis`.',
          { figure: 'top' },
          'One strange case shows why this matters. In a classic script, `var name = 7; typeof name` gave `"string"`, because `window.name` is a built-in property that turns values into text. In a module the same lines gave `"number"`.'
        ]
      },
      {
        title: 'say "I am not sure" without losing marks',
        body: [
          'Nobody knows every corner. What loses marks is guessing loudly. Use a sentence that separates what you know from what you would check: "I know `let` is block scoped. I am not sure what a function inside a block does in sloppy mode, and I would check it in the console or on MDN."',
          'Two more that work: "I would expect a `TypeError`, but let me run it to be sure", and "That depends on whether it is a script or a module, so I would first ask which it is." Both show that you know **what the answer depends on**.',
          { table: { title: 'Say less, mean more', head: ['Instead of', 'Say'], rows: [['"I think it is like, global or something"', '"I am not sure of the scope here. Let me check."'], ['"It just works that way"', '"The specification sets the name up first and fills it later."'], ['"`const` is immutable"', '"`const` stops reassignment. The object can still change."']] } }
        ]
      },
      {
        title: 'use it in code review and let a lint rule enforce it',
        body: [
          'In a review, comment on the reason, not on taste. "This `let` is never reassigned, so `const` tells the reader that" is useful. "I prefer const" is not. For an old file with `var`, do not replace it blindly: a `var` may be read outside its block on purpose, and changing it then throws or changes the value.',
          'Better than a review comment is a rule. ESLint has `no-var` and `prefer-const`, and `no-use-before-define` catches many early reads. `no-loop-func` warns when a function in a loop uses a changing outer variable. These are not all in the recommended set, so switch them on in your config. The last code block shows a run.',
          'Turning rules on in an old code base should be done in steps. Turn them on for new files first, or fix one folder at a time and read the diff. A rule that reports a thousand problems on day one is soon switched off.'
        ]
      }
    ],
    stepsAfter: [],
    staffIntro: 'A strong answer goes a little past the basics without getting lost: global scope, real immutability, how to check a claim, and how to make a team rule.',
    staffPoints: [
      { title: 'Know the global case precisely', body: [
        'Say which kind of file you mean. "`var` creates a property on the global object" is true of classic scripts and not of modules, and a bundled app is usually made of modules. If a bug involves two scripts sharing a name, check how they are loaded before you blame `var`.'
      ] },
      { title: 'Offer the right kind of immutability', body: [
        '`const` is about the name. `Object.freeze` is shallow: after `freeze` on an object with a nested `size`, writing `size.width = 50` still changed it. For real protection you freeze every level, or you treat data as read-only by convention and copy before changing. In TypeScript, `readonly` helps at check time only.'
      ] },
      { title: 'Check claims, do not repeat them', body: [
        'Many popular statements are half right. Run a two-line example in the console or in Node before you teach one. Also mind the **console**: Chrome\'s lets you declare the same `let` again in a new entry, which a script file does not, so test such a claim in a real file.'
      ] },
      { title: 'Make it a team decision once', body: [
        'Agree on `const` by default, `let` when reassigned, no `var`, and put it in the linter. The team then stops arguing about it in reviews and keeps attention for real problems.'
      ] }
    ],
    walks: [
      { label: 'posters.js: the story in two loops', lang: 'js',
        code: `// posters.js: number three posters
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log('poster ' + i), 0);
}

for (let n = 1; n <= 3; n++) {
  setTimeout(() => console.log('poster ' + n), 0);
}`,
        notes: [
          'Run with Node, it printed: poster 4, poster 4, poster 4, then poster 1, poster 2, poster 3.',
          'All six timers wait until both loops have finished. They run in the order they were set, which is why the three with `var` come first.',
          'The first loop has one `i` for everyone. The second has a new `n` for each turn.'
        ] },
      { label: 'follow.js: the follow-ups in one file', lang: 'js',
        code: `// follow.js: run as a classic script or with node
const posters = ['poster 1', 'poster 2'];
posters.push('poster 3');
console.log(posters.length);

const order = Object.freeze({ copies: 100, size: { width: 30 } });
order.size.width = 50;
console.log(order.size.width);

try {
  order.copies = 200;
} catch (error) {
  console.log(error.constructor.name);
}

try {
  console.log(late);
  let late = 'printed';
} catch (error) {
  console.log(error.message);
}

console.log(early);
var early = 'printed';`,
        notes: [
          'As `follow.js` (sloppy) it printed `3`, `50`, the message `Cannot access \'late\' before initialization`, then `undefined`.',
          'As `follow.mjs` (a module, so strict) it also printed `TypeError` after the `50`, because writing to a frozen property throws there.',
          'The `push` line works on a `const` array: the name still holds the same array.'
        ] },
      { label: 'two.html: what a later script can see', lang: 'html',
        code: `<script>var total = 5; let copies = 10;</script>
<script>console.log('second classic:', window.total, window.copies, copies);</script>
<script type="module">var inModule = 1; console.log('module:', window.inModule, total, copies);</script>`,
        notes: [
          'In Chrome it printed `second classic: 5 undefined 10` and `module: undefined 5 10`.',
          'The `let` is not on `window`, but the next script can still use the name `copies`. The module\'s own `var` stays inside the module.'
        ] },
      { label: 'eslint.config.mjs and review.js: rules that do the review', lang: 'js',
        code: `// eslint.config.mjs
import globals from 'globals';
export default [
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'module', globals: globals.browser },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      'no-use-before-define': 'error',
      'no-loop-func': 'error',
      'no-const-assign': 'error'
    }
  }
];

// review.js
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log('poster ' + i), 0);
}
let copies = 10;
console.log(copies, size);
const size = 'A3';`,
        notes: [
          'With ESLint 10.17.0 it reported four errors: `no-var` on the loop, `no-loop-func` on the timer callback, `prefer-const` on `copies` and `no-use-before-define` on `size`.',
          'Of these rules, only `no-const-assign` is in the recommended set. The others you switch on yourself.'
        ] }
    ],
    demos: [
      {
        title: 'Time your own answer',
        intro: 'Edit the text into your own words. Then press Start, say it aloud and press Stop.',
        markup: `<div class="demo-controls"><label class="vt-wide">Your answer <textarea class="vt-text" rows="7"></textarea></label><button type="button" class="vt-go">Start</button></div>
          <div class="demo-stage"><p><span class="vt-count"></span></p><p>Stopwatch: <strong class="vt-time">0.0 s</strong></p><ul class="vt-points"></ul></div><p class="demo-readout vt-read" aria-live="polite"></p>`,
        css: '.vt-wide{display:block;width:100%}.vt-text{width:100%;box-sizing:border-box;font:inherit}.vt-points{margin:0;padding-left:1.2em}',
        js(root, G) {
          const $ = s => root.querySelector(s), area = $('.vt-text');
          area.value = 'All three declare a name. They differ in scope, in reassignment, and in what happens before the declaring line. var is scoped to the whole function, so a block such as an if does not hold it. let and const are scoped to the nearest block. A let can take a new value and a const cannot, although an object behind a const can still change. All three are set up before the code of their scope runs. A var reads as undefined there, but let and const throw if you touch them before their line. That gap is the temporal dead zone. It matters in loops: var gives one variable for the whole loop, let gives a new one for each turn, so each callback keeps its own value. In new code I use const by default, let when the value changes, and no var.';
          const points = [['scope', /scope/i], ['reassignment', /reassign|new value/i], ['a const object can change', /(object|array).{0,60}chang/i], ['before the line, dead zone', /dead zone|before (its|their|the) line/i], ['the loop', /loop/i], ['your habit', /by default/i]];
          function measure() {
            const n = area.value.trim() ? area.value.trim().split(/\s+/).length : 0;
            G.put($('.vt-count'), n + ' words: about ' + Math.round(n / 150 * 60) + ' to ' + Math.round(n / 130 * 60) + ' seconds at 130 to 150 words a minute.');
            G.put($('.vt-points'), points.map(([name, re]) => G.el('li', {}, name + (re.test(area.value) ? ': mentioned' : ': missing'))));
          }
          let start = 0, timer = 0;
          $('.vt-go').addEventListener('click', () => {
            const b = $('.vt-go');
            if (timer) { clearInterval(timer); timer = 0; b.textContent = 'Start'; const s = (Date.now() - start) / 1000; G.put($('.vt-time'), s.toFixed(1) + ' s'); G.put($('.vt-read'), s > 75 ? 'Longer than 75 seconds. Cut the least needed sentence.' : s < 40 ? 'Under 40 seconds. Did you rush, or use the short version?' : 'A good length.'); return; }
            start = Date.now(); b.textContent = 'Stop'; G.put($('.vt-read'), 'Speak now.'); timer = setInterval(() => G.put($('.vt-time'), ((Date.now() - start) / 1000).toFixed(1) + ' s'), 100);
          });
          area.addEventListener('input', measure);
          measure();
        },
        read: 'The word count and the checklist update as you type. The checklist only looks for certain words, so it cannot judge whether what you said was right.'
      },
      {
        title: 'What does this print?',
        intro: 'Choose a line, guess, and then look. The results were recorded by running each line in Chrome 159 and Node.js 26.',
        markup: `<div class="demo-controls"><label>Code <select class="vp-code"></select></label><label>Your guess <input type="text" class="vp-guess" size="18"></label><button type="button" class="vp-show">Show result</button></div>
          <div class="demo-stage"><p class="vp-src"></p><ul class="vp-out"></ul></div><p class="demo-readout vp-read" aria-live="polite"></p>`,
        css: '.vp-src{white-space:pre-wrap;margin:0;font-family:ui-monospace,Menlo,monospace;font-size:.9em}.vp-out{margin:0;padding-left:1.2em;font-family:ui-monospace,Menlo,monospace;font-size:.9em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const same = (a, v) => ['Chrome, all three: ' + v, 'Node, all three: ' + v];
          const cases = [
            ['var loop with timers', "for (var i = 1; i <= 3; i++) setTimeout(() => out('poster ' + i), 0);", same(0, 'poster 4, poster 4, poster 4')],
            ['let loop with timers', "for (let i = 1; i <= 3; i++) setTimeout(() => out('poster ' + i), 0);", same(0, 'poster 1, poster 2, poster 3')],
            ['var read early', 'out(a); var a = 1;', same(0, 'undefined')],
            ['let read early', 'out(b); let b = 1;', same(0, "ReferenceError: Cannot access 'b' before initialization")],
            ['typeof in the dead zone', '{ out(typeof y); let y = 1; }', same(0, "ReferenceError: Cannot access 'y' before initialization")],
            ['inner let hides outer', 'let x = 1; { out(x); let x = 2; }', same(0, "ReferenceError: Cannot access 'x' before initialization")],
            ['reassign a const', 'const n = 1; n = 2; out(n);', same(0, 'TypeError: Assignment to constant variable.')],
            ['write to a frozen object', 'const p = Object.freeze({ copies: 10 }); p.copies = 20; out(p.copies);', ['Chrome and Node, sloppy script: 10', "Chrome and Node, strict and module: TypeError: Cannot assign to read only property 'copies' of object '#<Object>'"]],
            ['var called name', 'var name = 7; out(typeof name);', ['Chrome, sloppy and strict script: string', 'Chrome, module: number', 'Node, all three: number']]
          ];
          const sel = $('.vp-code');
          cases.forEach(([label], i) => sel.append(G.el('option', { value: String(i) }, label)));
          function show() { G.put($('.vp-src'), cases[Number(sel.value)][1]); G.put($('.vp-out')); G.put($('.vp-read'), 'What would you say?'); }
          sel.addEventListener('change', () => { $('.vp-guess').value = ''; show(); });
          $('.vp-show').addEventListener('click', () => {
            G.put($('.vp-out'), cases[Number(sel.value)][2].map(line => G.el('li', {}, line)));
            const g = $('.vp-guess').value.trim();
            G.put($('.vp-read'), g ? 'You said "' + g + '". Compare it with the lines above.' : 'Next time, guess first.');
          });
          show();
        },
        read: 'Each line was run as a sloppy script, a strict script and a module in Chrome, and as a CommonJS file, a strict file and an ES module in Node. "out" stands for printing one value.'
      }
    ],
    mistakes: [
      { wrong: '`let` is not hoisted.', right: 'Say: the name is set up at the start of its block but cannot be used until its line. Some people call that not hoisted, so say what happens and do not argue about the word.' },
      { wrong: '`const` makes an object unchangeable.', right: 'It stops the name getting another value. The object can still be changed.' },
      { wrong: '`var` leaks out of functions.', right: 'It never leaves its function. It ignores **blocks**, such as an `if` or a loop body.' },
      { wrong: 'The loop prints 4 because `setTimeout` is slow.', right: 'The callbacks share one `i`, and they run after the loop has finished. The delay is not the cause.' },
      { wrong: 'A `var` at the top of any file is on `window`.', right: 'Only in a classic browser script. Not in a module and not in Node.js.' },
      { wrong: '`typeof` never throws.', right: 'It returns `"undefined"` for an undeclared name, but throws for a `let` or `const` in its dead zone.' },
      { wrong: 'I say everything I know, so they see that I know it.', right: 'Lead with the headline, stop after your habit, and let them ask.' }
    ],
    say: [
      'All three declare a name. They differ in scope, in reassignment, and in what happens before the declaring line. `var` is scoped to the whole function, so a block such as an `if` does not hold it. `let` and `const` are scoped to the nearest block. A `let` can take a new value and a `const` cannot, although an object behind a `const` can still change.',
      'All three are set up before the code of their scope runs. A `var` reads as `undefined` there, but `let` and `const` throw if you touch them before their line. That gap is the temporal dead zone.',
      'It matters in loops: `var` gives one variable for the whole loop, `let` gives a new one for each turn, so each callback keeps its own value.',
      'In new code I use `const` by default, `let` when the value changes, and no `var`.'
    ],
    follow: [
      ['Why is `let` sometimes called "not hoisted"?', 'Because you cannot use it before its line. The name is set up, though: an inner `let x` hides an outer `x` from the start of the block. Say what happens and both camps agree.'],
      ['How would you fix the loop without `let`?', 'Pass the number as a third argument: `setTimeout(n => ..., 0, i)`. Or call a function with `i` and let its parameter keep the value. Both were run and printed 1, 2, 3.'],
      ['Can you redeclare a variable?', '`var` yes, silently. `let` and `const` no: the script fails with a `SyntaxError` before any line runs.'],
      ['What if you assign to a name without declaring it?', 'In a sloppy script it creates a global, which is a bug waiting to happen. In strict mode and in modules it throws a `ReferenceError`.'],
      ['Can `const` be used in a loop?', 'In `for...of`, yes: each turn has a new name. In a classic `for` loop with `i++` it fails, because the increment reassigns the `const`.']
    ],
    quiz: [
      ['`for (var i = 1; i <= 3; i++) setTimeout(() => console.log(i), 0);` What prints?', '4, 4, 4. One `i`, read after the loop.'],
      ['The same with `let`?', '1, 2, 3. A new `i` for each turn.'],
      ['`console.log(n); let n = 1;` What happens?', 'A `ReferenceError`: the name is in its dead zone.'],
      ['`const list = [1]; list.push(2);` Is this allowed?', 'Yes. The name is unchanged; the array changed.'],
      ['A classic script has `let a = 1;`. What is `window.a`?', '`undefined`. Only `var` creates a property on `window`.'],
      ['Someone says "`var` leaks out of functions". Correct it.', 'It does not leave its function. It ignores blocks inside it.'],
      ['The interviewer asks for twenty seconds. What do you drop?', 'The headline and the loop example. Keep scope, the line rule, reassignment and your habit.']
    ],
    takeaways: [
      'Lead with the headline: scope, reassignment, and what happens before the line.',
      '`var` is function scoped. `let` and `const` are block scoped.',
      '`const` locks the name, not the object.',
      '`let` and `const` are set up early but cannot be used until their line.',
      'With `var` a loop has one variable; with `let` one per turn.',
      'Top-level `var` is on `window` only in classic scripts.',
      'Say what you are unsure of and how you would check.',
      'Put the rules into the linter.'
    ],
    related: ['var-let-const', 'js-rapid-fire', 'js-output-prediction', 'closures', 'equality-coercion'],
    staff: [
      'State which kind of file you mean before talking about globals.',
      'Offer `Object.freeze` with its limit, and copy before changing.',
      'Check popular claims by running them in a real file.',
      'Settle the style with lint rules, once.'
    ],
    sources: [
      ['MDN: let', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let'],
      ['MDN: var', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var'],
      ['MDN: const', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const'],
      ['MDN: Hoisting', 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting'],
      ['MDN: Object.freeze', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze'],
      ['ECMAScript: statements and declarations', 'https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html'],
      ['ESLint: no-var', 'https://eslint.org/docs/latest/rules/no-var'],
      ['ESLint: prefer-const', 'https://eslint.org/docs/latest/rules/prefer-const'],
      ['ESLint: no-loop-func', 'https://eslint.org/docs/latest/rules/no-loop-func'],
      ['ESLint: no-use-before-define', 'https://eslint.org/docs/latest/rules/no-use-before-define']
    ],
    portal: {
      good: [
        'Headline first: scope, reassignment, behaviour before the line. `var` is function scoped, `let` and `const` block scoped.',
        '`const` locks the name, not the object. A `var` loop shares one variable, so late callbacks see its last value.'
      ],
      code: { lang: 'js', tags: ['language'], src: "for (var i = 1; i <= 3; i++) setTimeout(() => console.log(i)); // 4 4 4\nfor (let i = 1; i <= 3; i++) setTimeout(() => console.log(i)); // 1 2 3" }
    }
  });
})();
