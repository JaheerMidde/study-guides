(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('vitest-async-mocking', {
    schema: 3,
    id: 'vitest-async-mocking',
    track: 'js',
    order: 20,
    level: 'Medium',
    title: 'Test async code with Vitest: fake timers, mocked fetch, and module mocks',
    concepts: ['testing', 'vitest', 'async', 'mocking'],
    verified: '2026-12-29',
    goal: 'After this guide you can test code with promises, timers and requests, quickly and without a real network.',
    ask: ['How do you test a **retry** or a **debounce** without waiting for real time?', 'How do you test that a promise **rejects**, and how can such a test pass by mistake?', 'How do you replace `fetch` or a whole module?', 'What is the difference between **clear**, **reset** and **restore**?'],
    plain: 'How do you test something that happens only later, or depends on a server?',
    start: {
      know: 'You have seen a simple test: `test(\'…\', () => { expect(add(1, 2)).toBe(3); })`. You know promises and `await`.',
      need: '**Vitest** is a tool that runs tests. Real time and a real server make tests slow and unreliable. So we replace both.'
    },
    words: [
      ['Vitest', 'A test tool that fits Vite. Very similar to Jest.'], ['Assertion', 'A line with `expect` that must be true.'], ['Fake timers', 'A clock that you turn forward yourself.'], ['Mock', 'A replacement for a function. It remembers its calls.'], ['Spy', 'It watches a real function of an object.'], ['Module mock', 'A replacement for a whole imported file.'], ['Hoisting', 'A line is moved to the very top before the program runs.'], ['Reject', 'A promise ends with an error.'],
      ['expect.assertions', 'Says how many assertions must run in this test.'],
      ['Polling', 'Asking again and again in short intervals until something is true.']
    ],
    big: [
      { figure: 'edges' },
      { table: { title: 'What do you replace, and with what?', head: ['Real', 'Replacement'], rows: [['the clock', '`vi.useFakeTimers()`'], ['the network', 'a mocked `fetch`'], ['a single function', '`vi.fn()`'], ['a method of an object', '`vi.spyOn(object, \'name\')`'], ['an imported file', '`vi.mock(\'./file.js\')`']] } },
      'Replace only what lies at the **edge** of your program. The code that you want to test always stays real.'
    ],
    lesson: [
      {
        title: 'A test must wait',
        body: [
          { word: ['Vitest', 'It calls your test function. If it ends without an error, the test has passed.'] },
          { word: ['Assertion', '`expect(…)` throws an error if something is not right. But only if the line is reached **in time**.'] },
          { play: { id: 'wait', title: 'Try it: the test that does not wait', wait: 300, js: "const load = async () => 'wrong value';\n\nasync function test(name, fn) {\n  try {\n    await fn();\n    console.log('passed:', name);\n  } catch (error) {\n    console.log('FAILED:', name);\n  }\n}\nconst check = (a, b) => { if (a !== b) throw new Error(a + ' is not ' + b); };\n\nasync function main() {\n  await test('without await', () => { load().then(v => { try { check(v, 'Pen'); } catch { console.log('  (nobody hears this error)'); } }); });\n  await test('with await', async () => { check(await load(), 'Pen'); });\n}\nmain();", task: 'Both tests check the same wrong value. Why does the first one pass?' } },
          'The rule: make the test function `async`, and write `await` in front of everything that takes time.',
          { think: { q: 'How do you find out whether a test really checks something?', a: 'Break the code on purpose. If the test stays green, it is worth nothing.' } }
        ]
      },
      {
        title: 'Test an error',
        body: [
          { word: ['Reject', 'Sometimes the error is exactly what you expect: a wrong password **should** fail.'] },
          { code: { label: 'login.test.js', lang: 'js', src: "// Dangerous: passes even if no error comes\ntest('wrong password', async () => {\n  try {\n    await login('asha', 'wrong');\n  } catch (error) {\n    expect(error.message).toBe('Wrong password');\n  }\n});\n\n// Better\ntest('wrong password', async () => {\n  await expect(login('asha', 'wrong')).rejects.toThrow('Wrong password');\n});" } },
          { lines: { title: 'The three words', lang: 'js', rows: [
            ['expect(login(…))', 'You pass the **promise**, without `await` before it.'],
            ['.rejects', 'It must end with an error. If not, the test fails.'],
            ['.toThrow(\'Wrong password\')', 'And the message must contain this text.'],
            ['await expect(…)', 'The whole line needs the `await`.']
          ] } },
          { think: { q: 'Why does the first version pass if `login` suddenly accepts every password?', a: 'No error comes, so `catch` is skipped, and with it the only `expect`. A test without a checked line is green.' } },
          '**If you cannot avoid the `try`,** for example because you want to check several things about the error, say how many checks must run:',
          { word: ['expect.assertions', '`expect.assertions(2)` at the beginning of the test. If fewer or more than two `expect` lines were reached at the end, the test fails.'] },
          { code: { label: 'login.test.js', lang: 'js', src: "test('wrong password', async () => {\n  expect.assertions(2);\n  try {\n    await login('asha', 'wrong');\n  } catch (error) {\n    expect(error.message).toBe('Wrong password');\n    expect(error.status).toBe(401);\n  }\n});", notes: ['If `login` accepts the password, no `expect` runs. Zero is not two, so the test fails. That is what we want.', '**`expect.hasAssertions()`** is the weaker form: at least one must run.'] } }
        ]
      },
      {
        title: 'Turn the clock yourself',
        body: [
          { word: ['Fake timers', 'After `vi.useFakeTimers()`, no real time passes. You say: "now 500 milliseconds have gone by".'] },
          { lines: { title: 'debounce.test.js', lang: 'js', rows: [
            ['beforeEach(() => vi.useFakeTimers());', 'Before each test, the real clock is replaced by one that you turn yourself.'],
            ['afterEach(() => vi.useRealTimers());', 'After each test, the real clock comes back.'],
            ['test(\'waits 500 ms, then calls once\', () => {', 'The name says what should happen.'],
            ['  const save = vi.fn();', 'An empty function that remembers its calls.'],
            ['  const later = debounce(save, 500);', 'The function that we test, with a pause of 500 milliseconds.'],
            ['  later(\'P\');', 'The first key press.'],
            ['  later(\'Pen\');', 'The second one directly after it. It has to cancel the first.'],
            ['  vi.advanceTimersByTime(499);', 'Turn the clock forward by 499 milliseconds. Nothing really waits.'],
            ['  expect(save).not.toHaveBeenCalled();', 'It must still be too early.'],
            ['  vi.advanceTimersByTime(1);', 'One more millisecond: now the 500 are complete.'],
            ['  expect(save).toHaveBeenCalledTimes(1);', 'Exactly one call, not two.'],
            ['  expect(save).toHaveBeenCalledWith(\'Pen\');', 'And with the last text.'],
            ['});', '']
          ] } },
          { word: ['Mock', '`vi.fn()` gives an empty function that remembers how often and with what it was called.'] },
          'Notice 499 and then 1: we check **directly before** and **directly at** the limit. This finds the most mistakes.',
          { demo: 0 },
          { think: { q: 'Why `vi.useRealTimers()` in `afterEach`?', a: 'Otherwise the clock stands still in the next test too. A test that really waits would then hang until the time limit.' } }
        ]
      },
      {
        title: 'Timers and promises together',
        body: [
          'A retry waits, asks, waits again: timer, `await`, timer. The fake clock moves only **timers**. The code after an `await` needs a turn of its own.',
          { stepper: 'retry' },
          'So there is a second version of every function, with `Async` at the end. It lets the promises have their turn between the timers:',
          { code: { label: 'retry.test.js', lang: 'js', src: "test('gives up after three tries', async () => {\n  const ask = vi.fn().mockRejectedValue(new Error('offline'));\n\n  const check = expect(retry(ask, { times: 3, wait: 100 })).rejects.toThrow('offline');\n  await vi.runAllTimersAsync();\n  await check;\n\n  expect(ask).toHaveBeenCalledTimes(3);\n});" } },
          { lines: { title: 'The order matters', lang: 'js', rows: [
            ['const check = expect(…).rejects…', 'First attach the expectation. Otherwise the promise fails while nobody is listening.'],
            ['await vi.runAllTimersAsync();', 'Then let all the timers run.'],
            ['await check;', 'Last, wait for the result.']
          ] } },
          { think: { q: 'What would happen with `await retry(…)` and fake timers, without turning the clock?', a: 'The test would hang. The code waits for a timer, and nobody moves the clock.' } }
        ]
      },
      {
        title: 'Replace fetch',
        body: [
          { lines: { title: 'load.test.js', lang: 'js', rows: [
            ['beforeEach(() => vi.stubGlobal(\'fetch\', vi.fn()));', 'Before each test, the global `fetch` is replaced by an empty mock function.'],
            ['afterEach(() => vi.unstubAllGlobals());', 'After each test, the real one comes back.'],
            ['test(\'gives the product\', async () => {', 'First test: the good case.'],
            ['  fetch.mockImplementation(async () => Response.json({ id: 7, name: \'Pen\' }));', 'Say what the mock answers. `Response.json` makes a real answer with JSON in it.'],
            ['  expect(await loadProduct(7)).toEqual({ id: 7, name: \'Pen\' });', 'The function must give back the product from the answer.'],
            ['  expect(fetch).toHaveBeenCalledWith(\'/api/products/7\');', 'And it must have asked at the right address.'],
            ['});', ''],
            ['test(\'reports a server error\', async () => {', 'Second test: the server has a problem.'],
            ['  fetch.mockImplementation(async () => new Response(\'\', { status: 500 }));', 'An empty answer with status 500.'],
            ['  await expect(loadProduct(7)).rejects.toThrow(\'Status 500\');', '`rejects` waits until the promise fails, and `toThrow` checks the message. Do not forget the `await`.'],
            ['});', '']
          ] } },
          'We use a real `Response`, not a self-made object with `json()`. In this way `ok`, `status` and `json()` behave as in the browser.',
          'And we make a **new** answer for each call. The body of a `Response` can be read only once.',
          { ordered: ['The good answer.', 'A bad status, such as 404 or 500.', 'No network: `fetch` itself rejects.', 'An empty list.'] },
          { think: { q: 'When is MSW better than a mocked `fetch`?', a: 'With many tests or whole components. MSW plays a server for all requests. You describe the answers once, and your complete request code runs.' } }
        ]
      },
      {
        title: 'Replace a function or a file',
        body: [
          { word: ['Spy', '`vi.spyOn(console, \'error\')` watches one method. The object stays the same.'] },
          { word: ['Module mock', '`vi.mock(\'./analytics.js\')` replaces the whole file for all who import it.'] },
          { word: ['Hoisting', 'Vitest moves `vi.mock` to the **very top**, even before the imports. So the factory cannot see your normal variables yet.'] },
          { code: { label: 'cart.test.js', lang: 'js', src: "const { track } = vi.hoisted(() => ({ track: vi.fn() }));\nvi.mock('./analytics.js', () => ({ track }));\n\nimport { addToCart } from './cart.js';\n\ntest('reports the product', () => {\n  addToCart('Pen');\n  expect(track).toHaveBeenCalledWith('added', 'Pen');\n});" } },
          '`vi.hoisted` moves up too. So `track` already exists when the factory needs it.',
          { table: { title: 'Tidy up between the tests', head: ['Function', 'What it does'], rows: [['`mockClear`', 'forgets the calls'], ['`mockReset`', 'forgets the calls **and** your prepared answers'], ['`mockRestore`', 'puts the real method back (for spies)']] } },
          'Simplest: put `clearMocks: true` and `restoreMocks: true` into the configuration. Then nobody can forget it.',
          { think: { q: 'A test needs six mocks before it can start. What does this tell you?', a: 'The code does too much at once. Take the calculation out into a function of its own. It can then be tested without a mock.' } }
        ]
      },
      {
        title: 'Clear, reset, restore: what is left over?',
        body: [
          'A mock remembers things. If you do not tidy up, the second test sees the calls of the first one. Then a test passes alone but fails together with the others.',
          'A mock has three layers: the list of its **calls**, its prepared **behaviour**, and, for a spy, the **real method** that it covers. Each of the three functions goes one layer deeper:',
          { table: { title: 'What is gone afterwards?', head: ['', 'Calls', 'Behaviour', 'Real method back?'], rows: [['`mockClear`', 'forgotten', 'stays', 'no'], ['`mockReset`', 'forgotten', 'back to the beginning', 'no'], ['`mockRestore`', 'forgotten', 'back to the beginning', '**yes**, for `vi.spyOn`']] } },
          '**What is "the beginning"?** With `vi.fn()` it is an empty function that returns `undefined`. With `vi.fn(add)` it is `add` again. This was different in older versions and is still different in Jest, so look at your version.',
          { play: { id: 'layers', title: 'Try it: the three layers, rebuilt', wait: 100, task: 'This is a small copy of the idea in plain JavaScript. Replace `mockClear` with `mockReset` and look at the last line.', js: "function fn(original = () => undefined) {\n  let now = original;\n  const mock = (...args) => {\n    mock.calls.push(args);\n    return now(...args);\n  };\n  mock.calls = [];\n  mock.mockReturnValue = value => { now = () => value; };\n  mock.mockClear = () => { mock.calls = []; };\n  mock.mockReset = () => { mock.mockClear(); now = original; };\n  return mock;\n}\n\nconst price = fn();\nprice.mockReturnValue(20);\nconsole.log(price('Pen'), 'calls:', price.calls.length);\n\nprice.mockClear();\nconsole.log('calls:', price.calls.length);\nconsole.log('answer:', price('Pen'));", solution: "function fn(original = () => undefined) {\n  let now = original;\n  const mock = (...args) => {\n    mock.calls.push(args);\n    return now(...args);\n  };\n  mock.calls = [];\n  mock.mockReturnValue = value => { now = () => value; };\n  mock.mockClear = () => { mock.calls = []; };\n  mock.mockReset = () => { mock.mockClear(); now = original; };\n  return mock;\n}\n\nconst price = fn();\nprice.mockReturnValue(20);\nconsole.log(price('Pen'), 'calls:', price.calls.length);\n\nprice.mockReset();\nconsole.log('calls:', price.calls.length);\nconsole.log('answer:', price('Pen'));" } },
          'There is one version of each for **all** mocks: `vi.clearAllMocks()`, `vi.resetAllMocks()` and `vi.restoreAllMocks()`. **Careful:** in newer versions of Vitest, `vi.restoreAllMocks()` only puts back the real methods of spies. It no longer clears the calls of a normal `vi.fn()`.',
          { think: { q: 'You spy on `console.error` to keep the output quiet, and forget to restore it. What can happen?', a: 'In all later tests of this file, real errors are swallowed as well. You search for a long time, because nothing is printed.' } }
        ]
      },
      {
        title: 'Waiting for something without knowing when',
        body: [
          'Sometimes there is no promise that you could wait for. You start something, and at some time a value changes. How long should the test wait?',
          'A fixed pause of 500 ms is the worst answer. On a slow computer it is too short, and the test fails now and then. On a quick one, every run wastes time.',
          { word: ['Polling', 'Try the check every 50 ms. As soon as it succeeds, go on. If it has not succeeded after one second, the test fails.'] },
          { lines: { title: 'vi.waitFor', lang: 'js', rows: [
            ["startUpload(file);", 'Returns no promise.'],
            ['await vi.waitFor(() => {', 'Runs this function again and again.'],
            ["  expect(status()).toBe('finished');", 'As long as this line throws an error, it goes on trying.'],
            ['}, { timeout: 2000, interval: 50 });', 'The longest time and the pause between two attempts. Without this: 1000 and 50.']
          ] } },
          '`expect.poll(() => status()).toBe(\'finished\')` does the same for a single value. Testing Library has `waitFor` and `findBy…` for elements on the page, and they work in the same way.',
          '**Two rules.** Put only checks into the function and no actions, because it runs several times: a click in it would click several times. And if you **can** wait for a promise, do that. It is quicker, and the error message is better.',
          { think: { q: 'With fake timers, no real time passes. Does `vi.waitFor` then wait for ever?', a: 'No. Vitest notices the fake clock and moves it forward by the interval at each attempt.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Jest or Vitest?', body: [
        'Almost everything has the same name: `jest.fn` and `vi.fn`, `jest.useFakeTimers` and `vi.useFakeTimers`. There are differences in detail, for example with `mockReset`. So look into the documentation of your version.'
      ] },
      { title: 'Do not test your own replacement', body: [
        'If you mock `loadProduct` and then check that `loadProduct` returns a pen, you have tested only the mock. Something of your real code must lie between.'
      ] },
      { title: 'Unhandled rejection', body: [
        'If this message appears although the tests are green, an error has occurred that nobody was waiting for. Vitest counts it as a failure. Look for a missing `await`.'
      ] },
      { title: 'Chance and dates', body: [
        'With `vi.setSystemTime(new Date(\'2026-01-31\'))` you fix today\'s date. With `vi.spyOn(Math, \'random\').mockReturnValue(0.5)` you fix chance.'
      ] }
    ],
    walk: [
      'Here is the code of `retry`, and beside it the complete tests. Read the tests like a description:',
      { code: { label: 'retry.js', lang: 'js', src: "export async function retry(ask, { times = 3, wait = 100 } = {}) {\n  for (let i = 1; ; i++) {\n    try {\n      return await ask();\n    } catch (error) {\n      if (i >= times) throw error;\n      await new Promise(done => setTimeout(done, wait));\n    }\n  }\n}" } },
      { code: { label: 'retry.test.js', lang: 'js', src: "import { afterEach, beforeEach, expect, test, vi } from 'vitest';\nimport { retry } from './retry.js';\n\nbeforeEach(() => vi.useFakeTimers());\nafterEach(() => vi.useRealTimers());\n\ntest('returns the first good answer', async () => {\n  const ask = vi.fn().mockResolvedValue('Pen');\n  await expect(retry(ask)).resolves.toBe('Pen');\n  expect(ask).toHaveBeenCalledTimes(1);\n});\n\ntest('asks again after 100 ms', async () => {\n  const ask = vi.fn()\n    .mockRejectedValueOnce(new Error('offline'))\n    .mockResolvedValue('Pen');\n  const result = retry(ask);\n\n  await vi.advanceTimersByTimeAsync(99);\n  expect(ask).toHaveBeenCalledTimes(1);\n  await vi.advanceTimersByTimeAsync(1);\n  expect(ask).toHaveBeenCalledTimes(2);\n  await expect(result).resolves.toBe('Pen');\n});\n\ntest('gives up after three tries', async () => {\n  const ask = vi.fn().mockRejectedValue(new Error('offline'));\n  const check = expect(retry(ask)).rejects.toThrow('offline');\n  await vi.runAllTimersAsync();\n  await check;\n  expect(ask).toHaveBeenCalledTimes(3);\n});", notes: [
        '**Three tests:** immediately good, good at the second attempt, never good.',
        '**`mockRejectedValueOnce`** applies to one call only. After that, `mockResolvedValue` applies.',
        '**99 and 1:** so the test also notices if someone changes the waiting time.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: '`expect` in a `.then` that nobody waits for.', right: 'The test ends earlier and passes. Use `await`.' },
      { wrong: 'Checking an error only in `catch`.', right: '`await expect(promise).rejects.toThrow(…)`.' },
      { wrong: '`advanceTimersByTime` for code with `await`.', right: 'Use the version with `Async`.' },
      { wrong: 'The same `Response` for several calls.', right: 'Its body can be read only once. Make a new one each time.' },
      { wrong: 'A normal variable inside the factory of `vi.mock`.', right: '`vi.mock` runs first. Create the variable with `vi.hoisted`.' },
      { wrong: 'A fixed pause, `await sleep(500)`, before the check.', right: 'Too short on slow computers, too long on quick ones. Use `vi.waitFor`, or wait for the promise.' },
      { wrong: 'A click inside `waitFor`.', right: 'The function runs several times. Click before it, and only check inside.' }
    ],
    say: [
      'First I make sure that the test waits, and that it fails when I break the code. For errors I use rejects and not a catch block.',
      'For retry and debounce I take fake timers, and the async functions as soon as promises are involved. I check directly before and directly at the limit.',
      'I replace only the edges: clock, network, paid services. For fetch I return real Response objects, and I test the bad answers too. After each test everything is put back.'
    ],
    follow: [
      ['When `vi.spyOn`, when `vi.mock`?', '`spyOn` if I have the object in my hand and want to change one method. `vi.mock` if the tested file imports the function itself.'],
      ['Is `toHaveBeenCalledTimes` good?', 'Yes, if the number is part of the requirement, such as "three tries". Otherwise the test breaks with every small rebuild.'],
      ['How do you test random waiting times?', 'Fix `Math.random`, and test the smallest and the largest value.'],
      ['How do you replace only one function of a module?', 'In the factory, load the original with `await importOriginal()`, spread it, and overwrite the one function.'],
      ['What is `expect.assertions(n)` for?', 'It makes sure that exactly n checks have run. So a test cannot pass only because the `catch` was never reached.'],
      ['How do you wait for something that gives you no promise?', 'With `vi.waitFor`. It repeats the check in short intervals until it succeeds or the time is over.']
    ],
    quiz: [
      ['When does a test pass?', 'When its function ends without an error.'],
      ['How do you check that a promise fails?', '`await expect(promise).rejects.toThrow(…)`'],
      ['What does the fake clock not move?', 'Promises. For that you need the `Async` versions.'],
      ['Why must `rejects` be attached before the clock runs?', 'Otherwise the promise fails while nobody is listening.'],
      ['Which function forgets calls and prepared answers?', '`mockReset`.'],
      ['What should you never mock?', 'The code that you want to test.'],
      ['What stays after `mockClear`?', 'The prepared behaviour. Only the calls are forgotten.'],
      ['How often may the function in `vi.waitFor` run?', 'Many times. So it must contain only checks.']
    ],
    takeaways: [
      '`async` test, and `await` before everything that takes time.',
      '`rejects` instead of `try` and `catch`.',
      'Fake timers: one millisecond before, and at the limit.',
      'With promises: `advanceTimersByTimeAsync`.',
      'Replace only the edges, and tidy up after each test.',
      'Clear forgets calls, reset also the behaviour, restore also puts the real method back.',
      'No fixed pauses: wait for the promise, or repeat the check with `vi.waitFor`.'
    ],
    figures: [
      {
        id: 'edges', viewBox: '0 0 360 200', title: 'Replace only the edges',
        desc: 'Your code in the middle stays real. Clock, network and analytics around it are replaced.',
        caption: 'Green stays real, yellow is replaced in the test.',
        svg: `${L('M110 100 H130')}${L('M230 100 H250')}${L('M180 74 V56')}${B(130, 74, 100, 52, 'f-green', 'your code', 'real')}${B(10, 78, 100, 44, 'f-yellow', 'clock', 'fake timers')}${B(250, 78, 100, 44, 'f-yellow', 'network', 'fetch mock')}${B(120, 10, 120, 44, 'f-yellow', 'analytics', 'vi.mock')}${B(120, 148, 120, 40, 'f-blue', 'the test')}${A('M180 148 V128')}`
      }
    ],
    steppers: [
      {
        id: 'retry', viewBox: '0 0 360 160', title: 'Why the simple clock is not enough',
        desc: 'First call fails, a timer is set after an await. The clock runs the timer. The second call is behind another await, so only the async version reaches it.',
        svg: frames([
          ['The first question is asked. Its answer comes over a promise.', `${B(8, 20, 104, 44, 'f-blue', 'ask 1')}${A('M112 42 H128')}${B(130, 20, 104, 44, 'f-grey', 'timer', 'not set yet')}${A('M234 42 H250')}${B(252, 20, 100, 44, 'f-grey', 'ask 2')}`],
          ['It failed. The code after the await sets the timer. This needs a turn for the promises.', `${B(8, 20, 104, 44, 'f-red', 'ask 1', 'failed')}${A('M112 42 H128')}${B(130, 20, 104, 44, 'f-yellow', 'timer', '100 ms')}${A('M234 42 H250')}${B(252, 20, 100, 44, 'f-grey', 'ask 2')}`],
          ['The simple clock turned too early: at that moment there was no timer. So nothing happens.', `${B(8, 20, 104, 44, 'f-red', 'ask 1', 'failed')}${A('M112 42 H128')}${B(130, 20, 104, 44, 'f-yellow', 'timer', 'still waits')}${A('M234 42 H250')}${B(252, 20, 100, 44, 'f-grey', 'ask 2')}${T(8, 110, 'advanceTimersByTime(100)', 'd-bold')}`],
          ['The Async version first lets the promises finish, then moves the clock, and so on.', `${B(8, 20, 104, 44, 'f-red', 'ask 1', 'failed')}${A('M112 42 H128')}${B(130, 20, 104, 44, 'f-green', 'timer', 'done')}${A('M234 42 H250')}${B(252, 20, 100, 44, 'f-green', 'ask 2')}${T(8, 110, 'advanceTimersByTimeAsync(100)', 'd-bold')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Your own clock',
        intro: 'debounce(save, 500). Call it, then turn the clock yourself.',
        markup: `<div class="demo-controls"><button type="button" class="cl-c">Call later()</button><button type="button" data-t="1">+1 ms</button><button type="button" data-t="100">+100 ms</button><button type="button" data-t="499">+499 ms</button></div><div class="demo-stage"><p>Clock: <b class="cl-n">0</b> ms</p><p>Timer due at: <b class="cl-d">none</b></p><p>save was called: <b class="cl-s">0</b> times</p></div><p class="demo-readout cl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let now = 0, due = null, n = 0;
          function draw(m) { $('.cl-n').textContent = now; $('.cl-d').textContent = due === null ? 'none' : due; $('.cl-s').textContent = n; G.put($('.cl-r'), m); }
          $('.cl-c').addEventListener('click', () => { due = now + 500; draw('The timer was set again, to ' + due + '.'); });
          for (const b of root.querySelectorAll('[data-t]')) b.addEventListener('click', () => { now += +b.dataset.t; if (due !== null && now >= due) { due = null; n++; draw('The time has come: save runs.'); } else draw(due === null ? 'Nothing is waiting.' : 'Still ' + (due - now) + ' ms.'); });
          draw('No real time passes here. Only you turn the clock.');
        },
        read: 'Call, +499, and nothing happens. +1, and it runs. This is exactly what the test checks.'
      },
      {
        title: 'Which one do you use?',
        intro: 'What do you replace in this test?',
        markup: `<div class="demo-stage"><b class="vq-q"></b></div><div class="demo-controls"><button type="button" data-a="fake">Fake timers</button><button type="button" data-a="fn">vi.fn()</button><button type="button" data-a="spy">vi.spyOn</button><button type="button" data-a="mock">vi.mock</button><button type="button" data-a="none">Nothing</button><button type="button" class="vq-n">Next</button></div><p class="demo-readout vq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = { fake: 'fake timers', fn: 'vi.fn()', spy: 'vi.spyOn', mock: 'vi.mock', none: 'nothing' };
          const Q = [['A message disappears after 5 seconds', 'fake', 'Nobody wants to wait 5 seconds in a test.'], ['A component gets onSave as a prop', 'fn', 'Pass an empty function and check its calls.'], ['Does the code write to console.error?', 'spy', 'You watch one method of an existing object.'], ['The tested file imports a payment library', 'mock', 'The import is replaced for the whole file.'], ['formatPrice(1050) should give 10.50', 'none', 'A pure function needs no replacement.']]; let at = 0;
          function draw() { G.put($('.vq-q'), Q[at][0]); G.put($('.vq-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.vq-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'Better: ' + N[Q[at][1]] + '. ') + Q[at][2]));
          $('.vq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The best test is the one that needs no replacement.'
      }
    ],
    prereqs: [['async-js', 'promises and `await`'], ['testing-basics', 'what a test is'], ['event-loop', 'why promises and timers are different things']],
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
      good: ['Await every `resolves` and `rejects`. A `catch` without `expect.assertions(1)` passes when no error comes.', 'Use `advanceTimersByTimeAsync` when the code mixes timers and promises, a new `Response` for each call, `vi.hoisted` for mocks in a factory, and settings that clean up after each test.'],
      code: { lang: 'js', tags: ['testing', 'vitest', 'async', 'mocking'], src: "vi.useFakeTimers();\nconst ask = vi.fn().mockRejectedValue(new Error('offline'));\nconst check = expect(retry(ask, { times: 3 })).rejects.toThrow('offline');\nawait vi.runAllTimersAsync(); // promises get their turn\nawait check;\nexpect(ask).toHaveBeenCalledTimes(3);" }
    }
  });
})();
