(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text', m0 = 'd-mono d-small';
  // One stepper frame: the file on the left, what the run or the desk says on the right.
  const fr = (lt, lc, lk, rt, rc, rk, note) => `${T(186, 22, lt, 'd-dim d-mid')}${T(542, 22, rt, 'd-dim d-mid')}
    ${B(12, 34, 348, 150, lk)}${lc.map(([s, k], i) => T(24, 66 + i * 26, s, k || m0)).join('')}
    ${B(376, 34, 332, 150, rk)}${rc.map(([s, k], i) => T(388, 66 + i * 26, s, k || m0)).join('')}
    ${B(12, 198, 696, 44, 'f-none', [note, 'd-text'])}`;

  registerGuide('testing-basics', {
    schema: 2,
    id: 'testing-basics', track: 'web', order: 16, level: 'Easy',
    title: 'Testing basics: unit, integration and end-to-end tests',
    concepts: ['testing', 'vitest', 'playwright', 'quality'],
    verified: '2026-12-24',
    goal: 'A bicycle hire shop has a small price calculator on its website. One Saturday it told a customer that a ride of 20 minutes costs nothing. By the end of this guide you will be able to write the three kinds of test for such a page, say what each one finds and what it costs, keep your tests from breaking for the wrong reasons, and turn a mistake into a test before you repair it.',
    question: ['Testing basics: unit, integration and end-to-end tests.'],
    ask: [
      'What is the difference between **unit**, **integration** and **end-to-end** tests?',
      'How do you decide **how many** of each to write?',
      'What makes a frontend test **brittle**, and how do you avoid it?',
      'What should you **mock**, and what should you not?'
    ],
    plain: 'I changed my code. How can I find out in a few seconds, without clicking through the whole page by hand, that it still does what people need?',
    expects: [
      'That you can say **which pieces** each kind of test runs, and what it therefore can and cannot find.',
      'That you choose the **cheapest** test that can find a given mistake.',
      'That your tests check what a user **sees and does**, not how the code is built inside.',
      'That you fake only what is **slow, costly or out of your hands**.',
      'That you do not mistake a high **coverage** number for proof.'
    ],
    words: [
      ['Test', 'A small program that runs your code and fails if the result is not what you expect.'],
      ['Test runner', 'The tool that finds your tests, runs them and reports. Here: Vitest and Playwright Test.'],
      ['Assertion', 'The line that states what must be true, such as `expect(cents).toBe(400)`.'],
      ['Unit test', 'A test of one small piece on its own, for example one function.'],
      ['Integration test', 'A test of several pieces working together, such as a form and the price rules.'],
      ['End-to-end test', 'A test that uses the running application in a real browser, as a visitor would.'],
      ['Mock (fake)', 'A stand-in for a real part, which the test controls.'],
      ['Regression', 'Something that used to work and stopped working after a change.'],
      ['Brittle test', 'A test that fails although nothing is wrong for the user.'],
      ['Flaky test', 'A test that sometimes passes and sometimes fails on the same code.'],
      ['Role', 'What an element is to a user of assistive technology, such as button, checkbox or status.'],
      ['jsdom', 'An imitation of the page inside Node.js. It has elements and events, but draws nothing.'],
      ['Coverage', 'A report of which parts of the code ran while the tests ran.'],
      ['CI (continuous integration)', 'A server that runs your checks by itself for every proposed change.']
    ],
    prereqs: [['js-basics', 'functions, objects and promises are used in every test'], ['dom-events', 'what a click and a submit are'], ['npm-bundlers', 'how to install and run a tool']],
    analogy: {
      title: 'checking a bicycle before it leaves the shop',
      paras: [
        'Before a bike goes out, the mechanic can check things in three ways. She can hold one brake pad in her hand and measure it: quick, and exact, but it says nothing about the bike. She can put the wheel into the frame and squeeze the lever, to see that lever, cable and pad work **together**. Or she can ride round the block. The ride is the best proof, but it takes longest, it needs a dry road, and if something feels wrong, she still has to find out which part it was.',
        'Tests are the same. A unit test measures the pad, an integration test pulls the lever, and an end-to-end test rides the bike. A good workshop does many small checks and a few rides. And when a customer comes back with a fault, she first works out a check that **shows** the fault, repairs it, and keeps the check on the list.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 262', title: 'What each kind of test runs',
        desc: 'Three boxes inside one another. The inner box holds price.js, the price rules; a unit test runs only this. The middle box adds form.js, the form, in an imitated page called jsdom, with fake prices; an integration test runs this. The outer box adds a real browser and a real server that sends the files and the prices; an end-to-end test runs all of it.',
        caption: 'Each kind includes **more real parts** than the one inside it.',
        svg: `${B(12, 12, 696, 238, 'f-orange')}${T(28, 38, 'end-to-end: real browser + real server', 'd-bold')}
          ${B(28, 54, 526, 182, 'f-blue')}${T(44, 80, 'integration: the form in jsdom, fake prices', 'd-bold')}
          ${B(44, 96, 250, 124, 'f-green', ['unit', 'd-bold'], ['price.js', M], ['the price rules', S])}${B(308, 96, 230, 124, 'f-grey', ['form.js', M], ['reads fields,', S], ['shows the total', S])}
          ${B(568, 54, 126, 182, 'f-grey', ['server.js', m0], ['sends files', S], ['and prices', S])}`
      },
      {
        id: 'cost', viewBox: '0 0 720 208', title: 'The time of one test, drawn to scale',
        desc: 'Three bars from one run on a laptop. One unit test takes about one millisecond or less, a bar hardly visible. The form test takes 55 milliseconds. The browser test takes 652 milliseconds, almost twelve times the form test.',
        caption: 'One run on one laptop. Your numbers will differ, but the **order** stays.',
        svg: `${[['unit test', 1, 'about 1 ms or less', 'f-green'], ['integration test', 55, '55 ms', 'f-blue'], ['end-to-end test', 652, '652 ms', 'f-orange']].map(([n, ms, l, k], i) => { const y = 24 + i * 60, w = Math.max(1, Math.round(ms * 0.8)); return `${T(12, y + 24, n, 'd-bold')}<rect class="${k}" x="170" y="${y}" width="${w}" height="36" rx="${w < 16 ? 0 : 6}"/>${ms > 300 ? T(170 + w / 2, y + 24, l, 'd-text d-mid') : T(180 + w, y + 24, l)}`; }).join('')}`
      },
      {
        id: 'edges', viewBox: '0 0 720 222', title: 'What to fake and what to keep',
        desc: 'A row of five parts. The visitor, the form and the price rules are your own and are kept real in an integration test. The server with the price list and the clock are outside your code, and are replaced by fakes that the test controls.',
        caption: 'Fake at the **edge** of your code. Everything inside stays real.',
        svg: `<rect class="f-none d-dash" x="8" y="26" width="434" height="130" rx="10"/>${T(225, 18, 'your code: keep it real', 'd-good d-mid')}
          ${B(24, 56, 118, 70, 'f-green', ['clicks and', s0], ['typing', s0])}${A('M142 91 H164')}${B(168, 56, 114, 70, 'f-green', ['form.js', m0])}${A('M282 91 H304')}${B(308, 56, 118, 70, 'f-green', ['price.js', m0])}
          ${T(588, 18, 'outside: fake it', 'd-warn d-mid')}${B(470, 30, 238, 56, 'f-yellow', ['server: the price list', s0], ['vi.fn().mockResolvedValue', m0])}${B(470, 100, 238, 56, 'f-yellow', ['the clock', s0], ['vi.setSystemTime', m0])}
          ${A('M470 42 H225 V52')}${A('M470 128 H448')}${T(360, 196, 'Payment services and random numbers belong outside too.', 'd-dim d-mid')}`
      },
      {
        id: 'brittle', viewBox: '0 0 720 232', title: 'One rename, two tests',
        desc: 'The class of the total paragraph is renamed from total to sum. The visitor sees the same text. The test that looks for the class name fails with an error. The test that looks for the element with the role status still passes.',
        caption: 'The page did not change for the visitor, so **no test should change its mind**.',
        svg: `${B(150, 12, 420, 50, 'f-grey', ['class="total"  renamed to  class="sum"', m0])}${T(360, 88, 'the visitor still reads: Total: €4.00', 'd-bold d-mid')}
          ${A('M250 100 L190 122', '-bad')}${A('M470 100 L530 122', '-good')}
          ${B(12, 128, 342, 90, 'f-red', ['querySelector(".total")', m0], ['finds nothing: test fails', 'd-bad d-small'])}${B(366, 128, 342, 90, 'f-green', ['getByRole("status")', m0], ['finds the text: test passes', 'd-good d-small'])}`
      },
      {
        id: 'line', viewBox: '0 0 720 250', title: 'Full coverage, and still wrong',
        desc: 'A time line from 0 to 180 minutes for a city bike. The old code charges nothing below 30 minutes, 4 euros from 30 to 89, 8 euros from 90 to 149, and 12 euros from 150. The correct price is 4 euros up to 60 minutes, 8 euros up to 120, and 12 euros up to 180. The test tried 120 minutes, where both give 8 euros. A ride of 20 minutes, which shows the difference, was never tried.',
        caption: 'Every line ran, at **one input** where the wrong code happens to be right.',
        svg: (() => { const x = m => 100 + m * 3.3; const row = (y, parts) => parts.map(([a, b, t, k]) => B(x(a), y, x(b) - x(a), 40, k, [t, s0])).join('');
          return `${T(12, 67, 'old code', 'd-bold')}${row(42, [[0, 30, '€0', 'f-red'], [30, 90, '€4', 'f-grey'], [90, 150, '€8', 'f-grey'], [150, 180, '€12', 'f-grey']])}
          ${T(12, 127, 'correct', 'd-bold')}${row(102, [[0, 60, '€4', 'f-green'], [60, 120, '€8', 'f-green'], [120, 180, '€12', 'f-green']])}
          ${L(`M${x(20)} 30 V40 M${x(20)} 84 V100 M${x(20)} 144 V162`, ' d-dash')}${T(x(20), 24, '20 min: never tried', 'd-bad')}${L(`M${x(120)} 30 V40 M${x(120)} 84 V100 M${x(120)} 144 V162`, ' d-dash')}${T(x(120), 24, '120 min: tried', 'd-good d-mid')}
          ${L(`M${x(0)} 172 H${x(180)}`)}${[0, 30, 60, 90, 120, 150, 180].map(m => L(`M${x(m)} 172 V178`) + T(x(m), 196, String(m), 'd-dim d-small d-mid')).join('')}${T(x(90), 222, 'minutes (city bike), drawn to scale', 'd-dim d-mid')}`; })()
      }
    ],
    steppers: [{
      id: 'repair', viewBox: '0 0 720 254', title: 'A mistake becomes a test, then it is repaired',
      desc: 'Seven frames with the file on the left and what is seen on the right. A customer is told that 20 minutes cost 0 euros. A test is written that expects 400 cents. It fails, receiving 0. The line with Math.round is found. It is changed to Math.ceil. The test passes, more tests are added, and the case stays and runs for every change.',
      svg: `<g class="step-frame" data-caption="Step 1: the report. On Saturday a customer brought a city bike back after 20 minutes, and the calculator said the ride cost €0.00. The price is €4 for every started hour, so it should have said €4.00.">${fr('price.js, as it is', [['// nobody has looked yet', S], ['export function price(...)']], 'f-grey', 'the shop\'s page', [['City bike, 20 minutes'], ['Total: €0.00', 'd-bad']], 'f-red', 'A real case, with real numbers')}</g>
        <g class="step-frame" data-caption="Step 2: the shop has no tests yet. Before touching the code, Tom writes the case down as its first test. It has the input, the call and the result that the shop wants, in cents. Writing it first makes him say exactly what right means.">${fr('regression.test.js, new', [["test('20 minutes', () => {"], ['&#160;&#160;expect(price({'], ["&#160;&#160;&#160;&#160;bike: 'city', minutes: 20"], ['&#160;&#160;})).toBe(400);'], ['});']], 'f-blue', 'the run', [['not run yet', S]], 'f-grey', 'Arrange: the ride. Act: price(). Assert: 400')}</g>
        <g class="step-frame" data-caption="Step 3: he runs the test and it fails. That is good news: the test can see the mistake. A test that passes before the repair would be testing something else.">${fr('regression.test.js', [["price({ bike: 'city',"], ['&#160;&#160;minutes: 20 })'], ['.toBe(400)']], 'f-blue', 'the run', [['Tests  1 failed (1)', 'd-bad d-mono'], ['AssertionError:'], ['expected +0 to be 400']], 'f-red', 'Red: the fault is now repeatable in under a second')}</g>
        <g class="step-frame" data-caption="Step 4: now he looks for the cause. 20 divided by 60 is one third of an hour, and Math.round turns one third into zero. Every ride under 30 minutes was free.">${fr('price.js', [['const hours ='], ['&#160;&#160;Math.round(minutes / 60);', 'd-mono d-small d-bad'], ['// round(0.33) is 0', S]], 'f-red', 'for 20 minutes', [['20 / 60 = 0.33'], ['hours = 0'], ['0 x €4 = €0.00']], 'f-yellow', 'The cause: rounding to the nearest hour')}</g>
        <g class="step-frame" data-caption="Step 5: the shop charges every started hour, so the number must always be rounded up. That is Math.ceil. It is a change of one word.">${fr('price.js', [['const hours ='], ['&#160;&#160;Math.ceil(minutes / 60);', 'd-mono d-small d-good'], ['// ceil(0.33) is 1', S]], 'f-green', 'for 20 minutes', [['20 / 60 = 0.33'], ['hours = 1'], ['1 x €4 = €4.00']], 'f-yellow', 'The repair: round up')}</g>
        <g class="step-frame" data-caption="Step 6: the test passes. Now that there is a first one, Tom adds more: the edges of an hour, the day price, the member discount, the form and one test in a browser. Vitest reports 8 passing tests, and Playwright 1.">${fr('added afterwards', [['60 and 61 minutes'], ['day price, member'], ['the form (2 tests)'], ['one browser test']], 'f-green', 'the runs', [['Tests  1 passed (1)', 'd-mono d-small d-good'], ['', S], ['later, in Vitest:'], ['Tests  8 passed (8)', 'd-mono d-small d-good']], 'f-green', 'Green: repaired, and now protected on all sides')}</g>
        <g class="step-frame" data-caption="Step 7: the case of 20 minutes stays in the project, now as a row in the table of price.test.js. The CI server runs it for every proposed change, so if somebody brings Math.round back, they learn it before the customers do.">${fr('a later change', [['Math.round(minutes / 60)', 'd-mono d-small d-bad'], ['// "simpler", somebody thinks', S]], 'f-grey', 'CI on the pull request', [['x city bike for 20 minutes', 'd-mono d-small d-bad'], ['check failed', 'd-small d-text']], 'f-red', 'The old mistake cannot come back unnoticed')}</g>`
    }],
    bigPicture: [
      'A test does by itself what you would otherwise do by hand: it gives the code something, and looks at what comes out. The gain is not the first run. It is the hundredth, after a change that you were sure could not break anything.',
      'Tests differ in **how much of the application** they run. That one difference decides how fast they are, how often they fail for reasons of their own, and which mistakes they can see.',
      { figure: 'layers' },
      'A test that passes is evidence only about the parts it ran. Here is the most useful habit of all, shown with the shop\'s mistake: **first make the computer show the fault, then repair it**.',
      { stepper: 'repair' }
    ],
    stepsIntro: [
      'The shop is Fern Street Bike Hire. A **city bike** costs €4 for every started hour and never more than €18 a day. An **e-bike** costs €9 an hour, at most €40. A helmet costs €2. Members pay 10% less for the bike, but not for the helmet. The code counts in cents, so that no tiny fraction of a cent creeps in.',
      'Every result quoted here comes from a run of this code with Vitest 5.1.2 and Playwright 1.66.1.'
    ],
    steps: [
      {
        title: 'know the three kinds',
        body: [
          'The names are used loosely, and teams draw the lines in slightly different places. What matters is that you can say what a test runs.',
          { table: { title: 'The three kinds in the shop', head: ['', 'Unit', 'Integration', 'End-to-end'], rows: [['Runs', 'one function', 'form, price rules, imitated page', 'browser, server, everything'], ['Typical question', 'Is 61 minutes two hours?', 'Does ticking Helmet add €2?', 'Can a visitor get a price at all?'], ['Speed', 'about 1 ms', 'tens of ms', 'hundreds of ms or seconds'], ['When it fails', 'you know the function', 'you have a few places to look', 'it can be almost anything']] } },
          'Read the last row carefully. A small test is not only faster. It also **points** at the mistake. A large test tells you that visitors are stuck, but not why.'
        ]
      },
      {
        title: 'write a unit test in three parts',
        body: [
          'A unit test calls your code directly. There is no page, no server and no waiting. This works best for code that gets values and returns a value, like the price rules.',
          'Most good tests have three parts, often called **arrange, act, assert**. Arrange: prepare the input. Act: do the one thing you are testing. Assert: state what must be true now. You do not have to write the words in the code, but if you cannot find the three parts, the test is probably doing too much.',
          'Name the test as a sentence about behaviour: "never costs more than the day price". When it fails in six months, the name is the first thing somebody reads.',
          'Choose the inputs where mistakes like to hide: the **borders**. For started hours these are 60 and 61 minutes. A value in the middle of an hour, such as 150, is worth having, but it would not have found every fault here.',
          'Several inputs for one rule fit into one table with `test.each`. Each row is reported as its own test.'
        ]
      },
      {
        title: 'test the parts together, through the page',
        body: [
          'The price rules can be perfect while the page is wrong. The form may read the wrong field, forget the helmet box, or show cents as euros. An **integration test** runs the form and the rules together, in jsdom, and uses them as a person would.',
          'Find elements the way people find them. Testing Library suggests the **role** first, with the name the user hears: `getByRole(\'button\', { name: \'Calculate\' })`. A field can also be found by its label. A test id (`data-testid`) is the last resort, for things that have no role or text.',
          'This has a pleasant side effect. If your test cannot find the field by its label, a person with a screen reader cannot find it either.',
          'The calculator asks the server for the price list. The test does not need a server: the form receives a function `loadPrices`, and the test passes in a fake one. It can also make that function **fail**, and check that the page then says something useful. That case is hard to produce by hand.',
          { figure: 'edges' },
          'Do not fake your own code to make a test easier. If the form test replaces `price` with a fake that returns 2900, you can type 1 minute, get "Total: €29.00" and a green test. It was tried: it passes, and it proves nothing about the price.'
        ]
      },
      {
        title: 'ride once round the block in a real browser',
        body: [
          'An **end-to-end test** starts the real server, opens a real browser and clicks. It finds what the other two cannot: the server does not send a file, the price list has a wrong address, the scripts do not load, a banner covers the button.',
          'Playwright waits for you. Before a click it waits until the element is visible, enabled and not covered. An assertion such as `await expect(page.getByRole(\'status\')).toHaveText(...)` is tried again and again until it is true, by default for up to 5 seconds. So you almost never need to write "wait two seconds".',
          'Keep these tests for the journeys that matter: here, "a visitor finds the price of a ride". All the borders of the price rules are already covered below, much faster.'
        ]
      },
      {
        title: 'decide how many of each',
        body: [
          { figure: 'cost' },
          'Time is not the only cost. A large test needs a server and a browser, breaks more often for reasons that are not faults, and takes longer to debug.',
          'The classic picture is the **test pyramid**: many unit tests, fewer integration tests, very few end-to-end tests. Others draw a **trophy**, where integration tests are the largest part, because in a frontend most mistakes happen where pieces meet. Do not argue about the shape. Ask for each risk: **what is the cheapest test that would catch it?**',
          { table: { title: 'The cheapest test for each risk', head: ['Risk', 'Cheapest test'], rows: [['a ride of 20 minutes is free', 'unit'], ['members get 10% off the helmet too', 'unit'], ['the form ignores the helmet box', 'integration'], ['the server does not send the prices', 'end-to-end']] } },
          'The shop has 6 unit tests (the table counts as three), 2 integration tests and 1 end-to-end test. That is not a rule to copy. A shop whose money flows through a booking and payment journey would want more tests of that journey.'
        ]
      },
      {
        title: 'keep tests from breaking for the wrong reason',
        body: [
          'A test that cries wolf is worse than no test, because people stop listening. Four causes are common.',
          { h3: 'It tests how the code is built' },
          'A test that looks for a CSS class, a private function or the exact shape of the state fails when you tidy up, although the visitor notices nothing.',
          { figure: 'brittle' },
          { h3: 'It waits a fixed time' },
          '"Sleep 500 ms, then look" is too short on a slow machine and wasteful on a fast one. Wait for **what you expect to see**: `findByRole` in Testing Library, or `expect` in Playwright.',
          { h3: 'It shares data with other tests' },
          'If one test adds a booking and the next one counts bookings, the result depends on the order. Each test makes its own data and cleans up. That is what the `afterEach` in the form test does: it empties the page.',
          { h3: 'It reads the real clock' },
          'The shop shows "the price so far" for a bike that is still out. A test that says "the bike left at 10:00" and was written at 11:20 passes on that day. The next day the same test reports `expected 1800 to be 800`, because the ride now looks longer than 24 hours and costs the day price. Set the clock instead: `vi.useFakeTimers()` and `vi.setSystemTime(...)`, then give it back with `vi.useRealTimers()`.'
        ]
      },
      {
        title: 'turn mistakes into tests, and read coverage with care',
        body: [
          'When a fault is reported, write the failing test first, as in the stepper above. You learn that you understood the report, that the repair works, and you keep a guard for the future.',
          '**Coverage** tells you which lines ran during the tests. As an experiment, three tests were run against the old code: a ride of 120 minutes, a member with a helmet, and the display of euros. They passed with **100%** of statements, branches, functions and lines. The 20-minute ride was still free.',
          { figure: 'line' },
          'Coverage is useful for the opposite question. A line that **never** ran is certainly untested, so look at the red parts and ask whether they matter. A high number only says that code ran, not that anything sensible was checked. A test without a single assertion counts as well.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Tests that run without being asked' },
      'A test that somebody has to remember to run is soon forgotten. Put the run into CI, on every pull request, and make a red result block the merge. Run the fast tests first. The workflow in the code walkthrough does this.'
    ],
    staffIntro: 'A staff-level answer adds four points: choose tests by risk, treat flaky tests as faults, check the agreement with the server, and remember what tests cannot see.',
    staffPoints: [
      { title: 'Spend where a mistake hurts', body: [
        'List the journeys that earn money or cause harm: paying, signing in, deleting. These get an end-to-end test each, plus detailed tests of their rules. A page that shows the opening hours does not need the same care.',
        { callout: { kind: 'staff', paras: ['In a planning meeting I ask: "Which mistake here would we hear about from a customer?" That list is the test plan.'] } }
      ] },
      { title: 'A flaky test is a fault with an owner', body: [
        'A retry can hide a test that is wrong, and it can also hide a real fault that happens one time in ten. Playwright marks a test that passed only on retry as "flaky". Count those.',
        'Do not let the list grow. Move a flaky test out of the blocking run, give it a person and a date, and repair it. A suite that is "usually green" stops being a signal.'
      ] },
      { title: 'Fakes drift away from the real server', body: [
        'The form test uses a price list that the test supplies. If the server renames `hour` to `perHour`, the form test stays green and the page breaks.',
        'Guard the agreement: check the real answer of the server against a schema, or run a **contract test**, in which both sides test against one shared description. The end-to-end test catches it too, but late.'
      ] },
      { title: 'What no test here can see', body: [
        'jsdom draws nothing, so overlapping text or a button outside the screen passes. Automatic accessibility checks find a part of the problems, not all. And no test asks whether the shop\'s rules are the right ones.',
        'So keep a short look by a person for new screens, and watch production: error reports and a way to hear from users.'
      ] }
    ],
    walks: [
      { label: 'price.js: the rules that are tested', lang: 'js',
        code: `// price.js: what a rental costs, in cents
export const PRICES = {
  city:  { hour: 400, day: 1800 },
  ebike: { hour: 900, day: 4000 }
};
const HELMET = 200;

export function price({ bike, minutes, helmet = false, member = false }, prices = PRICES) {
  const hours = Math.ceil(minutes / 60);          // every started hour counts
  let cost = Math.min(hours * prices[bike].hour, prices[bike].day);
  if (member) cost = Math.round(cost * 0.9);      // 10% off the bike
  if (helmet) cost += HELMET;                     // the helmet is never discounted
  return cost;
}

export const euros = cents => '€' + (cents / 100).toFixed(2);`,
        notes: [
          'The function gets everything it needs as arguments and returns a number. It reads no page, no clock and no network, which makes it easy to test.',
          '`Math.ceil` rounds up, `Math.min` applies the day price, and the order of the last two steps keeps the discount away from the helmet.',
          '`prices` can be passed in. The page passes the list from the server.'
        ] },
      { label: 'price.test.js: unit tests', lang: 'js',
        code: `// price.test.js: unit tests, no page and no server
import { describe, expect, test } from 'vitest';
import { price } from './price.js';

describe('price of a rental', () => {
  test('charges every started hour', () => {
    // arrange
    const rental = { bike: 'city', minutes: 150 };
    // act
    const cents = price(rental);
    // assert
    expect(cents).toBe(1200);
  });

  test.each([
    [20, 400], [60, 400], [61, 800]
  ])('city bike for %i minutes costs %i cents', (minutes, cents) => {
    expect(price({ bike: 'city', minutes })).toBe(cents);
  });

  test('never costs more than the day price', () => {
    expect(price({ bike: 'city', minutes: 300 })).toBe(1800);
  });

  test('gives members 10% off the bike, not off the helmet', () => {
    const rental = { bike: 'ebike', minutes: 150, helmet: true, member: true };
    expect(price(rental)).toBe(2630);
  });
});`,
        notes: [
          '`describe` groups tests, `test` is one test, and `expect(...).toBe(...)` is the assertion.',
          'The first test shows the three parts. In short tests they share a line, which is fine.',
          'The table with `test.each` gives the borders: 20 is the reported case, 60 and 61 are the edge of the first hour.',
          'The last one: 3 hours at €9 are €27, minus 10% is €24.30, plus €2 for the helmet is €26.30.'
        ] },
      { label: 'form.test.js: the form, the rules and the page together', lang: 'js',
        code: `// @vitest-environment jsdom
// form.test.js: the form, the price rules and the page working together
import { afterEach, expect, test, vi } from 'vitest';
import { screen } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { mountCalculator } from './form.js';
import { PRICES } from './price.js';

afterEach(() => { document.body.innerHTML = ''; });

test('shows the total for an e-bike with helmet', async () => {
  const user = userEvent.setup();
  const loadPrices = vi.fn().mockResolvedValue(PRICES);   // the only fake
  await mountCalculator(document.body, { loadPrices });

  await user.selectOptions(screen.getByRole('combobox', { name: 'Bike' }), 'E-bike');
  await user.type(screen.getByRole('spinbutton', { name: 'Minutes' }), '150');
  await user.click(screen.getByRole('checkbox', { name: 'Helmet' }));
  await user.click(screen.getByRole('button', { name: 'Calculate' }));

  expect(screen.getByRole('status').textContent).toBe('Total: €29.00');
});

test('says what to do when the prices do not arrive', async () => {
  const loadPrices = vi.fn().mockRejectedValue(new Error('offline'));
  await mountCalculator(document.body, { loadPrices });

  expect(screen.getByRole('status').textContent).toContain('ask at the desk');
});`,
        notes: [
          'The first comment tells Vitest to give this file a jsdom page. `mountCalculator` (in `form.js`) builds the form and shows the total in a paragraph with `role="status"`.',
          'A select has the role `combobox`, and a number field the role `spinbutton`. The names are the labels.',
          '`userEvent` types and clicks like a person, with all the events in between.',
          '`vi.fn()` makes a fake function. One test lets it answer, the other lets it fail.'
        ] },
      { label: 'calculator.spec.js and the two config files', lang: 'js',
        code: `// e2e/calculator.spec.js: a real browser and a real server
import { expect, test } from '@playwright/test';

test('a visitor finds the price of a ride', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Bike').selectOption('E-bike');
  await page.getByLabel('Minutes').fill('150');
  await page.getByLabel('Helmet').check();
  await page.getByRole('button', { name: 'Calculate' }).click();

  await expect(page.getByRole('status')).toHaveText('Total: €29.00');
});

// playwright.config.js (its own file)
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: 'http://localhost:4173', channel: 'chrome', trace: 'on-first-retry' },
  webServer: { command: 'node server.js', url: 'http://localhost:4173',
               reuseExistingServer: !process.env.CI }
});

// vitest.config.js (its own file): leave the browser tests to Playwright
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { exclude: ['e2e/**', 'node_modules/**'] } });`,
        notes: [
          'The three parts are three files, shown in one block. `server.js` is a few lines that send the page, the scripts and the price list.',
          '`webServer` starts the server before the tests. `channel: \'chrome\'` uses the installed Google Chrome.',
          '`trace: \'on-first-retry\'` records what happened when a test is tried again, so you can replay it.',
          'Without the `exclude`, Vitest would also pick up the `.spec.js` file.'
        ] },
      { label: '.github/workflows/test.yml: run on every pull request', lang: 'yaml',
        code: `# .github/workflows/test.yml: every pull request is tested
name: test
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 26, cache: npm }
      - run: npm ci
      - run: npx vitest run
      - run: npx playwright install --with-deps chrome
      - run: npx playwright test
      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with: { name: traces, path: test-results/ }`,
        notes: [
          '`npm ci` installs exactly the versions in the lock file. A failing step stops the job.',
          'Vitest runs before Playwright, so a wrong price is reported before a browser is even installed.',
          'The last step saves the traces also when a test failed. This file has not been run on GitHub for this guide, and the action versions will move on.',
          'To **block** a merge, the job must also be set as a required check in the settings of the repository.'
        ] },
      { label: 'the output of a run', lang: 'bash',
        code: `$ npx vitest run --reporter=verbose
 ✓ price.test.js > price of a rental > charges every started hour 1ms
 ✓ price.test.js > price of a rental > city bike for 20 minutes costs 400 cents 0ms
 ✓ price.test.js > price of a rental > city bike for 60 minutes costs 400 cents 0ms
 ✓ price.test.js > price of a rental > city bike for 61 minutes costs 800 cents 0ms
 ✓ price.test.js > price of a rental > never costs more than the day price 0ms
 ✓ price.test.js > price of a rental > gives members 10% off the bike, not off the helmet 0ms
 ✓ form.test.js > shows the total for an e-bike with helmet 55ms
 ✓ form.test.js > says what to do when the prices do not arrive 1ms

 Test Files  2 passed (2)
      Tests  8 passed (8)
   Duration  316ms

$ npx playwright test
  ✓  1 e2e/calculator.spec.js:4:1 › a visitor finds the price of a ride (652ms)
  1 passed (1.4s)`,
        notes: [
          'Lines about the start time and Node warnings are left out. Nothing else is changed.',
          'Eight tests in Vitest and one in Playwright make nine.'
        ] }
    ],
    demos: [
      {
        title: 'Which test catches which mistake?',
        intro: 'Put one mistake into the calculator and run the three kinds of test.',
        markup: `<div class="demo-controls"><label>The mistake <select class="tc-fault"><option value="none">no mistake</option><option value="round">rounds to the nearest hour</option><option value="helmet">members get the helmet cheaper too</option><option value="form">the form ignores the helmet box</option><option value="server">the server does not send the prices</option></select></label><button type="button" class="tc-run">Run the tests</button></div>
          <div class="demo-stage"><ul class="tc-list"></ul></div><p class="demo-readout tc-read" aria-live="polite"></p>`,
        css: '.tc-list{margin:0;padding-left:1.2em}.tc-list .is-red{color:#f87171;font-weight:700}.tc-list .is-green{color:#4ade80}:root[data-theme="light"] .tc-list .is-red{color:#b91c1c}:root[data-theme="light"] .tc-list .is-green{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), P = { city: [400, 1800], ebike: [900, 4000] };
          function run(f) {
            const price = (bike, min, helmet, member) => {
              const hours = f === 'round' ? Math.round(min / 60) : Math.ceil(min / 60);
              let c = Math.min(hours * P[bike][0], P[bike][1]);
              if (helmet && f === 'helmet') c += 200;
              if (member) c = Math.round(c * 0.9);
              if (helmet && f !== 'helmet') c += 200;
              return c;
            };
            const unit = [['city', 150, false, false, 1200], ['city', 20, false, false, 400], ['city', 60, false, false, 400], ['city', 61, false, false, 800], ['city', 300, false, false, 1800], ['ebike', 150, true, true, 2630]].filter(([b, m, h, me, want]) => price(b, m, h, me) !== want).length;
            const total = price('ebike', 150, f !== 'form', false);
            return [['Unit tests (6)', unit === 0, unit + ' of 6 fail'], ['Integration test of the total', total === 2900, 'expected €29.00, got €' + (total / 100).toFixed(2)], ['End-to-end test', f !== 'server' && total === 2900, f === 'server' ? 'no prices, so no total appears' : 'expected €29.00, got €' + (total / 100).toFixed(2)]];
          }
          function show() {
            const res = run($('.tc-fault').value), red = res.filter(r => !r[1]).length;
            G.put($('.tc-list'), res.map(([n, ok, why]) => G.el('li', { class: ok ? 'is-green' : 'is-red' }, n + ': ' + (ok ? 'passed' : 'FAILED, ' + why))));
            G.put($('.tc-read'), red ? red + ' of the 3 kinds caught the mistake.' : $('.tc-fault').value === 'none' ? 'Everything passes, and there is nothing to catch.' : 'Nothing caught it.');
          }
          $('.tc-run').addEventListener('click', show); $('.tc-fault').addEventListener('change', show); show();
        },
        read: 'This is a small model in JavaScript, not the test tools. Its checks use the same inputs as the tests in this guide. The four mistakes were also put into the real code, one at a time: the same kinds of test failed.'
      },
      {
        title: 'Wait a fixed time, or wait for the result?',
        intro: 'The page shows the total after the server has answered. Choose how long that takes.',
        markup: `<div class="demo-controls"><label>The answer arrives after <select class="tw-ms"><option value="200">200 ms (fast laptop)</option><option value="800">800 ms (busy CI machine)</option><option value="6000">6,000 ms (something is broken)</option></select></label></div>
          <div class="demo-stage"><p class="tw-fixed"></p><p class="tw-auto"></p></div><p class="demo-readout tw-read" aria-live="polite"></p>`,
        css: '.tw-fixed,.tw-auto{margin:4px 0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() {
            const ms = Number($('.tw-ms').value), fixed = ms <= 500, auto = ms <= 5000, n = x => x.toLocaleString('en-GB') + ' ms';
            G.put($('.tw-fixed'), 'Sleep 500 ms, then look: ' + (fixed ? 'passes after 500 ms, ' + n(500 - ms) + ' of it wasted.' : 'FAILS after 500 ms, although ' + (auto ? 'the page was only slower.' : 'waiting longer would not have helped either.')));
            G.put($('.tw-auto'), 'Look again and again, up to 5,000 ms: ' + (auto ? 'passes after about ' + n(ms) + '.' : 'fails after 5,000 ms.'));
            G.put($('.tw-read'), !auto ? 'Both fail, and they should: the page is broken.' : fixed ? 'Both pass, but the fixed wait is slower.' : 'Only the fixed wait reports a fault that is not there.');
          }
          $('.tw-ms').addEventListener('change', show); show();
        },
        read: 'The demo calculates the outcome from the rule of each way of waiting. It does not start a browser. The limit of 5,000 ms is the default of `expect` in Playwright. `findByRole` in Testing Library waits for 1,000 ms by default.'
      }
    ],
    mistakes: [
      { wrong: 'More end-to-end tests are always better, because they are the most realistic.', right: 'They are slow and fail for many reasons. Cover rules below, and keep these for the main journeys.' },
      { wrong: 'My coverage is 100%, so the code is correct.', right: 'Coverage shows that lines ran, not that the right inputs were tried or anything was checked.' },
      { wrong: 'I find the element by its CSS class, that is precise.', right: 'Find it by role and name, as a user does. Classes change for reasons of design.' },
      { wrong: 'The test is flaky, so I add a longer sleep.', right: 'Wait for the thing you expect. A sleep is only a guess, and the guess gets slower each time.' },
      { wrong: 'I mock everything around the function, so the test is isolated.', right: 'Fake the edges: network, clock, payment. If you fake your own code, you test the fake.' },
      { wrong: 'I repair the fault first and add a test later.', right: 'Write the failing test first. Only then do you know that the test can see the fault.' },
      { wrong: 'A test that passed once is a good test.', right: 'Make it fail once, on purpose. A test that cannot fail protects nothing.' }
    ],
    say: [
      'Unit tests check one piece on its own, integration tests check that pieces work together, and end-to-end tests drive the running application in a real browser. The larger the test, the more it can see, and the more it costs.',
      'I choose by risk and take the cheapest test that can catch it: rules as unit tests, forms and components as integration tests, and a few end-to-end tests for the journeys that matter.',
      'To avoid brittle tests I check behaviour and not the inside of the code, find elements by role and label, wait for results instead of sleeping, give each test its own data and control the clock. I fake only the edges, mainly the network.',
      'When a fault is reported, I write a failing test first, then repair it. All of this runs in CI. I read coverage to find untested code, not as proof of quality.'
    ],
    follow: [
      ['What is the difference between a mock, a stub and a spy?', 'People use the words loosely. Roughly: a stub gives a prepared answer, a spy records how it was called, and a mock also has expectations about those calls. In Vitest, `vi.fn()` can do all of this.'],
      ['Should I test private functions?', 'Not directly. Test them through the public behaviour that uses them. If that is very hard, the function may want to be its own module with its own tests.'],
      ['Is snapshot testing useful?', 'Small snapshots, such as a formatted price, can be. Large snapshots of whole pages change all the time, and people accept the new one without reading it.'],
      ['Do you write tests first?', 'For a reported fault, yes. For new rules it often helps, because it makes me state the result. While I am still trying out a screen, I write the tests after.'],
      ['The end-to-end tests take twenty minutes. What do you do?', 'First move checks of rules down to faster tests. Then run tests in parallel with separate data, and on pull requests run only the most important journeys, with the full set later.']
    ],
    quiz: [
      ['A ride of 61 minutes on a city bike. What should the test expect, in cents?', '800. A second hour has started. 61 is a border case worth keeping.'],
      ['The shop\'s page shows the right price on your machine, but visitors see "Prices are not available". Which kind of test would have noticed it?', 'An end-to-end test against the real server. The integration test supplies its own price list.'],
      ['A test uses `document.querySelector(".total")`. Somebody renames the class. What happens?', 'The test fails although visitors see no change. Use `getByRole("status")`.'],
      ['A test was green yesterday and red today, and nobody changed any code. Name a likely cause.', 'It reads the real clock, or depends on data that another run left behind, or waits a fixed time.'],
      ['In the form test, what would happen if you replaced `price` with a fake that returns 2900?', 'It would pass even with a completely wrong price rule. It only tests that a number is shown.'],
      ['Coverage shows a function at 0%. What do you know?', 'That no test ran it. Ask whether it matters, and if it does, write a test.'],
      ['You write a test for a reported fault and it passes at once, before any repair. What now?', 'The test does not reproduce the fault. Check the inputs and the expected value against the report.']
    ],
    takeaways: [
      'Unit, integration and end-to-end tests differ in how much of the application they run.',
      'Take the cheapest test that can catch the risk.',
      'Arrange, act, assert: one behaviour per test, named as a sentence.',
      'Find elements by role and label, as users do.',
      'Wait for results, set the clock, and give each test its own data.',
      'Fake the edges of your code and keep your own code real.',
      'Turn each reported fault into a failing test before repairing it.',
      'Coverage finds untested code. It does not prove that tested code is right.'
    ],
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
      ['playwright.dev: Continuous integration', 'https://playwright.dev/docs/ci']
    ],
    portal: {
      good: [
        'Unit tests check one piece, integration tests check pieces together, end-to-end tests drive the real application. Use the cheapest test that can catch the risk.',
        'Test behaviour through roles and labels, fake only the edges, wait for results, and turn each reported fault into a test.'
      ],
      code: { lang: 'js', tags: ['testing', 'vitest', 'playwright', 'quality'], src: "import { expect, test } from 'vitest';\nimport { price } from './price.js';\n\ntest('a ride of 20 minutes is one started hour', () => {\n  // arrange\n  const rental = { bike: 'city', minutes: 20 };\n  // act\n  const cents = price(rental);\n  // assert\n  expect(cents).toBe(400);\n});" }
    }
  });
})();
