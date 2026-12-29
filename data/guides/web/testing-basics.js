(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('testing-basics', {
    schema: 3,
    id: 'testing-basics',
    track: 'web',
    order: 16,
    level: 'Easy',
    title: 'Testing basics: unit, integration and end-to-end tests',
    concepts: ['testing', 'vitest', 'playwright', 'quality'],
    verified: '2026-12-29',
    goal: 'After this guide you can write your first automatic tests, choose the right kind of test, and explain what makes a test good.',
    ask: ['What is the difference between **unit**, **integration** and **end-to-end** tests?', 'How do you decide **how many** of each to write?', 'What makes a frontend test **brittle**, and how do you avoid it?', 'What should you **mock**, and what should you not?'],
    plain: 'How can a program check my program, so that I do not have to click through everything by hand?',
    start: {
      know: 'You know functions and events in JavaScript, and you can run a command with npm.',
      need: 'The live boxes have a tiny `test` function built in, so that you can try tests here. In a real project you use a tool such as Vitest.'
    },
    words: [
      ['Test', 'A small program that checks another program.'], ['Assertion', 'The line that compares the result with what you expect.'], ['Unit test', 'Checks one small part alone, for example one function.'], ['Integration test', 'Checks several parts together.'], ['End-to-end test', 'Uses the finished application in a real browser, like a user.'], ['Role', 'What an element is for a user: a button, a heading, a text field.'], ['Mock', 'A replacement for something real, only for the test.'], ['Flaky', 'A test that sometimes passes and sometimes fails, without a change.'], ['Coverage', 'How much of the code ran during the tests.'],
      ['Static check', 'A tool reads the code without running it.'],
      ['Linter', 'A tool that finds suspicious places in the code, such as ESLint.'],
      ['Test runner', 'The program that finds and runs all tests, such as Vitest.'],
      ['Contract test', 'Checks that frontend and server mean the same data.'],
      ['Fake timers', 'A replaced clock that the test can turn forward.']
    ],
    big: [
      'You change one function. Does everything else still work? You could click through the whole application. After the next change, you would have to do it again. An automatic test does that for you in seconds.',
      'Every test has the same idea: do something, look at the result, and compare it with what you expect.',
      { figure: 'three' },
      'The three kinds of tests differ in how much of the application they use. The more they use, the more they can find. But they also get slower.'
    ],
    lesson: [
      {
        title: 'Your first test',
        body: [
          { word: ['Test', 'It has a name and a function. If the function ends without an error, the test has passed.'] },
          { word: ['Assertion', 'You write it with `expect`. If the comparison is wrong, the test fails.'] },
          { lines: { title: 'A test with Vitest', lang: 'js', rows: [
            ["import { test, expect } from 'vitest';", 'Get the two functions of the tool.'],
            ["import { add } from './add.js';", 'Get the function that you want to test.'],
            ["test('adds two numbers', () => {", 'The name says what should be true.'],
            ['  expect(add(2, 3)).toBe(5);', 'The assertion: 2 plus 3 must be 5.'],
            ['});', 'The end.']
          ] } },
          'You put this into a file such as `add.test.js` and start it with `npx vitest`.',
          { play: { id: 'first', title: 'Try it', task: 'One test fails. Is the test wrong, or the function? Repair the right one.', js: "// a tiny test tool, only for this page\nfunction test(name, run) {\n  try { run(); console.log('✓', name); }\n  catch (e) { console.log('✗', name, '->', e.message); }\n}\nfunction expect(value) {\n  return { toBe(wanted) {\n    if (value !== wanted) throw new Error(`got ${value}, expected ${wanted}`);\n  } };\n}\n\n// the function\nfunction isAdult(age) {\n  return age > 18;\n}\n\n// the tests\ntest('25 is an adult', () => expect(isAdult(25)).toBe(true));\ntest('12 is not an adult', () => expect(isAdult(12)).toBe(false));\ntest('18 is an adult', () => expect(isAdult(18)).toBe(true));", solution: "// a tiny test tool, only for this page\nfunction test(name, run) {\n  try { run(); console.log('✓', name); }\n  catch (e) { console.log('✗', name, '->', e.message); }\n}\nfunction expect(value) {\n  return { toBe(wanted) {\n    if (value !== wanted) throw new Error(`got ${value}, expected ${wanted}`);\n  } };\n}\n\n// the function: 18 counts too, so >= and not >\nfunction isAdult(age) {\n  return age >= 18;\n}\n\n// the tests\ntest('25 is an adult', () => expect(isAdult(25)).toBe(true));\ntest('12 is not an adult', () => expect(isAdult(12)).toBe(false));\ntest('18 is an adult', () => expect(isAdult(18)).toBe(true));" } },
          { think: { q: 'Why was the test with 18 the most useful one?', a: 'Because 18 is exactly at the border. Mistakes such as `>` in place of `>=` show up only there. Always test the borders.' } },
          { word: ['Test runner', 'The program that looks for all test files, runs them and reports the result. Vitest and Jest are the best known.'] },
          'There are several ways to compare. Two of them are often mixed up:',
          { table: { title: 'The most common comparisons', head: ['Assertion', 'Checks', 'Use it for'], rows: [['`toBe(5)`', 'the same value, like `===`', 'numbers, texts, booleans'], ['`toEqual({ a: 1 })`', 'the same content', 'objects and arrays'], ['`toContain(\'Milk\')`', 'is it in the list or text?', 'lists'], ['`toThrow(\'empty\')`', 'does the function throw this error?', '`expect(() => f()).toThrow()`']] } },
          'Why does `toBe` fail for two equal objects? You know it from the guide on objects. `===` compares the references, and two separate objects are never the same.'
        ]
      },
      {
        title: 'The layer below all tests: static checks',
        body: [
          'The cheapest test is one that you do not have to write. Some tools read your code without running it, and find mistakes while you type.',
          { word: ['Static check', 'A tool reads the code but does not run it. It finds mistakes that are visible in the text.'] },
          { word: ['Linter', 'Such a tool for suspicious places in the code. The usual one for JavaScript is **ESLint**.'] },
          { table: { title: 'Who finds what?', head: ['Tool', 'Finds, for example'], rows: [['TypeScript', '`user.nmae` does not exist; a text where a number is needed'], ['ESLint', 'A variable that is never used; a forgotten `await`; a hook inside an `if`'], ['Prettier', 'Nothing. It only formats the code, so that nobody argues about spaces.']] } },
          'These tools check **every** line, also the ones that no test runs. But they do not know what your program should do. `return price + discount` is correct in form, although it should be a minus.',
          'So static checks are the lowest layer. You do not write a test for something that TypeScript already guarantees, for example that a parameter is a number.',
          { think: { q: 'A function gets a price and gives back a price. Which mistake does TypeScript not find?', a: 'A wrong calculation. The types fit, but the result is wrong. For that you need a unit test.' } }
        ]
      },
      {
        title: 'Unit tests',
        body: [
          { word: ['Unit test', 'It is fast, often a few milliseconds. When it fails, you know at once which function is wrong.'] },
          'Most tests have three parts. It is easier to read when you separate them with an empty line:',
          { lines: { lang: 'js', rows: [
            ["test('takes 10 percent off', () => {", 'The rule, in words.'],
            ["  const product = { price: 200, discount: 10 };", '**Arrange:** prepare the data.'],
            ['  const result = finalPrice(product);', '**Act:** do the one thing that you want to test.'],
            ['  expect(result).toBe(180);', '**Assert:** check the result.'],
            ['});', 'The end.']
          ] } },
          'Unit tests are good for **rules and calculations**: prices, dates, filters, checks of input. Think of these cases: a normal value, the border, an empty value, and a wrong value.',
          { think: { q: 'The function `finalPrice` is tested completely. Does the user see the right price?', a: 'You do not know that yet. Maybe the page shows a different value, or it never calls the function. For that you need a test of the parts together.' } },
          '**Time in tests.** Suppose a function runs something after 5 seconds. Should the test wait 5 seconds? No. The tool can replace the clock:',
          { word: ['Fake timers', 'The test tool replaces `setTimeout`, `setInterval` and the date. The test decides when time passes.'] },
          { lines: { title: 'A message that disappears after 5 seconds', lang: 'js', rows: [
            ['vi.useFakeTimers();', 'From here on, time stands still.'],
            ['const hide = vi.fn();', 'A function that only remembers whether it was called.'],
            ['setTimeout(hide, 5000);', 'What the program does.'],
            ['vi.advanceTimersByTime(4999);', 'Turn the clock forward by almost 5 seconds.'],
            ['expect(hide).not.toHaveBeenCalled();', 'Not yet.'],
            ['vi.advanceTimersByTime(1);', 'One more millisecond.'],
            ['expect(hide).toHaveBeenCalledTimes(1);', 'Now it was called, exactly once.'],
            ['vi.useRealTimers();', 'Give the real clock back. Otherwise the next test gets into trouble.']
          ] } },
          'The whole test takes a few milliseconds, and it checks the border exactly.'
        ]
      },
      {
        title: 'Integration tests',
        body: [
          { word: ['Integration test', 'In frontend, this is usually one component or one page: show it, use it, and look at what the user would see.'] },
          { lines: { title: 'With Testing Library', lang: 'js', rows: [
            ["test('adds an item to the list', async () => {", 'What the user can do.'],
            ['  render(<ShoppingList />);', 'Shows the component in a simulated page.'],
            ["  await user.type(screen.getByLabelText('Item'), 'Milk');", 'Type into the field with the label "Item".'],
            ["  await user.click(screen.getByRole('button', { name: 'Add' }));", 'Click the button with the text "Add".'],
            ["  expect(screen.getByText('Milk')).toBeVisible();", 'Is "Milk" on the page now?'],
            ['});', 'The end.']
          ] } },
          { word: ['Role', 'The test finds elements as a user does: by role and text, not by class.'] },
          'This has a second benefit. If the test does not find the button by its role, a person with a screen reader does not find it either.',
          { demo: 0 },
          { think: { q: 'A designer changes the class `btn-blue` to `btn-green`. Should a test fail?', a: 'No. The page still does the same thing. A test that fails here is looking at the wrong thing.' } },
          '**Where does this page exist?** There is no browser window. The tests run in Node, and Node has no page, as you know. So the tool uses **jsdom**. That is a package that imitates the DOM in JavaScript: elements, events, forms.',
          'It imitates a lot, but it calculates **no layout**. In jsdom, every element is 0 pixels wide. So you cannot test whether something is covered, whether it fits on a phone, or what a media query does. For such questions you need a real browser.'
        ]
      },
      {
        title: 'End-to-end tests',
        body: [
          { word: ['End-to-end test', 'A tool such as Playwright starts a real browser and clicks through your application.'] },
          { lines: { title: 'With Playwright', lang: 'js', rows: [
            ["test('a user can order', async ({ page }) => {", '`page` is a real browser tab.'],
            ["  await page.goto('/products');", 'Opens the page.'],
            ["  await page.getByRole('button', { name: 'Add to cart' }).click();", 'Clicks. Playwright waits by itself until the button is ready.'],
            ["  await expect(page.getByText('1 item')).toBeVisible();", 'Waits until this text appears.'],
            ['});', 'The end.']
          ] } },
          'Such a test checks everything together: frontend, server and database. That is its strength. But it is slow, and it can fail for many reasons that have nothing to do with your code.',
          'So write only a few, for the ways that must never break: logging in, ordering, paying.',
          { think: { q: 'An end-to-end test for ordering fails. What do you know, and what do you not know?', a: 'You know that ordering is broken. You do not know where: in the page, on the server or in the network. Smaller tests tell you that.' } }
        ]
      },
      {
        title: 'Contract tests: do both sides mean the same?',
        body: [
          'Your integration test uses a prepared answer of the server: `{ "price": 20 }`. The test passes. Then the people of the server rename the field to `amount`. Their tests pass, and your tests pass too. Only the real page is broken.',
          'Both sides tested against their **own** idea of the data. Nobody checked whether the two ideas fit.',
          { word: ['Contract test', 'It checks that the data has the form on which frontend and server agreed. That agreement is the contract.'] },
          { ordered: ['Both teams write down the form of the data in one file, for example as an **OpenAPI** description. It says for each address which fields exist and which type they have.', 'On the server, a test checks: do our real answers fit this file?', 'In the frontend, a test checks: do our prepared answers fit the same file?'] },
          'If somebody renames a field now, one of the two tests fails on the same day. The advantage over an end-to-end test: both sides are tested alone, so it is fast, and you know at once which side has changed.',
          { think: { q: 'The server adds a new field that you do not use. Should your contract test fail?', a: 'No. Additional fields do not harm you. Check only the fields that you really need. Otherwise the test fails for no reason.' } }
        ]
      },
      {
        title: 'How many of each?',
        body: [
          { table: { title: 'Comparing the three', head: ['', 'Unit', 'Integration', 'End-to-end'], rows: [['Uses', 'One function', 'Several parts', 'Everything'], ['Speed', 'Milliseconds', 'Fractions of a second', 'Seconds'], ['Shows you the place', 'Exactly', 'Roughly', 'Hardly'], ['Good for', 'Rules', 'What a user does on a page', 'The most important ways']] } },
          'The rule for choosing: **take the cheapest test that can find the mistake.** For a wrong calculation, a unit test is enough. For "the button does nothing", you need an integration test.',
          { demo: 1 },
          { think: { q: 'You have 40 rules for prices. Do you write 40 end-to-end tests?', a: 'No. Write 40 unit tests, which take less than a second together. And one end-to-end test that shows that the price arrives on the page.' } }
        ]
      },
      {
        title: 'Replacing things',
        body: [
          'A test should not send a real payment. And it should not depend on a server that may be offline. So you replace such things:',
          { word: ['Mock', 'For example a server that always gives the same answer, or a clock that always shows the same time.'] },
          { table: { title: 'What should you replace?', head: ['Replace', 'Do not replace'], rows: [['The network', 'Your own functions'], ['The time and the date', 'Your own components'], ['Payments, emails', 'Simple libraries for calculations'], ['Random numbers', 'What you want to test']] } },
          'The left side is outside your program. The right side is your program. If you replace your own code, the test checks only the replacement.',
          { figure: 'edges' },
          { play: { id: 'clock', title: 'Try it: a replaced clock', task: 'The greeting depends on the time. Because the hour comes in from outside, the test can choose it. Add a test for 20 o\'clock.', js: "function greeting(hour) {\n  if (hour < 12) return 'Good morning';\n  if (hour < 18) return 'Good afternoon';\n  return 'Good evening';\n}\n\nconst check = (got, wanted) => console.log(got === wanted ? '✓' : '✗', got);\n\ncheck(greeting(9), 'Good morning');\ncheck(greeting(12), 'Good afternoon');", solution: "function greeting(hour) {\n  if (hour < 12) return 'Good morning';\n  if (hour < 18) return 'Good afternoon';\n  return 'Good evening';\n}\n\nconst check = (got, wanted) => console.log(got === wanted ? '✓' : '✗', got);\n\ncheck(greeting(9), 'Good morning');\ncheck(greeting(12), 'Good afternoon');\ncheck(greeting(20), 'Good evening');" } },
          { think: { q: 'Why would a function that reads the time itself be hard to test?', a: 'The result would depend on when you run the test. In the morning it would pass, and in the evening it would fail.' } }
        ]
      },
      {
        title: 'Good tests and bad tests',
        body: [
          { word: ['Flaky', 'The worst kind of test. Soon nobody believes it any more, also not when it is right.'] },
          'The usual reason is waiting in the wrong way:',
          { lines: { lang: 'js', rows: [
            ['await sleep(2000);', '**Bad.** Sometimes 2 seconds are not enough, and normally they are too many.'],
            ["await expect(page.getByText('Saved')).toBeVisible();", '**Good.** Waits exactly until the text is there.']
          ] } },
          { word: ['Coverage', 'For example 80 percent: so many of the lines ran during the tests. It does **not** say that the results were checked.'] },
          'Two habits help you more than a high number:',
          { ordered: ['When somebody reports a mistake, first write a test that shows it. The test must fail. Then repair the code, and the test passes.', 'Break the code once on purpose. Does the test fail? If not, it is worth nothing.'] },
          { think: { q: 'The coverage is 100 percent. Is the program free of mistakes?', a: 'No. Each line ran, but maybe nobody checked the result, or an important input was never tried.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which query should you use?', body: [
        'Testing Library recommends this order: `getByRole` with a name first, then `getByLabelText` for fields, then `getByText`. Use `getByTestId` only when nothing else works, because users cannot see a test id.'
      ] },
      { title: 'getBy, queryBy and findBy', body: [
        '`getBy…` gives an error when nothing is found. `queryBy…` gives `null`, so you use it to check that something is **not** there. `findBy…` waits until the element appears.'
      ] },
      { title: 'Stub, spy and mock', body: [
        'The words are often mixed up. A **stub** gives a prepared answer. A **spy** remembers how it was called. A **mock** also has expectations about these calls. In Vitest, `vi.fn()` can do all three.'
      ] },
      { title: 'When tests run', body: [
        'A server runs all tests for each pull request. This is called **CI**, continuous integration. A change with a failing test is not merged. If end-to-end tests take too long, run them in parallel, and only the most important ones for each pull request.'
      ] }
    ],
    walk: [
      'A function that checks a password, and its tests. Look at how the tests describe the rules:',
      { code: { label: 'password.test.js', lang: 'js', src: "import { describe, test, expect } from 'vitest';\nimport { checkPassword } from './password.js';\n\ndescribe('checkPassword', () => {\n  test('accepts 8 characters with a digit', () => {\n    expect(checkPassword('sunny123')).toBe('ok');\n  });\n\n  test('rejects 7 characters', () => {\n    expect(checkPassword('sunny12')).toBe('too short');\n  });\n\n  test('rejects a password without a digit', () => {\n    expect(checkPassword('sunnyday')).toBe('needs a digit');\n  });\n\n  test('rejects an empty password', () => {\n    expect(checkPassword('')).toBe('too short');\n  });\n});", notes: [
        '**`describe`** only puts tests together under one heading.',
        '**The names** of the tests read like a list of the rules. If one fails, you know at once which rule is broken.',
        '**The border** is tested on both sides: 8 characters are accepted, 7 are not.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'The tests are there already, and they fail. Write the function so that all four pass. Tip: `/\\d/.test(text)` checks whether there is a digit.', js: "function checkPassword(text) {\n  \n}\n\nconst check = (got, wanted) => console.log(got === wanted ? '✓' : '✗', wanted);\n\ncheck(checkPassword('sunny123'), 'ok');\ncheck(checkPassword('sunny12'), 'too short');\ncheck(checkPassword('sunnyday'), 'needs a digit');\ncheck(checkPassword(''), 'too short');", solution: "function checkPassword(text) {\n  if (text.length < 8) return 'too short';\n  if (!/\\d/.test(text)) return 'needs a digit';\n  return 'ok';\n}\n\nconst check = (got, wanted) => console.log(got === wanted ? '✓' : '✗', wanted);\n\ncheck(checkPassword('sunny123'), 'ok');\ncheck(checkPassword('sunny12'), 'too short');\ncheck(checkPassword('sunnyday'), 'needs a digit');\ncheck(checkPassword(''), 'too short');" } }
    ],
    mistakes: [
      { wrong: 'Finding elements by their CSS class.', right: 'Use the role and the text. Classes change with the design.' },
      { wrong: 'Waiting with a fixed time.', right: 'Wait for what you expect, for example for a text.' },
      { wrong: 'Replacing everything with mocks.', right: 'Replace only what is outside: network, time, payment.' },
      { wrong: '100 percent coverage means no mistakes.', right: 'It only means that every line ran. It does not say that anything was checked.' },
      { wrong: 'Testing everything end to end, because that is realistic.', right: 'It is slow and fails easily. Check rules with unit tests.' },
      { wrong: '`expect(list).toBe([1, 2])`', right: '`toBe` compares references, so it always fails here. Use `toEqual`.' },
      { wrong: 'Testing in jsdom whether a menu is covered by something.', right: 'jsdom calculates no layout. Use a test in a real browser.' },
      { wrong: 'All tests with prepared answers pass, so the page works with the real server.', right: 'The server may have changed its data. A contract test finds that.' }
    ],
    say: [
      'A unit test checks one function alone and is very fast. An integration test checks several parts together, for example a component that I use like a user. An end-to-end test uses the whole application in a real browser.',
      'I choose the cheapest test that can find the mistake: many tests for rules, tests with Testing Library for the behaviour of pages, and a few end-to-end tests for the most important ways.',
      'I find elements by role and text and not by class, wait for results and not for a fixed time, and replace only the outside, such as the network. When a mistake is reported, I first write a test that fails.'
    ],
    follow: [
      ['Do you test private functions?', 'Not directly. I test them through the public function that uses them. If that is hard, the function should perhaps be in its own file.'],
      ['Are snapshot tests useful?', 'Small ones can be. Large snapshots of whole pages change all the time, and people accept the new version without reading it.'],
      ['Do you write tests before the code?', 'For a reported mistake, always. For clear rules, often, because it makes me think about the result first.'],
      ['A test is flaky. What do you do?', 'I look for the reason: a fixed waiting time, data shared between tests, or an animation. I repair it soon, or take it out until it is repaired.'],
      ['What do static checks find, and what not?', 'TypeScript and ESLint find typing mistakes, wrong types and suspicious code in every line, without running it. They do not know what the program should do. A wrong calculation needs a test.'],
      ['How do you test something with a delay?', 'With fake timers. The test replaces the clock and turns it forward itself. So it is fast, and I can check the moment before and after exactly.'],
      ['What is a contract test?', 'Frontend and server agree on the form of the data in one description. Both sides test against it. So a renamed field is noticed at once, without starting the whole system.']
    ],
    quiz: [
      ['What are the three parts of a test?', 'Arrange, act and assert: prepare, do, check.'],
      ['Which kind of test for a function that calculates a discount?', 'A unit test.'],
      ['How do you find a button in Testing Library?', "`screen.getByRole('button', { name: 'Save' })`."],
      ['What does 80 percent coverage mean?', '80 percent of the code ran during the tests. Whether the results are right is another question.'],
      ['Which of these do you replace in a test: the network, your own function, the current time?', 'The network and the time.'],
      ['Why should you see a new test fail once?', 'To know that it can fail. A test that always passes protects nothing.'],
      ['What is the difference between `toBe` and `toEqual`?', '`toBe` compares like `===`. `toEqual` compares the content of objects and arrays.'],
      ['Why can a test in jsdom not check whether a page fits on a phone?', 'jsdom imitates the DOM, but it calculates no sizes and positions.'],
      ['Which method turns the fake clock forward?', '`vi.advanceTimersByTime(ms)`.']
    ],
    takeaways: [
      'A test does something and compares the result with what you expect.',
      'Unit: one function. Integration: several parts. End-to-end: the whole application.',
      'Take the cheapest test that can find the mistake.',
      'Find elements by role and text, like a user.',
      'Wait for a result and never for a fixed time.',
      'Replace only what is outside your program.',
      'For each reported mistake, write a test that fails first.',
      'Static checks are the lowest layer: they read every line but do not know your rules.',
      '`toBe` for simple values, `toEqual` for objects and arrays.',
      'Contract tests make sure that frontend and server mean the same data.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 190', title: 'Three kinds of tests',
        desc: 'Three bars. The lowest and widest is unit, many and fast. In the middle integration. At the top the narrowest, end-to-end, few and slow.',
        caption: 'Many small and fast tests, and a few large ones.',
        svg: `${B(110, 8, 140, 52, 'f-red', 'end-to-end', 'few, slow')}${B(60, 68, 240, 52, 'f-yellow', 'integration', 'parts together')}${B(10, 128, 340, 52, 'f-green', 'unit', 'many, fast')}`
      },
      {
        id: 'edges', viewBox: '0 0 360 150', title: 'Replace only the outside',
        desc: 'In the middle your program, which stays real. Left the network, right the clock; both are replaced in the test.',
        caption: 'Everything inside stays real. Only the outside is replaced.',
        svg: `${B(6, 40, 92, 66, 'f-grey d-dash', 'network', 'replaced')}${B(122, 20, 116, 106, 'f-green', 'your code', 'real')}${B(262, 40, 92, 66, 'f-grey d-dash', 'clock', 'replaced')}${L('M98 73 H122')}${L('M238 73 H262')}`
      }
    ],
    demos: [
      {
        title: 'Which test survives the change?',
        intro: 'The button is `<button class="btn-blue">Save</button>`. Choose what a colleague changes.',
        markup: `<div class="demo-controls"><label>Change <select class="br-s"><option value="0">nothing</option><option value="1">class becomes btn-green</option><option value="2">button becomes a div</option><option value="3">text becomes "Send"</option></select></label></div><div class="demo-stage"><p>querySelector('.btn-blue'): <b class="br-a"></b></p><p>getByRole('button', { name: 'Save' }): <b class="br-b"></b></p></div><p class="demo-readout br-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = [['passes', 'passes', 'Both tests find the button.'], ['FAILS', 'passes', 'For the user, nothing has changed. The first test complains for no reason.'], ['passes', 'FAILS', 'The div cannot be reached with the keyboard. Only the second test notices this real problem.'], ['passes', 'FAILS', 'The user sees something else now. Is that wanted? Then change the test too.']];
          function draw() { const r = R[$('.br-s').value]; G.put($('.br-a'), r[0]); G.put($('.br-b'), r[1]); G.put($('.br-r'), r[2]); }
          $('.br-s').addEventListener('change', draw); draw();
        },
        read: 'A good test fails when something changes **for the user**, and only then.'
      },
      {
        title: 'Which kind of test?',
        intro: 'Read the mistake and choose the cheapest test that can find it.',
        markup: `<div class="demo-stage"><b class="ki-q"></b></div><div class="demo-controls"><button type="button" data-k="unit">Unit</button><button type="button" data-k="integration">Integration</button><button type="button" data-k="end-to-end">End-to-end</button><button type="button" class="ki-n">Next</button></div><p class="demo-readout ki-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The tax is rounded in the wrong way.', 'unit', 'It is a calculation. One function is enough to find it.'], ['A click on Add does nothing.', 'integration', 'The button, the event and the list must work together.'], ['After logging in, the server does not accept the cookie.', 'end-to-end', 'You need a real browser and a real server.'], ['A date in February is not accepted.', 'unit', 'It is a rule about values. Test many dates in a few milliseconds.'], ['The error message does not appear when the field is empty.', 'integration', 'The form and the message are both on one page. You do not need a server.']];
          let at = 0;
          function draw() { G.put($('.ki-q'), Q[at][0]); G.put($('.ki-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-k]')) b.addEventListener('click', () => { const [, k, why] = Q[at]; G.put($('.ki-r'), (b.dataset.k === k ? 'Right. ' : 'There is a better choice: ' + k + '. ') + why); });
          $('.ki-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask yourself: what is the smallest part in which this mistake can be seen?'
      }
    ],
    prereqs: [['js-basics', 'functions'], ['dom-events', 'clicks and forms'], ['async-js', '`await`'], ['npm-bundlers', 'how to install and start a tool'], ['react-basics', 'what a component is']],
    related: ['vitest-async-mocking', 'playwright-flaky-e2e', 'playwright-network-mocking', 'vitest-sonarqube-coverage', 'accessibility-basics'],
    staff: [
      'Plan tests from the list of mistakes that would hurt customers.',
      'Give every flaky test an owner and a date, and do not hide it with retries.',
      'Check that the fakes still agree with the real server.',
      'Keep a human look and production error reports for what tests cannot see.'
    ],
    sources: [
      ['martinfowler.com: The practical test pyramid', 'https://martinfowler.com/articles/practical-test-pyramid.html'],
      ['vitest.dev: Getting started', 'https://vitest.dev/guide/'],
      ['vitest.dev: Coverage', 'https://vitest.dev/guide/coverage.html'],
      ['testing-library.com: Which query should I use?', 'https://testing-library.com/docs/queries/about/'],
      ['playwright.dev: Best practices', 'https://playwright.dev/docs/best-practices'],
      ['playwright.dev: Auto-waiting', 'https://playwright.dev/docs/actionability'],
      ['playwright.dev: Continuous integration', 'https://playwright.dev/docs/ci'],
      ['Vitest: Fake timers', 'https://vitest.dev/guide/mocking/timers'],
      ['Vitest: Expect', 'https://vitest.dev/api/expect'],
      ['ESLint: Core concepts', 'https://eslint.org/docs/latest/use/core-concepts/']
    ],
    portal: {
      good: ['Unit tests check one piece, integration tests check pieces together, end-to-end tests drive the real application. Use the cheapest test that can catch the risk.', 'Test behaviour through roles and labels, fake only the edges, wait for results, and turn each reported fault into a test.'],
      code: { lang: 'js', tags: ['testing', 'vitest', 'playwright', 'quality'], src: "import { expect, test } from 'vitest';\nimport { finalPrice } from './price.js';\n\ntest('takes 10 percent off', () => {\n  const product = { price: 200, discount: 10 }; // arrange\n  const result = finalPrice(product); // act\n  expect(result).toBe(180); // assert\n});" }
    }
  });
})();
