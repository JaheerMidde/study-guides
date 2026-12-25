(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame. code: the line of the test, now: fake clock in ms, calls: requests so far, timer: the one open timer.
  const at = ms => 60 + ms * 0.4;
  const fr = (code, now, calls, timer, promise, kind = 'f-grey') => `${B(12, 10, 696, 34, 'f-none', [code, M])}
    ${L(`M60 120 H700`)}${[0, 500, 1500].map(t => `${L(`M${at(t)} 114 V126`)}${T(at(t), 144, t.toLocaleString('en') + ' ms', S + ' d-mid')}`).join('')}
    ${now === null ? '' : `<circle class="f-blue" cx="${at(now)}" cy="120" r="7"/>`}${[0, 500, 1500].slice(0, calls).map((t, i) => B(at(t) - 45, 62, 90, 28, i === 2 ? 'f-green' : 'f-orange', ['request ' + (i + 1), 'd-small'])).join('')}
    ${B(12, 166, 200, 62, 'f-blue', ['fake clock', S], [now === null ? 'real time again' : now.toLocaleString('en') + ' ms', 'd-bold'])}${B(228, 166, 224, 62, timer ? 'f-yellow' : 'f-none d-dash', ['open timer', S], [timer || 'none', 'd-bold'])}${B(468, 166, 240, 62, kind, ['promise of openDoor', S], [promise, 'd-bold'])}`;
  const row = (y, name, kinds) => `${T(12, y + 24, name, 'd-text')}${kinds.map((_, i) => B(260 + i * 114, y, 106, 38, kinds[i] === 'r' ? 'f-blue' : kinds[i] === 'm' ? 'f-orange' : 'f-none d-dash', [kinds[i] === 'n' ? 'not used' : kinds[i] === 'm' ? 'replaced' : 'real', kinds[i] === 'n' ? 'd-faint' : 'd-text'])).join('')}`;

  registerGuide('vitest-async-mocking', {
    schema: 2,
    id: 'vitest-async-mocking', track: 'js', order: 20, level: 'Medium',
    title: 'Test async code with Vitest: fake timers, mocked fetch, and module mocks',
    concepts: ['testing', 'vitest', 'async', 'mocking'],
    verified: '2026-12-25',
    goal: 'A village shop has a parcel locker. A code opens a door. If the lock does not answer, the program asks again, and after two days a text message reminds the customer. By the end of this guide you will be able to test all of that in a fraction of a second: with a clock that you move, a server that you play, and a text service that never sends anything. You will also know why some tests pass although the program is wrong.',
    question: ['Test async code with Vitest: fake timers, mocked fetch, and module mocks.'],
    ask: [
      'How do you test a **retry** or a **debounce** without waiting for real time?',
      'How do you test that a promise **rejects**, and how can such a test pass by mistake?',
      'Why is `vi.mock` **hoisted**, and what does that mean for your variables?',
      'What is the difference between **clear**, **reset** and **restore**?'
    ],
    plain: 'Some code waits, asks a server or sends messages. How do you test it quickly, always with the same result, and without fooling yourself?',
    expects: [
      'That you **wait** for every promise in a test, and can say what happens if you do not.',
      'That you know which things a **fake clock** moves, and that promises are not among them.',
      'That you answer a request with a real `Response`, including **errors** and silence.',
      'That each test **cleans up** and also passes alone and in another order.',
      'That you replace as **little** as possible, and know when MSW is the better tool.'
    ],
    words: [
      ['Vitest', 'A program that runs tests. It uses the same settings as Vite. Its tools for replacing things are in the object `vi`.'],
      ['Assertion', 'One check in a test, written with `expect`. If it is not true, the test fails.'],
      ['Mock', 'A stand-in for a real function. It writes down its calls and gives the answer that you prepared.'],
      ['Spy', 'A mock that is put over an existing method. Without instructions it still calls the original.'],
      ['Stub', 'A replacement for a value, here for a global such as `fetch`.'],
      ['Fake timers', 'A clock and a list of timers that move only when the test says so.'],
      ['Microtask', 'A small job that runs as soon as the current code has finished. Code after `await` is one.'],
      ['To reject', 'To end a promise with an error.'],
      ['Unhandled rejection', 'A promise that failed while nobody was listening for the error.'],
      ['Factory', 'The function that you give to `vi.mock`. It returns the exports of the replaced module.'],
      ['Hoisting', 'Moving a line to the top of the file before it runs.'],
      ['Partial mock', 'A module of which only some exports are replaced.'],
      ['Backoff', 'Waiting longer after each failed try.'],
      ['MSW', 'Mock Service Worker, a library that catches requests and answers them, so your code uses `fetch` as usual.']
    ],
    prereqs: [['async-js', 'promises, `await` and `fetch`'], ['testing-basics', 'what a unit test is and how `expect` reads'], ['event-loop', 'why code after `await` runs later than a timer is set']],
    analogy: {
      title: 'a rehearsal in the village shop',
      paras: [
        'Before the locker opens, the shopkeeper practises with a helper. The helper plays the lock and has notes: say nothing the first time, say "open" the second time. The clock on the wall is an old one without a battery. The shopkeeper turns the hands: half a second later, two days later. So two days fit into one minute, and the rehearsal goes the same way each time.',
        'But a rehearsal can fool you. If the shopkeeper leaves before the helper has answered, nothing went wrong, and nothing was tested. If the notes from yesterday are still in the pocket, today begins wrongly. And if the helper also plays the shopkeeper, only the helper has been tested. These are the three dangers of this guide: not waiting, not cleaning up, and replacing too much.'
      ]
    },
    figures: [
      {
        id: 'vt-fake', viewBox: '0 0 720 212', title: 'What the fake clock moves',
        desc: 'Two columns. On the left the functions that vi.useFakeTimers replaces by default. On the right the things that stay real.',
        caption: 'The default list in Vitest 5.1.2 under Node 26. **Timers and dates** wait for you. **Promises do not**: they run on their own, but only when the test gives them a turn.',
        svg: `${B(12, 12, 340, 36, 'f-blue', ['moves only when the test says so', 'd-bold'])}${B(368, 12, 340, 36, 'f-grey', ['stays real', 'd-bold'])}
          ${B(12, 56, 340, 142, 'f-none', ['setTimeout, setInterval', M], ['setImmediate and the clear functions', S], ['Date, performance.now', M], ['process.hrtime', M], ['Temporal, Intl.DateTimeFormat', M], ['requestAnimationFrame (if there is one)', S])}
          ${B(368, 56, 340, 142, 'f-none', ['promises and await', 'd-text'], ['queueMicrotask', M], ['process.nextTick', M], ['AbortSignal.timeout', M], ['node:timers/promises', M], ['the last one has an option since 5.1', S])}`
      },
      {
        id: 'vt-sync', viewBox: '0 0 720 290', title: 'The same 10 seconds, moved in two ways',
        desc: 'Two time lines from 0 to 10,000 milliseconds for a lock that always answers 503. With the sync call there is one request, at 0. With the async call there are four, at 0, 500, 1,500 and 3,500.',
        caption: 'The lock always answers 503. The sync version moves the hands **in one go**: the answer lies there, but nobody can read it. The async version stops at each timer and lets the promises run.',
        svg: `${T(12, 26, 'vi.advanceTimersByTime(10_000)', M)}${L('M120 82 H672')}${B(109, 46, 22, 26, 'f-orange', '1')}${T(400, 66, '1 request, 0 open timers', 'd-bad d-mid')}${T(120, 104, '0', S + ' d-mid')}${T(660, 104, '10,000 ms', S + ' d-mid')}
          ${T(12, 126, 'The wait of 500 ms has not even begun.', 'd-dim')}
          ${L('M12 146 H708', ' d-dash')}
          ${T(12, 176, 'await vi.advanceTimersByTimeAsync(10_000)', M)}${L('M120 232 H672')}${[0, 500, 1500, 3500].map((t, i) => B(109 + t * 0.054, 196, 22, 26, i === 3 ? 'f-red' : 'f-orange', String(i + 1))).join('')}${T(500, 216, '4 requests, then the error', 'd-good d-mid')}${[[0, '0'], [1500, '1,500'], [3500, '3,500'], [10000, '10,000 ms']].map(([t, s]) => T(120 + t * 0.054, 254, s, S + ' d-mid')).join('')}
          ${T(12, 278, 'Waits of 500, 1,000 and 2,000 ms, drawn to scale.', 'd-dim')}`
      },
      {
        id: 'vt-late', viewBox: '0 0 720 250', title: 'Listen first, then move the clock',
        desc: 'Two rows of three boxes. Above, the test starts openDoor, attaches the expectation, then runs the timers. Below, it runs the timers first and attaches the expectation too late.',
        caption: 'The four tries end with an error **while** the clock runs. Whoever starts to listen after that is late: the test passes, but the whole run fails.',
        svg: `${B(12, 20, 160, 54, 'f-blue', ['openDoor starts', 'd-text'])}${A('M172 47 H210')}${B(216, 20, 220, 54, 'f-green', ['expect(...).rejects', M], ['listens from now on', S])}${A('M436 47 H474')}${B(480, 20, 228, 54, 'f-blue', ['timers run', 'd-text'], ['error comes, is caught', S])}${T(360, 100, 'Then await the check. The test passes, and the run is clean.', 'd-good d-mid')}
          ${L('M12 122 H708', ' d-dash')}
          ${B(12, 142, 160, 54, 'f-blue', ['openDoor starts', 'd-text'])}${A('M172 169 H210', '-bad')}${B(216, 142, 220, 54, 'f-red', ['timers run', 'd-text'], ['error comes, nobody listens', S])}${A('M436 169 H474', '-bad')}${B(480, 142, 228, 54, 'f-grey', ['expect(...).rejects', M], ['too late', S])}${T(360, 224, 'Unhandled Rejection: Vitest counts 1 error and ends with exit code 1.', 'd-bad d-mid')}`
      },
      {
        id: 'vt-hoist', viewBox: '0 0 720 262', title: 'What you write, and what runs first',
        desc: 'On the left the order in the file: import, const send, vi.mock, vi.hoisted. On the right the order in which it runs: vi.hoisted, vi.mock, import, const send.',
        caption: '`vi.mock` moves above the imports, because the module must be replaced **before** anybody loads it. An ordinary `const` stays where it is, so the factory comes too early for it.',
        svg: `${T(150, 24, 'in your file', 'd-title d-mid')}${T(560, 24, 'when it runs', 'd-title d-mid')}
          ${B(20, 40, 260, 34, 'f-grey', ["import './reminder.js'", M])}${B(20, 84, 260, 34, 'f-red', ['const send = vi.fn()', M])}${B(20, 128, 260, 34, 'f-orange', ["vi.mock('./texts.js')", M])}${B(20, 172, 260, 34, 'f-green', ['vi.hoisted(...)', M])}
          ${B(430, 40, 260, 34, 'f-green', ['1  vi.hoisted(...)', M])}${B(430, 84, 260, 34, 'f-orange', ["2  vi.mock('./texts.js')", M])}${B(430, 128, 260, 34, 'f-grey', ["3  import './reminder.js'", M])}${B(430, 172, 260, 34, 'f-red', ['4  const send = vi.fn()', M])}
          ${A('M280 189 L424 60', '-good')}${A('M280 145 L424 104')}${A('M280 57 L424 142')}${A('M280 101 L424 186', '-bad')}
          ${T(360, 242, 'The factory runs in step 3. send exists only after step 4.', 'd-dim d-mid')}`
      },
      {
        id: 'vt-edge', viewBox: '0 0 720 262', title: 'How much of the real program is left?',
        desc: 'A grid of four ways to test and four parts: openDoor, request, network, server. It shows which parts are real and which are replaced.',
        caption: 'The further right you replace, the more of your own code is tested. With MSW a real request is built, with its address, headers and body. The first row tests nothing of the locker at all.',
        svg: `${['openDoor', 'request', 'network', 'server'].map((s, i) => T(313 + i * 114, 24, s, 'd-title d-mid')).join('')}
          ${row(38, 'vi.mock the locker', ['m', 'n', 'n', 'n'])}${row(88, 'stub fetch', ['r', 'm', 'n', 'n'])}${row(138, 'MSW', ['r', 'r', 'm', 'n'])}${row(188, 'browser and a test server', ['r', 'r', 'r', 'r'])}
          ${T(360, 250, 'Use the first row only for a caller, such as the page with the keypad.', 'd-dim d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'vt-retry', viewBox: '0 0 720 240', title: 'One and a half seconds, step by step',
        desc: 'Seven frames of the first locker test: the line of the test, the fake clock, the requests, the open timer and the promise.',
        svg: `
          <g class="step-frame" data-caption="Step 1: beforeEach stops the clock and puts a mock in the place of fetch. The mock has three answers: status 503, no network, and at last status 200.">${fr("vi.useFakeTimers(); vi.stubGlobal('fetch', vi.fn());", 0, 0, '', 'not started')}</g>
          <g class="step-frame" data-caption="Step 2: openDoor runs until its first await. It has started the time limit of 2,000 ms and sent request 1. The answer 503 is there, but it waits in a promise.">${fr("const result = openDoor(12, '4711');", 0, 1, 'limit, due at 2,000', 'pending')}</g>
          <g class="step-frame" data-caption="Step 3: the async version first gives the promises a turn. The 503 is read, the time limit is cleared, and a wait of 500 ms begins. At 499 ms there is still only one request.">${fr('await vi.advanceTimersByTimeAsync(499);', 499, 1, 'wait, due at 500', 'pending')}</g>
          <g class="step-frame" data-caption="Step 4: one more millisecond. The wait ends, request 2 goes out and fails with a TypeError. Now a wait of 1,000 ms begins, and it ends at 1,500.">${fr('await vi.advanceTimersByTimeAsync(1);', 500, 2, 'wait, due at 1,500', 'pending')}</g>
          <g class="step-frame" data-caption="Step 5: at 1,500 ms request 3 gets status 200. The time limit of this request is cleared, so no timer is open.">${fr('await vi.advanceTimersByTimeAsync(1000);', 1500, 3, '', 'resolved', 'f-green')}</g>
          <g class="step-frame" data-caption="Step 6: the test waits for the result and compares it. Then it counts the requests: three.">${fr('await expect(result).resolves.toEqual({ ... });', 1500, 3, '', 'door 12 is open', 'f-green')}</g>
          <g class="step-frame" data-caption="Step 7: afterEach brings back the real clock, and the option unstubGlobals brings back the real fetch. The next test starts from nothing.">${fr('vi.useRealTimers();', null, 0, '', 'finished', 'f-green')}</g>`
      }
    ],
    bigPicture: [
      'The locker program does three things that are hard to test: it **waits**, it **asks a server**, and it **uses another module** that sends paid messages. Vitest has a replacement for each: fake timers, a mock for `fetch`, and `vi.mock`.',
      'The replacements are the easy part. The hard part is to stay honest: the test must wait for the promises, it must leave nothing behind, and enough of the real program must remain. The guide [What should you test?](guide:test-what) decides what is worth a test. This one is about how to do it when the code is async.',
      'All results here come from Vitest 5.1.2 with Node 26.15.1. Some rules were different in versions 2, 3 and 4, and the text says where.'
    ],
    stepsIntro: ['We start with the test itself, then stop the clock, play the server, replace a module, and clean up.'],
    steps: [
      {
        title: 'Wait, or the test proves nothing',
        body: [
          'A test passes when its function ends without an error. That is all. If an assertion sits in a promise that nobody waits for, the function ends first. Suppose that somebody breaks the locker and the wrong code `0000` now opens the door. These tests should fail:',
          { table: { title: 'The door opens for the code 0000: does the test notice?', head: ['The test', 'Result in Vitest 5.1.2'], rows: [
            ["`await expect(openDoor(12, '0000')).rejects.toThrow()`", '**fails**: promise resolved instead of rejecting'],
            ["the same line without `await`", '**fails**: the assertion "was not awaited"'],
            ["`try { await openDoor(...) } catch (e) { expect(e)... }`", 'passes: nothing was thrown, so nothing was checked'],
            ["`openDoor(...).catch(e => expect(e)...)` without `return`", 'passes: the test has already ended'],
            ['`expect(openDoor(...)).toBeTruthy()`', 'passes: every promise is truthy'],
            ['`codes.forEach(async code => { const door = await ...; expect(door)... })`', 'passes: `forEach` does not wait']
          ], note: 'The second row is new in version 5. Before, Vitest waited for such an assertion at the end of the test and printed a warning. A forgotten check that fails while other tests still run is reported as an unhandled error. If it comes after the end, you see nothing.' } },
          'So use `await expect(promise).resolves` or `await expect(promise).rejects`. They wait, and they complain if the promise ends in the other way. If you need `try` and `catch`, begin the test with `expect.assertions(1)`. Then the third row fails with "expected number of assertions to be 1, but got 0". The option `expect.requireAssertions` demands at least one assertion in every test.'
        ]
      },
      {
        title: 'Stop the clock',
        body: [
          '`vi.useFakeTimers()` replaces the timers and the date. From now on time stands still until the test moves it.',
          { figure: 'vt-fake' },
          'For code with timers only, the simple call is enough. Take the search field for parcels, with a debounce of 300 ms ([Implement debounce](guide:debounce) builds one). After the last key, `vi.advanceTimersByTime(299)` must give 0 calls, and `advanceTimersByTime(1)` must give one. Test both sides of the limit. A test that jumps 1,000 ms ahead would also accept a wait of 900.',
          'A timer that starts itself again never ends. With `setInterval`, `vi.runAllTimers()` stops with "Aborting after running 10000 timers, assuming an infinite loop!". Use `vi.runOnlyPendingTimers()` there, which ran the interval once, or advance by a fixed time.',
          'The date is part of the clock. `vi.useFakeTimers({ now: ... })` starts it at a fixed moment. `vi.setSystemTime(...)` jumps to another date, but **fires no timer**. That is right for testing what happens when somebody corrects the clock of a computer. It is wrong for letting two days pass.'
        ]
      },
      {
        title: 'Give the promises a turn',
        body: [
          'The locker mixes timers and promises. It asks, waits for the answer, sleeps, and asks again. The next timer is created only **after** an `await`. The sync call `advanceTimersByTime` does not leave room for that.',
          { figure: 'vt-sync' },
          '`await vi.advanceTimersByTimeAsync(ms)` does. Between the timers it lets waiting promises run. As a rule: if the tested code has an `await`, use the version with `Async`. All of them have one: `runAllTimersAsync`, `runOnlyPendingTimersAsync`, `advanceTimersToNextTimerAsync`.',
          { stepper: 'vt-retry' },
          'If the retry ends with an error, there is one more trap. The error appears while the clock runs, so somebody must already be listening.',
          { figure: 'vt-late' },
          { callout: { kind: 'warn', paras: ['A test that hangs with "Test timed out in 5000ms" often has fake timers that nobody moves. `await sleep(500)` under a fake clock waits for ever.'] } }
        ]
      },
      {
        title: 'Play the server',
        body: [
          '`vi.stubGlobal(\'fetch\', vi.fn())` puts a mock in the place of `fetch`. Let it return a real `Response`. A home-made object such as `{ json: async () => data }` has no `status` and no `ok`: with it the locker reported "Lock: HTTP undefined".',
          { table: { title: 'Four ways in which a server can disappoint you', head: ['In real life', 'In the test'], rows: [
            ['The server answers with an error', '`new Response(\'{}\', { status: 503 })`. `fetch` does **not** reject here.'],
            ['There is no network', '`mockRejectedValueOnce(new TypeError(\'fetch failed\'))`. That is the error of Node; browsers use other words.'],
            ['The answer is not JSON', '`new Response(\'<h1>Sorry</h1>\')`. Now `json()` rejects.'],
            ['The server says nothing', 'A promise that rejects only when `signal` aborts, as in the walk below.']
          ] } },
          'Write a function that creates a **new** answer for each call: `mockImplementation(async () => answer(503))`. The body of a `Response` can be read only once. With one shared object in `mockResolvedValue`, the second try failed with "Body is unusable: Body has already been read". The reason was in the test, not in the locker.',
          'A mock that never listens to `signal` can never be aborted. So the time limit needs a mock that does. The locker uses its own `setTimeout` for the limit, because the fake clock does not move `AbortSignal.timeout`.'
        ]
      },
      {
        title: 'Replace a function or a whole module',
        body: [
          { table: { title: 'Which tool for which replacement?', head: ['Tool', 'Use it for', 'In the locker'], rows: [
            ['`vi.fn()`', 'a function that you pass in yourself', 'the callback `onError`'],
            ['`vi.spyOn(object, name)`', 'a method that exists; it still runs unless you say otherwise', '`console.error`'],
            ['`vi.stubGlobal(name, value)`', 'a global', '`fetch`'],
            ['`vi.mock(path, factory)`', 'a module that the tested file imports', '`texts.js`, which costs money']
          ] } },
          'The reminder imports `sendText` itself, so the test cannot pass in another one. `vi.mock` replaces the module for the whole test file. Vitest moves the call to the top, above the imports.',
          { figure: 'vt-hoist' },
          'With an ordinary `const send` the test file stops with `Cannot access \'send\' before initialization`. Create the mock inside `vi.hoisted(() => ...)`: that code moves up as well.',
          'The factory must return **every** export that somebody uses. If `shorten` is missing, Vitest says: No "shorten" export is defined on the "./texts.js" mock. Usually you want to replace one export and keep the others. That is a partial mock: spread `await importOriginal()` and put your mock after it. `vi.importActual(path)` gives you the same real module in any other place.',
          'One limit surprises many people. A mock replaces what **other** files import. If `total` calls `price` inside the same file, it still gets the real `price`.'
        ]
      },
      {
        title: 'Leave nothing behind',
        body: [
          'By default each test **file** starts fresh. The tests inside one file share everything: the clock, the globals, the mocks and the modules. For mocks there are three words that sound alike.',
          { table: { title: 'Three ways to clean a mock, in Vitest 4 and 5', head: ['', 'clear', 'reset', 'restore'], rows: [
            ['List of calls', 'emptied', 'emptied', 'untouched for `vi.fn()`'],
            ['`vi.fn()` with a prepared answer', 'keeps it', 'returns `undefined`', 'keeps it'],
            ['`vi.fn(impl)` with a prepared answer', 'keeps it', 'runs `impl` again', 'keeps it'],
            ['`vi.spyOn(...)` with a prepared answer', 'keeps it', 'runs the original, still counts', 'the real method is back']
          ], note: 'For all mocks at once: `vi.clearAllMocks()`, `vi.resetAllMocks()`, `vi.restoreAllMocks()`.' } },
          { callout: { kind: 'version', paras: ['The meaning has moved. In version 2, `reset` made **every** mock return `undefined`. Since version 3 it goes back to the original code. Up to version 3, `restoreAllMocks` also emptied a `vi.fn()`. Since version 4 it touches only spies from `vi.spyOn`. In version 5, `clearMocks` is on by default. Old blog posts may be right for their version and wrong for yours.'] } },
          'The options `restoreMocks` and `unstubGlobals` do the work before each test. Both are off by default. For the fake clock there is no such option in 5.1.2, so `vi.useRealTimers()` goes into a hook.',
          'Modules remember, too. `attempts.js` counts wrong codes in a variable. `vi.resetModules()` empties the store of loaded modules, and the next `await import(...)` gives a new copy. An `import` at the top of the file keeps the old one.',
          'To find what you forgot, run the tests in random order: `vitest --sequence.shuffle.tests`. A version of the keypad tests without the reset passed in the written order and failed with the seed 3. Vitest prints the seed, and `--sequence.seed=3` repeats the order.'
        ]
      },
      {
        title: 'Do not test your own stand-ins',
        body: [
          'Each replacement is a claim: the real thing behaves like this. Nobody checks that claim. If the server changes the address from `/api/doors/12` to `/api/lockers/12`, the tests with the stub still pass.',
          { figure: 'vt-edge' },
          'Replace at the edge: the network, the clock, chance, the paid service. Keep your own modules real as long as they are quick. Check results that a user or another system would notice, and count calls only where the number itself matters. Here it does: a wrong code must be asked **once**.',
          'MSW is better when several requests belong together, when many tests need the same server, or when a component or a library makes the requests. Your code sends real requests with real headers and bodies, and a request to an unknown address can be made an error. A direct stub is fine for one small function, and when you need exact control over silence and time. The guide [Mock the network with MSW instead of mocking fetch](guide:mock-network-msw) goes on from here.'
        ]
      }
    ],
    stepsAfter: ['Now the complete files. All nine tests pass, also in twenty different random orders.'],
    staffIntro: 'With more experience you see the test suite as a system that must stay believable.',
    staffPoints: [
      { title: 'A passing run can still be a failing run', body: ['An unhandled rejection makes Vitest end with exit code 1, even if every test has passed. Do not switch this off with `dangerouslyIgnoreUnhandledErrors`: the message often shows a real missing `await` in the program.', { callout: { kind: 'staff', paras: ['There is also a gap. If the program calls a rejecting `vi.fn()` and ignores its promise, no error is reported. The same call to a plain async function is reported. So write a test for the failure too, as the reminder does with `onError`.'] } }] },
      { title: 'Watch a new test fail once', body: ['Before you trust a test, break the program: change 500 to 400, or remove the check for 403. If the test stays green, it does not test that. This is quick, and it exposes the false passes of step 1.'] },
      { title: 'Make time a parameter of the design', body: ['The locker takes `tries`, `wait` and `limit` as options, and `remindLater` returns a function that cancels. That helps the tests, and also the next developer. If a test needs five mocks, the code usually knows too many things. Pull the decision out into a pure function, and test that without any mock.'] },
      { title: 'Know what a fake clock hides', body: ['With a fake clock 48 hours are exact. A real browser slows down timers in a hidden tab, and a real server restarts and loses them. A reminder after two days belongs in a database with a job that looks for due entries. The test shows that the logic is right. It does not show that the process will live that long.'] }
    ],
    walks: [
      { label: 'The program: ask, wait, ask again', lang: 'js', code: `// locker.js: opens a door, and asks again if the lock does not answer
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export class WrongCode extends Error {}

async function ask(door, code, limit) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(new Error('No answer from the lock')), limit);
  try {
    const res = await fetch(\`/api/doors/\${door}\`, {
      method: 'POST', body: JSON.stringify({ code }), signal: stop.signal
    });
    if (res.status === 403) throw new WrongCode('This code opens no door');
    if (!res.ok) throw new Error(\`Lock: HTTP \${res.status}\`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function openDoor(door, code, { tries = 4, wait = 500, limit = 2000 } = {}) {
  for (let n = 1; ; n++) {
    try {
      return await ask(door, code, limit);
    } catch (error) {
      if (error instanceof WrongCode || n === tries) throw error;
      await sleep(wait * 2 ** (n - 1));
    }
  }
}`, notes: [
        '`ask` turns a bad status into an error, because `fetch` does not do it.',
        '`WrongCode` is a class of its own. Asking again would not make a wrong code right, so the loop stops at once.',
        '`return await` matters twice. In `openDoor`, `catch` would miss the error without it. In `ask`, the time limit would be cleared before the body is read.',
        '`finally` clears the time limit. The last test checks that no timer stays behind.'
      ] },
      { label: 'Its tests: seven seconds that nobody waits for', lang: 'js', code: `// locker.test.js: seconds of waiting, tested in milliseconds
import { beforeEach, expect, test, vi } from 'vitest';
import { openDoor, WrongCode } from './locker.js';

const answer = (status, body = {}) => new Response(JSON.stringify(body), { status });
const silent = (url, { signal }) => new Promise((_, reject) => {
  signal.addEventListener('abort', () => reject(signal.reason));
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn());
});

test('waits 500 ms, then 1,000 ms, and opens the door', async () => {
  fetch.mockImplementationOnce(async () => answer(503))
    .mockRejectedValueOnce(new TypeError('fetch failed'))
    .mockImplementation(async () => answer(200, { door: 12, open: true }));
  const result = openDoor(12, '4711');

  await vi.advanceTimersByTimeAsync(499);
  expect(fetch).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(fetch).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1000);

  await expect(result).resolves.toEqual({ door: 12, open: true });
  expect(fetch).toHaveBeenCalledTimes(3);
});

test('gives up after four tries', async () => {
  fetch.mockImplementation(async () => answer(500));
  const check = expect(openDoor(12, '4711')).rejects.toThrow('Lock: HTTP 500');

  await vi.runAllTimersAsync();
  await check;
  expect(fetch).toHaveBeenCalledTimes(4);
});

test('does not ask again when the code is wrong', async () => {
  fetch.mockImplementation(async () => answer(403));

  await expect(openDoor(12, '0000')).rejects.toBeInstanceOf(WrongCode);
  expect(fetch).toHaveBeenCalledTimes(1);
});

test('cancels a request that gets no answer for 2 seconds', async () => {
  fetch.mockImplementation(silent);
  const check = expect(openDoor(12, '4711', { tries: 1 })).rejects.toThrow('No answer');

  await vi.advanceTimersByTimeAsync(2000);
  await check;
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});`, notes: [
        '`answer` creates a new `Response` for each call. `silent` behaves like a server that says nothing: it ends only when the signal aborts.',
        'The first test checks at 499 and at 500 ms. That proves the wait, not only the number of requests.',
        'In the second test the expectation comes **before** the timers run, and its promise is awaited after them.',
        'The tests do not clean up. The settings in the last walk do that.'
      ] },
      { label: 'The reminder, with one export replaced', lang: 'js', code: `// reminder.js: one text message, 48 hours after the parcel arrived
import { sendText, shorten } from './texts.js';

const HOUR = 60 * 60 * 1000;
const weekday = date => date.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });

export function remindLater(parcel, onError = console.error) {
  const timer = setTimeout(async () => {
    const last = new Date(Date.now() + 5 * 24 * HOUR);
    try {
      await sendText(parcel.phone, shorten(\`Parcel \${parcel.id} waits behind door \${parcel.door} until \${weekday(last)}.\`));
    } catch (error) {
      onError(error);
    }
  }, 48 * HOUR);
  return () => clearTimeout(timer);
}

// reminder.test.js: two days in a moment, and no real text message
import { beforeEach, expect, test, vi } from 'vitest';
import { remindLater } from './reminder.js';

const { sendText } = vi.hoisted(() => ({ sendText: vi.fn() }));
vi.mock('./texts.js', async importOriginal => ({ ...await importOriginal(), sendText }));

const HOUR = 60 * 60 * 1000;
const parcel = { id: 'P-88', door: 12, phone: '+353 000 0000' };

beforeEach(() => {
  sendText.mockReset();
  vi.useFakeTimers({ now: new Date('2027-03-08T09:00:00Z') });
});

test('sends one text after 48 hours', async () => {
  remindLater(parcel);

  await vi.advanceTimersByTimeAsync(48 * HOUR - 1);
  expect(sendText).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(sendText).toHaveBeenCalledExactlyOnceWith(
    '+353 000 0000', 'Parcel P-88 waits behind door 12 until Monday.');
});

test('sends nothing when the parcel has been collected', async () => {
  const cancel = remindLater(parcel);
  await vi.advanceTimersByTimeAsync(24 * HOUR);
  cancel();

  expect(vi.getTimerCount()).toBe(0);
});

test('reports a text that could not be sent', async () => {
  sendText.mockRejectedValue(new Error('no credit'));
  const onError = vi.fn();
  remindLater(parcel, onError);

  await vi.advanceTimersByTimeAsync(48 * HOUR);
  expect(onError).toHaveBeenCalledExactlyOnceWith(new Error('no credit'));
});`, notes: [
        '`vi.hoisted` creates the mock early enough for the factory. `shorten` stays real, because `importOriginal` brings it.',
        '`mockReset` in `beforeEach` removes the answer "no credit" of another test. `restoreMocks` would not do it, since `sendText` is a `vi.fn()`.',
        'The parcel arrives on Monday, 8 March 2027. The reminder goes out on Wednesday and names the day five days later: Monday.',
        'The last test covers the failure. Without `try` and `catch` in the program, the run would end with an unhandled rejection.'
      ] },
      { label: 'Settings that clean up, and a module that remembers', lang: 'js', code: `// vitest.config.js: rules that nobody has to remember
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['*.test.js'],
    setupFiles: './test-setup.js',
    restoreMocks: true,
    unstubGlobals: true,
    expect: { requireAssertions: true },
    sequence: { shuffle: { tests: true } }
  }
});

// test-setup.js: no option does this one, so it is a hook
import { afterEach, vi } from 'vitest';

afterEach(() => { vi.useRealTimers(); });

// attempts.test.js: a module that remembers, loaded fresh for each test
import { beforeEach, expect, test, vi } from 'vitest';

let attempts;
beforeEach(async () => {
  vi.resetModules();
  attempts = await import('./attempts.js');
});

test('the first wrong code may be repeated', () => {
  expect(attempts.wrongCode()).toBe('try again');
});

test('the third wrong code blocks the keypad', () => {
  attempts.wrongCode();
  attempts.wrongCode();
  expect(attempts.wrongCode()).toBe('blocked');
});`, notes: [
        'Three files. The setup file runs before each test file, so its hook is active everywhere.',
        '`requireAssertions` makes a test without any `expect` fail: "expected any number of assertion, but got none".',
        '`shuffle: { tests: true }` mixes the tests in each file. If one depends on another, you will learn it soon.',
        'For the keypad each test loads its own copy of `attempts.js`. The module begins again with zero wrong codes.'
      ] }
    ],
    demos: [
      {
        title: 'Turn the hands of the clock',
        intro: 'This is a small fake clock with the retry of the locker. The first press starts openDoor and moves the clock in the same moment, as a test would. Each line shows what the test sees directly after the call.',
        markup: `<div class="demo-controls"><label>The lock answers <select class="fc-plan"><option value="walk">503, no network, 200</option><option value="bad">500 every time</option></select></label><label>Call <select class="fc-how"><option value="sync">advanceTimersByTime</option><option value="async">advanceTimersByTimeAsync</option></select></label><label>Milliseconds <select class="fc-ms"><option>1</option><option>499</option><option>500</option><option>1000</option><option selected>10000</option></select></label></div>
          <div class="demo-controls"><button type="button" class="fc-go">Move the clock</button><button type="button" class="fc-new">New test</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Call</th><th scope="col">Clock</th><th scope="col">Requests</th><th scope="col">Open timers</th><th scope="col">openDoor</th></tr></thead><tbody class="fc-rows"></tbody></table></div><p class="demo-readout fc-read" aria-live="polite"></p>`,
        css: '.fc-rows td:first-child{font-family:var(--mono,monospace);font-size:.85em}.fc-rows .is-open td:last-child{color:#4ade80}.fc-rows .is-error td:last-child{color:#f87171}:root[data-theme="light"] .fc-rows .is-open td:last-child{color:#166534}:root[data-theme="light"] .fc-rows .is-error td:last-child{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let now, timers, calls, result, rows, started, id = 0;
          const after = (fn, ms) => { const t = { id: ++id, at: now + ms, fn }; timers.push(t); return t; };
          const clear = t => { timers = timers.filter(x => x !== t); };
          const sleep = ms => new Promise(resolve => after(resolve, ms));
          async function request() {
            calls += 1;
            const answers = $('.fc-plan').value === 'walk' ? [503, 0, 200] : [500], status = answers[Math.min(calls, answers.length) - 1];
            if (!status) throw new TypeError('no network');
            return status;
          }
          async function ask() {
            const limit = after(() => {}, 2000);
            try { const status = await request(); if (status !== 200) throw new Error('HTTP ' + status); return 'door 12 is open'; } finally { clear(limit); }
          }
          async function openDoor() {
            for (let n = 1; ; n++) {
              try { return await ask(); } catch (error) { if (n === 4) throw error; await sleep(500 * 2 ** (n - 1)); }
            }
          }
          const due = end => timers.filter(t => t.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
          const fire = t => { clear(t); now = t.at; t.fn(); };
          const turn = () => new Promise(resolve => setTimeout(resolve, 0));
          function advance(ms) { const end = now + ms; let t; while ((t = due(end))) fire(t); now = end; }
          async function advanceAsync(ms) { const end = now + ms; let t; await turn(); while ((t = due(end))) { fire(t); await turn(); } now = end; }
          function note(call) {
            rows.push({ call, clock: now, calls, open: timers.length, result });
            G.put($('.fc-rows'), rows.map(r => G.el('tr', { class: r.result.startsWith('door') ? 'is-open' : r.result.startsWith('error') ? 'is-error' : null }, G.el('td', {}, r.call), G.el('td', {}, r.clock.toLocaleString('en') + ' ms'), G.el('td', {}, String(r.calls)), G.el('td', {}, String(r.open)), G.el('td', {}, r.result))));
          }
          async function go() {
            const how = $('.fc-how').value, ms = Number($('.fc-ms').value), before = calls;
            $('.fc-go').disabled = $('.fc-new').disabled = $('.fc-plan').disabled = true;
            if (!started) { started = true; openDoor().then(v => { result = v; }, e => { result = 'error: ' + e.message; }); note('openDoor()'); }
            if (how === 'sync') advance(ms); else await advanceAsync(ms);
            note((how === 'sync' ? 'ByTime(' : 'ByTimeAsync(') + ms + ')');
            G.put($('.fc-read'), result !== 'pending' ? 'Finished after ' + calls + ' requests: ' + result + '.' : how === 'sync' ? 'The clock says ' + now.toLocaleString('en') + ' ms, but the promises had no turn during this call. Requests so far: ' + calls + '.' : calls > before ? 'The promises had their turn. Requests so far: ' + calls + '.' : 'The promises had their turn, but no wait was over. Requests so far: ' + calls + '.');
            $('.fc-go').disabled = $('.fc-new').disabled = false;
          }
          function fresh() { now = 0; timers = []; calls = 0; result = 'pending'; rows = []; started = false; $('.fc-plan').disabled = false; G.clear($('.fc-rows')); G.put($('.fc-read'), 'A new test. The clock stands at 0 ms.'); }
          $('.fc-go').addEventListener('click', go); $('.fc-new').addEventListener('click', fresh); fresh();
        },
        read: 'Move 10,000 ms with the sync call: one request, and no timer is open. Start a new test and do the same with the async call: the door is open after three requests. Then try 499, 1 and 1000 with the async call, as in the walk. With several sync presses the number does rise slowly, because the promises get a turn between two presses of a button. Inside one test there is no such pause without an await.'
      },
      {
        title: 'Which test notices the broken door?',
        intro: 'A tiny test runner in this page runs a real async function. Choose what the door does with the wrong code 0000, and run all five tests. Each should pass for the right door and fail for the broken one.',
        markup: `<div class="demo-controls"><label>The door program <select class="nt-door"><option value="broken">is broken: 0000 opens the door</option><option value="right">is right: 0000 is refused</option></select></label><button type="button" class="nt-run">Run the five tests</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Test</th><th scope="col">Result</th><th scope="col">Checks done</th><th scope="col">Message</th></tr></thead><tbody class="nt-rows"></tbody></table></div><p class="demo-readout nt-read" aria-live="polite">Nothing has run yet.</p>`,
        css: '.nt-rows td:first-child{font-family:var(--mono,monospace);font-size:.85em}.nt-rows .is-pass td:nth-child(2){color:#4ade80}.nt-rows .is-fail td:nth-child(2){color:#f87171}:root[data-theme="light"] .nt-rows .is-pass td:nth-child(2){color:#166534}:root[data-theme="light"] .nt-rows .is-fail td:nth-child(2){color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), TEXT = 'This code opens no door';
          const open = () => new Promise((resolve, reject) => { const right = $('.nt-door').value === 'right'; setTimeout(() => right ? reject(new Error(TEXT)) : resolve({ open: true }), 20); });
          const tests = [
            ['await expect(open()).rejects', async t => { await t.rejects(open()); }],
            ['expect(open()).rejects, no await', async t => { t.rejects(open()); }],
            ['try and catch', async t => { try { await open(); } catch (error) { t.equal(error.message, TEXT); } }],
            ['the same with assertions(1)', async t => { t.plan = 1; try { await open(); } catch (error) { t.equal(error.message, TEXT); } }],
            ['open().catch(...), no return', async t => { open().catch(error => t.equal(error.message, TEXT)); }]
          ];
          async function run(body) {
            const t = { count: 0, plan: null, promises: [] };
            t.equal = (a, b) => { t.count += 1; if (a !== b) throw new Error('expected ' + a + ' to be ' + b); };
            t.rejects = promise => {
              const entry = { awaited: false }; t.count += 1; t.promises.push(entry); promise.catch(() => {});
              return { then(ok, no) { entry.awaited = true; return promise.then(() => { throw new Error('promise resolved instead of rejecting'); }, () => {}).then(ok, no); } };
            };
            try {
              await body(t);
              if (t.promises.some(p => !p.awaited)) throw new Error('the assertion was not awaited');
              if (t.plan !== null && t.plan !== t.count) throw new Error('expected number of assertions to be ' + t.plan + ', but got ' + t.count);
              return { ok: true, count: t.count, text: '' };
            } catch (error) { return { ok: false, count: t.count, text: error.message }; }
          }
          $('.nt-run').addEventListener('click', async () => {
            const right = $('.nt-door').value === 'right', out = [];
            $('.nt-run').disabled = $('.nt-door').disabled = true;
            for (const [name, body] of tests) out.push([name, await run(body)]);
            G.put($('.nt-rows'), out.map(([name, r]) => G.el('tr', { class: r.ok ? 'is-pass' : 'is-fail' }, G.el('td', {}, name), G.el('td', {}, r.ok ? 'passes' : 'fails'), G.el('td', {}, String(r.count)), G.el('td', {}, r.text))));
            const passed = out.filter(([, r]) => r.ok).length;
            G.put($('.nt-read'), right ? passed + ' of 5 tests pass, and the door is right. The other one has a mistake of its own: the missing await.' : passed + ' of 5 tests pass, although the door is broken. They did 0 checks.');
            $('.nt-run').disabled = $('.nt-door').disabled = false;
          });
        },
        read: 'With the broken door, two tests pass, and both did no check at all. With the right door the same two pass as well, so a green result says nothing. The last one still shows 0 checks there: its check runs after the test has ended. The runner follows the rules of Vitest 5, with shorter messages.'
      }
    ],
    mistakes: [
      { wrong: 'Checking an error in `catch`, with nothing that notices when no error comes.', right: 'Write `await expect(promise).rejects`, or add `expect.assertions(1)`.' },
      { wrong: 'Using `advanceTimersByTime` for code with `await` between its timers.', right: 'Use `await vi.advanceTimersByTimeAsync(ms)`.' },
      { wrong: 'Running all timers first and then attaching `expect(...).rejects`.', right: 'Attach first and keep the promise. Then run the timers, then await it.' },
      { wrong: 'Sharing one `Response` between several calls.', right: 'Return a new one from `mockImplementation` for each call.' },
      { wrong: 'Using an ordinary `const` inside the factory of `vi.mock`.', right: 'Create it with `vi.hoisted`.' },
      { wrong: 'Expecting `restoreAllMocks` to empty a `vi.fn()`.', right: 'Since version 4 it restores spies only. Use `mockReset` for the others.' },
      { wrong: 'Leaving fake timers on. The next test in the file then hangs.', right: 'Call `vi.useRealTimers()` in `afterEach`, in a setup file for all tests.' }
    ],
    say: [
      '"A test passes when its function ends without an error. So first I make sure that it waits for the promise, and that it fails when I break the code."',
      '"For a retry I use fake timers with the async functions, because each new timer is created after an `await`. I check one millisecond before the limit and at the limit."',
      '"I answer `fetch` with a new `Response` for each call. I test the bad status, no network and no answer, and not only the good case."',
      '"I replace the edges: clock, network, paid service. If many tests need a server, I use MSW, so that my real request code runs."'
    ],
    follow: [
      ['Why can `advanceTimersByTimeAsync` do what the sync function cannot?', 'It returns a promise and gives control back between the timers. In these pauses the code after each `await` runs and can create the next timer. A sync function cannot be interrupted, so promises wait until it is finished.'],
      ['When would you use `vi.spyOn` instead of `vi.mock`?', 'When I hold the object, for example `console` or an instance. The spy changes one method, only for as long as I want. `vi.mock` changes a whole import for the whole file.'],
      ['How would you test random waits, so-called jitter?', 'I pass the random function in, or spy on `Math.random` with a fixed value. Then I check the smallest and the largest wait. A test with real chance fails on some days only.'],
      ['Is it bad to check `toHaveBeenCalledTimes`?', 'It depends on whether the number is part of the promise. "Ask only once for a wrong code" is a rule of the locker. "Calls the helper three times" is only how the code looks today, and such a test breaks when somebody tidies up.'],
      ['Can you use this knowledge with Jest?', 'Most of it. `jest.fn`, fake timers with async versions, and hoisting exist there as well. Do not trust the details: `mockReset` in Jest gives an empty function, while Vitest goes back to the original code. So read the documentation of the version that you use.']
    ],
    quiz: [
      ['The lock always answers 503. How many requests are there after `vi.advanceTimersByTime(10_000)` directly after the start?', 'One. The answer waits in a promise, and a sync call gives promises no turn. The first wait of 500 ms has not begun.'],
      ['Which waits lie between four tries, and when does the last request go out?', '500, 1,000 and 2,000 ms. The last request goes out at 3,500 ms.'],
      ['Why does `expect(openDoor(12, \'0000\')).toBeTruthy()` always pass?', 'It checks the promise object and not its result. Every object is truthy.'],
      ['`vi.setSystemTime` jumps two days ahead. Is the reminder sent?', 'No. The date changes, but no timer fires. For that you must advance the timers.'],
      ['A status 500 comes back. Does `fetch` reject?', 'No. It resolves with `ok: false`. It rejects if there is no network or if the request is aborted.'],
      ['In Vitest 5, what does `vi.restoreAllMocks()` do to `const f = vi.fn()` with a prepared answer?', 'Nothing. It only puts back what `vi.spyOn` has replaced.'],
      ['The third keypad test passes in the whole file, but fails alone. What does this tell you?', 'It depends on wrong codes that the earlier tests have left in the module. Load a fresh module for each test.']
    ],
    takeaways: [
      'A test that does not wait can pass for a broken program. Await `resolves` and `rejects`.',
      'Fake timers move timers and dates. They do not move promises.',
      'Code with timers **and** `await` needs the functions that end in `Async`.',
      'Attach the expectation for an error before you run the clock.',
      'Give each call a new `Response`, and test errors and silence as well.',
      '`vi.mock` runs before your variables exist. `vi.hoisted` solves that.',
      'Clear empties the calls, reset also removes prepared answers, restore puts back spies.',
      'Replace only the edges, and watch each new test fail once.'
    ],
    related: ['test-what', 'mock-network-msw', 'rtl-jest-vitest-behaviour', 'event-loop', 'debounce-throttle-full'],
    staff: [
      'Treat an unhandled rejection in the test run as a fault, never as noise.',
      'Put cleaning up into the settings, and shuffle the tests, so that hidden dependence shows itself.',
      'Take many mocks in one test as a remark about the design of the code.',
      'Check your stand-ins now and then against the real server, because nobody else does.'
    ],
    sources: [
      ['Vitest: testing asynchronous code', 'https://vitest.dev/guide/learn/async'],
      ['Vitest: mocking timers', 'https://vitest.dev/guide/mocking/timers'],
      ['Vitest: mocking modules', 'https://vitest.dev/guide/mocking/modules'],
      ['Vitest: mocking requests', 'https://vitest.dev/guide/mocking/requests'],
      ['Vitest: the vi object', 'https://vitest.dev/api/vi'],
      ['Vitest: migration guide', 'https://vitest.dev/guide/migration'],
      ['Vitest: the option clearMocks', 'https://vitest.dev/config/clearmocks'],
      ['MDN: Response, bodyUsed', 'https://developer.mozilla.org/en-US/docs/Web/API/Response/bodyUsed']
    ],
    portal: {
      good: [
        'Await every `resolves` and `rejects`. A `catch` without `expect.assertions(1)` passes when no error comes.',
        'Use `advanceTimersByTimeAsync` when the code mixes timers and promises, a new `Response` for each call, `vi.hoisted` for mocks in a factory, and settings that clean up after each test.'
      ],
      code: { lang: 'js', tags: ['testing', 'vitest', 'async', 'mocking'], src: "vi.useFakeTimers();\nfetch.mockImplementation(async () => new Response('{}', { status: 500 }));\nconst check = expect(openDoor(12, '4711')).rejects.toThrow('HTTP 500');\nawait vi.runAllTimersAsync(); // promises get their turn\nawait check;\nexpect(fetch).toHaveBeenCalledTimes(4);" }
    }
  });
})();
