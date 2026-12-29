(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('test-what', {
    schema: 3,
    id: 'test-what',
    track: 'testing',
    order: 1,
    level: 'Easy',
    title: 'What should you test?',
    concepts: ['testing', 'architecture', 'quality'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide what is worth a test, which kind of test you take, and what you can leave out.',
    ask: ['How do you decide **what** to test, and at which **level**?', 'What should you **not** test?', 'Why is **100% code coverage** not a proof?', 'What makes a test **flaky**, and what do you do about it?'],
    plain: 'You cannot test everything. So where do you begin?',
    start: {
      know: 'You know what a test looks like: `test(\'…\', () => { expect(…).toBe(…) })`.',
      need: 'A test costs time: to write, to run and to maintain. It pays only if it would **find a mistake that hurts**. Remember this one sentence.'
    },
    words: [
      ['Unit test', 'Tests one small part alone, for example a function.'], ['Integration test', 'Tests several parts together, for example a form.'], ['End-to-end test', 'Clicks through the real app in a real browser.'], ['Risk', 'How bad is a mistake, and how likely?'], ['Boundary', 'The place where the result changes, for example exactly 18.'], ['Implementation detail', 'How something is built inside. The user does not see it.'], ['Coverage', 'How much of the code has run during the tests.'], ['Flaky test', 'A test that sometimes fails without a change.'], ['Regression', 'Something that used to work is broken.'],
      ['Property-based test', 'A test with a rule that must hold for very many random inputs.'],
      ['Shrinking', 'Making the failing input as small as possible.']
    ],
    big: [
      'Two questions, always in this order:',
      { ordered: ['**What** would hurt most if it were broken? Test that first.', '**Which kind** of test is the cheapest one that finds this mistake?'] },
      { figure: 'levels' }
    ],
    lesson: [
      {
        title: 'Begin where it hurts',
        body: [
          { word: ['Risk', 'Multiply the damage by the probability.'] },
          { table: { title: 'A shop', head: ['Part', 'Damage', 'Likely?', 'Test it?'], rows: [['Calculating the total', 'High: money', 'High: many rules', '**First**'], ['Paying', 'High', 'Medium', '**Yes**'], ['Searching products', 'Medium', 'Medium', 'Yes'], ['Text on "About us"', 'Low', 'Low', 'No']] } },
          'What makes a mistake likely? Code that changes often, many `if`s, dates, money, and everything that has already been broken once.',
          { demo: 0 },
          { think: { q: 'You come to a project without any tests. What do you write first?', a: 'One test that goes through the most important way from beginning to end, for example buying something. Then small tests for the calculation of the money.' } }
        ]
      },
      {
        title: 'Three kinds of tests',
        body: [
          { word: ['Unit test', 'Runs in milliseconds. Ideal for calculating and checking.'] },
          { word: ['Integration test', 'In React: show the form, type, click, check the message.'] },
          { word: ['End-to-end test', 'The closest to reality, but slow. With Playwright or Cypress.'] },
          { table: { title: 'Which mistake is found where?', head: ['Mistake', 'Cheapest test'], rows: [['Typing mistake in a name', 'TypeScript, no test at all'], ['Discount is calculated wrongly', 'Unit'], ['The button does not call the function', 'Integration'], ['Login, buying and paying do not fit together', 'End-to-end']] } },
          'Take the **cheapest** one that would find the mistake. You do not need a real browser to check 10 percent of 200.',
          { think: { q: 'How many end-to-end tests does a shop need?', a: 'A few: buying, logging in, perhaps cancelling. Only the ways that must never be broken.' } }
        ]
      },
      {
        title: 'Finding the interesting cases',
        body: [
          { word: ['Boundary', 'Mistakes sit there, because people confuse `>` and `>=`.'] },
          'The rule: free delivery **from** 500. So test 499, 500 and 501, and not 300 and 900.',
          { play: { id: 'bound', title: 'Try it: find the mistake', wait: 100, js: "function delivery(total) {\n  return total > 500 ? 0 : 40;\n}\n\nfunction check(total, expected) {\n  const result = delivery(total);\n  console.log(total, result === expected ? 'ok' : 'WRONG: ' + result + ' instead of ' + expected);\n}\n\ncheck(499, 40);\ncheck(500, 0);\ncheck(501, 0);", task: 'Repair the function. With 300 and 900, you would never have found the mistake.', solution: "function delivery(total) {\n  return total >= 500 ? 0 : 40;\n}\n\nfunction check(total, expected) {\n  const result = delivery(total);\n  console.log(total, result === expected ? 'ok' : 'WRONG: ' + result + ' instead of ' + expected);\n}\n\ncheck(499, 40);\ncheck(500, 0);\ncheck(501, 0);" } },
          'Go through this list for every function and every form:',
          { list: ['**Nothing:** empty list, empty text, `null`', '**One** and **very many**', '**Exactly the boundary**, and one before and after it', '**Twice:** double click', '**It fails:** the server answers with an error', '**It is slow:** what do you see in the meantime?'] },
          { think: { q: 'A field for the age accepts 18 to 99. Which values do you test?', a: '17, 18, 99, 100, and an empty field. Perhaps also "abc".' } }
        ]
      },
      {
        title: 'Let the computer look for cases',
        body: [
          'You think of five cases. But mistakes like to hide where nobody has thought of. There is a kind of test that invents hundreds of inputs itself:',
          { word: ['Property-based test', 'You do not write "input 3 gives 6" but a **rule** that must hold for **all** inputs: "sorting never loses an entry". The tool invents 100 or more random inputs and checks the rule for each.'] },
          'Which rules can one find? Four questions help nearly always:',
          { table: { title: 'Four kinds of rules', head: ['Question', 'Example'], rows: [
            ['does something stay the same?', 'sorting: as many entries as before'],
            ['is there and back the beginning again?', '`decode(encode(x))` is `x`'],
            ['does doing it twice change anything?', '`clean(clean(x))` is `clean(x)`'],
            ['is a slow but simple version equal?', 'the quick search finds the same as going through everything']
          ] } },
          { play: { id: 'property', title: 'Try it: find the hidden mistake', task: 'Repair `chunk`, and run it again. How many rounds are tested then?', js: "function chunk(list, size) {                      // cut a list into pieces\n  const out = [];\n  for (let i = 0; i + size <= list.length; i += size) out.push(list.slice(i, i + size));\n  return out;\n}\nconsole.log('my own example:', JSON.stringify(chunk([1, 2, 3, 4], 2)));       // looks right\n\nconst random = n => Math.floor(Math.random() * n);\nlet rounds = 0, failure = null;\nwhile (rounds < 200 && !failure) {\n  rounds++;\n  const list = Array.from({ length: random(8) }, () => random(10)), size = 1 + random(4);\n  const back = chunk(list, size).flat();                                      // the rule: put together, it is the same list\n  if (JSON.stringify(back) !== JSON.stringify(list)) failure = { list, size, back };\n}\nconsole.log(failure ? 'the rule is broken, for example with ' + JSON.stringify(failure) : rounds + ' rounds, all right');" } },
          'The own example was green. The rule shows at once: with 5 entries and size 2, the last one is missing.',
          'In real projects take the library **fast-check**. It can do two more things that you do not want to write yourself:',
          { word: ['Shrinking', 'If a list with 37 entries fails, the tool makes it smaller and smaller, as long as it still fails. In the end it says: "`[0]` with size 2". That is much easier to understand.'] },
          'And it prints a number, the **seed**. With it you can repeat exactly the same random run. Without it, such a test would be flaky.',
          { code: { label: 'with fast-check', lang: 'js', src: "import fc from 'fast-check';\n\ntest('chunk loses nothing', () => {\n  fc.assert(fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 10 }), (list, size) => {\n    expect(chunk(list, size).flat()).toEqual(list);\n  }));\n});", notes: ['`fc.array(fc.integer())` means: invent lists of whole numbers, also the empty one.'] } },
          'Use it for functions with many possible inputs: reading text, dates, money, sorting. For a button that opens a menu it brings nothing.',
          { think: { q: 'Why not only such tests, and no examples at all?', a: 'An example also explains: "2 times 90 is 180". One reads it and understands the function. A rule finds mistakes, but it often does not say what the result should be. Take both.' } }
        ]
      },
      {
        title: 'Test what the user sees',
        body: [
          { word: ['Implementation detail', 'For example the name of a state variable, or which function was called inside.'] },
          { code: { label: 'bad: checks the inside', lang: 'js', src: "expect(component.state.isOpen).toBe(true);" } },
          { code: { label: 'good: checks what the user sees', lang: 'js', src: "await user.click(screen.getByRole('button', { name: 'Menu' }));\nexpect(screen.getByRole('link', { name: 'About us' })).toBeVisible();" } },
          'The first test breaks if you rename `isOpen`, although everything works. The second one breaks only when the menu is really broken.',
          { figure: 'inside' },
          { think: { q: 'You tidy up the code without changing the behaviour. 30 tests fail. What does this tell you?', a: 'The tests check the inside and not the behaviour. They make tidying up harder instead of easier.' } }
        ]
      },
      {
        title: 'What you do not test',
        body: [
          'Leaving something out is also a decision. This usually needs no test:',
          { list: ['That React or a library works. They have tests of their own.', 'What TypeScript already checks.', 'Exact colours and distances.', 'Simple passing on without any logic.', 'The whole page as a snapshot: it changes all the time, and at some point everybody presses "update" without looking.'] },
          { word: ['Regression', 'So for every mistake that reached users: first write a test that **fails**, then repair it.'] },
          'Why in this order? If the test fails first, you know that it really sees the mistake.',
          { think: { q: 'You write the test after the repair, and it is green. What do you not know?', a: 'Whether it would have been red before. Perhaps it checks something else and is always green.' } }
        ]
      },
      {
        title: 'Coverage and flaky tests',
        body: [
          { word: ['Coverage', 'It says which lines have **run**. It does not say whether anybody checked the result.'] },
          { play: { id: 'cov', title: 'Try it: 100 percent and still wrong', wait: 100, js: "function discount(price) {\n  return price * 0.9 - 5;   // the 5 is a mistake\n}\n\n// Test A: runs every line, checks nearly nothing\nconsole.log('A', typeof discount(100) === 'number' ? 'green' : 'red');\n\n// Test B: checks the result\nconsole.log('B', discount(100) === 90 ? 'green' : 'red');", task: 'Both tests have 100 percent coverage. Repair the function, so that B is green too.', solution: "function discount(price) {\n  return price * 0.9;\n}\n\nconsole.log('A', typeof discount(100) === 'number' ? 'green' : 'red');\nconsole.log('B', discount(100) === 90 ? 'green' : 'red');" } },
          'So use coverage as a map: it shows places that **nobody** has looked at. A goal such as "100 percent" only leads to tests like A.',
          { word: ['Flaky test', 'Today green, tomorrow red, then green again.'] },
          { table: { title: 'Causes', head: ['Cause', 'Repair'], rows: [['Waiting for a fixed time', 'Wait for something visible: `findByText`'], ['The real time or date', 'Set the clock in the test'], ['One test leaves something behind for the next', 'Clean up after each one'], ['The real network', 'Use a pretend answer']] } },
          { demo: 1 },
          { think: { q: 'A colleague says: "It is always red the first time, just run it again." What do you answer?', a: 'Then soon nobody believes red tests any more, not even the real ones. It has to be repaired, or taken out until somebody repairs it.' } }
        ]
      },
      {
        title: 'What does a good test look like?',
        body: [
          'A test is read when it is **red**, often by somebody who did not write it, at an inconvenient moment. So it must explain itself. The usual shape has three parts:',
          { lines: { title: 'three parts', lang: 'js', rows: [
            ["test('gives 10 percent from three pieces on', () => {", 'The name says the rule, not the name of the function. If it is red, one already knows what is broken.'],
            ['  const cart = { price: 100, count: 3 };', '**Prepare:** only what matters for this rule.'],
            ['  const result = total(cart);', '**Do:** exactly one thing.'],
            ['  expect(result).toBe(270);', '**Check:** a fixed number, not a calculation.'],
            ['});', 'The end.']
          ] } },
          'Why a fixed number? If you write `expect(result).toBe(100 * 3 * 0.9)`, you repeat the code in the test. If the rule in your head is wrong, both are wrong in the same way, and the test is green.',
          { table: { title: 'Bad and good names', head: ['Bad', 'Good'], rows: [
            ["`test('total')`", '`gives 10 percent from three pieces on`'],
            ["`test('works')`", '`an empty cart costs nothing`'],
            ["`test('bug 412')`", '`a voucher never makes the price negative (412)`']
          ] } },
          'And **one** reason to fail per test. If a test checks ten things, the first mistake hides the other nine.',
          { think: { q: 'A test contains `if` and a loop. What do you say?', a: 'A test with logic can itself be wrong. Better use `test.each` with a table of inputs and results.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Pyramid or trophy?', body: [
        'The pyramid says: many unit tests, few end-to-end tests. The trophy says: most of them as integration tests. For React apps the second often fits better. What matters is the question "What is the cheapest test that finds it?"'
      ] },
      { title: 'Testing the tests', body: [
        'A tool such as Stryker changes your code on purpose, for example `>` into `>=`. If all tests stay green, one is missing. This is called **mutation testing**.'
      ] },
      { title: 'Replacing things', body: [
        'Replace only what lies outside: the server, the clock, chance. If you replace your own code, you only test your replacement.'
      ] },
      { title: 'Accessibility comes along', body: [
        'If you look for elements with `getByRole`, the test finds a button only if it is a real button. So you check a part of the accessibility at the same time.'
      ] }
    ],
    walk: [
      'A plan for a form "Register for the newsletter". First the thoughts, then the code:',
      { table: { title: 'The plan', head: ['What can go wrong?', 'Kind'], rows: [['The check of the address accepts "abc"', 'Unit'], ['No message for a wrong address', 'Integration'], ['Double click sends twice', 'Integration'], ['The server answers with an error', 'Integration'], ['Colour of the button', 'No test']] } },
      { code: { label: 'newsletter.test.jsx', lang: 'jsx', src: "test.each([\n  ['asha@example.com', true],\n  ['abc', false],\n  ['', false],\n  ['a@b', false]\n])('isEmail(%s) is %s', (text, expected) => {\n  expect(isEmail(text)).toBe(expected);\n});\n\ntest('shows an error if the server does not answer', async () => {\n  const user = userEvent.setup();\n  const send = vi.fn().mockRejectedValue(new Error('offline'));\n  render(<Newsletter send={send} />);\n\n  await user.type(screen.getByLabelText('Email'), 'asha@example.com');\n  await user.click(screen.getByRole('button', { name: 'Register' }));\n\n  expect(await screen.findByRole('alert')).toHaveTextContent('Try again');\n  expect(screen.getByLabelText('Email')).toHaveValue('asha@example.com');\n});", notes: [
        '**`test.each`**: one test, many cases. New cases cost only one line.',
        '**`mockRejectedValue`**: we pretend that the server is not there.',
        '**`findByRole`** waits until the message appears, and no longer.',
        '**The last line** checks something that is often forgotten: the input is still there after an error.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Trying to test everything.', right: 'Begin where a mistake hurts most.' },
      { wrong: 'Testing everything in the real browser.', right: 'The cheapest kind that finds the mistake.' },
      { wrong: 'Checking state variables.', right: 'Check what the user sees and does.' },
      { wrong: '100 percent coverage as a goal.', right: 'It only shows what has run.' },
      { wrong: 'Simply repeating flaky tests.', right: 'Find the cause.' },
      { wrong: 'Calculating the expected value with the same formula as the code.', right: 'Write the finished number. Otherwise both make the same mistake.' }
    ],
    say: [
      'I do not test everything. I ask where a mistake would hurt most, and how likely it is. Money, login and code that changes often come first.',
      'Then I take the cheapest test that would find the mistake: TypeScript for typing mistakes, unit tests for calculations and boundaries, integration tests for forms, and a few end-to-end tests for the most important ways.',
      'I test what the user sees, so that tidying up does not break any test. For each mistake that reached users, I first write a failing test. Coverage is a map for me and not a goal.'
    ],
    follow: [
      ['Do you write tests before or after the code?', 'For mistakes always before. For calculations with clear rules often before. For a new surface usually after, when its form is clear.'],
      ['How do you convince a team without tests?', 'I begin with one test for the most important way, and one for each repaired mistake. The benefit shows by itself.'],
      ['When is a mock a problem?', 'If it behaves differently from the real thing. Then the test is green and the app is broken. So replace only what lies outside.'],
      ['What do you do if tests are too slow?', 'Move checks down: what an end-to-end test checks can often be done by an integration test. And run them side by side.'],
      ['What is property-based testing?', 'I write a rule that must hold for all inputs, and a tool such as fast-check invents hundreds of them. If one fails, it makes the input as small as possible.']
    ],
    quiz: [
      ['What are the two factors of risk?', 'Damage and probability.'],
      ['Which test for the calculation of a discount?', 'A unit test.'],
      ['The rule is "from 500". Which three values?', '499, 500 and 501.'],
      ['What does coverage show?', 'Which lines have run, not whether the result is right.'],
      ['What do you do first with a mistake: repair or test?', 'Write a failing test.'],
      ['What is a frequent cause of flaky tests?', 'Waiting for a fixed time.'],
      ['Why does a property-based test print a seed?', 'With it the same random inputs can be made again. So a failure can be repeated.']
    ],
    takeaways: [
      'Test first what would hurt most.',
      'Take the cheapest kind that finds the mistake.',
      'Mistakes sit at the boundaries.',
      'Check the behaviour, not the inside.',
      'Coverage is a map. A flaky test is a mistake.'
    ],
    figures: [
      {
        id: 'levels', viewBox: '0 0 360 210', title: 'Four levels',
        desc: 'From bottom to top: TypeScript and lint, unit, integration, end-to-end. Upwards slower and closer to reality.',
        caption: 'The higher, the closer to reality, but the slower and more expensive.',
        svg: `${B(90, 8, 130, 42, 'f-red', 'end-to-end')}${B(65, 56, 180, 42, 'f-yellow', 'integration')}${B(40, 104, 230, 42, 'f-green', 'unit')}${B(15, 152, 280, 42, 'f-blue', 'TypeScript and lint')}${A('M308 192 V14')}${T(334, 24, 'slow', 'd-dim d-small d-mid')}${T(334, 186, 'fast', 'd-dim d-small d-mid')}`
      },
      {
        id: 'inside', viewBox: '0 0 360 160', title: 'From outside or inside',
        desc: 'The good test presses the button and reads the menu. The bad test looks at isOpen inside the component.',
        caption: 'The inside may change. The outside is the promise.',
        svg: `${B(130, 10, 224, 140, 'f-grey', '')}${T(242, 30, 'component', 'd-dim d-small d-mid')}${B(146, 42, 90, 40, 'f-green', 'button')}${B(146, 96, 90, 40, 'f-green', 'menu')}${B(254, 68, 88, 40, 'f-red', 'isOpen')}${B(6, 56, 84, 52, 'f-blue', 'test')}${A('M94 72 L142 62')}${A('M94 94 L142 112')}`
      }
    ],
    demos: [
      {
        title: 'What do you test first?',
        intro: 'Set the damage and the probability for the part "Calculating the total".',
        markup: `<div class="demo-controls"><label>Damage <input type="range" class="tw-d" min="1" max="5" value="5"> <span class="tw-dv"></span></label><label>Likely <input type="range" class="tw-l" min="1" max="5" value="4"> <span class="tw-lv"></span></label></div><div class="demo-stage"><ol class="tw-o"></ol></div><p class="demo-readout tw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const d = +$('.tw-d').value, l = +$('.tw-l').value; $('.tw-dv').textContent = d; $('.tw-lv').textContent = l; const L = [['Calculating the total', d * l], ['Paying', 15], ['Search', 9], ['Dark theme', 4], ['About us', 1]].sort((a, b) => b[1] - a[1]); $('.tw-o').replaceChildren(...L.map(([n, s]) => { const li = document.createElement('li'); li.textContent = n + ': ' + s; return li; })); const at = L.findIndex(x => x[0] === 'Calculating the total') + 1; G.put($('.tw-r'), 'Risk ' + d + ' × ' + l + ' = ' + d * l + '. It is now number ' + at + ' on the list.'); }
          $('.tw-d').addEventListener('input', draw); $('.tw-l').addEventListener('input', draw); draw();
        },
        read: 'The numbers are only estimates. The order is what you need.'
      },
      {
        title: 'Which kind of test?',
        intro: 'Choose the cheapest kind that would find the mistake.',
        markup: `<div class="demo-stage"><b class="tk-q"></b></div><div class="demo-controls"><button type="button" data-a="0">TypeScript or lint</button><button type="button" data-a="1">Unit</button><button type="button" data-a="2">Integration</button><button type="button" data-a="3">End-to-end</button><button type="button" data-a="4">No test</button><button type="button" class="tk-n">Next</button></div><p class="demo-readout tk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), K = ['TypeScript or lint', 'Unit', 'Integration', 'End-to-end', 'No test'];
          const Q = [['Exactly at 500 the delivery is not free', 1, 'A calculation at a boundary.'], ['The error message does not appear when the server fails', 2, 'Form, state and message work together.'], ['usr.nmae instead of user.name', 0, 'The editor underlines it at once.'], ['After the login, buying does not work any more', 3, 'Several pages and the real server.'], ['The blue is a little too light', 4, 'Somebody looks at it. A test would only be a nuisance.'], ['A double click sends the order twice', 2, 'Click twice, and check that it was sent once.']];
          let at = 0;
          function draw() { G.put($('.tk-q'), Q[at][0]); G.put($('.tk-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.tk-r'), (+b.dataset.a === a ? 'Right. ' : 'Cheaper or better: ' + K[a] + '. ') + w); });
          $('.tk-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Sometimes a neighbouring kind works too. Then the faster one wins.'
      }
    ],
    prereqs: [['testing-basics', 'how a test is written'], ['js-basics', 'functions and conditions'], ['react-basics', 'components']],
    related: ['testing-basics', 'rtl-jest-vitest-behaviour', 'mock-network-msw', 'frontend-testing-strategy', 'accessibility-testing-ci-axe'],
    staff: [
      'Keep a written risk list and revisit it after every serious fault.',
      'Run mutation testing on the files that handle money.',
      'Give every flaky test an owner and an expiry date.',
      'Delete tests that protect nothing.'
    ],
    sources: [
      ['Testing Library: Guiding principles', 'https://testing-library.com/docs/guiding-principles'],
      ['Testing Library: About queries', 'https://testing-library.com/docs/queries/about'],
      ['Vitest: Coverage', 'https://vitest.dev/guide/coverage.html'],
      ['Vitest: Mocking', 'https://vitest.dev/guide/mocking.html'],
      ['Playwright: Best practices', 'https://playwright.dev/docs/best-practices'],
      ['Playwright: Test retries', 'https://playwright.dev/docs/test-retries'],
      ['Playwright: Accessibility testing', 'https://playwright.dev/docs/accessibility-testing'],
      ['axe-core: README', 'https://github.com/dequelabs/axe-core'],
      ['Stryker: Vitest runner', 'https://stryker-mutator.io/docs/stryker-js/vitest-runner/'],
      ['Stryker: Mutant states and metrics', 'https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/']
    ],
    portal: {
      good: ['Rank by risk, then use the cheapest level that would find the fault.', 'Test behaviour, add a failing test for every fault, and treat coverage as a map and not a goal.'],
      code: { lang: 'js', tags: ['testing'], src: "test.each([[499, 40], [500, 0], [501, 0]])(\n  'delivery for %i costs %i', (total, cost) => expect(delivery(total)).toBe(cost));" }
    }
  });
})();
