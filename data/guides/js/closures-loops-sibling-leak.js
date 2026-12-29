(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('closures-loops-sibling-leak', {
    schema: 3,
    id: 'closures-loops-sibling-leak',
    track: 'js',
    order: 22,
    level: 'Hard',
    title: 'Closures in loops, per-iteration bindings, and the leak a sibling closure causes',
    concepts: ['javascript', 'closures', 'memory', 'v8'],
    verified: '2026-12-29',
    goal: 'After this guide you can predict what functions from a loop print, and you can find and repair a leak that comes from a function nobody even calls.',
    ask: ['Is it about the **output**, or about memory that grows?', 'Which kind of loop, and is `var` or `let` in it?', 'In which engine? V8 is in Chrome and Node.', 'Does the memory grow with **each** repetition, or is it only high?'],
    plain: 'Two questions belong together. First: five functions are made in a loop, what does each print? Second: a page uses more and more memory, although no list grows. The answer to both: a closure keeps **variables**, not values.',
    start: {
      know: 'You know that a function can use the variables around it, even later. This is a closure.',
      need: 'Now more exactly: **which** variables does it keep, and with whom does it share them? In loops this decides about the output, in long-running pages about the memory.'
    },
    words: [
      ['Closure', 'A function together with the variables around it.'], ['Binding', 'The variable itself, not its value.'], ['Per-iteration binding', 'With `let`, each round of a `for` loop has its own variable.'], ['Garbage collector', 'Clears away what can no longer be reached.'], ['Reachable', 'There is still a way to it.'], ['Context', 'The box in which V8 puts the captured variables of a scope.'], ['Sibling closures', 'Functions made in the same scope.'], ['Heap snapshot', 'A photo of the memory.'], ['Retainer', 'What still holds on to an object.']
    ],
    big: [
      { figure: 'box' },
      { ordered: ['A closure keeps the variable.', '`var` in a loop: one for all. `let`: one per round.', 'Three special cases that interviewers like.', 'Functions of the same scope share one box.', 'How this becomes a leak.', 'Prove it and repair it.'] }
    ],
    lesson: [
      {
        title: 'One variable or five?',
        body: [
          { word: ['Closure', 'A function remembers where it was made. It can still read the variables there when the outer function has long finished.'] },
          { word: ['Binding', 'What it keeps is the **variable**, not a copy of the value. If the variable changes later, it sees the change.'] },
          { play: { id: 'loop', title: 'Try it: the classic', js: "const a = [];\nfor (var i = 0; i < 3; i++) a.push(() => i);\nconsole.log('var:', a.map(f => f()));\n\nconst b = [];\nfor (let j = 0; j < 3; j++) b.push(() => j);\nconsole.log('let:', b.map(f => f()));", task: 'Where does the 3 come from, although the loop only goes to 2?' } },
          { word: ['Per-iteration binding', 'With `var` there is one variable for the whole loop, and at the end it is 3. With `let`, each round gets **its own**.'] },
          { think: { q: 'What does a `while` loop with `let i = 0` before it do?', a: 'The same as `var`: the variable was made once, before the loop. Only the head of a `for` has this special rule. Remedy: `const mine = i;` in the body.' } }
        ]
      },
      {
        title: 'What exactly happens with `let`?',
        body: [
          'How can each round have its own variable, and `i++` still count on? The value is **copied** into the new one:',
          { stepper: 'copy' },
          'So the order is: run the body, make a new variable with the same value, then `i++` in the **new** one. The functions of the old round do not notice anything.',
          { play: { id: 'body', title: 'Try it: change it in the body', js: "const list = [];\nfor (let i = 0; i < 4; i++) {\n  list.push(() => i);\n  if (i === 1) i = 2;              // changed after the function was made\n}\nconsole.log(list.map(f => f()));", task: 'Three functions. Why does the second one give 2 and not 1?' } },
          { think: { q: 'Why is `const` allowed in `for (const x of list)`, but not in `for (const i = 0; i < 3; i++)`?', a: 'With `of`, each round gets a new `x` with a new value. Nothing is changed. In the other one `i++` would change a constant: an error after the first round.' } }
        ]
      },
      {
        title: 'Functions in the head',
        body: [
          'This is asked to see whether you really know the order. Three functions are made in three different places:',
          { play: { id: 'head', title: 'Try it: three places', js: "const start = [], step = [], body = [];\n\nfor (let i = (start.push(() => i), 0); i < 3; step.push(() => i), i++) {\n  body.push(() => i);\n}\n\nconsole.log('in the start:', start.map(f => f()));\nconsole.log('in the body: ', body.map(f => f()));\nconsole.log('in the step: ', step.map(f => f()));", task: 'Explain 0, then 0 1 2, then 1 2 3, with the pictures from the last step.' } },
          { table: { title: 'Which variable do they see?', head: ['Made in', 'Sees', 'Because'], rows: [
            ['the start', 'always 0', 'its variable is copied **before** the first round'],
            ['the body', 'its own round', 'the simple case'],
            ['the step', 'the next round', 'the copy comes first, and then the step runs in it']
          ] } },
          { think: { q: 'Would you write something like this?', a: 'No. In real code such a function belongs in the body. The question tests whether you know the rule and not whether you would use it.' } }
        ]
      },
      {
        title: 'Brothers and sisters share a box',
        body: [
          { word: ['Garbage collector', 'JavaScript clears up by itself. What can no longer be reached is thrown away.'] },
          { word: ['Reachable', 'As long as there is some way to an object (from a global variable, from a running function, from an element on the page), it stays.'] },
          { word: ['Context', 'Now to V8. If inner functions use variables from outside, V8 puts these variables in **one box** per scope.'] },
          { word: ['Sibling closures', 'And all functions made in this scope hold on to the **whole** box, no matter what they use of it themselves:'] },
          { lines: { title: 'Who holds what?', lang: 'js', rows: [
            ["function make() {", ''],
            ["  const big = new Array(1e6).fill('x');", 'Large.'],
            ["  const name = 'Pen';", ''],
            ["  function check() { return big.length; }", 'Uses `big`. So `big` goes into the box.'],
            ["  return () => name;", 'Uses only `name`, but holds on to the box, and `big` with it.'],
            ['}', '`check` was never called, and is not needed by anybody.']
          ] } },
          { think: { q: 'What happens if you delete the function `check`?', a: 'Then no inner function uses `big`. It does not go into the box and is cleared away as soon as `make` is finished.' } }
        ]
      },
      {
        title: 'How a chain comes into being',
        body: [
          'One forgotten big array is unpleasant. It becomes bad when it repeats itself, and each new object holds the previous one:',
          { code: { label: 'the leak', lang: 'js', src: "let card = null;\n\nfunction update(score) {\n  const previous = card;                                   // the old card\n  function logChange() { console.log(previous?.score, score); }   // uses previous\n  card = { score, balls: new Array(1000).fill(0), share: () => 'Score ' + score };\n  logChange();\n}" } },
          { stepper: 'chain' },
          '`share` does not use `previous` at all. But `logChange` does, and both share the box. So each card holds the one before it, back to the very first one.',
          { demo: 0 },
          { think: { q: 'Why is this so difficult to find when reading?', a: 'Each function looks harmless on its own. The connection between them is not in the code, but in how the engine stores the variables.' } }
        ]
      },
      {
        title: 'Prove it, then repair it',
        body: [
          { word: ['Heap snapshot', 'In the developer tools under "Memory". Take one, repeat the action ten times, take a second one, and choose "Comparison".'] },
          'If there are exactly ten more of something, and ten more again after the next ten times, it is a leak. A memory that is only **high** is not.',
          { word: ['Retainer', 'Click on one of the old objects. Below you see who holds it. Here it says: `previous in system / Context`, and above it `share`.'] },
          'Now the repair. Three ways, the first one is the best:',
          { ordered: ['Move the short-lived work into a function **outside**: `logChange(card?.score, score)`. It has a scope of its own.', 'Keep only the number that you need, and not the whole object.', 'Make a method of the long-lived function that uses `this.score`. Then it captures nothing at all.'] },
          'Setting `previous = null` at the end would work, too. But anyone who adds a line later brings the leak back without noticing.',
          { think: { q: 'How do you make sure that it stays repaired?', a: 'With a test that repeats the action a few hundred times and compares the memory before and after. It takes longer, so it perhaps runs only at night.' } },
          '**Two numbers beside each object.** In a snapshot you see two sizes, and beginners read the wrong one:',
          { table: { title: 'Shallow and retained size', head: ['Column', 'Meaning', 'Here'], rows: [['Shallow size', 'The object itself', 'One card: a few bytes'], ['Retained size', 'Everything that would become free together with it', 'One card with **all** its predecessors: many MB']] } },
          'So sort by retained size. A tiny function with a huge retained size is the sign of this leak. The function is small, but its box holds a lot.'
        ]
      }
    ],
    deeper: [
      { title: 'It is the engine, not the language', body: [
        'The standard says nothing about memory. The shared box is a decision of V8, and other engines do it similarly. Do not rely on one of them being cleverer.'
      ] },
      { title: '`if (debug)` does not help', body: [
        'What goes into the box is decided when the function is translated, not when it runs. Even a function in a branch that is never reached counts.'
      ] },
      { title: '`eval`', body: [
        'With `eval` in a function the engine cannot know what is used. So it keeps everything. One more reason to avoid it.'
      ] },
      { title: '`WeakRef` is not a remedy', body: [
        'It lets you hold something without preventing the clearing. It is meant for caches. A leak from a closure is better repaired by its shape.'
      ] }
    ],
    walk: [
      'The repaired version, with the reason beside it:',
      { play: { id: 'fixed', title: 'Without a chain', js: "function logChange(before, now) {            // outside: has its own scope\n  console.log(before ?? 'none', '->', now);\n}\n\nclass Card {\n  constructor(score) {\n    this.score = score;\n    this.balls = new Array(1000).fill(0);\n  }\n  share() { return 'Score ' + this.score; }  // one method for all cards\n}\n\nlet card = null;\nfunction update(score) {\n  logChange(card?.score, score);             // a number, not the old card\n  card = new Card(score);\n}\n\nupdate(10); update(14); update(18);\nconsole.log(card.share());", task: 'Which variables does `share` capture now?' } },
      { lines: { title: 'What has changed', lang: 'js', rows: [
        ['logChange(card?.score, score)', 'Only two numbers are handed over. The old card is free afterwards.'],
        ['share() { … this.score }', 'A method on the class. No function per card, no box.'],
        ['card = new Card(score)', 'Now nothing points to the previous one any more.']
      ] } },
      'And here is how to measure it in Node:',
      { code: { label: 'leak.test.js (node --expose-gc)', lang: 'js', src: "function used() {\n  globalThis.gc();                                   // clear up first, then measure\n  return process.memoryUsage().heapUsed / 1e6;\n}\n\nfor (let i = 0; i < 100; i++) update(i);             // warm up\nconst before = used();\nfor (let i = 0; i < 2000; i++) update(i);\nconst grown = used() - before;\n\nconsole.log(grown.toFixed(1) + ' MB');               // with the leak about 16, repaired about 0\nif (grown > 2) throw new Error('Old cards are still in memory');" } }
    ],
    mistakes: [
      { wrong: '"A closure copies the value."', right: 'It keeps the variable and sees later changes.' },
      { wrong: '"`let` gives each round a new variable, so also in `while`."', right: 'Only in the head of `for`. Otherwise declare it in the body.' },
      { wrong: '"A function that nobody calls costs nothing."', right: 'What it uses goes into the common box.' },
      { wrong: '"The memory is high, so it is a leak."', right: 'It is one if it grows with each repetition.' },
      { wrong: '`previous = null` and finished.', right: 'Better a function outside. And a test.' }
    ],
    say: [
      'A closure keeps the variable, not the value. With `var` all rounds share one, with `let` each round gets its own: after the body it is copied, and `i++` runs in the copy.',
      'V8 puts the captured variables of a scope into one box, and all functions made there hold on to the whole box. So a small function can keep something large alive that only its neighbour uses.',
      'It becomes a leak if each new object holds the previous one in this way.',
      'I prove it with two heap snapshots and look at the retainers. I repair it by moving the short-lived work into a function outside.'
    ],
    follow: [
      ['Is `setTimeout(log, 0, i)` a remedy for the `var` loop?', 'Yes. The value is handed over at once as an argument, so nobody reads `i` later.'],
      ['Why does the engine not make a box for each function?', 'It would cost time and memory for every function, and changes to shared variables would have to be kept equal. The common box is quicker in almost all cases.'],
      ['How do you find such a leak in someone else\'s program?', 'Repeat one action many times, compare snapshots, take the kind of object whose number grows in step, and follow the retainers upwards.'],
      ['Does it happen in React, too?', 'Yes. Every render makes new functions in the same scope. If a long-lived one (for example in a `useRef` or a global listener) is among them, it holds everything the others captured.'],
      ['What is the retained size of an object?', 'All the memory that would become free if this object were gone. A small closure can have a very large one, because its box holds other objects.']
    ],
    quiz: [
      ['What does `for (var i …)` with three functions print?', 'Three times 3.'],
      ['When does `i++` run with `let`?', 'After the copy, in the new variable.'],
      ['What does a function see that was made in the start of the head?', 'Always the starting value.'],
      ['What do sibling closures share?', 'The box with all captured variables of their scope.'],
      ['How do you recognise a leak?', 'The number grows with each repetition.'],
      ['Which repair is best?', 'Move the short-lived work into a function outside.'],
      ['Which column shows you the culprit: shallow size or retained size?', 'Retained size.']
    ],
    takeaways: [
      'Closures keep variables.',
      '`let` in `for`: one variable per round.',
      'Functions of one scope share a box.',
      'Growing, not high, means leak.',
      'Repair by shape, not by `= null`.'
    ],
    figures: [
      {
        id: 'box', viewBox: '0 0 360 190', title: 'One box for both',
        desc: 'Box contains big and name. check uses big, the returned function uses name. The returned function is alive and holds the whole box.',
        caption: 'The left function is forgotten, the right one lives. That is enough for both variables to stay.',
        svg: `${B(10, 10, 150, 50, 'f-grey d-dash', 'check()', 'never called')}${B(200, 10, 150, 50, 'f-green', '() => name', 'still in use')}${A('M84 60 V96')}${A('M276 60 V96')}<rect class="f-yellow" x="10" y="100" width="340" height="78" rx="8"/>${T(180, 118, 'the box (Context)', 'd-dim d-small d-mid')}${B(24, 126, 146, 42, 'f-red', 'big', '1,000,000 entries')}${B(190, 126, 146, 42, 'f-blue', 'name', 'Pen')}`
      }
    ],
    steppers: [
      {
        id: 'copy', viewBox: '0 0 360 170', title: 'Two rounds with let',
        desc: 'Round 1 variable i = 0, function A. Copy to new variable 0, then i++ makes 1. Round 2 function B. A sees 0, B sees 1.',
        svg: frames([[1, 'Round 1: i is 0. Function A is made and holds on to this variable.'], [2, 'The body is finished. A new variable is made, with the same value.'], [3, 'i++ runs in the new one. The old one stays at 0.'], [4, 'Round 2: function B holds on to the new one. A still sees 0, B sees 1.']].map(([n, t]) => [t, `${B(20, 20, 140, 50, 'f-blue', 'i = 0', 'round 1')}${A('M90 112 V74')}${B(40, 116, 100, 40, 'f-green', 'A')}${n > 1 ? A('M160 45 H196') + B(200, 20, 140, 50, n === 2 ? 'f-yellow' : 'f-blue', n === 2 ? 'i = 0' : 'i = 1', n === 2 ? 'copied' : 'round 2') : ''}${n > 3 ? A('M270 112 V74') + B(220, 116, 100, 40, 'f-green', 'B') : ''}`]))
      },
      {
        id: 'chain', viewBox: '0 0 360 160', title: 'Each card holds the previous one',
        desc: 'After update 1: card 1. After update 2: card 2 with a box pointing to card 1. After update 3: chain card 3, card 2, card 1.',
        svg: frames([[1, 'First update: one card. Everything is fine.'], [2, 'Second update: the function share of card 2 holds on to the box, and in it is previous, that is, card 1.'], [3, 'Third update: card 3 holds card 2, and that one holds card 1. None of them can be cleared away.']].map(([n, t]) => [t, `${[1, 2, 3].slice(0, n).map(k => B(8 + (k - 1) * 124, 40, 98, 54, k === n ? 'f-green' : 'f-red', 'card ' + k, k === n ? 'on the page' : 'forgotten') + (k > 1 ? A(`M${8 + (k - 1) * 124} 67 H${110 + (k - 2) * 124}`) : '')).join('')}${T(180, 128, n === 1 ? 'in memory: 1' : 'in memory: ' + n + ', needed: 1', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'What stays in memory?',
        intro: 'Which of the functions use the old card?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wm-l" checked> logChange inside uses previous</label><label><input type="checkbox" class="wm-c"> logChange is called</label><label><input type="checkbox" class="wm-m"> share is a method, not a closure</label><label>Updates <input type="range" class="wm-n" min="1" max="50" value="20"></label></div><div class="demo-stage"><b class="wm-o"></b></div><p class="demo-readout wm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = $('.wm-l').checked, m = $('.wm-m').checked, n = +$('.wm-n').value; G.put($('.wm-o'), 'cards in memory: ' + (l && !m ? n : 1)); G.put($('.wm-r'), l && !m ? 'Whether logChange is called makes no difference. It uses previous, so previous is in the box.' : m ? 'The method captures nothing. It does not hold the box, and the box can go.' : 'No function uses previous, so it does not get into the box at all.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Tick "is called" on and off: nothing changes.'
      },
      {
        title: 'Predict the output',
        intro: 'Three functions are made in a loop from 0 to 2. What do they give afterwards?',
        markup: `<div class="demo-controls"><label>Loop <select class="po-k"><option value="0">for with var</option><option value="1">for with let</option><option value="2">while, let before it</option><option value="3">while, const copy in the body</option></select></label><button type="button" class="po-b">Show</button></div><div class="demo-stage"><b class="po-o"></b></div><p class="demo-readout po-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const run = [() => { const l = []; for (var i = 0; i < 3; i++) l.push(() => i); return l; }, () => { const l = []; for (let i = 0; i < 3; i++) l.push(() => i); return l; }, () => { const l = []; let i = 0; while (i < 3) { l.push(() => i); i++; } return l; }, () => { const l = []; let i = 0; while (i < 3) { const m = i; l.push(() => m); i++; } return l; }];
          const why = ['One variable for all, and at the end it is 3.', 'One variable per round.', 'It was made once, before the loop.', 'The copy in the body is new in each round.'];
          function hide() { G.put($('.po-o'), '? ? ?'); G.put($('.po-r'), 'Say your answer first, then press Show.'); }
          $('.po-k').addEventListener('change', hide); $('.po-b').addEventListener('click', () => { const k = +$('.po-k').value; G.put($('.po-o'), run[k]().map(f => f()).join(' ')); G.put($('.po-r'), why[k]); }); hide();
        },
        read: 'Always ask the same: how often is this variable made?'
      }
    ],
    prereqs: [['closures', 'what a closure is'], ['var-let-const', 'why `var` in a loop shares one variable']],
    related: ['memory-leak-8hr-retail-session', 'find-memory-leak', 'execution-context-tdz', 'stale-closure-countdown', 'catalog-5000-dom-gpu-heap', 'this-rules'],
    staff: [
      'Treat one Context per scope as an engine trade-off, measured in your engine, not a language guarantee.',
      'Review long-lived callbacks by asking what else lives in the scope where they were made.',
      'Add a soak test that repeats the action and fails on heap growth or object counts.',
      'Restructure only where a long-lived closure, large data and a repeating scope meet.'
    ],
    sources: [
      ['ECMAScript specification: ForBodyEvaluation', 'https://tc39.es/ecma262/#sec-forbodyevaluation'],
      ['ECMAScript specification: CreatePerIterationEnvironment', 'https://tc39.es/ecma262/#sec-createperiterationenvironment'],
      ['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures'],
      ['MDN: for statement (lexical declarations in the initialisation block)', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for'],
      ['Meteor blog: An interesting kind of JavaScript memory leak', 'https://blog.meteor.com/an-interesting-kind-of-javascript-memory-leak-8b47d2e7f156'],
      ['Chrome DevTools: Record heap snapshots', 'https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots'],
      ['Node.js docs: v8.writeHeapSnapshot', 'https://nodejs.org/api/v8.html#v8writeheapsnapshotfilenameoptions']
    ],
    portal: {
      good: ['`for (let …)`: a new variable per round; after the body the value is copied and `i++` runs in the copy. Closures from the start see the starting value, from the step the next round. A closure keeps a binding, not a value.', 'V8 keeps one Context per scope: a long-lived closure holds everything any sibling captured, called or not. Prove it with the retainer path in two heap snapshots, repair it with a helper outside or a method.'],
      code: { lang: 'js', tags: ['javascript', 'closures', 'memory', 'v8'], src: "// leak: share holds the Context, and logChange has put previous into it\nfunction update(score) {\n  const previous = card;\n  function logChange() { console.log(previous?.score, score); }\n  card = { score, share: () => 'Score ' + score };\n  logChange();\n}\n// repaired: helper with its own scope, nothing captured by the long-lived function\nfunction update(score) {\n  logChange(card?.score, score);\n  card = new Card(score);              // share() is a method and uses this.score\n}" }
    }
  });
})();
