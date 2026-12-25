(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the value of report, what the engine does, and the view counter.
  const fr = (run, value, what, views, note, k = 'd-dim') => `${T(360, 22, 'report?.warden.call(note(++views))', 'd-mono d-mid')}${T(120, 50, run, 'd-bold d-mid')}${T(380, 50, 'what the engine does', 'd-bold d-mid')}${T(630, 50, 'views', 'd-bold d-mid')}
    ${B(12, 62, 216, 84, value[0], ...value[1])}${B(252, 62, 256, 84, what[0], ...what[1])}${B(552, 62, 156, 84, 'f-grey', [views, 'd-title'])}${T(360, 182, note, k + ' d-mid')}`;

  registerGuide('optional-chaining-edge-cases', {
    schema: 2,
    id: 'optional-chaining-edge-cases', track: 'js', order: 23, level: 'Hard',
    title: 'Optional chaining edge cases: short-circuit scope, this, side effects, and transpiler divergence',
    concepts: ['javascript', 'optional-chaining', 'this', 'edge-cases'],
    verified: '2026-12-25',
    goal: 'The trail conditions page of a mountain bike centre used `?.` everywhere, and it still crashed, counted visits wrongly, and showed "undefined" on the old kiosk at the entrance while the same code worked on phones. By the end of this guide you will be able to say exactly how far one `?.` reaches, why parentheses change the answer, when `this` survives, which side effects are skipped, which forms are syntax errors, and how three current compilers turn the same `?.` into code that behaves differently.',
    question: ['Optional chaining edge cases: short-circuit scope, this, side effects, and transpiler divergence.'],
    ask: [
      'How far does short-circuiting reach in `a?.b.c(d())`, and what changes in `(a?.b).c(d())`?',
      'Does `(obj?.greet)()` keep `this` like `obj?.greet()` does? What if `obj` is `null`?',
      'What happens to side effects such as `a?.[++i]` or `a?.fn(log())` when `a` is `null`?',
      'Where is `?.` a syntax error, and where do **transpilers** give a different answer from the engine?'
    ],
    plain: 'A question mark before a dot means "stop here quietly if there is nothing". But how much does it stop, what does it skip on the way, and does a build tool for old browsers really keep the same meaning?',
    expects: [
      'That you know `?.` checks **only** the value just before it, and only for `null` or `undefined`.',
      'That you can say how far the skip reaches and that **parentheses end** the chain.',
      'That you know a call keeps `this` through `?.` and parentheses, but not through a variable.',
      'That you expect **skipped side effects** and the syntax errors for assignment, `new` and templates.',
      'That you test the **compiled** output for old browsers, and validate data once instead of guarding everywhere.'
    ],
    words: [
      ['Optional chaining (`?.`)', 'An operator that gives `undefined` instead of an error when the value before it is `null` or `undefined`.'],
      ['Nullish', '`null` or `undefined`, and nothing else. `0`, `""` and `false` are not nullish.'],
      ['Short-circuit', 'Stopping early. When `?.` finds a nullish value, the rest of the chain is not evaluated at all.'],
      ['Optional chain', 'The run of property reads, index reads and calls that follows a `?.`, up to the end of the expression or a closing parenthesis.'],
      ['Reference', 'The specification\'s record of "property `label` of object `trail`". A call through a reference gets that object as `this`.'],
      ['Receiver', 'The object a method is called on, which becomes `this`.'],
      ['Side effect', 'A change outside the expression itself, such as `views++` or a log line.'],
      ['Direct and indirect `eval`', 'A plain `eval(code)` can read local variables. Any other way of calling it, such as `(0, eval)(code)` or `eval?.(code)`, runs the code in the global scope.'],
      ['Transpiler', 'A tool that rewrites new syntax into older syntax, for example Babel, esbuild, SWC or `tsc`.'],
      ['Target', 'The oldest language version or browser the compiled code must run in. `?.` needs Chrome 80, Firefox 74 or Safari 13.1.'],
      ['`document.all`', 'An old browser object that is truthy in no test: `typeof` gives `"undefined"` and `document.all == null` is `true`, but it is a real object.'],
      ['Assumption', 'A Babel setting that promises something about your code, so it can emit shorter output.'],
      ['Nullish coalescing (`??`)', 'Gives the right side only when the left side is nullish: `status ?? "unknown"`.'],
      ['Boundary validation', 'Checking outside data once, where it enters the app, so the rest of the code can trust its shape.']
    ],
    prereqs: [['this-rules', 'how a call decides what `this` is'], ['js-objects-arrays', 'reading properties and calling methods'], ['vite-dev-vs-prod', 'why a build can behave differently from development']],
    analogy: {
      title: 'the gate at the trail head',
      paras: [
        'A trail head has a gate with a sign: "if the trail is shut, turn back here". A rider who finds the gate closed turns round and rides none of the trail. Not the climb, not the jump, not the bridge further on. That is `?.`: one check, at one point, that skips everything after it.',
        'But the gate only checks the start. If the trail is open and the bridge halfway down has washed away, the rider finds out at the bridge. A second gate before the bridge, or a warden who walks the whole trail each morning and publishes one clear report, would help. The warden is the better fix: **check once, properly, at the start of the day**, instead of putting a gate before every jump.'
      ]
    },
    figures: [
      {
        id: 'reach', viewBox: '0 0 720 210', title: 'How far one ?. reaches',
        desc: 'The expression report?.warden.call(note(++views)) drawn as boxes. A green bracket over warden, call and the argument note(++views) says: skipped as one piece when report is null or undefined. A red arrow under call says it throws if warden is undefined. Bottom: one ?. guards only the value just before it.',
        caption: 'When `report` is nullish, the whole rest of the chain is skipped, **arguments included**. When `report` exists, each later step is unguarded.',
        svg: `${T(376, 40, 'skipped as one piece when report is null or undefined', 'd-good d-mid')}${L('M160 60 V52 H592 V60')}
          ${B(12, 70, 110, 40, 'f-blue', ['report', M])}${T(141, 96, '?.', 'd-mono d-bold d-mid')}${B(160, 70, 120, 40, 'f-grey', ['warden', M])}${T(292, 96, '.', 'd-mono d-mid')}${B(304, 70, 96, 40, 'f-grey', ['call', M])}${B(412, 70, 180, 40, 'f-grey', ['note(++views)', M])}
          ${A('M352 132 V116', '-bad')}${T(352, 150, 'throws if warden is undefined', 'd-bad d-mid')}${T(360, 194, 'one ?. guards only the value just before it', 'd-dim d-mid')}`
      },
      {
        id: 'parens', viewBox: '0 0 720 216', title: 'Parentheses end the chain',
        desc: 'Two rows, both with report equal to null. Row one, no parentheses: report?.warden.call gives undefined, because the whole chain is skipped. Row two, with parentheses: (report?.warden).call. The chain ends at the closing parenthesis, which gives undefined, and reading call from undefined throws a TypeError.',
        caption: 'A closing parenthesis **ends** the optional chain. What follows it runs on whatever the chain produced, which may be `undefined`.',
        svg: `${T(20, 38, 'no parentheses', 'd-dim d-small')}${B(20, 46, 300, 42, 'f-green', ['report?.warden.call', M])}${A('M320 67 H372', '-good')}${B(380, 46, 320, 42, 'f-green', ['undefined: all of it skipped'])}
          ${T(20, 122, 'parentheses end the chain at )', 'd-dim d-small')}${B(20, 130, 300, 42, 'f-red', ['(report?.warden).call', M])}${A('M320 151 H372', '-bad')}${B(380, 130, 320, 42, 'f-red', ['TypeError: reading \'call\''])}
          ${T(360, 204, 'report is null in both rows', 'd-dim d-mid')}`
      },
      {
        id: 'thisref', viewBox: '0 0 720 250', title: 'When a call keeps this',
        desc: 'Five calls of trail.label. trail.label(), trail?.label(), (trail?.label)() and trail.label?.() all keep this as trail. const f = trail?.label followed by f() loses it: this is undefined in strict code.',
        caption: 'A call keeps `this` as long as it calls the **reference**, through `?.` and parentheses alike. A variable holds only the function.',
        svg: `${T(16, 24, 'call', 'd-dim')}${T(565, 24, 'this inside label()', 'd-dim d-mid')}
          ${[['trail.label()', 'trail', 'f-green'], ['trail?.label()', 'trail', 'f-green'], ['(trail?.label)()', 'trail', 'f-green'], ['trail.label?.()', 'trail', 'f-green'], ['const f = trail?.label; f()', 'undefined', 'f-red']]
            .map(([e, t, k], i) => `${T(16, 62 + i * 42, e, 'd-mono')}${B(430, 40 + i * 42, 270, 34, k, [t, M])}`).join('')}`
      },
      {
        id: 'compilers', viewBox: '0 0 720 250', title: 'Same source, compiled for Chrome 79',
        desc: 'A grid of three cases by six columns: native, Babel, Babel with noDocumentAll, esbuild, SWC and tsc. Case one, (trail?.label)(): every column gives Blue loop except SWC, which gives undefined. Case two, the scope eval?.() runs in: every column says global except tsc, which says local. Case three, all?.tag on an object like document.all: native, Babel, SWC and tsc give kiosk; Babel with noDocumentAll and esbuild give undefined.',
        caption: 'Measured with Babel 8.1.9, esbuild 0.28.2, SWC 1.16.32 and TypeScript 7.1.2. **Three cases, three different tools out of line with the engine.**',
        svg: `${['native', 'Babel', 'Babel*', 'esbuild', 'SWC', 'tsc'].map((h, j) => T(206 + j * 86, 30, h, 'd-dim d-small d-mid')).join('')}
          ${[['(trail?.label)()', ['Blue loop', 'Blue loop', 'Blue loop', 'Blue loop', 'undefined', 'Blue loop'], 4], ['eval?.()', ['global', 'global', 'global', 'global', 'global', 'local'], 5], ['all?.tag', ['kiosk', 'kiosk', 'undefined', 'undefined', 'kiosk', 'kiosk'], [2, 3]]]
            .map(([c, cells, bad], i) => `${T(12, 72 + i * 56, c, 'd-mono d-small')}${cells.map((v, j) => B(166 + j * 86, 50 + i * 56, 80, 36, [].concat(bad).includes(j) ? 'f-red' : 'f-green', [v, R])).join('')}`).join('')}
          ${T(12, 230, '* Babel with the noDocumentAll assumption. Target: Chrome 79 or ES2019, which has no ?.', 'd-dim d-small')}`
      },
      {
        id: 'boundary', viewBox: '0 0 720 220', title: 'Guard everywhere, or check once',
        desc: 'Two rows. Top: the feed goes straight into components that use report?.trails?.[0]?.status, and the screen shows undefined. Bottom: the feed goes into readReport, which checks it once; a report with a fixed shape goes to a UI that trusts it.',
        caption: '`?.` makes a missing value quiet, not correct. **Check the shape once at the edge** and decide there what "unknown" means.',
        svg: `${T(12, 30, '?. in every component', 'd-dim d-small')}${B(12, 40, 120, 46, 'f-grey', ['feed'])}${A('M132 63 H164')}${B(172, 40, 300, 46, 'f-red', ['report?.trails?.[0]?.status', M])}${A('M472 63 H504', '-bad')}${B(512, 40, 196, 46, 'f-red', ['"undefined" on screen'])}
          ${T(12, 120, 'check once at the edge', 'd-dim d-small')}${B(12, 130, 120, 46, 'f-grey', ['feed'])}${A('M132 153 H164')}${B(172, 130, 150, 46, 'f-green', ['readReport()', M])}${A('M322 153 H354', '-good')}${B(362, 130, 150, 46, 'f-green', ['fixed shape'])}${A('M512 153 H544', '-good')}${B(552, 130, 156, 46, 'f-green', ['UI trusts it'])}
          ${T(360, 208, 'an unknown status becomes closed, on purpose, in one place', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'chain', viewBox: '0 0 720 200', title: 'One expression, two runs',
      desc: 'Seven frames evaluating report?.warden.call(note(++views)). Run 1, report is null: the engine reads report, sees null at the ?., skips warden, call and the argument, and the result is undefined; views stays 0. Run 2, report is an object whose warden is undefined: the engine goes on, reads warden, which is undefined, has no guard there, and reading call throws a TypeError before the argument runs; views still 0. Frame 7: the fix, report?.warden?.call, or a report checked once at the edge.',
      svg: `<g class="step-frame" data-caption="Step 1: run 1. The feed failed, so report is null. The engine evaluates the base first: report.">${fr('run 1', ['f-yellow', [['report = null', M]]], ['f-blue', [['read report', 'd-text']]], '0', 'evaluate the base first')}</g>
        <g class="step-frame" data-caption="Step 2: ?. sees null. It does not evaluate .warden, it does not look up .call, and it does not evaluate the argument note(++views). The rest of the chain is skipped as one piece.">${fr('run 1', ['f-yellow', [['report = null', M]]], ['f-green', [['skip .warden, .call', 'd-text'], ['and the argument', 'd-text']]], '0', 'the whole rest of the chain is skipped', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the expression is undefined. No error, and no visit counted: note(++views) never ran, so views is still 0.">${fr('run 1', ['f-yellow', [['report = null', M]]], ['f-green', [['result: undefined', 'd-text']]], '0', 'the ++ inside the argument never ran', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: run 2. The feed answered, but without a warden. report is an object, so ?. lets evaluation go on.">${fr('run 2', ['f-blue', [['report = {', M], ['warden: undefined }', M]]], ['f-blue', [['report is an object:', 'd-text'], ['go on', 'd-text']]], '0', '?. only guards report itself')}</g>
        <g class="step-frame" data-caption="Step 5: .warden gives undefined. There is no ?. after warden, so nothing guards the next step.">${fr('run 2', ['f-blue', [['report = {', M], ['warden: undefined }', M]]], ['f-yellow', [['.warden is undefined', 'd-text'], ['no guard here', S]]], '0', 'one ?. is not a guard for the whole chain', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: reading .call from undefined throws TypeError: Cannot read properties of undefined (reading 'call'). The argument is evaluated after the function is found, so it never runs either.">${fr('run 2', ['f-blue', [['report = {', M], ['warden: undefined }', M]]], ['f-red', [['TypeError:', 'd-text'], ["reading 'call'", M]]], '0', 'a crash, and still no visit counted', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the fix. Count the visit on its own line, then either guard each step that may be missing, report?.warden?.call(…), or better, check the feed once so that the code after it can trust the shape.">${fr('the fix', ['f-green', [['views++ on its own', 'd-text'], ['line', 'd-text']]], ['f-green', [['report?.warden?.call', M], ['or check once', S]]], '1', 'each missing part is decided once, on purpose', 'd-good')}</g>`
    }],
    bigPicture: [
      'Optional chaining looks like a shorter `&&`. It is more precise than that, in three ways that matter in an interview: it checks only for `null` and `undefined`; when it fires, it skips the **whole rest of the chain**, not just the next step; and calls through it keep their `this`.',
      { figure: 'reach' },
      'Each of those rules has an edge where the obvious reading is wrong. And because `?.` is new syntax, any build for older browsers rewrites it into ordinary code. That rewrite is a second implementation of the same rules, written by a different team, and it can disagree with the engine.'
    ],
    stepsIntro: ['The page is `trails.example`, the conditions page of Coldfell Trails: Blue loop open, Red ridge closed for ice, Black quarry open, and the warden, Elspeth, on duty. Kwame looks after the code. Phones load a modern build; the kiosk at the entrance runs Chrome 79, which has no `?.`, so it gets a build compiled to ES2019. All results below were run in Node 24.24.0 (V8, the engine of Chrome) and with the compilers named in step 7.'],
    steps: [
      {
        title: 'know exactly what ?. checks',
        body: [
          '`a?.b` checks one thing: is `a` `null` or `undefined`? If so, the result is `undefined`. Anything else, including `0`, `""` and `false`, goes on as a normal property read. So `views?.toFixed(1)` works when `views` is `0`, which is the point: `?.` is about missing values, not falsy ones.',
          'It does not catch other errors. `onUpdate?.()` with `onUpdate` set to `true` by a typo in a config file still throws `TypeError: onUpdate is not a function`, because `true` is not nullish. And `nope?.x` with `nope` never declared throws a `ReferenceError`: the base must exist as a name before `?.` can look at its value.'
        ]
      },
      {
        title: 'see how far one ?. reaches',
        body: [
          { stepper: 'chain' },
          'When `?.` fires, the specification skips the **entire optional chain** after it: every later `.x`, every `[x]` and every call, including the evaluation of the arguments. So `report?.warden.call(note(++views))` with a null `report` gives `undefined` and leaves `views` at `0`. Kwame\'s visit counter was stuck at zero whenever the feed failed, because the `++` lived inside the skipped call.',
          'When `?.` does not fire, it guards nothing further. `report?.warden.call(…)` with a `report` that has no `warden` throws at `.call`. Each part that may be missing needs its own `?.`, or better, a check that makes it not missing.'
        ]
      },
      {
        title: 'watch where the parentheses close',
        body: [
          { figure: 'parens' },
          'The optional chain ends at a closing parenthesis. Inside, `(report?.warden)` short-circuits to `undefined`. Outside, `.call` is a normal property read on that `undefined`, and it throws. Formatters and refactors add such parentheses, for example when someone wraps the left part to add a cast or a comment.',
          'This is the one place where `(a?.b).c` and `a?.b.c` differ. When `a` exists, both give the same value. The interview answer is short: the skip covers the chain, and a parenthesis closes the chain.'
        ]
      },
      {
        title: 'keep this when you call through ?.',
        body: [
          { figure: 'thisref' },
          'A method call gets `this` from the **reference** it calls, the pair "object `trail`, property `label`". `trail?.label()` and `trail.label?.()` keep that pair, so `this` is `trail`. Surprisingly to many people, so does `(trail?.label)()`: parentheses around a reference keep it a reference, just as `(trail.label)()` does. In Node 24 it returned `"Blue loop"`.',
          'What loses `this` is storing the function first. `const f = trail?.label; f()` calls a plain value, so `this` is `undefined` in a module, and `this.name` throws. The parentheses rule matters again in step 7, because one compiler gets it wrong.'
        ]
      },
      {
        title: 'expect skipped side effects and know the forbidden forms',
        body: [
          'Anything inside a skipped part does not run: `list?.[i++]` leaves `i` unchanged when `list` is null, and `logger?.send(buildMessage())` never builds the message. Move work that must happen out of the chain, onto its own line. `delete cache?.trail` is allowed and returns `true` when `cache` is nullish.',
          { table: { title: 'Forms that are syntax errors (messages from Node 24)', head: ['Code', 'Why it is refused', 'Message'], rows: [
            ['`a?.b = 1`', 'An optional chain is not a place to store a value', '`Invalid left-hand side in assignment`'],
            ['`a?.b++`', 'Same reason', '`Invalid left-hand side expression in postfix operation`'],
            ['`new a?.b()`', '`new` needs a constructor, not maybe one', '`Invalid optional chain from new expression`'],
            ['``a?.b`text` ``', 'A tagged template cannot follow an optional chain', '`Invalid tagged template on optional chain`'],
            ['`super?.x`', '`super` is never nullish', '`\'super\' keyword unexpected here`']
          ], note: 'And one oddity: `a?.5:1` is not optional chaining at all. A `?.` followed by a digit is read as `a ? .5 : 1`, so with `a` true it gives `0.5`.' } },
          'Do not mix `??` with `||` or `&&` without parentheses: `a?.b ?? c || d` is a `SyntaxError`, and `(a?.b ?? c) || d` is fine. `obj?.#count` works inside the class that declares `#count`.'
        ]
      },
      {
        title: 'remember that eval?.() is not eval()',
        body: [
          'Only a call written exactly as `eval(code)` is a **direct** eval, which can read the local variables around it. Any other form, including `eval?.(code)`, is an **indirect** eval and runs the code in the global scope. In Node 24, `eval?.(\'typeof secret\')` inside a function with a local `secret` gave `"undefined"`.',
          'Some code uses this on purpose, to run configuration text without letting it see local data. That makes the next step important: one of the compilers turns `eval?.()` back into a direct `eval`, so the same text **can** read the locals in the old-browser build.',
          { callout: { kind: 'warn', paras: ['Better still, do not evaluate configuration as code at all. Parse it as JSON or a small format with a fixed set of keys. An indirect `eval` still runs any code it receives with the page\'s full access.'] } }
        ]
      },
      {
        title: 'test the compiled code, not only the source',
        body: [
          { figure: 'compilers' },
          'For the kiosk, every tool rewrites `a?.b` into a null check such as `(_a = a) === null || _a === void 0 ? void 0 : _a.b`. Where the base is more than a plain name, a temporary variable makes sure a getter or a call in it runs once, and in all five tools it did.',
          'The three differences come from the edges. **SWC 1.16.32** turned `(trail?.label)()` into a call without the receiver, so the kiosk showed "undefined" where phones showed "Blue loop". **TypeScript 7.1.2** emitted `eval(\'typeof secret\')`, a direct eval, so the local was visible. **esbuild 0.28.2**, and Babel with its `noDocumentAll` assumption, test `a == null`, which is also true for `document.all`, so they skip a chain that the engine runs.',
          'None of this shows up in tests that run the source in a modern engine. Two habits catch it. Run the test suite, or at least a smoke test, against the **built** file for each target. And raise the target when you can: Chrome 80, Firefox 74 and Safari 13.1 all have `?.`, so a target that includes them ships the operator untouched and removes the whole class of bugs.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: what heavy use of `?.` says about the data, where the correct "unknown" lives, how to keep builds honest, and how to review `?.` in a pull request.',
    staffPoints: [
      { title: 'Many question marks mean nobody owns the shape', body: [
        '`report?.trails?.[0]?.status?.label` in a component means the code does not know what the feed promises. Each `?.` turns a broken promise into a silent `undefined` on screen, which is harder to notice than a crash and harder to trace.',
        { figure: 'boundary' },
        'Check the feed once where it enters the app, with a small hand-written function or a schema library, and give the rest of the code a fixed shape. Then `?.` stays for values that are optional **by design**, such as an analytics object that an ad blocker may remove.'
      ] },
      { title: 'Decide what "unknown" means, in one place', body: [
        'On a trail page, a status that cannot be read must not look like "open". The boundary function is where that decision is written down: an unknown status becomes "closed", a missing warden becomes "no warden listed". Spread across components, `?? "open"` in one place and `?? ""` in another gives three different answers to the same question.'
      ] },
      { title: 'Keep every build honest', body: [
        'Every extra target is a second implementation of the language. Pin compiler versions, run a smoke test against each built bundle, and read the release notes when you upgrade.',
        { callout: { kind: 'version', paras: ['The three differences were found on 25 December 2026 with Babel 8.1.9 and preset-env 8.1.5, esbuild 0.28.2, SWC 1.16.32 and TypeScript 7.1.2, targeting Chrome 79 or ES2019. Compilers fix bugs between releases, so run the comparison script in the code walk against the versions you use.'] } }
      ] },
      { title: 'Review question marks like any other branch', body: [
        'Each `?.` is an `if` without an `else`. In review, ask what the screen shows in the skipped case, whether anything inside the chain must run anyway, and whether TypeScript already says the value can never be missing. A `?.` on a value typed as always present is noise that hides the real optional ones.'
      ] }
    ],
    walks: [
      { label: 'trails.js: before, ?. in the wrong places', lang: 'js',
        code: `// trails.js (before): the conditions page and the kiosk share this file
let views = Number(sessionStorage.getItem('views') ?? 0);
const note = v => \`view \${v}\`;

export function showReport(report, { counter, onUpdate } = {}) {
  sessionStorage.setItem('views', String(views));

  // 1. the visit is counted inside a call that may be skipped
  report?.warden.call(note(++views));

  // 2. the parentheses end the chain: throws when an ad blocker removed counter
  (counter?.send)('view');

  // 3. onUpdate comes from a config file; "onUpdate: true" is not a function
  onUpdate?.(report);

  // 4. the first trail is assumed; an empty list shows "undefined"
  return \`\${report?.trails?.[0]?.name}: \${report?.trails?.[0]?.status}\`;
}`,
        notes: [
          'Line 1 guards only `report`. A feed without a warden throws at `.call`, and a failed feed skips the `++views` as well, so the count stops.',
          'Line 2 looks safe and is not: the closing parenthesis ends the chain, and `undefined("view")` throws. `counter?.send("view")` was meant.',
          'Line 3 stops `undefined`, not `true`. And line 4 turns every missing piece into the word "undefined" on the screen, which is how the warden learned about the bug.'
        ] },
      { label: 'edge-cases.mjs: each rule, run', lang: 'js',
        code: `// edge-cases.mjs: what ?. really does, case by case. Run: node edge-cases.mjs
const show = (name, fn) => {
  try { console.log(name.padEnd(26), JSON.stringify(fn()) ?? 'undefined'); }
  catch (e) { console.log(name.padEnd(26), \`\${e.name}: \${e.message}\`); }
};
let views = 0;
const note = v => \`view \${v}\`;
const trail = { name: 'Blue loop', label() { return this.name; } };

show('null base', () => { const report = null; return report?.warden.call(note(++views)); });
show('views after that', () => views);
show('missing middle', () => { const report = { warden: undefined }; return report?.warden.call(note(++views)); });
show('views after that', () => views);
show('parentheses', () => { const report = null; return (report?.warden).call; });
show('(trail?.label)()', () => (trail?.label)());
show('const f = trail?.label', () => { const f = trail?.label; return f(); });
show('non-function', () => { const onUpdate = true; return onUpdate?.(); });
show('delete on null', () => { const cache = null; return delete cache?.trail; });
show('eval?.() is indirect', () => { const secret = 'k3y'; return eval?.('typeof secret'); });
show('a?.5:1', () => { const a = true; return a?.5:1; });

// Output in Node 24.24.0:
// null base                  undefined
// views after that           0
// missing middle             TypeError: Cannot read properties of undefined (reading 'call')
// views after that           0
// parentheses                TypeError: Cannot read properties of undefined (reading 'call')
// (trail?.label)()           "Blue loop"
// const f = trail?.label     TypeError: Cannot read properties of undefined (reading 'name')
// non-function               TypeError: onUpdate is not a function
// delete on null             true
// eval?.() is indirect       "undefined"
// a?.5:1                     0.5`,
        notes: [
          'Both `views` lines stay at `0`: in the first run the argument was skipped by `?.`, in the second the call failed before its argument was evaluated.',
          '`(trail?.label)()` keeps `this`; storing the method in `f` loses it, and in a module `this` is then `undefined`.',
          'The last two lines are interview favourites: `eval?.()` cannot see `secret`, and `a?.5:1` is a conditional with `.5`.'
        ] },
      { label: 'compare.mjs: compile three cases for Chrome 79 and run them', lang: 'js',
        code: `// compare.mjs: compile three ?. cases for an old browser and run each output.
// Run: node --allow-natives-syntax compare.mjs   (the flag lets V8 make a document.all stand-in)
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import * as babel from '@babel/core';
import esbuild from 'esbuild';
import swc from '@swc/core';

const cases = {
  '(trail?.label)()': \`const trail = { name: 'Blue loop', label() { return this?.name; } };
    globalThis.result = (trail?.label)();\`,
  'eval?.()': \`function f() { const secret = 'k3y'; return eval?.('typeof secret'); } globalThis.result = f();\`,
  'all?.tag': \`globalThis.result = all?.tag;\`              // all behaves like document.all
};
const env = '@babel/preset-env', target = { chrome: '79' }; // Chrome 79: no ?. yet
const tools = {
  native: s => s,
  babel: s => babel.transformSync(s, { configFile: false, presets: [[env, { targets: target }]] }).code,
  'babel noDocumentAll': s => babel.transformSync(s, { configFile: false, assumptions: { noDocumentAll: true }, presets: [[env, { targets: target }]] }).code,
  esbuild: s => esbuild.transformSync(s, { target: 'es2019' }).code,
  swc: s => swc.transformSync(s, { jsc: { target: 'es2019' } }).code,
  tsc: s => {
    writeFileSync('in.js', s);
    execFileSync('npx', ['tsc', '--allowJs', '--target', 'es2019', '--outDir', 'ts-out', 'in.js']);
    return readFileSync('ts-out/in.js', 'utf8');
  }
};

const all = new vm.Script('%GetUndetectable()').runInThisContext(); // == null, but has properties
all.tag = 'kiosk';
for (const [name, src] of Object.entries(cases)) {
  const row = [];
  for (const [tool, compile] of Object.entries(tools)) {
    const sandbox = vm.createContext({ all });
    vm.runInContext(compile(src), sandbox);
    row.push(\`\${tool}: \${JSON.stringify(sandbox.result) ?? 'undefined'}\`);
  }
  console.log(name.padEnd(18), row.join(' | '));
}

// Output (Node 24.24.0; Babel 8.1.9, esbuild 0.28.2, SWC 1.16.32, TypeScript 7.1.2):
// (trail?.label)()   native: "Blue loop" | babel: "Blue loop" | babel noDocumentAll: "Blue loop" | esbuild: "Blue loop" | swc: undefined | tsc: "Blue loop"
// eval?.()           native: "undefined" | babel: "undefined" | babel noDocumentAll: "undefined" | esbuild: "undefined" | swc: "undefined" | tsc: "string"
// all?.tag           native: "kiosk" | babel: "kiosk" | babel noDocumentAll: undefined | esbuild: undefined | swc: "kiosk" | tsc: "kiosk"`,
        notes: [
          'Each case is compiled by every tool for a target without `?.`, then run in a fresh sandbox, so the outputs cannot affect each other.',
          '`%GetUndetectable()` is a V8 test hook, allowed only with `--allow-natives-syntax`. It makes an object that, like `document.all`, has `typeof` `"undefined"` and is loosely equal to `null`. It stands in for the real thing, which only exists in browsers.',
          'Read the output across each row: the native column is the specification; any other value is a difference. In the `eval` row, `tsc` reports `"string"` because its direct `eval` can see `secret`.'
        ] },
      { label: 'trails.js: after, check once and guard only what is optional', lang: 'js',
        code: `// trails.js (after): check the feed once at the edge, then trust the shape inside
export function readReport(json) {
  const list = Array.isArray(json?.trails) ? json.trails : [];
  return {
    trails: list.map(t => ({
      name: typeof t?.name === 'string' ? t.name : 'unnamed trail',
      status: t?.status === 'open' ? 'open' : 'closed'      // unknown means closed: safer
    })),
    warden: typeof json?.warden?.phone === 'string' ? json.warden : null
  };
}

export function showReport(report, { counter, log, onUpdate } = {}) {
  let views = Number(sessionStorage.getItem('views') ?? 0);
  views++;                                     // the count no longer hides inside a call
  sessionStorage.setItem('views', String(views));
  log?.(\`view \${views}\`);
  counter?.send('view');                       // the whole call is optional, this is kept
  if (typeof onUpdate === 'function') onUpdate(report);
  return report.trails.map(t => \`\${t.name}: \${t.status}\`).join(', ')
    + (report.warden ? \` (warden \${report.warden.name})\` : '');
}`,
        notes: [
          '`readReport` is the only place that uses `?.` on the feed. It decides what each missing piece becomes, and an unknown status becomes "closed".',
          'In `showReport` the counter moves out of any call, the analytics call is optional as a whole, and the config callback is checked with `typeof`.',
          'Run with a feed whose second trail said "ice" and whose third had no name, it printed `Blue loop: open, Red ridge: closed, unnamed trail: open (warden Elspeth)`; with a feed of `null` it printed an empty line instead of crashing.'
        ] }
    ],
    demos: [
      {
        title: 'Where does the skip stop?',
        intro: 'Pick an expression and a report. The demo runs the real expression in your browser and shows the result, or the error your browser throws, and whether the counter moved.',
        markup: `<div class="demo-controls"><label>Expression <select class="oc-e"></select></label><label>report is <select class="oc-r"><option value="null">null (the feed failed)</option><option value="nowarden">an object without warden</option><option value="full">a full report</option></select></label><button type="button" class="oc-run">Run it</button></div>
          <div class="demo-stage"><p><code class="oc-code"></code></p><p>Result: <strong class="oc-out"></strong></p><p>views after the run: <strong class="oc-views"></strong></p></div><p class="demo-readout oc-read" aria-live="polite"></p>`,
        css: '.oc-out.is-bad{color:#f87171}:root[data-theme="light"] .oc-out.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const reports = { null: () => null, nowarden: () => ({ warden: undefined }), full: () => ({ warden: { name: 'Elspeth', call(msg) { return 'Elspeth got ' + msg; } } }) };
          const exprs = [
            ['report?.warden.call(note(++views))', (report, c) => report?.warden.call(c.note(++c.views)), 'One ?. guards report only. When it fires, the argument is skipped too.'],
            ['report?.warden?.call(note(++views))', (report, c) => report?.warden?.call(c.note(++c.views)), 'Two guards: a missing report or a missing warden both give undefined, and the count still waits on them.'],
            ['(report?.warden).call', report => (report?.warden).call, 'The parenthesis ends the chain, so .call runs on whatever came out.'],
            ['report?.warden.name', report => report?.warden.name, 'A plain read after ?.: guarded only at report.'],
            ['report?.["war" + "den"]?.name', report => report?.['war' + 'den']?.name, 'Bracket reads chain the same way, and the key expression is skipped too when report is nullish.']
          ];
          G.put($('.oc-e'), exprs.map((e, i) => G.el('option', { value: String(i) }, e[0])));
          function run() {
            const [code, fn, why] = exprs[Number($('.oc-e').value)], c = { views: 0, note: v => 'view ' + v };
            G.put($('.oc-code'), code);
            let out, bad = false;
            try { const v = fn(reports[$('.oc-r').value](), c); out = v === undefined ? 'undefined' : typeof v === 'function' ? 'a function' : String(v); }
            catch (e) { out = e.name + ': ' + e.message; bad = true; }
            G.put($('.oc-out'), out); $('.oc-out').classList.toggle('is-bad', bad);
            G.put($('.oc-views'), String(c.views));
            G.put($('.oc-read'), why + (c.views === 0 && /views/.test(code) ? ' The ++ did not run.' : ''));
          }
          $('.oc-run').addEventListener('click', run); $('.oc-e').addEventListener('change', run); $('.oc-r').addEventListener('change', run);
          run();
        },
        read: 'With "an object without warden", the first expression throws and the second gives undefined. With null, both give undefined. The counter moves only when the full report lets the call happen.'
      },
      {
        title: 'Same source, five compilers',
        intro: 'These outputs were recorded by compiling each case for Chrome 79 with the tools named in step 7 and running the result in Node 24. The demo shows what each tool produced; it does not compile anything itself.',
        markup: `<div class="demo-controls"><label>Case <select class="cc-case"><option value="0">(trail?.label)()</option><option value="1">eval?.() inside a function</option><option value="2">all?.tag, all like document.all</option></select></label><label>Tool <select class="cc-tool"><option value="0">native (no compiler)</option><option value="1">Babel 8.1.9</option><option value="2">Babel, noDocumentAll</option><option value="3">esbuild 0.28.2</option><option value="4">SWC 1.16.32</option><option value="5">TypeScript 7.1.2</option></select></label></div>
          <div class="demo-stage"><p>Compiled code (shortened):</p><p><code class="cc-code"></code></p><p>Result: <strong class="cc-out"></strong></p></div><p class="demo-readout cc-read" aria-live="polite"></p>`,
        css: '.cc-out.is-bad{color:#f87171}.cc-out.is-good{color:#4ade80}:root[data-theme="light"] .cc-out.is-bad{color:#b91c1c}:root[data-theme="light"] .cc-out.is-good{color:#15803d}.cc-code{word-break:break-word}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const strict = (v, b) => '(' + v + ' === null || ' + v + ' === void 0 ? void 0 : ' + b + ')';
          const loose = (v, b) => '(' + v + ' == null ? void 0 : ' + b + ')';
          const data = [
            { want: '"Blue loop"', rows: [['(trail?.label)()', '"Blue loop"'], [strict('trail', 'trail.label.bind(trail)') + '()', '"Blue loop"'], [loose('trail', 'trail.label.bind(trail)') + '()', '"Blue loop"'], [loose('trail', 'trail.label') + '.call(trail)', '"Blue loop"'], [strict('trail', 'trail.label') + '()', 'undefined'], [strict('trail', 'trail.label') + '.call(trail)', '"Blue loop"']] },
            { want: '"undefined"', rows: [['eval?.(\'typeof secret\')', '"undefined"'], [strict('eval', '(0, eval)(\'typeof secret\')'), '"undefined"'], [loose('eval', '(0, eval)(\'typeof secret\')'), '"undefined"'], [loose('eval', '(0, eval)("typeof secret")'), '"undefined"'], [strict('eval', '(0, eval)(\'typeof secret\')'), '"undefined"'], [strict('eval', 'eval(\'typeof secret\')'), '"string"']] },
            { want: '"kiosk"', rows: [['all?.tag', '"kiosk"'], [strict('_all = all', '_all.tag'), '"kiosk"'], [loose('_all = all', '_all.tag'), 'undefined'], [loose('_a = all', '_a.tag'), 'undefined'], [strict('_all = all', '_all.tag'), '"kiosk"'], [strict('_a = all', '_a.tag'), '"kiosk"']] }
          ];
          const why = [
            'Without .call(trail) or .bind(trail), the function is called as a plain value, so this is lost. The engine keeps the reference through the parentheses.',
            'eval(...) written plainly is a direct eval and can read secret. (0, eval)(...) keeps it indirect, as eval?.() is.',
            '== null is true for null, undefined and document.all. The engine only skips for null and undefined.'
          ];
          function show() {
            const c = data[Number($('.cc-case').value)], [code, out] = c.rows[Number($('.cc-tool').value)], same = out === c.want;
            G.put($('.cc-code'), code); G.put($('.cc-out'), out);
            $('.cc-out').classList.toggle('is-bad', !same); $('.cc-out').classList.toggle('is-good', same);
            G.put($('.cc-read'), same ? 'Same as the engine.' : 'Different from the engine, which gives ' + c.want + '. ' + why[Number($('.cc-case').value)]);
          }
          $('.cc-case').addEventListener('change', show); $('.cc-tool').addEventListener('change', show);
          show();
        },
        read: 'Go through each case with SWC, TypeScript and esbuild. Each tool is wrong in exactly one case, and right in the other two, so no single test catches all three.'
      }
    ],
    mistakes: [
      { wrong: '`?.` skips falsy values like `0` and `""`.', right: 'It checks only for `null` and `undefined`. `views?.toFixed(1)` runs normally when `views` is `0`.' },
      { wrong: 'One `?.` at the start makes the whole chain safe.', right: 'It guards only the value before it. When that value exists, every later step can still throw.' },
      { wrong: '`(a?.b).c` is the same as `a?.b.c`.', right: 'Not when `a` is nullish: the parenthesis ends the chain, and `.c` is read from `undefined`.' },
      { wrong: '`(obj?.fn)()` loses `this`.', right: 'It keeps it, like `(obj.fn)()`. Storing the function in a variable first is what loses it.' },
      { wrong: '`fn?.()` ignores anything that is not a function.', right: 'It ignores only nullish values. `true?.()` or `"abc"?.()` still throw; check with `typeof` for data from outside.' },
      { wrong: 'The arguments of a skipped call still run.', right: 'They are part of the chain and are skipped too. Move counters and logging onto their own line.' },
      { wrong: 'Compiled `?.` behaves exactly like native `?.`.', right: 'In current versions SWC drops `this` in `(a?.b)()`, `tsc` makes `eval?.()` direct, and esbuild treats `document.all` as nullish. Test the built file.' }
    ],
    say: [
      'Optional chaining checks only for null and undefined. When the value before ?. is nullish, the whole rest of the optional chain is skipped, including later property reads, calls and the evaluation of their arguments, so a side effect inside an argument does not run. When the value is not nullish, ?. guards nothing further along the chain.',
      'A closing parenthesis ends the chain, so (a?.b).c throws when a is null. Calls keep this through ?. and through parentheses, so (obj?.fn)() still gets obj, but a function stored in a variable loses it. Assignment, ++, new and tagged templates on an optional chain are syntax errors, and eval?.() is an indirect eval.',
      'For old browsers the operator is compiled, and the compilers are a second implementation. With current versions, SWC loses this in (a?.b)(), TypeScript turns eval?.() into a direct eval, and esbuild uses == null, which also matches document.all. So I run smoke tests against each built bundle and raise the target when I can.',
      'I also treat many question marks as a smell: I check outside data once at the boundary, decide there what unknown means, and keep ?. for values that are optional by design.'
    ],
    follow: [
      ['Why does `?.` skip the arguments too? Is that not surprising?', 'The specification treats the chain after `?.` as one unit: if the base is nullish, the unit is not evaluated. Evaluating arguments for a call that will not happen would be wasted work and could have effects for no reason. The surprise only bites when an argument hides a side effect, which is a good reason to keep side effects out of expressions.'],
      ['How did the compilers avoid evaluating `a` twice?', 'All of them stored `a` in a temporary variable before the null check, so a getter or a function call in `a` ran once; a counting getter confirmed it. Older hand-written polyfills often wrote `a && a.b`, which evaluates `a` twice and also stops at `0` and `""`.'],
      ['When is `?.` the right tool, and when is it a smell?', 'Right for values that are optional by design: an analytics object that may be blocked, an optional callback, a DOM element that may not be on this page. A smell when it covers data whose shape should be guaranteed, such as an API response; there it hides a broken promise. A rule of thumb: if you cannot say what the screen should show in the skipped case, you need a check, not a question mark.'],
      ['Does TypeScript help with any of this?', 'With `strictNullChecks` it tells you which values can be missing, so you can remove `?.` on values that cannot be, and add it where they can. It does not check what the compiled output does, as the `eval?.()` case shows, and it does not validate data at runtime: a type on a fetched object is only a promise.'],
      ['Why is `document.all` treated specially at all?', 'Old pages tested `if (document.all)` to detect an ancient browser. To keep them working, browsers made `document.all` falsy and loosely equal to `null` while still being a usable object. The specification\'s `?.` checks for `null` and `undefined` exactly, so `document.all?.length` works; a compiler that writes `== null` skips it.']
    ],
    quiz: [
      ['`const r = null; r?.list[i++];` What is `i` afterwards, if it was 0?', '`0`. The index expression is part of the skipped chain.'],
      ['`const r = { list: undefined }; r?.list[0];` What happens?', 'A `TypeError`. `?.` saw an object, so evaluation went on, and `[0]` was read from `undefined` without a guard.'],
      ['`(r?.list).length` with `r` null. Result?', 'A `TypeError`. The parenthesis ends the chain, and `.length` is read from `undefined`.'],
      ['`const o = { n: 1, f() { return this.n; } }; (o?.f)();` Result?', '`1`. The parentheses keep the reference, so `this` is `o`.'],
      ['`const cb = 0; cb?.();` Result?', '`TypeError: cb is not a function`. `0` is not nullish, so the call is attempted.'],
      ['Is `a?.b = 5` valid when `a` is an object?', 'No. It is a `SyntaxError` whatever `a` is: an optional chain cannot be assigned to.'],
      ['A kiosk build compiled with SWC 1.16.32 shows "undefined" for `(trail?.label)()`. Why, and what do you change?', 'The compiled call lost its receiver, so `this` was `undefined`. Write `trail?.label()`, and run a smoke test against the built bundle; or raise the target so `?.` is not compiled.']
    ],
    takeaways: [
      '`?.` checks only for `null` and `undefined`, and only for the value just before it.',
      'When it fires, the whole rest of the chain is skipped, arguments and their side effects included.',
      'A closing parenthesis ends the chain, so `(a?.b).c` can throw.',
      'Calls keep `this` through `?.` and parentheses; a stored function does not.',
      '`fn?.()` still throws for non-functions such as `true`.',
      'Assignment, `++`, `new` and tagged templates on an optional chain are syntax errors; `eval?.()` is indirect.',
      'Compilers are a second implementation: test the built file for every target, or raise the target.',
      'Check outside data once at the boundary and keep `?.` for values that are optional by design.'
    ],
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
      good: [
        '`?.` checks only the value before it for `null`/`undefined`; when it fires, the whole rest of the chain, arguments included, is skipped; a closing parenthesis ends the chain.',
        'Calls keep `this` through `?.` and parentheses; compiled output can differ (SWC `(a?.b)()`, `tsc` `eval?.()`, esbuild `document.all`), so test built bundles and validate data at the boundary.'
      ],
      code: { lang: 'js', tags: ['javascript', 'optional-chaining', 'this', 'edge-cases'], src: "views++;                      // not inside a call that ?. may skip\ncounter?.send('view');        // not (counter?.send)('view')\nif (typeof onUpdate === 'function') onUpdate(report);" }
    }
  });
})();
