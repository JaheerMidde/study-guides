(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('optional-chaining-edge-cases', {
    schema: 3,
    id: 'optional-chaining-edge-cases',
    track: 'js',
    order: 23,
    level: 'Hard',
    title: 'Optional chaining edge cases: short-circuit scope, this, side effects, and transpiler divergence',
    concepts: ['javascript', 'optional-chaining', 'this', 'edge-cases'],
    verified: '2026-12-29',
    goal: 'After this guide you can say exactly what `?.` checks, what it skips, and where it does not help, even with brackets, `this` and old browsers.',
    ask: ['Can the value be `null`, or can it also have a **wrong type**?', 'Is it optional **on purpose**, or is something broken then?', 'Does the code get compiled for old browsers?', 'Is anything done inside the brackets of the call?'],
    plain: 'Everybody uses `user?.address?.city`. Then the interviewer asks: "And what happens with `user?.address.city`? With `(user?.address).city`? Does `count()` run in `user?.save(count())`?" Behind all of these is one simple rule.',
    start: {
      know: 'You have used `?.`, and you know that reading from `undefined` throws an error.',
      need: '`?.` checks **one** thing: what stands directly before it. If that is missing, the **rest of the chain** is skipped. From these two sentences you can work out everything else.'
    },
    words: [
      ['Optional chaining', 'The operator `?.`.'], ['Nullish', '`null` or `undefined`. Nothing else.'], ['Short-circuit', 'Stop early and skip the rest.'], ['Optional chain', 'Everything from the `?.` up to the end of the chain.'], ['Side effect', 'Code that changes something, such as `count++`.'], ['Receiver', 'The object before the dot. It becomes `this`.'], ['Nullish coalescing', '`a ?? b`: take b if a is missing.'], ['Transpiler', 'Rewrites new code for old browsers.'], ['Boundary validation', 'Checking data once, where they come in.'],
      ['TypeError', 'The error for a value of the wrong type, for example calling something that is no function.']
    ],
    big: [
      { figure: 'chain' },
      { table: { title: 'Three forms', head: ['Form', 'Meaning'], rows: [['`a?.b`', 'read the property, if `a` exists'], ['`a?.[key]`', 'the same with a calculated name'], ['`f?.(x)`', 'call it, if `f` exists']] } },
      { ordered: ['What exactly is checked?', 'How far is skipped?', 'What do round brackets do?', 'What about `this`?', 'What is forbidden?', 'When is `?.` a bad sign?'] }
    ],
    lesson: [
      {
        title: 'Only null and undefined',
        body: [
          { word: ['Optional chaining', '`a?.b` means: if `a` is missing, the result is `undefined`. Otherwise read `b` as usual.'] },
          { word: ['Nullish', '"Missing" means `null` or `undefined`. Zero, empty text and `false` are **not** missing.'] },
          { play: { id: 'check', title: 'Try it: what counts as missing?', js: "for (const a of [null, undefined, 0, '', false]) {\n  console.log(JSON.stringify(a) ?? 'undefined', '->', a?.toString());\n}\n\nconst save = 'not a function';\ntry { save?.(); } catch (error) { console.log(error.message); }", task: 'The last line throws, in spite of `?.`. What would you have to check instead?' } },
          'So `f?.()` protects only if `f` is missing. If it is something wrong, for example a text, it throws. For data from outside, `typeof f === \'function\'` is the right check.',
          { think: { q: 'What is the difference between `a?.b` and `a && a.b`?', a: 'With `a = 0`, `a && a.b` gives 0. `a?.b` reads the property and gives `undefined`. `&&` stops at everything falsy, `?.` only when something is missing.' } },
          { word: ['TypeError', 'The value exists, but it cannot do what you want. `save?.()` with a text gives: `save is not a function`.'] },
          { table: { title: 'What the optional call protects against', head: ['`f` is', '`f?.()` gives'], rows: [['`undefined` or `null`', '`undefined`, no error'], ['a function', 'its result'], ["`'text'`, `5`, `{}` or `false`", '**TypeError**'], ['a function that throws', 'its error. `?.` is not a `try`.']] } },
          'The last row is often forgotten. `onSave?.()` only asks whether `onSave` is there. If there is an error **inside** it, you get it as usual.',
          'The same is true one level deeper: `user.save?.()` fails if `user` is missing, because only `save` is checked. And `user?.save()` fails if `save` is missing. If both may be missing, you need two: `user?.save?.()`.'
        ]
      },
      {
        title: 'The whole rest is skipped',
        body: [
          { word: ['Short-circuit', 'If the value before `?.` is missing, not only the next step is skipped but **everything** up to the end of the chain.'] },
          { word: ['Optional chain', 'So one `?.` is enough if only the first thing may be missing:'] },
          { lines: { title: 'user is null', lang: 'js', rows: [
            ['user?.address.city', '`undefined`. `.address` and `.city` are never looked at.'],
            ['user?.address.city.toUpperCase()', '`undefined`, too.'],
            ['user.address?.city', 'Error: `user` itself is missing, and nobody checks it.']
          ] } },
          'But be careful the other way round. If `user` exists and `address` is missing, then `user?.address.city` throws. `?.` has checked `user`, and nothing else.',
          { demo: 0 },
          { think: { q: 'Should you write `?.` everywhere, to be on the safe side?', a: 'No. Then a real mistake becomes a silent `undefined` that shows up much later somewhere else. Write it only where something **may** be missing.' } }
        ]
      },
      {
        title: 'Side effects are skipped as well',
        body: [
          { word: ['Side effect', 'The brackets of a call belong to the chain. If it is skipped, the code in them does not run either:'] },
          { play: { id: 'args', title: 'Try it: does it count?', js: "let views = 0;\nlet tracker = null;\n\ntracker?.send('view', ++views);\nconsole.log('without tracker:', views);\n\ntracker = { send() {} };\ntracker?.send('view', ++views);\nconsole.log('with tracker:', views);\n\nlet i = 0;\nconst list = null;\nlist?.[++i];\nconsole.log('i is', i);", task: 'The views should always be counted. Repair it.' } },
          'Often this is practical: an expensive calculation in the brackets is saved. But counting and logging belong on a line of their own.',
          { think: { q: 'How do you repair it?', a: 'First `views++`, then `tracker?.send(\'view\', views)`. Now the counting does not depend on the tracker.' } }
        ]
      },
      {
        title: 'Round brackets end the chain',
        body: [
          'A chain goes as far as it is written in one piece. A closing bracket ends it:',
          { stepper: 'brackets' },
          { play: { id: 'paren', title: 'Try it: with and without', js: "const user = null;\nconst attempt = f => { try { return f(); } catch (e) { return 'ERROR: ' + e.message; } };\n\nconsole.log(attempt(() => user?.address.city));\nconsole.log(attempt(() => (user?.address).city));\nconsole.log(attempt(() => (user?.address)?.city));\nconsole.log(attempt(() => user?.address.city ?? 'unknown'));", task: 'Which one of the four is what you want most of the time?' } },
          { word: ['Nullish coalescing', 'The last line shows the usual pair: `?.` gives `undefined` if something is missing, and `??` puts in a replacement.'] },
          { think: { q: 'Where does such a bracket come from in real code?', a: 'Mostly from rebuilding: someone adds `as Address` in TypeScript and needs brackets for it. Or from an intermediate variable, which has the same effect.' } }
        ]
      },
      {
        title: 'And what is this?',
        body: [
          { word: ['Receiver', 'In `obj.greet()`, `obj` becomes `this`. With `obj?.greet()` as well. And, surprisingly, also with brackets around it:'] },
          { play: { id: 'this', title: 'Try it: who keeps this?', js: "const asha = { name: 'Asha', greet() { return this === asha ? 'this is Asha' : 'this is lost'; } };\n\nconsole.log(asha?.greet());\nconsole.log((asha?.greet)());\n\nconst greet = asha?.greet;      // only the function, without its object\nconsole.log(greet?.());", task: 'Repair the last one with `bind` or an arrow function.' } },
          'So it is not `?.` that loses `this`, but putting the function in a variable. That has always been like this.',
          { table: { title: 'And if the object is missing?', head: ['Code', '`obj` is null'], rows: [['`obj?.greet()`', '`undefined`'], ['`(obj?.greet)()`', 'error: the bracket ends the chain, and `undefined` is called']] } },
          { think: { q: 'Why does `(asha?.greet)()` keep `this`?', a: 'Brackets alone change nothing about it: `(asha.greet)()` has always been the same as `asha.greet()`. The standard has kept this for `?.`.' } }
        ]
      },
      {
        title: 'Forbidden, and differently compiled',
        body: [
          'Some things are not allowed at all. The rule behind them: with `?.` one can **read** and **call**, but not write.',
          { lines: { title: 'Not possible', lang: 'js', rows: [
            ['user?.name = \'Ravi\'', 'Assigning. What should happen if there is no user?'],
            ['user?.age++', 'Also writes.'],
            ['new Shop?.()', 'Not with `new`.'],
            ['delete user?.name', 'This one is **allowed**, and does nothing if `user` is missing.']
          ] } },
          { word: ['Transpiler', 'For old browsers, tools such as SWC, esbuild or TypeScript rewrite `?.` into conditions. In rare cases the result differs from the original.'] },
          'An example: some versions of SWC lose `this` in `(a?.b)()`. So such a mistake exists only in the finished version, never while developing. Anyone who compiles for old browsers should test the **finished** files.',
          { think: { q: 'What is the simplest way to avoid such differences?', a: 'Set the target higher. All current browsers know `?.`. Then nothing is rewritten.' } }
        ]
      },
      {
        title: 'When ?. is a bad sign',
        body: [
          'Look at this line: `data?.user?.address?.city?.name`. What does it say? "I do not know what my data look like."',
          { word: ['Boundary validation', 'Better check **once**, where the data come in. After that everybody inside knows what is there:'] },
          { play: { id: 'boundary', title: 'Try it: check once', js: "function readUser(data) {\n  if (typeof data?.name !== 'string') throw new Error('Answer without a name');\n  return {\n    name: data.name,\n    city: data.address?.city ?? null,       // may be missing, so we say so\n  };\n}\n\nconst user = readUser({ name: 'Meena', address: null });\nconsole.log(user);\nconsole.log(user.name.toUpperCase());         // no question marks needed\n\ntry { readUser({}); } catch (e) { console.log(e.message); }", task: 'The name is a must, the city is not. Where can you see this in the code?' } },
          { demo: 1 },
          { think: { q: 'What is the damage if there are too many `?.`?', a: 'A real mistake shows an empty place on the page instead of an error. Nobody receives a report, and the search begins weeks later.' } }
        ]
      }
    ],
    deeper: [
      { title: '`document.all`', body: [
        'A very old object that pretends to be `undefined` with `==`. The real `?.` treats it as existing. Tools that compile to `== null` treat it as missing. Unimportant in practice, popular in questions.'
      ] },
      { title: '`eval?.()`', body: [
        '`eval(code)` sees the variables around it. `eval?.(code)` counts as an indirect call and sees only the global ones.'
      ] },
      { title: '`a?.3:0`', body: [
        'After `?.` a digit may not follow. Otherwise the old code `a?.3:0` (condition, then 0.3) would have become something else.'
      ] },
      { title: 'In TypeScript', body: [
        'With `strict`, TypeScript says where something can be missing. The lint rule `no-unnecessary-condition` shows the opposite: a `?.` that can never be needed.'
      ] }
    ],
    walk: [
      'All the rules once more in one table that calculates itself:',
      { play: { id: 'table', title: 'The whole table', js: "const attempt = f => { try { return String(f()); } catch { return 'ERROR'; } };\nconst cases = {\n  'a?.b.c':     a => a?.b.c,\n  '(a?.b).c':   a => (a?.b).c,\n  'a?.b?.c':    a => a?.b?.c,\n  'a?.b.f()':   a => a?.b.f(),\n  'a?.b.f?.()': a => a?.b.f?.(),\n};\nconst inputs = { 'null': null, '{}': {}, '{ b: {} }': { b: {} } };\n\nconsole.log('code'.padEnd(12), Object.keys(inputs).map(k => k.padEnd(10)).join(''));\nfor (const [name, f] of Object.entries(cases)) {\n  console.log(name.padEnd(12), Object.values(inputs).map(a => attempt(() => f(a)).padEnd(10)).join(''));\n}", task: 'Cover the output, say each line in advance, and then compare.' } },
      { lines: { title: 'How to read any line', lang: 'text', rows: [
        ['1. Where is the ?.', 'Only what stands directly before it is checked.'],
        ['2. How far does the chain go?', 'Up to the next closing bracket around it, or up to the end.'],
        ['3. Missing?', 'Then `undefined`, and nothing up to the end of the chain runs.'],
        ['4. Not missing?', 'Then everything goes on as if a normal dot stood there.']
      ] } },
      'And what a tool makes out of it for old browsers:',
      { code: { label: 'compiled', lang: 'js', src: "// original\nuser?.address.city;\n\n// for old browsers\nuser === null || user === void 0 ? void 0 : user.address.city;" } }
    ],
    mistakes: [
      { wrong: '"`?.` skips everything that is falsy."', right: 'Only `null` and `undefined`.' },
      { wrong: '"One `?.` at the front protects the whole chain."', right: 'It checks only what stands before it.' },
      { wrong: '"`f?.()` protects against wrong types."', right: 'Only against missing ones. Otherwise check with `typeof`.' },
      { wrong: 'Counting or logging in the brackets of an optional call.', right: 'On a line of its own.' },
      { wrong: 'Question marks everywhere.', right: 'Check once, where the data come in.' }
    ],
    say: [
      '`?.` checks only what stands directly before it, and only for `null` and `undefined`. If it is missing, the whole rest of the chain is skipped, including the arguments of a call.',
      'If it is there, `?.` protects nothing further along.',
      'A closing bracket ends the chain. So `(a?.b).c` throws where `a?.b.c` gives `undefined`. `this`, on the other hand, is kept.',
      'Many question marks one after the other are a sign for me that the data should be checked once at the entrance.'
    ],
    follow: [
      ['Why are the arguments skipped?', 'They belong to the call, and the call does not take place. The same is true for `a && a.f(x())`.'],
      ['Does `?.` cost speed?', 'Practically nothing. A comparison with `null`.'],
      ['How does the compiled version avoid calculating `f()?.x` twice?', 'It puts the result into a temporary variable first: `(t = f()) === null || t === void 0 ? void 0 : t.x`.'],
      ['Is there an optional way of writing?', 'No. For this one takes an `if`. There are also `??=` and `&&=`, but they check something else.'],
      ['`onSave?.()` throws a `TypeError`. How is that possible?', 'Either `onSave` exists but is no function, or the error happens inside of it. `?.` only checks for `null` and `undefined`.']
    ],
    quiz: [
      ['`a` is null. `a?.b.c.d`?', '`undefined`. Everything is skipped.'],
      ['`a` is `{}`. `a?.b.c`?', 'An error: `b` is missing, and nobody checks it.'],
      ['`a` is null. `(a?.b).c`?', 'An error: the bracket ends the chain.'],
      ['`a` is null. Does `x()` run in `a?.f(x())`?', 'No.'],
      ['Does `(obj?.fn)()` keep `this`?', 'Yes, if `obj` exists.'],
      ['`\'text\'?.()`?', 'An error: not missing, but not a function either.'],
      ['`f` is `false`. What does `f?.()` do?', 'It throws a `TypeError`. `false` is not missing, and it is not a function.']
    ],
    takeaways: [
      'It checks only what stands before it.',
      'Missing means null or undefined.',
      'The whole rest is skipped.',
      'A bracket ends the chain.',
      'Check data once, at the entrance.',
      'An optional call checks only whether something is there, not whether it is a function.'
    ],
    figures: [
      {
        id: 'chain', viewBox: '0 0 360 160', title: 'One check, and the rest hangs on it',
        desc: 'user is checked. If missing: undefined, .address .city are skipped. Otherwise they are read normally.',
        caption: 'The yellow box is the only one that is checked.',
        svg: `${B(10, 14, 90, 46, 'f-yellow', 'user')}${T(116, 42, '?.', 'd-bold d-mid')}${B(132, 14, 100, 46, 'f-blue', '.address')}${A('M232 37 H252')}${B(256, 14, 94, 46, 'f-blue', '.city')}${A('M55 60 V96')}${T(64, 82, 'missing', 'd-dim d-small')}${B(10, 100, 110, 46, 'f-green', 'undefined')}${T(136, 122, 'address and city are', 'd-dim d-small')}${T(136, 138, 'not looked at', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'brackets', viewBox: '0 0 360 150', title: 'Where does the chain end?',
        desc: 'a?.b.c with a null: undefined. (a?.b).c with a null: a?.b is undefined, then .c throws.',
        svg: frames([['a?.b.c', 1, 'a is null. The whole line is one chain.'], ['a?.b.c', 2, 'So everything is skipped, and the result is undefined.'], ['(a?.b).c', 1, 'Now with brackets. The chain ends at the closing bracket.'], ['(a?.b).c', 2, 'The bracket gives undefined, and .c is read from it: an error.']].map(([c, n, t]) => { const p = c[0] === '('; return [t, `${T(180, 26, c, 'd-bold d-mid')}${p ? B(20, 44, 190, 44, 'f-yellow', 'a?.b', 'chain') + B(240, 44, 100, 44, n === 2 ? 'f-red' : 'f-grey', '.c', 'outside') : B(20, 44, 320, 44, 'f-yellow', 'a?.b.c', 'chain')}${n === 2 ? T(180, 124, p ? 'undefined.c is an error' : 'undefined', 'd-bold d-mid') : ''}`]; }))
      }
    ],
    demos: [
      {
        title: 'What is missing?',
        intro: 'Choose the data and the code.',
        markup: `<div class="demo-controls"><label>Data <select class="wi-d"><option value="0">user = null</option><option value="1">user = {}</option><option value="2">user = { address: {} }</option><option value="3">user = { address: { city: 'Pune' } }</option></select></label><label>Code <select class="wi-c"><option value="0">user.address.city</option><option value="1">user?.address.city</option><option value="2">user.address?.city</option><option value="3">user?.address?.city</option></select></label></div><div class="demo-stage"><b class="wi-o"></b></div><p class="demo-readout wi-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [null, {}, { address: {} }, { address: { city: 'Pune' } }]; const C = [u => u.address.city, u => u?.address.city, u => u.address?.city, u => u?.address?.city];
          function draw() { const d = +$('.wi-d').value, c = +$('.wi-c').value; let o, r; try { const v = C[c](D[d]); o = v === undefined ? 'undefined' : "'" + v + "'"; r = v ? 'Everything is there.' : 'No error, but no city either.'; } catch { o = 'TypeError'; r = d === 0 ? 'user is missing, and no ?. stands behind it.' : 'address is missing, and no ?. stands behind it.'; } G.put($('.wi-o'), o); G.put($('.wi-r'), r); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'The question mark belongs behind the thing that may be missing.'
      },
      {
        title: 'Question mark or not?',
        intro: 'Decide for each case.',
        markup: `<div class="demo-stage"><b class="qm-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Use ?.</button><button type="button" data-a="1">Check at the entrance</button><button type="button" data-a="2">Neither</button><button type="button" class="qm-n">Next</button></div><p class="demo-readout qm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Use ?.', 'Check at the entrance', 'Neither']; const Q = [['A component may receive onClose, but does not have to', 0, 'Optional on purpose: onClose?.()'], ['The answer of the server should always contain a user', 1, 'If it is missing, something is broken. That should be noticed.'], ['document.querySelector(\'.banner\') on pages with and without a banner', 0, 'It is normal that it is missing.'], ['A variable that you have set three lines above', 2, 'It is there. A question mark would only confuse the reader.']]; let at = 0;
          function draw() { G.put($('.qm-q'), Q[at][0]); G.put($('.qm-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.qm-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.qm-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: is it normal that this is missing?'
      }
    ],
    prereqs: [['this-rules', 'what decides about `this`'], ['js-objects-arrays', 'reading properties and calling methods'], ['vite-dev-vs-prod', 'why the finished version can behave differently']],
    related: ['execution-context-tdz', 'vite-dev-works-build-breaks', 'ts-branded-zod', 'equality-coercion', 'closures-loops-sibling-leak'],
    staff: [
      'Treat many question marks as a sign that nobody owns the data shape; validate at the boundary.',
      'Decide what "unknown" means in one place, and make it the safe answer.',
      'Pin compiler versions and smoke-test every built bundle, because each target is a second implementation.',
      'Review each `?.` as an `if` without an `else`: what does the screen show in the skipped case?'
    ],
    sources: [
      ['ECMAScript specification: Optional chains', 'https://tc39.es/ecma262/#sec-optional-chains'],
      ['MDN: Optional chaining (?.)', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining'],
      ['MDN: eval, direct and indirect', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval#direct_and_indirect_eval'],
      ['MDN: document.all', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/all'],
      ['Babel: assumptions (noDocumentAll)', 'https://babeljs.io/docs/assumptions#nodocumentall'],
      ['esbuild: JavaScript caveats', 'https://esbuild.github.io/content-types/#javascript-caveats'],
      ['V8 blog: Optional chaining', 'https://v8.dev/features/optional-chaining']
    ],
    portal: {
      good: ['`?.` checks only the value directly before it for `null`/`undefined`. When it fires, the whole rest of the chain is skipped, arguments included. A closing parenthesis ends the chain.', 'Calls keep `this` through `?.` and parentheses. Writing, `new` and `++` are not allowed. Compiled output can differ in rare cases, so test the finished files, and validate data once at the boundary.'],
      code: { lang: 'js', tags: ['javascript', 'optional-chaining', 'this', 'edge-cases'], src: "views++;                                     // not inside a call that ?. may skip\ntracker?.send('view', views);\nif (typeof onUpdate === 'function') onUpdate(report);   // data from outside may have a wrong type\n\nfunction readUser(data) {                     // check once, then no question marks inside\n  if (typeof data?.name !== 'string') throw new Error('Answer without a name');\n  return { name: data.name, city: data.address?.city ?? null };\n}" }
    }
  });
})();
