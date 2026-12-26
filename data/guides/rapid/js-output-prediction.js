(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame of snippet 15: the running line, the list "next", the list "later", what is printed, a note.
  const fr = (now, next, later, out, note) => `${T(12, 20, 'runs now', S)}${B(12, 28, 226, 44, now ? ye : no, [now || 'nothing', M])}${T(256, 20, 'next: microtasks', S)}${[0, 1].map(i => B(256, 28 + i * 44, 226, 36, next[i] ? bl : no, [next[i] || '', M])).join('')}${T(500, 20, 'later: tasks', S)}${B(500, 28, 208, 44, later ? gr : no, [later || '', M])}${T(12, 134, 'printed', S)}${out.map((o, i) => B(12 + i * 117, 142, 110, 32, i === out.length - 1 ? ok : gr, [o, M])).join('')}${T(12, 206, note)}`;

  registerGuide('js-output-prediction', {
    schema: 2,
    id: 'js-output-prediction', track: 'rapid', order: 3, level: 'Medium',
    title: 'JS output prediction: 15 snippets (hoisting, this, closures, the event loop)',
    concepts: ['javascript', 'hoisting', 'closures', 'event loop', 'revision'],
    verified: '2026-12-26',
    goal: '"What does this print?" In an interview, this question comes with a few lines of code and a friendly smile. Our fifteen snippets are all about a small book club, the Night Owls, with Imke, Tadeo and two books. By the end of this guide you will be able to take lines that you have never seen, ask five questions of them, say what appears and in which order, and give the rule for it. Each output here was really printed by Node 24, each snippet in a program of its own.',
    question: ['What does this print, and why?'],
    ask: [
      'Does this name already have a **value** on this line?',
      'Which **variable** does this function see?',
      'What is **`this`** in this call?',
      'Is it a **copy** or the same object, and does a type change?',
      'What runs **now**, what next, and what later?'
    ],
    plain: 'It is not about guessing. You play computer: a finger on the first line, and then you do exactly what it says there, no more. Whatever is to happen later goes on a list.',
    expects: [
      'That you go through it **aloud**, line by line.',
      'That you name the rule, and not only the result.',
      'That you notice whether something is only being **made**, or already called.',
      'That you know the order: everything ordinary, then all microtasks, then one task.',
      'That you say how one would write it so that nobody has to puzzle over it.',
      'That a wrong answer with a clean way of thinking counts more than a lucky hit.'
    ],
    words: [
      ['Hoisting', 'Names are known from the beginning of their area, even before their line.'],
      ['Temporal dead zone', 'The name exists, but may not be touched yet. Applies to `let`, `const` and `class`.'],
      ['Scope', 'The area in which a name applies.'],
      ['Shadowing', 'An inner name covers an outer one that is spelt the same.'],
      ['Closure', 'A function remembers the variables around it, not their values.'],
      ['this', 'The object on which an ordinary function was called.'],
      ['Strict mode', 'Stricter rules. They always apply in modules and classes.'],
      ['Reference', 'The way to an object. Two names can lead to the same one.'],
      ['Coercion', 'JavaScript turns one type into another by itself.'],
      ['Call stack', 'What is running at the moment.'],
      ['Microtask', 'Comes right after the running code: `then`, the part after `await`.'],
      ['Task', 'Waits its turn: `setTimeout`, clicks.'],
      ['Destructuring', 'Takes parts out of an object: `const { hi } = club`.'],
      ['Module', 'A file with `import` and `export`. Strict by itself.']
    ],
    prereqs: [
      ['let-var', 'let, const and var'],
      ['event-loop', 'now, next and later'],
      ['shallow-deep-copy', 'a copy or the same object']
    ],
    analogy: {
      title: 'cooking with a finger on the line',
      paras: [
        'If you glance at a recipe and look at the photo, you will say: "I see, a cake." And that is how you miss that in line four it says to take out **half** of the dough. Whoever puts a finger on the first line and does exactly what it says arrives at the right cake each time, even if they have never seen it. In return it takes longer, and one feels a little silly.',
        'Some lines do not say "do it" but "when the oven rings, do it". You do not do that now. You write it on a slip of paper and go on with the next line. There are two such slips. On one it says "as soon as my hands are free", and on the other "when there is nothing else to do". Most people who fail at these tasks have mixed up the two slips.'
      ]
    },
    figures: [
      {
        id: 'five', viewBox: '0 0 720 214', title: 'Five questions, three snippets each',
        desc: 'Five columns: names with snippets 1 to 3, closures 4 to 6, this 7 to 9, values 10 to 12, order 13 to 15. Under each the question to ask and the typical sign in the code.',
        caption: 'Look for the **sign** first. Then you know after five seconds which of the five questions it is about.',
        svg: `${[['names', '1 to 3', 'has it got a', 'value yet?', 'used above', 'its line'], ['closures', '4 to 6', 'which variable', 'does it see?', 'a function', 'in a loop'], ['this', '7 to 9', 'what is left', 'of the dot?', 'a method', 'without its dot'], ['values', '10 to 12', 'a copy, or', 'the same one?', '{ …x }, +,', 'sort, ==='], ['order', '13 to 15', 'now, next', 'or later?', 'then, await,', 'setTimeout']].map(([a, n, q1, q2, s1, s2], i) => B(12 + i * 141, 12, 132, 48, bl, [a, 'd-bold'], [n, S]) + B(12 + i * 141, 68, 132, 56, ok, [q1, 'd-small'], [q2, 'd-small']) + B(12 + i * 141, 132, 132, 56, gr, [s1, 'd-small'], [s2, 'd-small'])).join('')}${T(12, 208, 'above the question, below the sign by which you recognise it', S)}`
      },
      {
        id: 'names', viewBox: '0 0 720 206', title: 'What is there before the first line runs?',
        desc: 'Table: function is completely ready. var is known with the value undefined. let, const and class are known but locked, touching them gives a ReferenceError. Not declared at all: ReferenceError too, but typeof gives undefined.',
        caption: 'In the browser and in Node, the file is read **before** it runs. That is all that hoisting is.',
        svg: `${[['function vote() {}', 'completely ready', 'can be called', ok], ['var next = …', 'known, value undefined', 'undefined', ye], ['let, const, class', 'known, but locked', 'ReferenceError', bad], ['never declared', 'unknown', 'ReferenceError', bad]].map(([a, b, c, f], i) => B(12, 32 + i * 40, 210, 34, gr, [a, M]) + T(244, 54 + i * 40, b, 'd-small') + B(480, 32 + i * 40, 228, 34, f, [c, M])).join('')}${T(12, 20, 'you write', S)}${T(244, 20, 'before the first line', S)}${T(480, 20, 'if you touch it too early', S)}`
      },
      {
        id: 'loop', viewBox: '0 0 720 206', title: 'One variable, or one for each round',
        desc: 'On the left var: three functions point to one box i with the value 3. On the right let: three functions point to three boxes j with 0, 1 and 2.',
        caption: 'The functions are called only **after** the loop. By then there is a 3 in the single box.',
        svg: `${T(12, 22, 'for (var i = 0; …)', 'd-mono')}${[0, 1, 2].map(i => B(12 + i * 110, 40, 100, 40, gr, ['() =&gt; i', M]) + A(`M${62 + i * 110} 84 L${150 + i * 22} 126`)).join('')}${B(112, 130, 120, 44, bad, ['i: 3', 'd-mono'])}<path class="d-line d-dash" d="M362 14 V196"/>
          ${T(382, 22, 'for (let j = 0; …)', 'd-mono')}${[0, 1, 2].map(i => B(382 + i * 110, 40, 100, 40, gr, ['() =&gt; j', M]) + A(`M${432 + i * 110} 84 V126`) + B(382 + i * 110, 130, 100, 44, ok, ['j: ' + i, 'd-mono'])).join('')}${T(12, 198, '3 3 3', 'd-mono')}${T(382, 198, '0 1 2', 'd-mono')}`
      },
      {
        id: 'dot', viewBox: '0 0 720 222', title: 'Look at the call, and not at the function',
        desc: 'Five calls and their this: club.hi() gives club. hi() gives undefined in a module. An arrow takes this from where it was written. bind fixes it, and only the first time. new gives a new object.',
        caption: 'The same function can have a different `this` with each call. Only the **arrow** does not take part in this.',
        svg: `${[['club.hi()', 'club: it stands to the left of the dot', ok], ['hi()', 'undefined (in old scripts: window)', bad], ['() =&gt; this.name', 'from the place where it is written', bl], ['hi.bind(club)()', 'club, and a second bind changes nothing', ok], ['new Reader("Imke")', 'a fresh object', ok]].map(([a, b, f], i) => B(12, 12 + i * 41, 230, 34, gr, [a, M]) + B(262, 12 + i * 41, 446, 34, f, [b, 'd-small'])).join('')}`
      },
      {
        id: 'share', viewBox: '0 0 720 200', title: 'What the three dots copy',
        desc: 'Two objects may and june. host is copied: Imke stays with may, june gets Tadeo. books is only a pointer in both, both lead to the same list with Dune and Emma.',
        caption: '`{ ...may }` copies the **top level**. Whatever hangs below belongs to both.',
        svg: `${B(12, 20, 220, 90, gr)}${T(26, 42, 'may', 'd-bold')}${T(26, 68, 'host: "Imke"', M)}${T(26, 92, 'books:', M)}${B(488, 20, 220, 90, gr)}${T(502, 42, 'june', 'd-bold')}${T(502, 68, 'host: "Tadeo"', M)}${T(502, 92, 'books:', M)}${A('M90 88 L268 140')}${A('M560 88 L454 140')}${B(272, 128, 178, 44, ye, ['["Dune", "Emma"]', M])}${T(12, 192, 'june.books.push("Emma") also changes May', 'd-small')}`
      }
    ],
    steppers: [{
      id: 'order', viewBox: '0 0 720 216', title: 'Snippet 15, with two lists on the side',
      desc: 'Seven frames. On the left what runs now, in the middle the microtasks, on the right the tasks, below what has been printed. The timer goes to later. Imke 1, then the rest of meet Imke goes to next. Tadeo 1, and the rest of it to next. end. Then the microtasks: Imke 2, Tadeo 2. Then the task: tea.',
      svg: `<g class="step-frame" data-caption="Step 1: setTimeout with 0 milliseconds. Nothing is printed, one line lands on the list for later.">${fr('setTimeout(tea, 0)', [], 'tea', [], 'Zero does not mean "at once". It means "as soon as it is your turn".')}</g>
        <g class="step-frame" data-caption="Step 2: meet for Imke is called. Up to the first await it is quite an ordinary function.">${fr('meet("Imke")', [], 'tea', ['Imke 1'], 'Many believe that async would make everything late. It does not.')}</g>
        <g class="step-frame" data-caption="Step 3: await null. The rest of the function goes on the list for next, and we go back to the caller.">${fr('await null', ['Imke: rest'], 'tea', ['Imke 1'], 'await does not stop the program. It only stops this one function.')}</g>
        <g class="step-frame" data-caption="Step 4: the same for Tadeo. So both beginnings come before both ends.">${fr('meet("Tadeo")', ['Imke: rest', 'Tadeo: rest'], 'tea', ['Imke 1', 'Tadeo 1'], 'In the list for next there are now two entries, in this order.')}</g>
        <g class="step-frame" data-caption="Step 5: the last ordinary line. After it, the hands are free.">${fr('console.log("end")', ['Imke: rest', 'Tadeo: rest'], 'tea', ['Imke 1', 'Tadeo 1', 'end'], 'Only now do we look at the lists, and at "next" first.')}</g>
        <g class="step-frame" data-caption="Step 6: all microtasks, one after the other, until the list is empty.">${fr('', [], 'tea', ['Imke 1', 'Tadeo 1', 'end', 'Imke 2', 'Tadeo 2'], 'If a new one is added while doing this, it is still done now.')}</g>
        <g class="step-frame" data-caption="Step 7: and only then one single task. There is tea.">${fr('tea', [], '', ['Imke 1', 'Tadeo 1', 'end', 'Imke 2', 'Tadeo 2', 'tea'], 'It stood at the very top of the code, and it comes at the very end.')}</g>`
    }],
    bigPicture: [
      'Nobody writes code like these snippets, and in a review you would send it back. Why do they ask it all the same? Because behind each of them there is a mistake that costs somebody an afternoon every week: a counter that always shows the same number, a click that does not know its `this`, a list that suddenly changes elsewhere.',
      { figure: 'five' },
      'So it is worth not learning the fifteen by heart. Learn the five questions. With them you can also deal with the sixteenth.',
      'One thing beforehand: all outputs here apply to **modules**, so in strict mode. In the console of the browser, some things look different, above all with `this`. If you are asked, simply say which one you assume.'
    ],
    stepsIntro: [
      'Cover the answers. First say aloud what you think, and only then read on. The code of all fifteen stands in the walkthrough below.'
    ],
    steps: [
      {
        title: 'learn the way of going through it',
        body: [
          'Three rules are enough. A function that is being **made** does not run yet. A function that is being **called** runs until its end, or until the first `await`. And whatever is to happen later goes on one of two lists.',
          'Say aloud what you are doing: "Here only an array is created. Here the loop runs, but the functions in it are not called yet." So the interviewer sees how you think, and can give you a hint before you go wrong.',
          'And write the values down. On paper, in a comment, on the whiteboard. Holding four variables in your head is no sign of intelligence, but a source of errors.'
        ]
      },
      {
        title: 'names, snippets 1 to 3',
        body: [
          { figure: 'names' },
          '**1** prints `undefined function`. `next` is known but has no value yet. `vote` is completely ready.',
          '**2** prints `undefined`, and not "Imke". Inside `welcome` there is a `host` of its own. It covers the outer one from the first line of the function on, although its value only comes later.',
          '**3** prints `ReferenceError`. The inner `book` is already known in the block, but locked. So "Dune" is not found, although it stands just above it.'
        ]
      },
      {
        title: 'closures, snippets 4 to 6',
        body: [
          { figure: 'loop' },
          '**4** prints `3 3 3 | 0 1 2`. With `var` there is one `i` for the whole loop. With `let` each round gets its own.',
          '**5** prints `Tadeo Imke`. `sign` looks into the variable when it is called, and by then Tadeo is in the chair. `signNow` was handed the **value** beforehand, as an argument, and this one does not change any more.',
          '**6** prints `3 1`. Each call of `counter` creates its own `pages`. Monday knows nothing of Tuesday. This is the useful side of it: private variables without a class.'
        ]
      },
      {
        title: 'this, snippets 7 to 9',
        body: [
          { figure: 'dot' },
          '**7** prints `Night Owls undefined`. It is the same function, but the second time nothing stands to the left of a dot.',
          '**8** prints `undefined N:Dune N:Emma`. The arrow directly in the object takes `this` from outside, and in a module that is `undefined`. The curly braces of an object are no place of their own. In `list`, on the other hand, the arrow finds the `this` of `list`, and that is what one wants.',
          '**9** prints `nobody Imke Imke`. Handing over the bare method loses the object. Wrapped in an arrow it works. And whoever has once been bound to Imke stays there, a second `bind` changes nothing.'
        ]
      },
      {
        title: 'values, snippets 10 to 12',
        body: [
          { figure: 'share' },
          '**10** prints `Imke 2 false`. The host was copied, the list was not. June adds a book, and May has it too.',
          '**11** prints `52 3 1,23 1 NaN`. With `+` text wins: `"5" + 2` is glued together. With `-` there is only calculating. Two lists become texts, "1,2" and "3". `null` counts as 0, `undefined` as "not a number".',
          '**12** prints `1100 412 95 | true -1 | false`. `sort` without a function compares as text, so "1100" comes before "95". `includes` finds `NaN`, `indexOf` does not, because `NaN` is not even equal to itself. And 0.1 plus 0.2 is a tiny bit more than 0.3.'
        ]
      },
      {
        title: 'order, snippets 13 to 15',
        body: [
          '**13** prints A, D, C, B. Ordinary lines first, then the promise, then the timer.',
          '**14** prints A, B, D, C. What stands inside `new Promise(…)` runs **at once**. `resolve` does not end the function either, so B comes too. Only the `then` has to wait.',
          '**15** is the most popular of all, because everything comes together in it.',
          { stepper: 'order' },
          'If in doubt, make three columns: now, next, later. Write each line into one of them, and read them from left to right. It works each time.'
        ]
      },
      {
        title: 'say how you would write it',
        body: [
          'The last sentence is worth the most: "I would write it differently, so that nobody has to think about it." With 4: `let`, or simply `map`. With 7: an arrow around the call. With 10: `structuredClone(may)`, or `{ ...may, books: [...may.books, "Emma"] }`. With 12: `sort((a, b) => a - b)`, and `toSorted` if the old list should stay.',
          'So a riddle becomes a conversation about good code. This is where they wanted to go anyway.',
          'And if you do not know something? "I am not sure whether `includes` finds NaN. I would type it into the console." This is no weakness. Everybody does it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'All fifteen on one page' },
      { table: { title: 'Cover the right side', head: ['Snippet', 'Prints', 'Rule'], rows: [['1 typeof before its line', '`undefined function`', 'var is empty, function is ready'], ['2 host inside and outside', '`undefined`', 'the inner name covers the outer'], ['3 const in the block', '`ReferenceError`', 'known but locked'], ['4 var and let in a loop', '`3 3 3 | 0 1 2`', 'one box or three'], ['5 the chair changes', '`Tadeo Imke`', 'variable or value'], ['6 two counters', '`3 1`', 'each call has its own'], ['7 without a dot', '`Night Owls undefined`', 'the call decides'], ['8 arrows', '`undefined N:Dune N:Emma`', 'from where it is written'], ['9 handed over', '`nobody Imke Imke`', 'bind once, for ever'], ['10 three dots', '`Imke 2 false`', 'only the top level'], ['11 plus and minus', '`52 3 1,23 1 NaN`', 'text wins with +'], ['12 sort, NaN, 0.3', '`1100 412 95 | true -1 | false`', 'as text, not equal, rounding'], ['13 timer and promise', 'A D C B', 'now, next, later'], ['14 inside a promise', 'A B D C', 'inside is now'], ['15 two meetings', 'Imke 1, Tadeo 1, end, Imke 2, Tadeo 2, tea', 'await splits']] } },
      { callout: { kind: 'staff', paras: ['Interviewers like to change one word: "And with `let` in place of `var`?" Do not begin again from the top. Say **what** changes: "Now each function has its own box, so 0 1 2." Whoever can do this has understood the rule. Whoever begins from the top knew the answer.'] } }
    ],
    staffIntro: 'Sooner or later you are on the other side of the table, or you decide what a team has to know by heart. Then it is the other way round.',
    staffPoints: [
      { title: 'Ask snippets that have really happened', body: [
        'A riddle such as `[] + {}` measures who has seen the page with the riddles. Take instead a mistake from your own work, shorten it to eight lines, and say so: "This cost us half a day." Then you see how somebody searches, and not what they have learned by heart. Allow the console, too. The interesting thing is not the output, but the next question that somebody asks.'
      ] },
      { title: 'Let tools do the knowing', body: [
        'A good setup catches several of the fifteen before anybody runs them: `no-var`, `no-use-before-define`, `eqeqeq`, and the check for lost methods, `unbound-method`. With TypeScript, `"5" - 2` is red as well. So nobody in the team has to be clever. If a snippet surprises you in a review, the right question is not "Did you not know that?" but "Which rule would have told us?"'
      ] },
      { title: 'Recognise them in the big project', body: [
        'The same five live in every app, only dressed differently. Snippet 5 is the effect in React that shows an old count. Snippet 10 is the state that was changed although "one had copied it". Snippet 15 is the loading spinner that disappears too early. If you explain a bug to somebody, go back to the small one. Three lines about two books are understood faster than three files about invoices.'
      ] },
      { title: 'Do not build on the order', body: [
        'Knowing that Imke comes before Tadeo is good for searching for mistakes. Building on it is dangerous. If B needs the result of A, then write `await a(); b();` and not "it works, because the microtask runs first". Somebody will add an `await` somewhere, and the order tips over without any error. In a review I look for exactly this: code that is only right because of its position in a queue.'
      ] }
    ],
    walks: [
      { label: 'Snippets 1 to 3: names', lang: 'js',
        code: `// 1
console.log(typeof next, typeof vote);
var next = 'Emma';
function vote() {}

// 2
var host = 'Imke';
function welcome() {
  console.log(host);
  var host = 'Tadeo';
}
welcome();

// 3
const book = 'Dune';
{
  try { console.log(book); } catch (error) { console.log(error.name); }
  const book = 'Emma';
}`,
        notes: [
          '1: `undefined function`',
          '2: `undefined`',
          '3: `ReferenceError`. Without the inner line it would be "Dune".'
        ] },
      { label: 'Snippets 4 to 6: closures', lang: 'js',
        code: `// 4
const a = [], b = [];
for (var i = 0; i < 3; i++) a.push(() => i);
for (let j = 0; j < 3; j++) b.push(() => j);
console.log(a.map(f => f()).join(' '), '|', b.map(f => f()).join(' '));

// 5
let chair = 'Imke';
const sign = () => chair;
const signNow = (name => () => name)(chair);
chair = 'Tadeo';
console.log(sign(), signNow());

// 6
const counter = () => { let pages = 0; return () => ++pages; };
const mon = counter(), tue = counter();
mon(); mon();
console.log(mon(), tue());`,
        notes: [
          '4: `3 3 3 | 0 1 2`',
          '5: `Tadeo Imke`. The parameter `name` is a variable of its own, and nobody changes it.',
          '6: `3 1`'
        ] },
      { label: 'Snippets 7 to 9: this', lang: 'js',
        code: `// 7
const club = { name: 'Night Owls', hi() { return this?.name; } };
const hi = club.hi;
console.log(club.hi(), hi());

// 8
const club = {
  name: 'Night Owls',
  arrow: () => typeof this,
  list() { return ['Dune', 'Emma'].map(book => this.name[0] + ':' + book).join(' '); },
};
console.log(club.arrow(), club.list());

// 9
class Reader {
  constructor(name) { this.name = name; }
  read() { return this?.name ?? 'nobody'; }
}
const imke = new Reader('Imke'), run = f => f();
console.log(run(imke.read), run(() => imke.read()), run(imke.read.bind(imke).bind({ name: 'Tadeo' })));`,
        notes: [
          '7: `Night Owls undefined`. Without the `?.` it would be a TypeError.',
          '8: `undefined N:Dune N:Emma`. In a script that is not a module, the first word is `object`.',
          '9: `nobody Imke Imke`. Methods of a class are always strict.'
        ] },
      { label: 'Snippets 10 to 12: values', lang: 'js',
        code: `// 10
const may = { host: 'Imke', books: ['Dune'] };
const june = { ...may };
june.host = 'Tadeo';
june.books.push('Emma');
console.log(may.host, may.books.length, may === june);

// 11
console.log('5' + 2, '5' - 2, [1, 2] + [3], null + 1, undefined + 1);

// 12
const pages = [95, 412, 1100];
console.log(pages.sort().join(' '), '|', [NaN].includes(NaN), [NaN].indexOf(NaN), '|', 0.1 + 0.2 === 0.3);`,
        notes: [
          '10: `Imke 2 false`',
          '11: `52 3 1,23 1 NaN`',
          '12: `1100 412 95 | true -1 | false`. `sort` also changes the list itself.'
        ] },
      { label: 'Snippets 13 to 15: order', lang: 'js',
        code: `// 13
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');

// 14
new Promise(resolve => {
  console.log('A');
  resolve('C');
  console.log('B');
}).then(console.log);
console.log('D');

// 15
async function meet(name) {
  console.log(name, 1);
  await null;
  console.log(name, 2);
}
setTimeout(() => console.log('tea'), 0);
meet('Imke');
meet('Tadeo');
console.log('end');`,
        notes: [
          '13: A, D, C, B',
          '14: A, B, D, C',
          '15: Imke 1, Tadeo 1, end, Imke 2, Tadeo 2, tea'
        ] },
      { label: 'run.mjs: how we printed them all', lang: 'js',
        code: `import { execFile } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { promisify } from 'node:util';
// Each snippet in a Node of its own, as a module, so in strict mode.
const run = promisify(execFile), dir = new URL('.', import.meta.url).pathname;
const files = (await readdir(dir)).filter(f => /^s\\d\\d\\.js$/.test(f)).sort();
const all = await Promise.all(files.map(async f => [f.slice(1, 3), (await run(process.execPath, [dir + f])).stdout.trimEnd()]));
for (const [n, out] of all) console.log(n, JSON.stringify(out.replaceAll('\\n', ' / ')));`,
        notes: [
          'A Node of its own for each snippet. So no name from one can slip into another.',
          'Do the same with your own riddles: trust the run, and then look for the rule.'
        ] }
    ],
    demos: [
      {
        title: 'Fifteen times: what does it print?',
        intro: 'Read, think, type the output. Put a space or a new line between the parts. Capital letters count.',
        markup: `<div class="demo-controls"><button type="button" class="op-prev">Back</button><button type="button" class="op-next">Next</button><label>Only the group <select class="op-group"><option value="0">all</option><option value="1">names</option><option value="2">closures</option><option value="3">this</option><option value="4">values</option><option value="5">order</option></select></label></div>
          <div class="demo-stage"><p><b class="op-no"></b></p><div class="op-code" role="group" aria-label="Snippet"></div><label class="op-label">It prints <textarea class="op-answer" rows="3" spellcheck="false" autocapitalize="off"></textarea></label><button type="button" class="op-check">Check</button> <button type="button" class="op-show">Show me</button></div><p class="demo-readout op-read" aria-live="polite"></p>`,
        css: '.op-code{white-space:pre;overflow:auto;font-family:monospace;border:1px solid #8791a7;border-radius:8px;padding:10px;margin-bottom:8px}.op-label{display:block;margin-bottom:8px}.op-answer{display:block;width:100%;box-sizing:border-box;font-family:monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [
            [String.raw`console.log(typeof next, typeof vote);
var next = 'Emma';
function vote() {}`, 'undefined function', 'var is known but empty, a function is completely ready.'],
            [String.raw`var host = 'Imke';
function welcome() {
  console.log(host);
  var host = 'Tadeo';
}
welcome();`, 'undefined', 'The inner host covers the outer one from the beginning of the function.'],
            [String.raw`const book = 'Dune';
{
  try { console.log(book); } catch (error) { console.log(error.name); }
  const book = 'Emma';
}`, 'ReferenceError', 'The inner book is known in the block, but still locked.'],
            [String.raw`const a = [], b = [];
for (var i = 0; i < 3; i++) a.push(() => i);
for (let j = 0; j < 3; j++) b.push(() => j);
console.log(a.map(f => f()).join(' '), '|', b.map(f => f()).join(' '));`, '3 3 3 | 0 1 2', 'var: one box for all. let: one for each round.'],
            [String.raw`let chair = 'Imke';
const sign = () => chair;
const signNow = (name => () => name)(chair);
chair = 'Tadeo';
console.log(sign(), signNow());`, 'Tadeo Imke', 'sign sees the variable, signNow was given the value.'],
            [String.raw`const counter = () => { let pages = 0; return () => ++pages; };
const mon = counter(), tue = counter();
mon(); mon();
console.log(mon(), tue());`, '3 1', 'Each call of counter creates its own pages.'],
            [String.raw`const club = { name: 'Night Owls', hi() { return this?.name; } };
const hi = club.hi;
console.log(club.hi(), hi());`, 'Night Owls undefined', 'The second time there is no dot, so no this.'],
            [String.raw`const club = {
  name: 'Night Owls',
  arrow: () => typeof this,
  list() { return ['Dune', 'Emma'].map(book => this.name[0] + ':' + book).join(' '); },
};
console.log(club.arrow(), club.list());`, 'undefined N:Dune N:Emma', 'Arrows take this from the place where they are written.'],
            [String.raw`class Reader {
  constructor(name) { this.name = name; }
  read() { return this?.name ?? 'nobody'; }
}
const imke = new Reader('Imke'), run = f => f();
console.log(run(imke.read), run(() => imke.read()), run(imke.read.bind(imke).bind({ name: 'Tadeo' })));`, 'nobody Imke Imke', 'The bare method loses its object, and only the first bind counts.'],
            [String.raw`const may = { host: 'Imke', books: ['Dune'] };
const june = { ...may };
june.host = 'Tadeo';
june.books.push('Emma');
console.log(may.host, may.books.length, may === june);`, 'Imke 2 false', 'Only the top level is copied, the list belongs to both.'],
            [String.raw`console.log('5' + 2, '5' - 2, [1, 2] + [3], null + 1, undefined + 1);`, '52 3 1,23 1 NaN', 'With + text wins, null is 0, undefined becomes NaN.'],
            [String.raw`const pages = [95, 412, 1100];
console.log(pages.sort().join(' '), '|', [NaN].includes(NaN), [NaN].indexOf(NaN), '|', 0.1 + 0.2 === 0.3);`, '1100 412 95 | true -1 | false', 'sort compares as text, NaN is not equal to itself, 0.1 + 0.2 is a little more.'],
            [String.raw`console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`, 'A D C B', 'Ordinary lines, then the promise, then the timer.'],
            [String.raw`new Promise(resolve => {
  console.log('A');
  resolve('C');
  console.log('B');
}).then(console.log);
console.log('D');`, 'A B D C', 'The inside of new Promise runs at once, only then has to wait.'],
            [String.raw`async function meet(name) {
  console.log(name, 1);
  await null;
  console.log(name, 2);
}
setTimeout(() => console.log('tea'), 0);
meet('Imke');
meet('Tadeo');
console.log('end');`, 'Imke 1 Tadeo 1 end Imke 2 Tadeo 2 tea', 'Up to the await now, the rest next, the timer later.']
          ];
          let list = [], at = 0; const done = new Map(), clean = s => s.trim().split(/\s+/).join(' ');
          const score = () => { const v = [...done.values()]; return v.filter(Boolean).length + ' right, ' + v.filter(x => !x).length + ' to practise, ' + (15 - v.length) + ' open.'; };
          function show() { const n = list[at]; G.put($('.op-no'), 'Snippet ' + (n + 1)); G.put($('.op-code'), Q[n][0].trim()); $('.op-answer').value = ''; G.put($('.op-read'), score()); }
          const pick = () => { const g = +$('.op-group').value; list = Q.map((_, i) => i).filter(i => !g || Math.floor(i / 3) === g - 1); at = 0; show(); };
          $('.op-prev').addEventListener('click', () => { at = (at + list.length - 1) % list.length; show(); }); $('.op-next').addEventListener('click', () => { at = (at + 1) % list.length; show(); });
          $('.op-group').addEventListener('change', pick);
          $('.op-check').addEventListener('click', () => { const n = list[at], mine = clean($('.op-answer').value), want = Q[n][1]; if (!mine) { G.put($('.op-read'), 'Type something first, even if you are guessing.'); return; }
            if (mine === want) { if (!done.has(n)) done.set(n, true); G.put($('.op-read'), 'Right. ' + Q[n][2] + ' ' + score()); return; }
            const a = mine.split(' '), b = want.split(' '), i = b.findIndex((w, k) => w !== a[k]); done.set(n, false); G.put($('.op-read'), i > 0 || (i === -1 && a.length > b.length) ? 'The first ' + (i === -1 ? b.length : i) + (i === 1 ? ' part is' : ' parts are') + ' right. Look at what comes after that.' : 'Not yet. Put your finger on the first line and say what it does.'); });
          $('.op-show').addEventListener('click', () => { const n = list[at]; if (!done.has(n)) done.set(n, false); G.put($('.op-read'), 'It prints: ' + Q[n][1] + '. ' + Q[n][2] + ' ' + score()); });
          pick();
        },
        read: 'Whatever you get wrong stays among those to practise, also if you get it right the second time. Choose its group and take the neighbours too.'
      },
      {
        title: 'Change one word',
        intro: 'Four snippets with a switch. The demo really runs them in your browser and shows what comes out.',
        markup: `<div class="demo-controls"><label>Snippet <select class="ch-pick"></select></label><label><input type="checkbox" class="ch-sw"> <span class="ch-name"></span></label><button type="button" class="ch-run">Run</button></div>
          <div class="demo-stage"><div class="ch-code" role="group" aria-label="Code"></div><p>Printed: <b class="ch-out"></b></p></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.ch-code{white-space:pre;overflow:auto;font-family:monospace;border:1px solid #8791a7;border-radius:8px;padding:10px}.ch-out{font-family:monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const E = [
            ['The loop', 'let in place of var', on => 'const f = [];\nfor (' + (on ? 'let' : 'var') + ' i = 0; i < 3; i++) f.push(() => i);\nf.map(g => g()).join(" ")', async on => { const f = []; if (on) { for (let i = 0; i < 3; i++) f.push(() => i); } else { for (var i = 0; i < 3; i++) f.push(() => i); } return f.map(g => g()).join(' '); }, ['All three functions look into the same box.', 'Each round has a box of its own.']],
            ['The copy', 'structuredClone in place of three dots', on => 'const may = { books: ["Dune"] };\nconst june = ' + (on ? 'structuredClone(may)' : '{ ...may }') + ';\njune.books.push("Emma");\nmay.books.length', async on => { const may = { books: ['Dune'] }, june = !on ? { ...may } : typeof structuredClone === 'function' ? structuredClone(may) : { books: [...may.books] }; june.books.push('Emma'); return String(may.books.length); }, ['The list belongs to both.', 'May has kept its own list.']],
            ['The method', 'an arrow around the call', on => 'const club = { name: "Night Owls", hi() { return this?.name; } };\nconst run = f => f();\nrun(' + (on ? '() => club.hi()' : 'club.hi') + ')', async on => { 'use strict'; const club = { name: 'Night Owls', hi() { return this?.name; } }, run = f => f(); return String(run(on ? () => club.hi() : club.hi)); }, ['The function came without its object.', 'Now club stands to the left of the dot again.']],
            ['The order', 'await in front of meet()', on => 'async function meet() { log(1); await null; log(2); }\n' + (on ? 'await ' : '') + 'meet();\nlog(3);', async on => { const out = [], log = x => out.push(x), meet = async () => { log(1); await null; log(2); }; if (on) await meet(); else meet(); log(3); await null; await null; return out.join(' '); }, ['Nobody waits for meet, so 3 slips in between.', 'Now the caller waits until meet has quite finished.']]
          ];
          const now = () => E[+$('.ch-pick').value];
          function show() { const e = now(); G.put($('.ch-name'), e[1]); G.put($('.ch-code'), e[2]($('.ch-sw').checked)); G.put($('.ch-out'), '?'); G.put($('.ch-read'), 'What do you think? Say it first, and then run it.'); }
          G.put($('.ch-pick'), ...E.map(([n], i) => G.el('option', { value: String(i) }, n)));
          $('.ch-pick').addEventListener('change', () => { $('.ch-sw').checked = false; show(); }); $('.ch-sw').addEventListener('change', show);
          $('.ch-run').addEventListener('click', async () => { const e = now(), on = $('.ch-sw').checked, out = await e[3](on); G.put($('.ch-out'), out); G.put($('.ch-read'), out + '. ' + e[4][on ? 1 : 0]); });
          show();
        },
        read: 'This is how to practise: change one single word, and say beforehand what will be different.'
      }
    ],
    mistakes: [
      { wrong: 'Guessing the result at a glance.', right: 'A finger on the line, and say each step aloud.' },
      { wrong: '"async, so it comes later."', right: 'Up to the first await it runs at once.' },
      { wrong: '"A closure saves the value."', right: 'It keeps the variable.' },
      { wrong: '"this is the object in which the function stands."', right: 'It is what stands to the left of the dot at the call.' },
      { wrong: '"let is not hoisted."', right: 'It is, but it is locked until its line. Snippet 3 proves it.' },
      { wrong: 'Falling silent when you are unsure.', right: 'Say what you know, and how you would find out the rest.' },
      { wrong: 'Stopping after the output.', right: 'Say how you would write it so that nobody has to puzzle.' }
    ],
    say: [
      'I go through it like the computer. First the names: var is known and empty, functions are ready, let and const are locked until their line.',
      'A function remembers the variable and not the value. And this depends on the call: what stands to the left of the dot? Arrows take it from outside.',
      'For the order I make three columns: now, next, later. Microtasks such as then and the part after await come before each timer.',
      'And then I say how I would write it more clearly.'
    ],
    follow: [
      ['What would snippet 7 print in the browser console?', '"Night Owls", and after it nothing that one can see. The console runs scripts that are not strict, so `this` is the window for a bare call, and `window.name` is an empty string there. In a module or a class it is `undefined`, as here. And in Node without strict mode it is `undefined` too, but only because the global object has no name. This is a good example of why I say beforehand which mode I assume.'],
      ['What comes first: queueMicrotask, process.nextTick or a promise?', 'In the browser there is only one list for microtasks, and it runs in the order of arrival. So a queueMicrotask and a then behave the same. Node has an additional list for nextTick, which is emptied before the promises. In modules this can look different at the top level, because the module itself already runs inside a promise. I would never build on this difference, and I would say so.'],
      ['Why does [1, 2, 3].map(parseInt) give 1, NaN, NaN?', 'map hands over three things: the value, the position and the list. parseInt takes two of them, and the second one is the number system. So it calculates parseInt(1, 0), parseInt(2, 1) and parseInt(3, 2). A system with one digit does not exist, and in the system with two digits there is no 3. The cure is map(Number), or an arrow that passes on only the value. The lesson: do not hand over a foreign function bare if you do not know how many arguments it takes.'],
      ['Can hoisting be useful?', 'With functions, yes. I like to put the important thing at the top of a file and the small helpers below it. That only works because function declarations are ready from the beginning. With var it is no use to anybody. And the lock with let and const is a present: without it, I would silently get undefined, as in snippet 2, and would only notice it three functions later.'],
      ['How do you prepare for such questions?', 'I do not collect riddles. I take one snippet for each of the five questions and change it until I can say beforehand what will happen. Ten minutes a day for a week are enough. And I explain it aloud, best to somebody who may interrupt me. If I get stuck at "well, that is just how it is", I have found the place that I have not understood yet.']
    ],
    quiz: [
      ['Which five questions do you ask of a snippet?', 'Does the name have a value yet? Which variable does the function see? What is this? Copy or the same object? Now, next or later?'],
      ['Why is it "undefined" in snippet 2, and not "Imke"?', 'The function has a host of its own that covers the outer one, and its value has not arrived yet.'],
      ['What is the difference between sign and signNow in snippet 5?', 'sign reads the variable when it is called. signNow was handed the value beforehand.'],
      ['When does the code inside new Promise(…) run?', 'At once, like every ordinary function.'],
      ['Which part of an async function runs immediately?', 'Everything up to the first await.'],
      ['Why does "1100" come before "95" when sorting?', 'Without a function, sort compares as text, and "1" comes before "9".'],
      ['Somebody changes var to let in snippet 4. What do you say?', 'Now each round has its own variable, so 0 1 2.']
    ],
    takeaways: [
      'Finger on the line, say it aloud.',
      'Made is not called.',
      'The variable, not the value.',
      'What stands to the left of the dot?',
      'Three dots copy one level.',
      'Now, next, later.',
      'Up to the await is now.',
      'Then say how you would write it.'
    ],
    related: ['let-var', 'event-loop', 'js-rapid-fire', 'shallow-deep-copy', 'execution-context-tdz'],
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
      good: [
        'Five questions: 1) has the name a value yet (var undefined, function ready, let/const locked), 2) which variable does the closure see (var one box, let one per round), 3) what is left of the dot (arrow: from outside; first bind wins), 4) copy or same object, does a type change (+ glues text, sort compares as text), 5) now / next / later.',
        'Inside new Promise and an async function up to the first await run now; then/after await = microtasks, all before the next timer. Speak line by line, name the rule, then say how you would write it so nobody has to puzzle.'
      ],
      code: { lang: 'js', tags: ['hoisting', 'closures', 'event loop'], src: "console.log(typeof next, typeof vote);           // undefined function\nvar next = 'Emma'; function vote() {}\n\nconst a = [], b = [];\nfor (var i = 0; i < 3; i++) a.push(() => i);     // one box\nfor (let j = 0; j < 3; j++) b.push(() => j);     // one for each round\nconsole.log(a.map(f => f()), b.map(f => f()));   // 3 3 3, 0 1 2\n\nconst club = { name: 'Night Owls', hi() { return this?.name; } }, hi = club.hi;\nconsole.log(club.hi(), hi());                    // Night Owls undefined (module)\n\nconst may = { host: 'Imke', books: ['Dune'] }, june = { ...may };\njune.host = 'Tadeo'; june.books.push('Emma');\nconsole.log(may.host, may.books.length);         // Imke 2\n\nconsole.log('5' + 2, '5' - 2, null + 1, undefined + 1, [95, 412, 1100].sort());  // 52 3 1 NaN, 1100 412 95\n\nsetTimeout(() => console.log('tea'), 0);         // later\nconst meet = async n => { console.log(n, 1); await null; console.log(n, 2); };\nmeet('Imke'); meet('Tadeo'); console.log('end'); // Imke 1, Tadeo 1, end, Imke 2, Tadeo 2, tea" }
    }
  });
})();
