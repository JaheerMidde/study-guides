(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame. left: the show object, mid: what was handed to the button, right: what happens on a click.
  const fr = (mid, right, k, note, nk = 'd-dim', link = '') => `${T(110, 24, 'the show', 'd-bold d-mid')}${T(360, 24, 'the button keeps', 'd-bold d-mid')}${T(610, 24, 'on a click', 'd-bold d-mid')}
    ${B(12, 40, 196, 116, 'f-blue', ['presenter: Lou', M], ['playlist: 3 songs', M], ['playNext()', M])}${B(262, 68, 196, 60, mid[0], [mid[1], M], [mid[2], S])}${B(512, 68, 196, 60, right[0], [right[1], M], [right[2], S])}
    ${A('M212 98 H256', k)}${A('M462 98 H506', k)}${link}${T(360, 190, note, nk + ' d-mid')}`;

  registerGuide('this-rules', {
    schema: 2,
    id: 'this-rules', track: 'js', order: 3, level: 'Easy',
    title: 'How this is determined: call site rules, call/apply/bind and arrow functions',
    concepts: ['javascript', 'this', 'bind', 'arrows'],
    verified: '2026-12-24',
    goal: 'At Fernhill Radio, a village station, the presenter Lou presses the play button and nothing is heard. The console says that `this.playlist` is `undefined`, although the playlist is clearly there. By the end of this guide you will be able to say what `this` will be for any call by looking at the line that makes the call, explain why arrow functions behave differently, and repair a lost `this` while knowing what each repair costs.',
    question: ['How this is determined: call site rules, call/apply/bind and arrow functions.'],
    ask: [
      'How is `this` chosen for an ordinary function, and for an **arrow** function?',
      'What do `call`, `apply` and `bind` do, and which rule wins when they clash?',
      'Why does a method **lose** its `this` when you pass it to a timer or a listener?',
      'How does `this` differ in strict mode, classes and modules?'
    ],
    plain: 'A function can be shared by many objects, so it needs a way to know which object it is working for right now. JavaScript calls that hidden value `this`, and it decides it when the function is called, not when it is written.',
    expects: [
      'That you look at the **call**, and not at where the function was written.',
      'That you can rank the rules: `new`, then `call`/`apply`/`bind`, then a method call, then a plain call.',
      'That you know arrow functions take `this` from the **surrounding code**.',
      'That you can spot a lost `this` when a method is passed on, and repair it.',
      'That you know strict mode gives `undefined` for a plain call.'
    ],
    words: [
      ['`this`', 'A hidden value inside a function that says which object the function is working for.'],
      ['Call site', 'The place in the code where the function is called, with its brackets.'],
      ['Method', 'A function stored as a property of an object.'],
      ['Receiver', 'The object that a method is called on, the thing before the dot.'],
      ['Plain call', 'A call with nothing before the function name, such as `play()`.'],
      ['Strict mode', 'A stricter way of running JavaScript, on in modules and class bodies, or after `\'use strict\'`.'],
      ['Sloppy mode', 'The older, looser way, which runs when strict mode is not on.'],
      ['`call`, `apply`', 'Run a function now, with a `this` that you choose.'],
      ['`bind`', 'Make a new function whose `this` is fixed in advance.'],
      ['Constructor', 'A function called with `new` to build an object.'],
      ['Arrow function', 'A short function written with `=>`. It has no `this` of its own.'],
      ['Callback', 'A function that you hand to other code, which calls it later.'],
      ['Class field', 'A property declared inside a class body, set on each new object.'],
      ['Global object', 'The object that holds global things, `window` in a browser page.']
    ],
    prereqs: [['js-basics', 'functions, objects and calling them'], ['var-let-const', 'scope, which arrow functions follow']],
    analogy: {
      title: 'the word "here" in a studio',
      paras: [
        'A recorded announcement at the village station says "Listeners, you are hearing the show from **here**". The word "here" is the same on the tape, but it means a different studio depending on where the tape is played. Play it in Lou\'s studio and "here" is Lou\'s. Play it in Sami\'s and it is Sami\'s.',
        '`this` is like that word. The function is the tape. What `this` means is decided when the function is **played**, that is called, and by how it is called. An arrow function is different: it is a note that already says "Lou\'s studio" because it was written there, and it keeps saying it wherever you take it.'
      ]
    },
    figures: [
      {
        id: 'shapes', viewBox: '0 0 720 266', title: 'One function, four ways to call it',
        desc: 'The same function announce is called in four ways. As lou.announce it works for lou. As a plain call announce() it works for nobody, which is undefined in strict mode. With announce.call(sami) it works for sami. With new it works for a brand new object.',
        caption: 'The function does not change. **The call** decides what `this` is.',
        svg: `${B(20, 108, 140, 54, 'f-blue', ['announce', M], ['one function', S])}${[['lou.announce()', 'this = lou', 'f-green'], ['announce()', 'this = undefined', 'f-red'], ['announce.call(sami)', 'this = sami', 'f-green'], ['new announce()', 'this = a new object', 'f-purple']].map(([a, b, k], i) => `${A(`M164 ${135} L236 ${37 + i * 64}`)}${B(240, 16 + i * 64, 220, 42, 'f-grey', [a, M])}${A(`M464 ${37 + i * 64} H506`)}${B(510, 16 + i * 64, 196, 42, k, [b, M])}`).join('')}`
      },
      {
        id: 'ladder', viewBox: '0 0 720 292', title: 'Ask the questions from the top',
        desc: 'Five questions in order. Is it an arrow function? Then this comes from the code around it. Was it called with new? this is the new object. Was it called with call, apply or bind? this is the object you gave. Is there an object before the dot? this is that object. Otherwise, a plain call: this is undefined in strict mode, or the global object in sloppy mode.',
        caption: 'Arrow functions leave the ladder at the first step. Otherwise the **first yes wins**.',
        svg: `${[['an arrow function?', 'this of the code around it', 'f-purple'], ['called with new?', 'the new object', 'f-green'], ['call, apply or bind?', 'the object you gave', 'f-green'], ['object before the dot?', 'that object', 'f-green'], ['none of these (plain call)', 'undefined (sloppy: global)', 'f-red']].map(([a, b, k], i) => `${B(20, 14 + i * 56, 320, 40, 'f-grey', [a, 'd-bold'])}${A(`M344 ${34 + i * 56} H406`)}${i < 4 ? T(375, 26 + i * 56, 'yes', 'd-dim d-mid d-small') : ''}${B(410, 14 + i * 56, 290, 40, k, [b])}`).join('')}`
      },
      {
        id: 'arrow', viewBox: '0 0 720 270', title: 'A function inside a method',
        desc: 'Two versions of a method listAll called on the show. Left: the callback is an ordinary function, it is called plainly by forEach, so its this is not the show. Right: the callback is an arrow function, which takes this from listAll, so it is the show.',
        caption: 'An arrow **borrows** `this` from the method around it. An ordinary function gets its own.',
        svg: `${[['ordinary function', 'f-red', 'this is not the show', 'd-bad', 'function (song) { ... }'], ['arrow function', 'f-green', 'this is the show', 'd-good', 'song =&gt; ...']].map(([t, k, say, c, code], i) => { const x = 12 + i * 354; return `${T(x + 171, 22, t, 'd-title d-mid')}<rect class="f-blue" x="${x}" y="36" width="342" height="178" rx="8"/>${T(x + 14, 60, 'listAll()   this = show', M)}${B(x + 30, 88, 282, 96, k, [code, M], [say, c])}${T(x + 171, 240, i ? 'borrows from listAll' : 'forEach calls it plainly', 'd-dim d-mid')}${i ? A(`M${x + 171} 88 V72`, '-good') : ''}`; }).join('')}`
      },
      {
        id: 'passed', viewBox: '0 0 720 250', title: 'Passing a method on',
        desc: 'The show object has a method playNext. The code passes show.playNext to addEventListener. Only the function travels to the button, without the show. Later the browser calls it with this set to the button.',
        caption: '`show.playNext` without brackets is only the **function**. The dot is forgotten.',
        svg: `${B(16, 40, 210, 90, 'f-blue', ['show', 'd-bold'], ['presenter: Lou', M], ['playNext', M])}${A('M230 85 H328')}${T(279, 72, 'only the', 'd-dim d-mid')}${T(279, 108, 'function', 'd-dim d-mid')}${B(332, 60, 160, 50, 'f-yellow', ['playNext', M])}${A('M496 85 H558', '-bad')}${B(562, 60, 142, 50, 'f-red', ['the button', M], ['is this', S])}${T(360, 170, 'the browser calls it later, as the button', 'd-bad d-mid')}${T(360, 198, 'this.playlist is undefined', 'd-mono d-bad d-mid')}`
      },
      {
        id: 'repairs', viewBox: '0 0 720 240', title: 'Three repairs and their cost',
        desc: 'Three boxes. bind makes a new function with this fixed; you must keep it to remove the listener. An arrow wrapper calls show.playNext() at click time; it is also a new function each time. A class field arrow is made for every object, so it takes more memory and is not shared.',
        caption: 'All three work. They differ in **when** `this` is fixed and **what you must keep**.',
        svg: `${[['bind', 'show.playNext.bind(show)', 'fixed now', 'keep the copy to remove it'], ['wrapper', '() => show.playNext()', 'looked up at click', 'keep the wrapper too'], ['class field', 'playField = () => ...', 'fixed when built', 'one function per object']].map(([a, b, c, d], i) => { const x = 12 + i * 236; return `${B(x, 20, 224, 46, 'f-green', [a, 'd-bold'])}${B(x, 76, 224, 46, 'f-grey', [b, 'd-mono d-small'])}${B(x, 132, 224, 42, 'f-blue', [c])}${T(x + 112, 208, d, 'd-warn d-mid d-small')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'play', viewBox: '0 0 720 204', title: 'Why the play button was silent',
      desc: 'Seven frames. The show object has a presenter and a playlist. The method playNext is passed to the button without the show. On a click the browser calls it with this set to the button, so this.playlist is undefined and it fails. With bind, a copy is kept that already knows the show, and the click plays Morning Hills.',
      svg: `<g class="step-frame" data-caption="Step 1: Lou wants the play button to call show.playNext. The show has a presenter and a playlist of 3 songs.">${fr(['f-grey', 'empty', 'no listener yet'], ['f-grey', 'silent', 'nothing yet'], '', 'the show has everything it needs')}</g>
        <g class="step-frame" data-caption="Step 2: button.addEventListener('click', show.playNext). The expression show.playNext reads the function out of the object. The show does not go with it.">${fr(['f-yellow', 'playNext', 'the function only'], ['f-grey', 'silent', 'nothing yet'], '', 'the dot is gone', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: Lou clicks. The browser calls the function and, as it does for listeners, sets this to the button.">${fr(['f-yellow', 'playNext', 'the function only'], ['f-orange', 'call it', 'this = the button'], '', 'the browser chooses this', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: inside playNext, this.playlist looks for a playlist on the button. There is none, so it is undefined, and reading from it throws a TypeError.">${fr(['f-yellow', 'playNext', 'the function only'], ['f-red', 'TypeError', 'no playlist here'], '-bad', 'silence in the studio', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the repair. show.playNext.bind(show) makes a new function that remembers the show, and that copy goes to the button.">${fr(['f-green', 'bound copy', 'this = show'], ['f-grey', 'silent', 'nothing yet'], '-good', 'fixed before the click', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: a click. The browser still tries to use the button, but a bound function ignores that and uses the show.">${fr(['f-green', 'bound copy', 'this = show'], ['f-green', 'playNext', 'this = show'], '-good', 'bind wins over the browser', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the song Morning Hills plays, and the position moves to the next song, Ferry Lights.">${fr(['f-green', 'bound copy', 'this = show'], ['f-green', 'Morning Hills', 'next: Ferry Lights'], '-good', 'the same playNext, a different this', 'd-good')}</g>`
    }],
    bigPicture: [
      'An ordinary function does not remember which object it belongs to. Each time it is called, JavaScript picks a value for `this`, using the **way it was called**. That lets many objects share one function, and it is also why passing a function around can lose the object you meant.',
      { figure: 'shapes' },
      'The story is **Fernhill Radio**, a village station with two presenters, **Lou** and **Sami**. A show object holds the presenter and a playlist: *Morning Hills*, *Ferry Lights* and *Old Oak*. A play button on the studio computer should start the next song.'
    ],
    stepsIntro: ['Three of the walks below were run in Node.js 26, and the second one in a Chrome page. The quoted outputs come from those runs.'],
    steps: [
      {
        title: 'look at the call, not at the writing',
        body: [
          'Think of `this` as a hidden parameter that every ordinary function receives. You do not list it between the brackets, but each call fills it in. To know its value, find the line where the function is **called** and read how it is written there. Where the function was declared does not matter.',
          'The same function can be a method of one object and a helper for another. In `lou.announce = announce; sami.announce = announce;` both objects hold the same function, and `lou.announce()` uses `lou` while `sami.announce()` uses `sami`.',
          'The object before the last dot counts. In `studio.show.playNext()`, `this` is `studio.show`, not `studio`.',
          'Why does the language work like this? Because one function can then serve many objects. Sami can reuse the very same `playNext` function with his own playlist, without copying any code. The object is supplied at the moment of the call, so the same function body adapts to whoever calls it.',
          'A good habit when you read unfamiliar code: cover the function body with your hand and look only at the call. Ask: is there a `new`, is there a `call`, `apply` or `bind`, is there a dot? Only then read what `this` is used for.'
        ]
      },
      {
        title: 'use the four rules in order',
        body: [
          { figure: 'ladder' },
          '**First**, `new announce()` builds a new object and uses it as `this`. **Second**, `announce.call(sami, \'Ferry Lights\')` and `announce.apply(sami, [\'Ferry Lights\'])` run the function with `sami`. The only difference is how the arguments are given: `call` takes them one by one, `apply` takes them in an array. `announce.bind(sami)` does not run it. It returns a **new** function that is stuck on `sami`.',
          '**Third**, `lou.announce()` uses `lou`, because there is an object before the dot. **Fourth**, `announce()` has nothing before it, so it is a plain call.',
          'Here is what `call` is for in practice. Sami has no `announce` property, but `announce.call(sami, \'Ferry Lights\')` lets him use it once. `bind` is for later: you get a function that you can hand to a button or a timer, and it will still know who Sami is when it runs.',
          'When two rules clash, the earlier one wins. A bound function ignores `call` and `apply`, and a second `bind` changes nothing, so **bind works only once**. But `new` beats `bind`: calling `new BoundShow(\'Kim\')` builds a new object, and the bound `sami` is ignored.'
        ]
      },
      {
        title: 'know what strict mode changes',
        body: [
          'In **strict mode** a plain call leaves `this` as `undefined`. Writing `this.playlist` there throws at once, which is easy to notice. In **sloppy mode** JavaScript replaces a missing `this` with the global object, `window` in a browser. Then `this.presenter = \'Lou\'` quietly creates a global variable instead of failing. In the studio this would mean that the name of the presenter ends up on `window`, and the show object stays unchanged.',
          'Sloppy mode also boxes a primitive: `announce.call(5)` sees a `Number` object, where strict mode sees the number `5`. You meet strict mode automatically in ES modules and inside `class` bodies, and you can turn it on with the line `\'use strict\'` at the top of a file or function.',
          { table: { title: 'What `this` is for a plain call, and at the top of a file', head: ['Where', 'Plain call `f()`', 'Top of the file'], rows: [['Classic script, sloppy', 'global object', '`window`'], ['Classic script, `\'use strict\'`', '`undefined`', '`window`'], ['Module', '`undefined`', '`undefined`'], ['Node.js CommonJS file, sloppy', 'global object', '`module.exports`']], note: 'A module is always strict, so there a plain call gives `undefined`.' } }
        ]
      },
      {
        title: 'see that arrows borrow this',
        body: [
          'An **arrow function** never gets a `this` of its own. It uses the `this` of the code around it, as it would use any outer variable. No rule in the ladder can change it: `call`, `apply` and `bind` are ignored, and `new` throws a `TypeError`.',
          { figure: 'arrow' },
          'This makes arrows the right choice for callbacks inside a method. In `listAll`, the callback given to `forEach` is called plainly by `forEach`, so an ordinary function gets `undefined` (or the global object in sloppy code). An arrow keeps the `this` of `listAll`, which is the show. Read the arrow as a small piece of the method itself: it sees the same names as the code around it, and `this` is one of them. The `forEach` method also accepts a second argument to use as `this`, but most code uses an arrow.',
          'It also makes arrows the **wrong** choice for a method itself. In `const show = { presenter: \'Lou\', who: () => this.presenter }`, the braces of an object literal do not create a `this`. The arrow takes `this` from outside the object, which is `undefined` in a module, so the line fails, or the global object in a classic script, where the presenter is simply missing. Write `who() { return this.presenter }` instead.'
        ]
      },
      {
        title: 'find where this is lost',
        body: [
          { figure: 'passed' },
          'Writing `show.playNext` without brackets reads the function out of the object. Only the function travels, and the link to `show` is left behind. Nothing in the function remembers which object it was read from. Whoever calls it later decides `this`. A timer in a browser calls it with the global object, even for strict code, and a listener calls it with the element that the listener is on. In Node.js, a timer passes its own timer object.',
          { stepper: 'play' },
          'You can also lose `this` without passing anything. `(0, show.who)()` first computes a value from the comma operator, so the function is no longer attached to `show`, and `this` is lost. So is `(copy = show.who)()` and `(show.who || null)()`. But plain brackets, `(show.who)()`, keep the receiver, and so do the optional forms `show.who?.()` and `(show?.who)()`.'
        ]
      },
      {
        title: 'repair it, and count the cost',
        body: [
          'There are three common repairs. A **bound copy** fixes `this` when you make it. A **wrapper arrow**, `() => show.playNext()`, keeps a normal method call, so `this` is `show` at the moment of the click. A **class field** arrow is built into each object, so you can pass `show.playField` directly.',
          'Which one should you choose? For a button that is added once and never removed, the wrapper is clear and short. When you must remove the listener later, save the function in a variable first. When the same method is passed in many places, a class field saves you from writing the repair again and again.',
          { figure: 'repairs' },
          { table: { title: 'What each repair costs', head: ['Repair', 'What you gain', 'What you pay'], rows: [['`bind`', 'Fixed `this`, works with any caller', 'A new function every time; keep it to remove it'], ['Wrapper arrow', 'Reads the method at call time', 'A new function too; easy to add twice'], ['Class field arrow', 'Pass the field directly', 'A separate function per object; not on the prototype']] } },
          'The removal cost catches people. `button.removeEventListener(\'click\', show.playNext.bind(show))` removes nothing, because each `bind` makes a **different** function from the one you added. Store the bound function in a variable, and use that same variable for both calls.'
        ]
      },
      {
        title: 'know this in classes, listeners and modules',
        body: [
          'A class method is an ordinary method on the prototype, shared by all objects of the class. Class bodies are strict, so a detached method sees `undefined`, and `this.presenter` throws. In the **constructor** and in field initialisers, `this` is the object being built. In a `static` method, `this` is the class itself. In a child class, you must call `super()` before using `this`.',
          'At the top of a module, outside any function, `this` is `undefined`, so code cannot use it to reach the global object. Use `globalThis` when you mean the global object. In an HTML attribute such as `onclick="..."`, `this` is the element, but most code today adds listeners from JavaScript.',
          'A class field arrow takes `this` from the object being built, so it stays attached. Because it sits on each object, a child class that writes a normal `play()` method is **hidden** by the parent\'s field `play = () => ...`: the field on the object is found before the method on the prototype.',
          'In an event listener written as an ordinary function, `this` is the element that the listener was added to, which is the same as `event.currentTarget`. In an arrow listener, `this` is whatever the outer code had. A listener may also be an **object** with a `handleEvent` method: the browser then calls that method with `this` set to the object, which solves the problem without `bind`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When this is wrong, ask' },
      { ordered: ['Is it an arrow? Look at the surrounding code.', 'Where is the call? Is there a dot before the function name, or has the function been passed on?', 'Who calls it: your code, a timer, a listener, `forEach`?', 'Is the code strict? A missing `this` is `undefined` there.', 'Then pick a repair and keep the reference if you must remove it.'] }
    ],
    staffIntro: 'At a senior level the question moves from rules to design: how to stop the bug from being possible, and how to choose the right repair.',
    staffPoints: [
      { title: 'Do not rely on this where you do not need it', body: [
        'A small function that takes the show as an argument, `playNext(show)`, cannot lose anything. Factory functions that close over their data do the same. Use `this` and classes where objects share behaviour, and plain functions elsewhere.'
      ] },
      { title: 'Choose one style for callbacks in a team', body: [
        'If one file uses bound methods, another class fields, and a third wrapper arrows, a reader must work out each time which one is in play. Pick a default, such as wrapper arrows at the call site, and note when another form is needed, for example when the listener must be removed.',
        { callout: { kind: 'staff', paras: ['The `AbortController` signal option of `addEventListener` removes listeners without needing the same function reference. Pass `{ signal }` when adding, and call `abort()` to remove them all.'] } }
      ] },
      { title: 'Tools can find some of it', body: [
        'TypeScript can check `this` when `noImplicitThis` is on, which `strict` includes, and it can declare a `this` parameter for a function. The typescript-eslint rule `unbound-method` reports methods that are passed without their object. No tool catches every case, so tests that click the button are still needed.'
      ] },
      { title: 'Field arrows change the design of the class', body: [
        'A field arrow is not on the prototype, so a test that replaces `Show.prototype.playNext` will not see it, and a child class cannot call it with `super`. That may not matter in a small app. In a library that others extend, a prototype method plus a bound copy at the point of use is safer.',
        { callout: { kind: 'version', paras: ['Public class fields are part of ES2022. All current browsers and Node.js versions support them.'] } }
      ] }
    ],
    walks: [
      { label: 'rules.js: one function, many calls', lang: 'js',
        code: `// rules.js: one function, several ways to call it
'use strict';

function announce(song) {
  return \`\${this?.presenter ?? 'nobody'}: \${song}\`;
}

const lou = { presenter: 'Lou', announce };
const sami = { presenter: 'Sami' };

console.log(lou.announce('Morning Hills'));        // method call
console.log(announce('Morning Hills'));            // plain call
console.log(announce.call(sami, 'Ferry Lights'));  // call
console.log(announce.apply(sami, ['Ferry Lights'])); // apply

const samiOnly = announce.bind(sami);
console.log(samiOnly.call(lou, 'Old Oak'));        // bind wins over call
console.log(samiOnly.bind(lou)('Old Oak'));        // a second bind does nothing

function Show(presenter) {
  this.presenter = presenter;
}

const BoundShow = Show.bind(sami);
console.log(new BoundShow('Kim').presenter);       // new wins over bind
console.log(sami.presenter);

// Output:
// Lou: Morning Hills
// nobody: Morning Hills
// Sami: Ferry Lights
// Sami: Ferry Lights
// Sami: Old Oak
// Sami: Old Oak
// Kim
// Sami`,
        notes: [
          '`this?.presenter` avoids a crash in the plain call, where `this` is `undefined`. That is why the second line says `nobody`.',
          '`call` and `apply` give the same result. They differ only in how the arguments are passed.',
          'The two lines after `bind` show that a bound function keeps `sami` for good.',
          '`new` ignores the bound `this`, so `Kim` lands on a new object and `sami` is unchanged.'
        ] },
      { label: 'lost.js: timers, listeners and forEach (in a browser)', lang: 'js',
        code: `// lost.js: run in a browser page
const show = {
  presenter: 'Lou',
  playlist: ['Morning Hills', 'Ferry Lights', 'Old Oak'],
  announce() {
    console.log(this.constructor.name, this.presenter);
  },
  listAll() {
    this.playlist.forEach(function (song) {
      console.log(this?.presenter ?? this.constructor.name, song);
    });
  },
  listAllFixed() {
    this.playlist.forEach(song => console.log(this.presenter, song));
  }
};

const button = document.createElement('button');
button.addEventListener('click', show.announce);

show.announce();
button.click();
setTimeout(show.announce, 100);
show.listAll();
show.listAllFixed();

// Output:
// Object Lou
// HTMLButtonElement undefined
// Window Morning Hills
// Window Ferry Lights
// Window Old Oak
// Lou Morning Hills
// Lou Ferry Lights
// Lou Old Oak
// Window undefined`,
        notes: [
          '`this.constructor.name` names the kind of object that `this` is. Only the method call sees the show.',
          'The listener receives the button, and the timer receives the `Window`, printed last because it waits 100 ms.',
          'This page has no `\'use strict\'`, so the function inside `forEach` receives the global object. In a module it would receive `undefined`, and the line would throw.',
          '`listAllFixed` uses an arrow, which keeps the `this` of the method.'
        ] },
      { label: 'repairs.js: make the click find the show', lang: 'js',
        code: `// repairs.js: a click must reach the right object
const button = new EventTarget();

class Show {
  presenter = 'Lou';
  playlist = ['Morning Hills', 'Ferry Lights', 'Old Oak'];
  position = 0;

  playNext() {
    if (!this.playlist) {
      console.log('no playlist: this is the', this.constructor.name);
      return;
    }
    console.log(\`\${this.presenter}: \${this.playlist[this.position++]}\`);
  }

  playField = () => this.playNext();
}

const show = new Show();
const click = () => button.dispatchEvent(new Event('click'));
const use = listener => {
  button.addEventListener('click', listener);
  click();
  button.removeEventListener('click', listener);
};

use(show.playNext);                 // lost
use(show.playNext.bind(show));      // bound copy
use(() => show.playNext());         // wrapper
use(show.playField);                // arrow in a class field

button.addEventListener('click', show.playNext.bind(show));
button.removeEventListener('click', show.playNext.bind(show)); // a different copy
show.position = 0;
click();                            // still attached

// Output:
// no playlist: this is the EventTarget
// Lou: Morning Hills
// Lou: Ferry Lights
// Lou: Old Oak
// Lou: Morning Hills`,
        notes: [
          'Node.js has `EventTarget` too, so this runs without a browser. There the listener gets the target as `this`.',
          'All four uses remove the listener again, so each click reaches only one of them.',
          'The last lines show the trap: the removal gets a **new** bound function, so nothing is removed, and the song still plays.'
        ] },
      { label: 'receiver.js: which spellings keep the receiver', lang: 'js',
        code: `// receiver.js: which ways of writing a call keep "show" as this
'use strict';

const show = {
  presenter: 'Lou',
  who() {
    return this?.presenter ?? 'lost';
  }
};

console.log('show.who()      ', show.who());
console.log('(show.who)()    ', (show.who)());
console.log('show.who?.()    ', show.who?.());
console.log('show?.who()     ', show?.who());
console.log('(show?.who)()   ', (show?.who)());
console.log('(0, show.who)() ', (0, show.who)());

let copy;
console.log('(copy = ...)()  ', (copy = show.who)());
console.log('(x || y)()      ', (show.who || null)());

// Output:
// show.who()       Lou
// (show.who)()     Lou
// show.who?.()     Lou
// show?.who()      Lou
// (show?.who)()    Lou
// (0, show.who)()  lost
// (copy = ...)()   lost
// (x || y)()       lost`,
        notes: [
          'The first five forms all call a property of `show`, so `this` is `show`.',
          'The last three first produce a plain function value, so the call has no receiver.',
          'You rarely write these on purpose. Build tools use `(0, fn)()` deliberately, to call an imported function without a receiver.'
        ] }
    ],
    demos: [
      {
        title: 'Who is this?',
        intro: 'Choose how the function is called and whether it is strict. The demo makes the call and reports what the function received.',
        markup: `<div class="demo-controls"><label>Call <select class="th-call"><option value="method">show.who()</option><option value="plain">const f = show.who; f()</option><option value="call">who.call(sami)</option><option value="bound">who.bind(sami).call(show)</option><option value="new">new who()</option><option value="comma">(0, show.who)()</option><option value="arrow">arrow made in station, called with call(sami)</option></select></label><label>Mode <select class="th-mode"><option value="strict">strict</option><option value="sloppy">sloppy</option></select></label></div><p class="demo-readout th-read" aria-live="polite"></p>`,
        css: '.th-read{min-height:1.6em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const box = {};
          const make = strict => new Function('box', 'return function who() {' + (strict ? '"use strict";' : '') + ' box.seen = this; };')(box);
          function update() {
            const strict = $('.th-mode').value === 'strict', kind = $('.th-call').value;
            const who = make(strict), show = { presenter: 'Lou', who }, sami = { presenter: 'Sami' };
            const station = { name: 'Fernhill', arrow() { return () => { box.seen = this; }; } };
            let made = null;
            if (kind === 'method') show.who();
            else if (kind === 'plain') { const f = show.who; f(); }
            else if (kind === 'call') who.call(sami);
            else if (kind === 'bound') who.bind(sami).call(show);
            else if (kind === 'new') made = new who();
            else if (kind === 'comma') (0, show.who)();
            else station.arrow().call(sami);
            const seen = box.seen;
            const name = seen === undefined ? 'undefined' : seen === show ? 'the show object (Lou)' : seen === sami ? 'the sami object' : seen === station ? 'the station object' : seen === window ? 'the global object (window)' : seen === made ? 'a new object' : 'something else';
            G.put($('.th-read'), 'this is ' + name + '.');
          }
          ['.th-call', '.th-mode'].forEach(s => $(s).addEventListener('change', update));
          update();
        },
        read: 'In strict mode, the plain call and `(0, show.who)()` give `undefined`; in sloppy mode they give the global object. `call`, `bind` and `new` give the object you chose or a new one, in both modes. The arrow ignores `call(sami)` and keeps the station, because it was made inside a method of the station.'
      },
      {
        title: 'The studio play button',
        intro: 'Choose what is handed to the play button. Then press Play. You can also try to remove the listener.',
        markup: `<div class="demo-controls"><label>Listener <select class="pb-kind"><option value="method">show.playNext</option><option value="bound">show.playNext.bind(show)</option><option value="wrapper">() => show.playNext()</option><option value="field">show.playField</option></select></label><button type="button" class="pb-play">Play</button><button type="button" class="pb-remove-same">Remove with the saved function</button><button type="button" class="pb-remove-new">Remove with a new one</button></div>
          <p class="demo-readout pb-read" aria-live="polite"></p>`,
        css: '.pb-read{min-height:1.6em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const songs = ['Morning Hills', 'Ferry Lights', 'Old Oak'];
          let show, saved = null;
          const say = text => G.put($('.pb-read'), text);
          function makeShow() {
            const s = { presenter: 'Lou', playlist: songs, position: 0 };
            s.playNext = function () {
              if (!this.playlist) return say('No song: this is the ' + this.constructor.name + ', which has no playlist.');
              say(this.presenter + ' plays "' + this.playlist[this.position % 3] + '".'); this.position++;
            };
            s.playField = () => s.playNext();
            return s;
          }
          const button = $('.pb-play');
          const makeListener = kind => kind === 'method' ? show.playNext : kind === 'bound' ? show.playNext.bind(show) : kind === 'wrapper' ? () => show.playNext() : show.playField;
          function attach() {
            if (saved) button.removeEventListener('click', saved);
            show = makeShow(); saved = makeListener($('.pb-kind').value); button.addEventListener('click', saved);
            say('Listener added. Press Play.');
          }
          // A capture listener runs first. If a real listener is attached, it replaces this message.
          button.addEventListener('click', () => say('No listener is attached, so nothing happens.'), true);
          $('.pb-remove-same').addEventListener('click', () => { button.removeEventListener('click', saved); say('Removed with the saved function. Press Play.'); });
          $('.pb-remove-new').addEventListener('click', () => { button.removeEventListener('click', makeListener($('.pb-kind').value)); say('Tried to remove with a newly made value. Press Play.'); });
          $('.pb-kind').addEventListener('change', attach);
          attach();
        },
        read: 'With `show.playNext` alone, the browser sets `this` to the button, so there is no playlist. The other three play Morning Hills, then Ferry Lights, then Old Oak. Removing with a new value works for `show.playNext` and `show.playField`, which are the same function each time, but not for `bind` or the wrapper, which make a new one.'
      }
    ],
    mistakes: [
      { wrong: '`this` is the object where the function was written.', right: 'For an ordinary function it is decided by the call. Only arrows use the place where they were written.' },
      { wrong: '`this` always points at an object.', right: 'In strict mode a plain call gives `undefined`.' },
      { wrong: 'Arrow functions are a good way to write object methods.', right: 'An object literal has no `this` of its own, so the arrow takes it from outside. Use the method shorthand.' },
      { wrong: 'I can `bind` again to move the function to another object.', right: 'The first `bind` wins. Only `new` can ignore it.' },
      { wrong: '`removeEventListener` with `show.playNext.bind(show)` removes it.', right: 'Each `bind` makes a new function. Keep the reference that you added.' },
      { wrong: 'Passing `show.playNext` keeps the object.', right: 'It passes the function alone. Use a wrapper, `bind` or a class field.' },
      { wrong: 'A class method is always bound to its instance.', right: 'It is a normal method. Detach it and `this` is `undefined`.' }
    ],
    say: [
      'For an ordinary function, this is decided by the call. I check in this order: new, call or apply or bind, an object before the dot, and otherwise a plain call, which gives undefined in strict mode.',
      'Arrow functions have no this of their own. They take it from the surrounding code, so they are good for callbacks inside methods and poor as object methods.',
      'The classic bug is passing a method to a timer or a listener. Only the function travels, so the caller chooses this. I wrap it in an arrow, or bind it, and keep the reference if I need to remove it.',
      'bind works only once, but new can override it. Optional chaining and brackets keep the receiver, while (0, obj.method)() loses it.'
    ],
    follow: [
      ['What is `this` inside `setTimeout` in a browser for strict code?', 'The global object. The HTML standard calls timer callbacks that way, whatever mode the function is in. Node.js passes its timer object instead. This is why you should not rely on `this` in a timer at all, and use a wrapper arrow.'],
      ['Why does `const { playNext } = show; playNext()` fail?', 'Destructuring reads the property into a variable. It is the same as `const playNext = show.playNext`, so the call has no receiver. In a class the missing `this` is `undefined`, and the method throws when it reads a property from it.'],
      ['When would you prefer `call` over `bind`?', 'When I want to run a function once, right now, with a chosen object, for example to borrow an array method for something array-like. `bind` is for later: it creates a function to hand to somebody else.'],
      ['Can an arrow function be a constructor?', 'No. Arrows have no `this` to build on, so `new` on an arrow throws a `TypeError`. Shorthand methods cannot be used with `new` either. Use a normal function or a class.'],
      ['Why is `handleEvent` sometimes nicer than `bind`?', 'You add the object itself as the listener: `button.addEventListener(\'click\', show)`. The browser calls `show.handleEvent` with `this` as `show`, and removing it needs only the same object, not a stored function.']
    ],
    quiz: [
      ['`const who = lou.announce; who(\'x\');` in strict mode, with the walk code. What prints?', 'The plain call gives `this` as `undefined`, so the text is `nobody: x`.'],
      ['`const f = announce.bind(sami); f.call(lou, \'x\');` Which presenter?', '`Sami`. A bound function ignores `call`.'],
      ['`new (Show.bind(sami))(\'Kim\')`: whose presenter is set?', 'The new object\'s. `new` beats `bind`, and `sami` is unchanged.'],
      ['`setTimeout(show.announce, 0)` in a browser. What is `this`?', 'The global object, `window`, not the show.'],
      ['Is `(show.who)()` different from `show.who()`?', 'No. Plain brackets keep the receiver. `(0, show.who)()` does lose it.'],
      ['A class method is passed as a listener. It reads `this.playlist`. What happens?', 'Inside the browser `this` is the element, so `this.playlist` is `undefined`.'],
      ['Why does `removeEventListener` with a fresh `bind` do nothing?', 'It is a different function from the one that was added, so no listener matches.']
    ],
    takeaways: [
      '`this` for an ordinary function is decided at the call, not where it is written.',
      'The order is `new`, then `call`/`apply`/`bind`, then a method call, then a plain call.',
      'In strict mode a plain call gives `undefined`; in sloppy mode the global object.',
      'Arrows take `this` from the code around them and ignore `call`, `apply` and `bind`.',
      'Passing a method moves only the function, so timers and listeners choose `this`.',
      'Repair with a wrapper arrow, `bind` or a class field, and know the cost of each.',
      'Keep the exact function you added, or you cannot remove it.',
      'Brackets and optional chaining keep the receiver; `(0, obj.m)()` does not.'
    ],
    related: ['var-let-const', 'closures', 'prototypes-classes', 'js-dom-events', 'equality-coercion'],
    staff: [
      'Prefer plain functions and arguments when `this` adds nothing.',
      'Pick one team default for callbacks, and use `signal` to remove listeners.',
      'Turn on checks such as `unbound-method`, and still test the clicks.',
      'Remember that field arrows are invisible to prototype spies and to `super`.'
    ],
    sources: [
      ['MDN: this', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this'],
      ['MDN: Arrow functions', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions'],
      ['MDN: Function.prototype.bind()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind'],
      ['MDN: setTimeout and the this problem', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: addEventListener and the value of this', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Public class fields', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields'],
      ['ECMAScript: function calls', 'https://tc39.es/ecma262/#sec-function-calls']
    ],
    portal: {
      good: [
        'For ordinary functions `this` comes from the call: `new`, then `call`/`apply`/`bind`, then the object before the dot, then a plain call.',
        'Arrows take `this` from outside. A method passed on loses its object; wrap it, bind it or use a class field.'
      ],
      code: { lang: 'js', tags: ['javascript', 'this', 'bind'], src: "const play = show.playNext;\nplay();                    // this is lost\nbutton.addEventListener('click', () => show.playNext()); // kept" }
    }
  });
})();
