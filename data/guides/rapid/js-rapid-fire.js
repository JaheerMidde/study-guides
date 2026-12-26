(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame of the generator: what we call, where the function stands (0..3 yields, 4 end), what comes back, a note.
  const fr = (call, at, back, k, note) => `${T(12, 20, 'we call', S)}${B(12, 28, 200, 46, call ? bl : no, [call || 'nothing', M])}${T(236, 20, 'the function stands at', S)}${['start', 'yield bell', 'yield bridge', 'end'].map((s, i) => B(236, 28 + i * 34, 220, 28, at === i ? ye : gr, [s, M])).join('')}${T(480, 20, 'we get', S)}${B(480, 28, 228, 62, k, ...(back.length ? back.map(b => [b, M]) : [['nothing yet', S]]))}${T(12, 190, note)}`;

  registerGuide('js-rapid-fire', {
    schema: 2,
    id: 'js-rapid-fire', track: 'rapid', order: 4, level: 'Medium',
    title: 'JS rapid-fire: 15 quick questions (WeakMap, generators, Proxy, Symbol, bind and more)',
    concepts: ['javascript', 'language', 'revision'],
    verified: '2026-12-26',
    goal: 'Fifteen questions about JavaScript, one after the other, and for each of them you have about half a minute. By the end of this guide you will be able to answer every one of them in two sentences: what it is, and what you would use it for. All fifteen appear in one small program, a scavenger hunt through a town with the teams Owls, Foxes and Moles. We ran it, and what stands here was really printed.',
    question: ['JavaScript rapid-fire: fifteen quick questions.'],
    ask: [
      '**Collections:** Map or object? What is a Set, what is a WeakMap?',
      '**Functions:** `call`, `apply`, `bind`? Currying? Generators and iterables?',
      '**Objects:** What is a prototype, a Symbol, a Proxy? How deep do copying and freezing go?',
      '**Values:** `==` or `===`? `??` or `||`? `null` or `undefined`?',
      '**Waiting:** `all`, `allSettled`, `race` or `any`?'
    ],
    plain: 'With quick questions they do not want a lecture. They want one sentence with the core, one with a use, and then silence. Whoever would like to know more will ask.',
    expects: [
      'The core in the **first** sentence.',
      'A use from real life in the second.',
      'Exact words: "does not keep it alive" and not "is smaller".',
      'That you stop after that.',
      'An honest "I have not used it myself, but the library X does".',
      'That you can take one step further if they ask.'
    ],
    words: [
      ['Map', 'Pairs of key and value, with any key.'],
      ['Set', 'A collection in which each thing is there once.'],
      ['WeakMap', 'Notes on objects, without keeping them alive.'],
      ['Garbage collection', 'The engine frees what nobody can reach any more.'],
      ['bind', 'Makes a new function with a fixed `this`.'],
      ['Currying', 'One argument now, the next one later.'],
      ['Generator', 'A function that can pause at each `yield`.'],
      ['Iterable', 'What one can go through with `for…of`.'],
      ['Prototype', 'Where it is searched if the object itself does not have it.'],
      ['Symbol', 'A key that exists only once.'],
      ['Proxy', 'A guard in front of an object who hears of every access.'],
      ['Nullish', '`null` or `undefined`, and nothing else.'],
      ['Shallow', 'Only the top level.'],
      ['Settled', 'A promise that has come to an end, well or badly.']
    ],
    prereqs: [
      ['js-objects-arrays', 'objects, arrays and references'],
      ['async-js', 'promises'],
      ['js-output-prediction', 'this, closures and the order']
    ],
    analogy: {
      title: 'the drawer with the special tools',
      paras: [
        'Somebody wants to know whether you can cook, and points to things in your drawer. "What is this for?" You say: "An apple corer. It takes the core out in one go." Finished. If you begin with the history of the apple, they will have stopped listening before you get to the core. If you say "Something for fruit", they do not know whether you have ever held it in your hand.',
        'The best answers have a second half: "I use it for baked apples." With this, everybody hears that you know the tool from **work**. And for the strange thing at the back with the screw, you may say: "I have never needed that. I believe it is for cherries. I would look it up."'
      ]
    },
    figures: [
      {
        id: 'map', viewBox: '0 0 720 226', title: 'Fifteen questions, five drawers',
        desc: 'Five groups. Collections: Map, Set, WeakMap. Functions: call apply bind, currying, generator, iterable. Objects: prototype, Symbol, Proxy, copy and freeze. Values: equality, nullish, null and undefined. Waiting: four promise methods.',
        caption: 'If you forget a word, first think of the **drawer**. The rest mostly comes back by itself.',
        svg: `${[['collections', ['Map', 'Set', 'WeakMap'], bl], ['functions', ['call, apply, bind', 'currying', 'generator', 'iterable'], ok], ['objects', ['prototype', 'Symbol', 'Proxy', 'copy, freeze'], ye], ['values', ['== and ===', '?? and ||', 'null, undefined'], gr], ['waiting', ['all', 'allSettled', 'race', 'any'], bl]].map(([a, l, f], i) => B(12 + i * 141, 12, 132, 40, f, [a, 'd-bold']) + l.map((s, k) => B(12 + i * 141, 60 + k * 38, 132, 32, gr, [s, 'd-small'])).join('')).join('')}`
      },
      {
        id: 'weak', viewBox: '0 0 720 206', title: 'Who holds on to the team?',
        desc: 'On the left a Map: the program has let go of the team, but the Map still holds it, so 120 megabytes stay. On the right a WeakMap: its hold does not count, the team is tidied up, 0 megabytes stay.',
        caption: 'Measured with 300 teams and Node 24. The program had thrown all the teams away.',
        svg: `${[['Map', 'holds on firmly', '120 MB stay', bad, ''], ['WeakMap', 'does not count', '0 MB stay', ok, ' d-dash']].map(([a, b, c, f, d], j) => `${T(12 + j * 366, 22, a, 'd-bold')}${B(12 + j * 366, 36, 130, 44, no, ['program', 'd-small'], ['has let go', S])}${B(200 + j * 366, 76, 120, 44, f, ['team', 'd-bold'])}${B(12 + j * 366, 124, 130, 44, gr, [a, 'd-mono'], [b, S])}<path class="d-line${d}" d="M${146 + j * 366} 142 L${196 + j * 366} 108"/>${T(12 + j * 366, 196, c, 'd-bold')}`).join('')}<path class="d-line d-dash" d="M356 14 V200"/>`
      },
      {
        id: 'chain', viewBox: '0 0 720 184', title: 'owls.teamSize: where does the 4 come from?',
        desc: 'Three boxes in a chain. owls has name: Owls, no teamSize. An arrow to rules: teamSize 4, found. From there Object.prototype with toString. Then null.',
        caption: 'Object.hasOwn asks only the **first** box. `in` asks all of them.',
        svg: `${B(12, 40, 170, 70, bl, ['owls', 'd-bold'], ['name: "Owls"', M])}${A('M186 75 H222')}${B(228, 40, 170, 70, ok, ['rules', 'd-bold'], ['teamSize: 4', M])}${A('M402 75 H438')}${B(444, 40, 170, 70, gr, ['Object.prototype', 'd-small'], ['toString, …', M])}${A('M618 75 H650')}${T(658, 80, 'null', 'd-mono')}${T(97, 30, 'not here', S + ' d-mid')}${T(313, 30, 'found!', 'd-small d-mid')}${T(12, 146, 'Object.hasOwn(owls, "teamSize") → false', M)}${T(12, 170, '"teamSize" in owls → true', M)}`
      },
      {
        id: 'falsy', viewBox: '0 0 720 214', title: 'What does each of the two replace?',
        desc: 'Table: values 0, empty text, false, NaN, null, undefined. The double bar replaces all six. The double question mark replaces only null and undefined.',
        caption: 'Zero points are points. `points || 10` gives the Moles ten for nothing.',
        svg: `${['0', '""', 'false', 'NaN', 'null', 'undefined'].map((s, i) => T(166 + i * 96, 26, s, M + ' d-mid')).join('')}${[['x || 10', [1, 1, 1, 1, 1, 1]], ['x ?? 10', [0, 0, 0, 0, 1, 1]]].map(([n, l], j) => T(12, 68 + j * 60, n, 'd-mono') + l.map((r, i) => B(122 + i * 96, 44 + j * 60, 88, 40, r ? (j === 0 && i < 4 ? bad : ok) : gr, [r ? 'gives 10' : 'stays', 'd-small'])).join('')).join('')}${T(12, 178, 'red: this is mostly not what one wanted', 'd-small')}${T(12, 202, '"I only want a default if nothing was said" is always ??', S)}`
      },
      {
        id: 'four', viewBox: '0 0 720 236', title: 'Three teams are on their way',
        desc: 'Moles are lost after 10 milliseconds, Owls arrive after 20, Foxes after 30. all fails after 10. allSettled gives all three results after 30. race fails after 10, because the first counts, however it ended. any gives Owls after 20, the first success.',
        caption: 'The only difference between `race` and `any`: does a **failure** count as the first?',
        svg: `${[['Moles', 10, 'lost', bad], ['Owls', 20, 'there', ok], ['Foxes', 30, 'there', ok]].map(([n, t, r, f], i) => T(12, 32 + i * 28, n, 'd-small') + B(80, 16 + i * 28, t * 8, 22, f, [r, 'd-small'])).join('')}${[10, 20, 30].map(t => `<path class="d-line d-dash" d="M${80 + t * 8} 10 V104"/>` + T(80 + t * 8, 118, t + ' ms', S + ' d-mid')).join('')}${[['all', 'fails at 10: "Moles: lost"', bad], ['allSettled', 'at 30: one failed, two there', gr], ['race', 'fails at 10: "Moles: lost"', bad], ['any', 'at 20: "Owls"', ok]].map(([a, b, f], i) => B(12 + (i % 2) * 354, 134 + Math.floor(i / 2) * 50, 342, 42, f, [a + ': ' + b, 'd-small'])).join('')}`
      }
    ],
    steppers: [{
      id: 'gen', viewBox: '0 0 720 200', title: 'A function with a pause button',
      desc: 'Seven frames. We call clues and get an object, nothing has run yet. next runs up to the first yield and gives bell. The function waits. next gives bridge. The function waits again. next with stop hands a word in, the function ends and gives the end, done true. A further next gives undefined, done true.',
      svg: `<g class="step-frame" data-caption="Step 1: we call clues(…). Surprisingly, not a single line of it runs.">${fr('clues([…])', 0, ['a generator'], gr, 'We only get the remote control.')}</g>
        <g class="step-frame" data-caption="Step 2: the first next. It runs up to the first yield and stops there.">${fr('hunt.next()', 1, ['value: "…bell"', 'done: false'], ok, 'All its variables stay where they are.')}</g>
        <g class="step-frame" data-caption="Step 3: we do something else. The function waits, for as long as we like.">${fr('', 1, [], no, 'It does not run in the background. It simply stands still.')}</g>
        <g class="step-frame" data-caption="Step 4: the second next. It goes on behind the yield and comes to the bridge.">${fr('hunt.next()', 2, ['value: "…bridge"', 'done: false'], ok, 'So a team gets the next clue only when it has solved this one.')}</g>
        <g class="step-frame" data-caption="Step 5: it goes in the other direction too. What we hand in comes out of the yield inside.">${fr('hunt.next("stop")', 2, ['answer = "stop"'], ye, 'This is how libraries such as redux-saga work.')}</g>
        <g class="step-frame" data-caption="Step 6: the function reaches its return. The well is never announced.">${fr('hunt.next("stop")', 3, ['value: "the end"', 'done: true'], ok, 'With for…of, the value of return would not appear.')}</g>
        <g class="step-frame" data-caption="Step 7: whoever asks once more gets nothing, but no error either.">${fr('hunt.next()', 3, ['value: undefined', 'done: true'], gr, 'A generator can be gone through only once.')}</g>`
    }],
    bigPicture: [
      'Such a round lasts perhaps ten minutes and decides more than one would think. Not because of WeakMap. They want to see whether you know the language or only the framework, whether you can say something in short words, and whether you admit what you do not know.',
      { figure: 'map' },
      'So do not learn definitions. Learn **pairs**: a thing and one use for it. "WeakMap: notes on objects, for example for DOM elements that disappear." That is ten words, and they are enough.'
    ],
    stepsIntro: [
      'For each question there is an answer of about twenty seconds. First say your own aloud, and then compare. The number belongs to the printed line in the walkthrough.'
    ],
    steps: [
      {
        title: 'learn the shape of a short answer',
        body: [
          'First sentence: what it is, with the **difference** to the neighbour. Second: what I use it for. Then stop. The silence feels long. It lasts two seconds.',
          'Do not begin with "So, basically …". And do not end with "… and so on". If a word is missing, describe the thing: "the thing that does not hold on to its keys".',
          'If you have never used it: "I know it from Vue, which uses proxies to notice changes. I have not written one myself." This is a complete answer, and better than a guess.'
        ]
      },
      {
        title: 'collections, questions 1 to 3',
        body: [
          '**1. Map or object?** "An object is for a record with known fields, and for JSON. A Map is for a collection: any key, a size, and nothing inherited." In the program, whole teams are the keys.',
          '**2. What is a Set for?** "Each thing is there once, and asking is quick. I use it to remove duplicates and for what is selected." New since 2024: `union`, `intersection` and `difference`. So one can ask in one word which stations are still missing.',
          { figure: 'weak' },
          '**3. What is a WeakMap?** "Notes on objects, without keeping them alive. If nobody needs the object any more, the note goes too. So it has no size, and one cannot go through it." Good for a cache or for private data on foreign objects.'
        ]
      },
      {
        title: 'functions, questions 4 to 7',
        body: [
          '**4. `call`, `apply`, `bind`?** "All three set `this`. `call` runs at once, with the arguments one by one. `apply` takes them as a list. `bind` does not run it, but returns a new function." Today I mostly write an arrow instead.',
          '**5. What is currying?** "One argument now, the next one later. `near(50)` is a finished test that I hand to `filter`." Do not overdo it: with three arrows in a row, nobody understands it any more.',
          '**6. What does a generator do?** "It can pause at each `yield` and goes on when somebody asks. Good for things that have no end, or that one wants piece by piece."',
          { stepper: 'gen' },
          '**7. What is an iterable?** "An object with `Symbol.iterator`. Because of it, `for…of`, the three dots and `new Set(…)` work with it." Arrays, texts, Map and Set are iterable. Ordinary objects are not.'
        ]
      },
      {
        title: 'objects, questions 8 to 11',
        body: [
          '**8. What is a prototype?** "The place where it is searched if the object itself does not have the property. Classes are built on it."',
          { figure: 'chain' },
          '**9. What is a Symbol?** "A key that exists only once. So a library can put something on my object without colliding with my names." It does not appear in JSON. But it is not private: whoever looks for it finds it.',
          '**10. What is a Proxy?** "A stand-in in front of an object that hears of every reading and writing. Vue and Immer are built on it. I would use it to check values, but rarely by hand."',
          '**11. How deep do copying and freezing go?** "One level. The three dots and `Object.freeze` leave everything below as it is. `structuredClone` copies deeply, dates included, but no functions." In the program, a bridge was added to the frozen plan.'
        ]
      },
      {
        title: 'values, questions 12 to 14',
        body: [
          '**12. `==` or `===`?** "`===` does not convert. I always use it, with one exception: `x == null` catches null and undefined in one go." That `0 == ""` is true is reason enough.',
          { figure: 'falsy' },
          '**13. `??` or `||`?** "`??` replaces only null and undefined. `||` also replaces 0, the empty text and false." With points, prices and switches, this is a real bug.',
          '**14. `null` or `undefined`?** "undefined means: nobody has said anything. null means: somebody has said that there is nothing." In JSON, a field with undefined disappears, and one with null stays. That `typeof null` is `object` is an old mistake that nobody may repair any more.'
        ]
      },
      {
        title: 'waiting, question 15',
        body: [
          '**15. `all`, `allSettled`, `race`, `any`?** "`all`: I need everybody, and one failure is enough to stop. `allSettled`: I want to know how it ended for each. `race`: the first one counts, however it ended. `any`: the first **success** counts."',
          { figure: 'four' },
          'One use each: `all` for three data sources of a page. `allSettled` for sending ten files. `race` in the past for a time limit; today there is `AbortSignal.timeout`. `any` for the quickest of several servers.',
          'And the sentence that nearly everybody forgets: "None of them **stops** the others. For that I need an AbortController."'
        ]
      },
      {
        title: 'practise it like a round',
        body: [
          'Take the drill below, a clock, and speak **aloud**. In your head, every answer is good. Half a minute for each, and no going back.',
          'Mark honestly. "Knew it, but talked for too long" counts as not yet. After the first round, five are left over, and you practise only these.',
          'On the day before, do not learn anything new. Go through the fifteen once, and find for three of them a use from your **own** work. These three will come to your mind by themselves.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'All fifteen in one breath each' },
      { table: { title: 'Cover the right side', head: ['Question', 'The core', 'A use'], rows: [['1 Map', 'any key, has a size', 'notes for each team'], ['2 Set', 'each thing once', 'what is selected'], ['3 WeakMap', 'does not keep its keys alive', 'data on DOM elements'], ['4 call, apply, bind', 'at once, as a list, later', 'handing over a method'], ['5 currying', 'one argument now, one later', 'a finished filter'], ['6 generator', 'pauses at yield', 'endless numbers, page by page'], ['7 iterable', 'has Symbol.iterator', 'own objects in for…of'], ['8 prototype', 'one box further up', 'methods of a class'], ['9 Symbol', 'a key that exists once', 'marks of a library'], ['10 Proxy', 'hears every access', 'Vue, Immer'], ['11 copy, freeze', 'one level deep', 'structuredClone for all'], ['12 ===', 'does not convert', 'always, except == null'], ['13 ??', 'only null and undefined', 'points that may be 0'], ['14 null', 'said to be empty', 'a team without a leader'], ['15 four promises', 'everybody, all ends, first, first success', 'see above']] } },
      { callout: { kind: 'staff', paras: ['Interviewers like to insert a question that is not on any list, to see what you do: "What is a WeakRef?" Say what you can deduce: "By its name, a reference that does not keep the object alive. I have never needed one, and I would first look whether a WeakMap is enough." Whoever thinks in this way has passed the question, also without knowing it.'] } }
    ],
    staffIntro: 'If you yourself ask such questions, or if you decide what your team uses, it is less about knowing and more about weighing up.',
    staffPoints: [
      { title: 'Rare tools need a reason beside them', body: [
        'A Proxy that checks points works wonderfully, until somebody searches for a bug for two hours because an ordinary line `score.owls = 3` suddenly throws an error. Generators, proxies and symbols are right inside a library, where few people read and many use. In the code of an app, I ask in the review: "Which simple version did not work?" If there is an answer, it belongs in a comment beside it.'
      ] },
      { title: 'Rounds like this measure the wrong thing', body: [
        'I have seen people who knew all fifteen and could not find a bug, and the reverse. So if you lead such a round, use it as a warm-up and not as a sieve. Ask for the use and not for the definition. And give everybody the same questions in the same order, otherwise you compare the mood and not the people. Someone who says "I would look that up" with a good idea of **where** has done well.'
      ] },
      { title: 'Know what has been added', body: [
        'The language gets something new each June. `Object.groupBy`, `toSorted`, the set methods, `Promise.withResolvers`: each of these has made a small helper function superfluous. Once a year, go through your `utils` folder with the list beside you. What the browser can do itself you do not have to test, load or explain any more. Check beforehand whether your oldest supported browser knows it.'
      ] },
      { title: 'Turn the frequent mistakes into rules', body: [
        '`||` in the place of `??` is found by a lint rule, `==` too, a lost `this` as well. If somebody in the team trips over the same thing for the second time, do not write a page in the wiki. Switch on the rule, repair the places in one go, and link the reason in the message. Then the question about the difference comes up exactly where it matters: while writing.'
      ] }
    ],
    walks: [
      { label: 'collections.js: questions 1 to 3', lang: 'js',
        code: `// 1. Map or object? Any key, in the order of adding, with a size.
const owls = { name: 'Owls' }, foxes = { name: 'Foxes' };
const points = new Map([[owls, 3], [foxes, 5]]);
console.log(1, points.get(owls), points.size, {}['toString'] === undefined, new Map().get('toString'));

// 2. Set: each thing once.
const found = new Set(['bell', 'fountain', 'bell']), all = new Set(['bell', 'fountain', 'bridge']);
console.log(2, found.size, [...all.difference(found)].join());

// 3. WeakMap: a note on an object, which does not keep it alive.
const notes = new WeakMap();
let team = { name: 'Moles' }; notes.set(team, 'started late');
console.log(3, notes.get(team), notes.has({ name: 'Moles' }), notes.size);`,
        notes: [
          '1 prints `3 2 false undefined`. An empty object already has a `toString`, a Map does not.',
          '2 prints `2 bridge`',
          '3 prints `started late false undefined`. Another object with the same name is another key.'
        ] },
      { label: 'functions.js: questions 4 to 7', lang: 'js',
        code: `// 4. call, apply, bind: who is this, and with which arguments?
function greet(greeting, end) { return \`\${greeting}, \${this.name}\${end}\`; }
const owls = { name: 'Owls' };
console.log(4, greet.call(owls, 'Hello', '!'), greet.apply(owls, ['Hello', '!']), greet.bind(owls, 'Hello')('?'));

// 5. Currying: hand over one argument now and one later.
const near = metres => distance => distance <= metres;
console.log(5, [30, 80, 12].filter(near(50)).join());

// 6. Generator: a function with a pause button.
function* clues(places) { for (const place of places) { const answer = yield \`Look at the \${place}\`; if (answer === 'stop') return 'the end'; } }
const hunt = clues(['bell', 'bridge', 'well']);
console.log(6, hunt.next().value, '|', hunt.next().value, '|', JSON.stringify(hunt.next('stop')));

// 7. Iterable: whoever has Symbol.iterator works with for...of and with three dots.
const route = { places: ['bell', 'bridge'], *[Symbol.iterator]() { yield* this.places; yield 'finish'; } };
console.log(7, [...route].join(' > '), Math.max(...new Set([3, 9, 4])));`,
        notes: [
          '4 prints `Hello, Owls! Hello, Owls! Hello, Owls?`',
          '5 prints `30,12`',
          '6 prints `Look at the bell | Look at the bridge | {"value":"the end","done":true}`',
          '7 prints `bell > bridge > finish 9`'
        ] },
      { label: 'objects.js: questions 8 to 11', lang: 'js',
        code: `// 8. Prototype: if the object does not have it, look one higher.
const rules = { teamSize: 4 }, owls = Object.create(rules); owls.name = 'Owls';
console.log(8, owls.teamSize, Object.hasOwn(owls, 'teamSize'), 'teamSize' in owls, Object.keys(owls).join());

// 9. Symbol: a key that never collides with another one.
const secret = Symbol('secret'), station = { place: 'bell', [secret]: 'under the step' };
console.log(9, JSON.stringify(station), station[secret], Symbol('a') === Symbol('a'), Symbol.for('a') === Symbol.for('a'));

// 10. Proxy: stands in front of an object and hears everything.
const seen = [], score = new Proxy({ owls: 0 }, {
  set(target, key, value) { if (!Number.isInteger(value)) throw new TypeError('whole points only'); seen.push(\`\${key}=\${value}\`); return Reflect.set(target, key, value); },
});
score.owls = 3; try { score.owls = 'three'; } catch (error) { seen.push(error.message); }
console.log(10, seen.join(' | '));

// 11. Copying and freezing: both only one level deep.
const plan = Object.freeze({ start: new Date(0), places: ['bell'] }); plan.places.push('bridge');
const copy = structuredClone(plan); copy.places.push('well');
console.log(11, plan.places.length, copy.places.length, copy.start instanceof Date, typeof JSON.parse(JSON.stringify(plan)).start, Object.isFrozen(copy));`,
        notes: [
          '8 prints `4 false true name`',
          '9 prints `{"place":"bell"} under the step false true`',
          '10 prints `owls=3 | whole points only`',
          '11 prints `2 3 true string false`. The copy of a frozen object is not frozen, and JSON makes a text out of the date.'
        ] },
      { label: 'values.js: questions 12 to 15', lang: 'js',
        code: `// 12. == and ===: the double one converts, the triple one does not.
console.log(12, 0 == '', 0 === '', null == undefined, null == 0, Object.is(NaN, NaN));

// 13. ?? and ||: only null and undefined, or everything that is "false".
const points = 0, name = '';
console.log(13, points || 10, points ?? 10, JSON.stringify(name || 'nameless'), JSON.stringify(name ?? 'nameless'));

// 14. null, undefined, and not there at all.
const team = { name: 'Owls', leader: null };
console.log(14, team.leader, team.colour, 'colour' in team, typeof null, team.leader?.name, JSON.stringify({ a: undefined, b: null }));

// 15. Four ways of waiting for several promises.
const after = (ms, value, ok = true) => new Promise((done, fail) => setTimeout(ok ? done : fail, ms, value));
const three = () => [after(10, 'Moles: lost', false), after(20, 'Owls'), after(30, 'Foxes')];
const say = p => p.then(v => 'got ' + JSON.stringify(v), e => 'failed: ' + (e.message ?? e));
console.log(15, 'all        ', await say(Promise.all(three())));
console.log(15, 'allSettled ', await say(Promise.allSettled(three()).then(r => r.map(x => x.status[0]).join(''))));
console.log(15, 'race       ', await say(Promise.race(three())));
console.log(15, 'any        ', await say(Promise.any(three())));
console.log(15, 'any, none  ', await say(Promise.any([after(1, 'x', false)])));`,
        notes: [
          '12 prints `true false true false true`, 13 prints `10 0 "nameless" ""`',
          '14 prints `null undefined false object undefined {"b":null}`',
          '15: `all` and `race` fail with "Moles: lost", `allSettled` gives `rff`, `any` gives "Owls". And if nobody arrives: "All promises were rejected".'
        ] },
      { label: 'weak.js: does the WeakMap really let go?', lang: 'js',
        code: `// Does a WeakMap really let go? 300 teams, each with a big note.
const mb = () => { gc(); return Math.round(process.memoryUsage().heapUsed / 1e6); }, start = mb();
const pause = () => new Promise(r => setTimeout(r, 20));
for (const Kind of [Map, WeakMap]) {
  const notes = new Kind();
  for (let i = 0; i < 300; i++) notes.set({ team: i }, new Array(50_000).fill(i));
  await pause(); console.log(Kind.name.padEnd(8), mb() - start, 'MB kept, although nobody has the teams any more'); notes.set({}, 1);
}`,
        notes: [
          'Start it with `node --expose-gc weak.js`. It printed 120 MB for the Map and 0 MB for the WeakMap.',
          'The last line with `notes.set` makes sure that the collection itself is still needed. Otherwise the engine might tidy up all of it, and the comparison would be unfair.'
        ] }
    ],
    demos: [
      {
        title: 'The drill: fifteen questions, thirty seconds each',
        intro: 'Read, answer aloud, turn over, and mark honestly. Whatever is marked "not yet" comes back until it sits.',
        markup: `<div class="demo-controls"><button type="button" class="rf-turn">Turn over</button><button type="button" class="rf-yes">Knew it</button><button type="button" class="rf-no">Not yet</button><button type="button" class="rf-again">Start again</button></div>
          <div class="demo-stage"><p><b class="rf-q"></b></p><p class="rf-a"></p><p>Time: <span class="rf-time">0</span> s</p></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-q{font-size:1.1em}.rf-a{min-height:4.5em;border-left:4px solid #60a5fa;padding-left:12px}:root[data-theme="light"] .rf-a{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Map or object?', 'Object: a record with known fields. Map: a collection with any key and a size. I use it when objects are the keys.'], ['What is a Set for?', 'Each thing is there once, and asking is quick. For duplicates, and for what is selected.'], ['What is a WeakMap?', 'Notes on objects that do not keep them alive. So no size and no loop. For data on DOM elements.'], ['call, apply, bind?', 'All set this. call at once, apply at once with a list, bind returns a new function.'], ['What is currying?', 'One argument now, the next one later: near(50) is a finished test for filter.'], ['What does a generator do?', 'It pauses at yield and goes on with next. For endless things or piece by piece.'], ['What is an iterable?', 'It has Symbol.iterator, so for…of and the three dots work with it. Ordinary objects do not have it.'], ['What is a prototype?', 'The place where it is searched next if the object itself does not have a property. Classes are built on it.'], ['What is a Symbol?', 'A key that exists only once and collides with nothing. Not private, and not in JSON.'], ['What is a Proxy?', 'A stand-in that hears every reading and writing. Vue and Immer are built on it.'], ['How deep do copying and freezing go?', 'One level. structuredClone copies deeply, but no functions.'], ['== or ===?', '=== does not convert. I always use it, except for x == null.'], ['?? or ||?', '?? replaces only null and undefined. || also replaces 0, the empty text and false.'], ['null or undefined?', 'undefined: nobody said anything. null: it was said to be empty. In JSON only null stays.'], ['all, allSettled, race, any?', 'Everybody or fail; all endings; the first however it ends; the first success. None of them stops the others.']];
          let open, sure, tries, turned, start, clock;
          const time = () => G.put($('.rf-time'), String(Math.round((Date.now() - start) / 1000)));
          function show(t) { clearInterval(clock); turned = false; if (!open.length) { G.put($('.rf-q'), 'Finished.'); G.put($('.rf-a'), 'All fifteen sit. Tomorrow once more, without the cards.'); G.put($('.rf-read'), (t || '') + 'It took ' + tries + ' tries for 15 questions.'); return; } G.put($('.rf-q'), Q[open[0]][0]); G.put($('.rf-a'), 'Say it aloud first.'); start = Date.now(); time(); clock = setInterval(() => { if (!root.isConnected) clearInterval(clock); else time(); }, 1000); G.put($('.rf-read'), (t || '') + sure + ' sit, ' + open.length + ' to go.'); }
          const reset = () => { open = Q.map((_, i) => i); sure = 0; tries = 0; show(); };
          function mark(good) { if (!open.length) return; if (!turned) { G.put($('.rf-read'), 'First turn it over and compare.'); return; } const s = Math.round((Date.now() - start) / 1000), n = open.shift(); tries++; if (good) sure++; else open.push(n); show(good ? (s > 30 ? 'Right, but ' + s + ' seconds. Try it shorter. ' : '') : 'It comes back later. '); }
          $('.rf-turn').addEventListener('click', () => { if (!open.length || turned) return; turned = true; clearInterval(clock); time(); G.put($('.rf-a'), Q[open[0]][1]); G.put($('.rf-read'), 'Did you have the core, and a use for it?'); });
          $('.rf-yes').addEventListener('click', () => mark(true)); $('.rf-no').addEventListener('click', () => mark(false)); $('.rf-again').addEventListener('click', reset); reset();
        },
        read: 'The clock never stops you. It only shows how long you talked before you turned the card over.'
      },
      {
        title: 'Three teams, four ways of waiting',
        intro: 'Set when each team arrives and whether it gets lost. The demo works out what each of the four gives, and when.',
        markup: `<div class="demo-stage"><div class="pr-rows"></div><ul class="pr-out"></ul></div><p class="demo-readout pr-read" aria-live="polite"></p>`,
        css: '.pr-rows{display:grid;gap:6px}.pr-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.pr-row b{min-width:4em}.pr-out{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px}.pr-out li{border-left:5px solid #34d399;padding-left:10px}.pr-out li.pr-bad{border-color:#f87171}:root[data-theme="light"] .pr-out li{border-color:#047857}:root[data-theme="light"] .pr-out li.pr-bad{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const teams = [['Moles', 10, false], ['Owls', 20, true], ['Foxes', 30, true]].map(([name, ms, ok]) => { const t = G.el('input', { type: 'range', min: '5', max: '60', step: '5', value: String(ms), 'aria-label': name + ', minutes' }), c = G.el('input', { type: 'checkbox' }), out = G.el('span', {}); c.checked = !ok; t.addEventListener('input', draw); c.addEventListener('change', draw); return { name, t, c, out, row: G.el('div', { class: 'pr-row' }, G.el('b', {}, name), t, out, G.el('label', {}, c, ' gets lost')) }; });
          function draw() {
            const list = teams.map(x => ({ name: x.name, ms: +x.t.value, ok: !x.c.checked })); teams.forEach((x, i) => G.put(x.out, list[i].ms + ' min'));
            const by = [...list].sort((a, b) => a.ms - b.ms), last = by.at(-1), lost = by.find(x => !x.ok), won = by.find(x => x.ok), first = by[0];
            const rows = [['all', !lost, lost ? 'fails after ' + lost.ms + ': ' + lost.name + ' lost' : 'after ' + last.ms + ': all three, in the order Moles, Owls, Foxes'], ['allSettled', true, 'after ' + last.ms + ': ' + list.map(x => x.name + ' ' + (x.ok ? 'there' : 'lost')).join(', ')], ['race', first.ok, (first.ok ? 'after ' : 'fails after ') + first.ms + ': ' + first.name + (first.ok ? '' : ' lost')], ['any', !!won, won ? 'after ' + won.ms + ': ' + won.name : 'fails after ' + last.ms + ': all promises were rejected']];
            G.put($('.pr-out'), ...rows.map(([n, ok, t]) => G.el('li', { class: ok ? '' : 'pr-bad' }, G.el('b', {}, n), ' ' + t)));
            G.put($('.pr-read'), first.ok ? 'The first one is a success, so race and any agree.' : won ? 'race and any differ, because the first one failed.' : 'Nobody arrives. Only allSettled gives a list without failing.');
          }
          G.put($('.pr-rows'), ...teams.map(t => t.row)); draw();
        },
        read: 'Look for a setting in which race fails and any succeeds. Then let everybody get lost.'
      }
    ],
    mistakes: [
      { wrong: 'Talking for three minutes about closures.', right: 'Two sentences, and then stop.' },
      { wrong: '"A WeakMap is a smaller Map."', right: 'It does not keep its keys alive.' },
      { wrong: '"Generators run in the background."', right: 'They stand still until somebody calls next.' },
      { wrong: '"Symbols are private."', right: 'They do not collide. `#field` is private.' },
      { wrong: '"bind calls the function."', right: 'It returns a new one.' },
      { wrong: '"race stops the slower ones."', right: 'They go on. Only an AbortController stops them.' },
      { wrong: 'points || 10', right: 'points ?? 10' }
    ],
    say: [
      'A WeakMap holds notes on objects without keeping them alive. I would use it for data on DOM elements.',
      'A generator pauses at each yield and goes on when I call next. Good for things without an end.',
      'The double question mark replaces only null and undefined. The double bar also replaces zero and the empty text.',
      'all needs everybody, allSettled wants all the endings, race takes the first, any takes the first success. None of them stops the others.'
    ],
    follow: [
      ['When would you really take a Proxy?', 'If I write a tool for others and want to hear of accesses that I cannot foresee, for example to notice which fields a component reads. In an app I would rather take a function `setPoints(team, n)`. It does the same, one can search for it, and nobody is surprised that an assignment throws an error. In addition each access through a proxy costs a little more, and in the debugger one sees the stand-in and not the thing itself.'],
      ['What does structuredClone not copy?', 'Functions and DOM elements throw an error. With an instance of a class, the data arrives, but the methods are gone, because the prototype is not taken along. Getters become ordinary values. It can do dates, Map, Set, typed arrays and even circles. For a small change in one place, I do not take it, but spread along the path, because otherwise everything is new and React draws all of it.'],
      ['Where does one meet generators in everyday life?', 'Rarely directly. They are inside redux-saga, and `async function*` is pleasant for streams: one writes `for await (const part of stream)` and does not care when the parts come. I have used a generator to go through a paged API: page by page, and the caller breaks off when it is enough. The beauty of it is that the loop stands in the caller, and the loading in the generator.'],
      ['Why is typeof null "object"?', 'It is a mistake from the first version in 1995. Values were stored with a small mark for their type, objects had the mark 0, and null consisted only of zeros. A repair was suggested later and refused, because too many pages rely on it. For me this is a good example of how a mistake in a public interface becomes a promise. In code I simply ask x === null.'],
      ['What is the difference between Object.freeze and const?', 'const concerns the name: it cannot be given another value. What it points to can still be changed. Object.freeze concerns the object: its fields are fixed, but only on the top level. Together they look like a constant, but `plan.places.push("bridge")` still works, as the program shows. In TypeScript, `as const` and readonly are often enough, because then one notices it while writing, and nothing has to be frozen at runtime.']
    ],
    quiz: [
      ['Why does a WeakMap have no size?', 'Because nobody can say which keys the engine has already tidied up.'],
      ['What does calling a generator function do?', 'It returns a generator. No line of the function has run yet.'],
      ['points is 0. What do points || 10 and points ?? 10 give?', '10 and 0.'],
      ['Object.hasOwn(owls, "teamSize") is false, but owls.teamSize is 4. Why?', 'The value comes from the prototype.'],
      ['The first of three promises fails, the second succeeds. race and any?', 'race fails, any gives the second.'],
      ['What happens with a Date in JSON.parse(JSON.stringify(x))?', 'It becomes a text. structuredClone keeps it.'],
      ['What is the shape of a good short answer?', 'The core, one use, and then stop.']
    ],
    takeaways: [
      'Core, use, silence.',
      'WeakMap does not hold on.',
      'Generators stand still.',
      'bind returns, call runs.',
      'Symbols are unique, not private.',
      'Copying goes one level deep.',
      '?? for zero, always.',
      'None of the four stops the others.'
    ],
    related: ['js-output-prediction', 'react-rapid-fire', 'promise-combinators', 'shallow-deep-copy', 'prototypes-classes'],
    staff: [
      'A reason beside each rare tool.',
      'Use the round to warm up, not to sieve.',
      'Once a year, tidy up the utils folder.',
      'The second stumble becomes a lint rule.'
    ],
    sources: [
      ['MDN: WeakMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap'],
      ['MDN: Generator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator'],
      ['MDN: Proxy', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy'],
      ['MDN: Nullish coalescing operator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing'],
      ['MDN: Promise', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise'],
      ['MDN: Set, composition methods', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set']
    ],
    portal: {
      good: [
        'Shape of an answer: the core (with the difference), one use, stop. Map any key + size; Set once each (union/difference); WeakMap does not keep keys alive (no size, no loop); bind returns, call/apply run; generator stands still at yield; iterable = Symbol.iterator; prototype = one box up; Symbol unique, not private; Proxy hears every access.',
        '{...x} and freeze go one level, structuredClone deep (no functions). === always, x == null as the exception; ?? only null/undefined, || also 0 and "". all: everybody; allSettled: every ending; race: first ending; any: first success; none stops the others.'
      ],
      code: { lang: 'js', tags: ['javascript', 'language'], src: "const notes = new WeakMap(); notes.set(team, 'late');        // gone when team is gone\nconst found = new Set(['bell', 'bell']), all = new Set(['bell', 'bridge']);\n[...all.difference(found)];                                   // ['bridge']\n\nfunction* clues(places) { for (const p of places) { const a = yield p; if (a === 'stop') return 'the end'; } }\nconst hunt = clues(['bell', 'bridge']); hunt.next().value;    // 'bell', then it stands still\n\nconst route = { places: ['bell'], *[Symbol.iterator]() { yield* this.places; yield 'finish'; } };  // [...route]\n\ngreet.call(owls, 'Hi', '!'); greet.apply(owls, ['Hi', '!']); const later = greet.bind(owls, 'Hi');\nconst near = max => d => d <= max;                            // distances.filter(near(50))\n\nconst score = new Proxy({}, { set(t, k, v) { if (!Number.isInteger(v)) throw new TypeError('whole points only'); return Reflect.set(t, k, v); } });\n\n0 || 10;  /* 10 */   0 ?? 10;  /* 0 */   x == null;           // null or undefined\n\nawait Promise.all(ps);         // everybody, or the first failure\nawait Promise.allSettled(ps);  // [{ status, value | reason }]\nawait Promise.race(ps);        // the first ending\nawait Promise.any(ps);         // the first success, else AggregateError" }
    }
  });
})();
