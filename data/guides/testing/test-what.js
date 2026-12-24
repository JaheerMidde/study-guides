(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the five stages of a bug on the way to a test. at: the stage in work.
  const stages = ['report', 'choose level', 'red test', 'repair', 'keep it'];
  const fr = (at, code, note, k = 'd-dim', col = 'f-yellow') => `${stages.map((s, i) => B(10 + i * 142, 26, 124, 52, i === at ? col : i < at ? 'f-green' : 'f-grey', [s, 'd-bold'])).join('')}${[0, 1, 2, 3].map(i => A(`M${136 + i * 142} 52 H${148 + i * 142}`)).join('')}
    ${B(110, 112, 500, 56, 'f-grey', [code, M])}${T(360, 204, note, k + ' d-mid')}`;

  registerGuide('test-what', {
    schema: 2,
    id: 'test-what', track: 'testing', order: 1, level: 'Easy',
    title: 'What should you test?',
    concepts: ['testing', 'architecture', 'quality'],
    verified: '2026-12-25',
    goal: 'A laundrette lets customers book a washing machine online. There is a price with a morning discount and a reminder the day before. You cannot test everything, so what comes first? By the end of this guide you will be able to rank features by risk, choose the cheapest test that can find each fault, spot tests that protect nothing, and say no to a test with a good reason.',
    question: ['What should you test?'],
    ask: [
      'How do you decide **what** to test, and at which **level**?',
      'What should you **not** test?',
      'Why is **100% code coverage** not a proof?',
      'What makes a test **flaky**, and what do you do about it?'
    ],
    plain: 'Tests cost time to write, to run and to repair. Which few will protect the things that would really hurt if they broke?',
    expects: [
      'That you rank by **risk**: how much it hurts, times how often it changes or breaks.',
      'That you pick the **cheapest level** that would find the fault.',
      'That your tests check **behaviour**, so that a tidy-up does not break them.',
      'That you read **coverage** as a map of what never ran, and not as proof.',
      'That you can treat a **flaky** test as a fault and can say **no** to a test.'
    ],
    words: [
      ['Risk', 'How much damage a fault does, multiplied by how likely it is.'],
      ['Static check', 'A tool that reads code without running it, such as a type checker or a linter.'],
      ['Unit test', 'A test of one small piece, such as the price rule, with nothing around it.'],
      ['Integration test', 'A test of several pieces together, such as the form with the price rule. For a screen it is often called a **component test**.'],
      ['End-to-end test', 'A test that uses the running app in a real browser.'],
      ['Behaviour', 'What a user can see or do, such as the total on the page.'],
      ['Implementation detail', 'How the code does it inside, such as a class name or a private function.'],
      ['Boundary', 'The value where a rule changes, such as 10:00 for the discount.'],
      ['Regression test', 'A test written because of a fault, so that it cannot come back unnoticed.'],
      ['Coverage', 'A report of which lines and branches ran while the tests ran.'],
      ['Mutation testing', 'Changing the code on purpose to see whether any test notices.'],
      ['Flaky test', 'A test that passes and fails on the same code.'],
      ['Fake', 'A stand-in for a real part, controlled by the test.'],
      ['Snapshot test', 'A test that saves an output once and fails when it differs later.']
    ],
    prereqs: [['testing-basics', 'how to write and run unit, integration and end-to-end tests'], ['js-basics', 'functions and objects'], ['dom-events', 'what a click and a submit are']],
    analogy: {
      title: 'the laundrette\'s morning round',
      paras: [
        'Before opening, the manager of a laundrette cannot check every sock-sized detail. So the round follows what would hurt most. Is the coin and card reader charging the right amount? A wrong price loses money or trust at once, and it was changed last week. Do the doors lock? Can the tap leak? These get a careful look every day. The poster on the wall gets a glance once a month, because a torn corner harms nobody.',
        'The round also uses the cheapest check that works. To see if the reader charges correctly, one test payment is enough; there is no need to wash a full load. To see if the machine really washes, you must run it, but not for every price. Testing software is the same: put your effort where a fault **hurts** and is **likely**, and use the **smallest** check that would see it.'
      ]
    },
    figures: [
      {
        id: 'grid', viewBox: '0 0 720 300', title: 'Risk: how much it hurts times how often it breaks',
        desc: 'A grid with three rows of damage and three columns of change. The price with discount is in the top right, scoring 9. Booking a slot scores 6. The reminder and the accessibility of the page score 4. The poster text about opening hours is bottom left, scoring 1.',
        caption: 'Start at the **top right**. What sits bottom left may need no test at all.',
        svg: `${T(400, 22, 'how often it changes or breaks', 'd-dim d-mid')}${['1 rarely', '2 sometimes', '3 often'].map((s, i) => T(230 + i * 180, 48, s, 'd-mid')).join('')}${T(16, 48, 'hurts', 'd-dim')}${['3 badly', '2 somewhat', '1 barely'].map((s, i) => T(16, 100 + i * 76, s)).join('')}
          ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect class="${(3 - r) * (c + 1) >= 6 ? 'f-red' : (3 - r) * (c + 1) >= 3 ? 'f-yellow' : 'f-grey'}" x="${142 + c * 180}" y="${60 + r * 76}" width="176" height="72" rx="8"/>`).join('')).join('')}
          ${T(590, 101, 'price: 9', 'd-bold d-mid')}${T(410, 101, 'booking: 6', 'd-bold d-mid')}${T(410, 168, 'reminder: 4', 'd-bold d-mid')}${T(410, 188, 'accessibility: 4', 'd-bold d-mid')}${T(230, 254, 'opening hours: 1', 'd-bold d-mid')}`
      },
      {
        id: 'levels', viewBox: '0 0 720 250', title: 'Four levels: what each can and cannot find',
        desc: 'Four columns from cheap to expensive. Static checks find wrong types and misspelt names, but not a wrong rule. Unit tests find a wrong sum or boundary, but not that the form never calls it. Integration tests find wiring and double clicks, but not a server that does not send the files. End-to-end tests find broken connections, but it is costly to try every boundary with them.',
        caption: 'Each level has a **blind spot** that the next one covers.',
        svg: `${[['static', 'wrong type,', 'misspelt name', 'wrong rule', 'f-grey'], ['unit', 'wrong sum,', 'wrong boundary', 'broken wiring', 'f-blue'], ['integration', 'wiring, double', 'click, messages', 'real server', 'f-yellow'], ['end to end', 'server, files,', 'real browser', 'every case (cost)', 'f-purple']].map(([n, a, b, c, k], i) => { const x = 8 + i * 178; return `${B(x, 30, 170, 46, k, [n, 'd-bold'])}${T(x + 85, 100, 'finds', 'd-good d-mid')}${B(x, 110, 170, 58, 'f-green', [a, S], [b, S])}${T(x + 85, 192, 'misses', 'd-bad d-mid')}${B(x, 200, 170, 40, 'f-red', [c, S])}`; }).join('')}${T(360, 20, 'cheaper and faster on the left, more real on the right', 'd-dim d-mid')}`
      },
      {
        id: 'time', viewBox: '0 0 720 190', title: 'Running time, drawn to scale',
        desc: 'Two bars on the same scale. 400 unit tests of 5 milliseconds each take 2 seconds, a bar 5 units wide. 40 end-to-end tests of 6 seconds each take 240 seconds, a bar 600 units wide.',
        caption: 'Ten times **fewer** tests can take 120 times **longer**.',
        svg: `${T(20, 30, '400 tests × 5 ms = 2 s', 'd-bold')}<rect class="f-green" x="20" y="44" width="5" height="34" rx="1"/>${T(36, 66, '2 s', 'd-dim')}
          ${T(20, 116, '40 tests × 6 s = 240 s (4 minutes)', 'd-bold')}<rect class="f-red" x="20" y="130" width="600" height="34" rx="3"/>${T(630, 152, '240 s', 'd-dim')}`
      },
      {
        id: 'edges', viewBox: '0 0 720 230', title: 'Where the rules change',
        desc: 'A time line from 07:00 to 14:00. Before 10:00 the price is 450 cents, from 10:00 on it is 600 cents. The test values 09:00 and 10:00 sit on both sides of the change. A second line shows the number of washes: 0 and 5 are refused, 1 and 4 are allowed.',
        caption: 'Test **both sides** of every boundary: the last value that is in, and the first that is out.',
        svg: `${T(12, 24, 'start hour', 'd-bold')}<rect class="f-green" x="40" y="40" width="270" height="34" rx="6"/><rect class="f-blue" x="310" y="40" width="370" height="34" rx="6"/>${T(175, 62, '450 cents', 'd-mid')}${T(495, 62, '600 cents', 'd-mid')}${[['07:00', 40], ['09:00', 220], ['10:00', 310], ['14:00', 670]].map(([t, x]) => `${L(`M${x} 74 V86`)}${T(x, 102, t, 'd-mid d-mono')}`).join('')}${T(220, 122, 'test', 'd-good d-mid')}${T(310, 122, 'test', 'd-good d-mid')}
          ${T(12, 160, 'washes', 'd-bold')}${[[0, 'f-red', 'refused'], [1, 'f-green', 'allowed'], [4, 'f-green', 'allowed'], [5, 'f-red', 'refused']].map(([n, k, w], i) => B(130 + i * 140, 142, 110, 52, k, [String(n), 'd-mono d-bold'], [w, S])).join('')}${T(360, 220, 'and also 1.5, the text 2 and NaN', 'd-dim d-mid')}`
      },
      {
        id: 'clock', viewBox: '0 0 720 230', title: '24 hours is not always one day',
        desc: 'In Dublin the clocks go forward in the night to Sunday 28 March 2027, so that day has 23 hours. Going back 24 hours from Sunday 09:00 lands on Saturday 08:00. Going back one calendar day lands on Saturday 09:00, which is what the customer expects.',
        caption: 'Ask the **calendar** for yesterday, and test the two nights when the clocks move.',
        svg: `${B(470, 40, 230, 54, 'f-blue', ['slot: Sun 28 Mar, 09:00', 'd-bold'])}${B(20, 40, 230, 54, 'f-green', ['one calendar day back', 'd-bold'], ['Sat 27 Mar, 09:00', M])}${B(20, 140, 230, 54, 'f-red', ['24 hours back', 'd-bold'], ['Sat 27 Mar, 08:00', M])}
          ${A('M466 58 H256', '-good')}${A('M540 98 C540 168 340 168 256 168', '-bad')}${T(360, 30, 'clock change between them', 'd-warn d-mid')}${T(500, 190, 'one hour is missing that night', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'bug', viewBox: '0 0 720 224', title: 'A fault becomes a test',
      desc: 'Seven frames about one fault. A customer booked at 10:00 and was charged the morning price. The team chooses a unit test, writes it, sees it fail with 450 where 600 was expected, repairs the less-than sign, sees it pass and keeps the test.',
      svg: `<g class="step-frame" data-caption="Step 1: a report arrives. A customer booked one wash at 10:00 and paid 4.50 euros instead of 6. The tests were all green.">${fr(0, 'charged 450 at 10:00, expected 600', 'the report gives the exact case', 'd-bad', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 2: choose the cheapest level that shows the fault. The price rule is a plain function, so a unit test is enough. No page and no server are needed.">${fr(1, 'price(1, 10)', 'smallest thing that can be wrong')}</g>
        <g class="step-frame" data-caption="Step 3: write the test before the repair. It states the right answer: one wash at 10:00 costs 600 cents.">${fr(2, 'expect(price(1, 10)).toBe(600)', 'the right answer, written down')}</g>
        <g class="step-frame" data-caption="Step 4: run it. It must fail, with 450 received and 600 expected. A test that passes now would be testing the wrong thing.">${fr(2, 'Expected 600, received 450', 'red: the test really sees the fault', 'd-bad', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 5: repair the code. The rule said startHour &lt;= 10 and should say startHour &lt; 10.">${fr(3, 'startHour &lt; 10', 'one character', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: run all the tests again. The new one is green, and the other tests show that nothing else broke.">${fr(3, 'all tests pass', 'the repair is checked too', 'd-good', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: keep the test, with a name that tells the story, such as the first hour without the discount. The fault cannot come back unnoticed.">${fr(4, "test: the first hour without discount", 'it now guards the rule for ever', 'd-good', 'f-green')}</g>`
    }],
    bigPicture: [
      'Nobody can test everything. A booking form with 4 wash counts and 16 start hours already has 64 combinations, before you think of dates, double clicks or a slow server. So testing is **choosing**. You choose what to protect, at which level, and what to leave alone.',
      { figure: 'grid' },
      'Our story: **Suds Lane Laundrette** has 4 washing machines and a booking page. One wash costs 6 euros, or 4.50 euros if the slot starts before 10:00. The customer gets a reminder the day before at the same clock time. The developer, Farah, has one afternoon for tests.'
    ],
    stepsIntro: ['The code in this guide was run with Vitest 5.1.2, Testing Library (dom 10.4.2), Playwright 1.66.1, axe-core for Playwright 4.14.1 and Stryker 10.2.0. How to write a first test is covered in the guide on testing basics. Here the question is which tests are worth writing.'],
    steps: [
      {
        title: 'rank the features by risk',
        body: [
          'For each feature ask two questions and give each a score from 1 to 3. **What hurts if it breaks?** Money, safety, lost data and lost trust score high. A wrong font scores low. **How often does it change or break?** Code that is edited every week, or has failed before, scores high. Multiply the two.',
          { table: { title: 'Farah\'s list for Suds Lane', head: ['Feature', 'Hurts × changes', 'Test it where'], rows: [['Price with the discount', '3 × 3 = 9', 'Unit tests on every boundary'], ['Booking a slot: never more than 4 machines, never twice', '3 × 2 = 6', 'Integration test, and one end-to-end trip'], ['Reminder the day before', '2 × 2 = 4', 'Unit test with a fixed time zone'], ['Page usable by keyboard and screen reader', '2 × 2 = 4', 'Automatic check, and a try by hand'], ['Opening hours text', '1 × 1 = 1', 'None: read it once']], note: 'The numbers are rough. Their job is to make you compare, not to be exact.' } },
          'The numbers are guesses, and that is fine. They turn "test everything" into an order. You can also use evidence: which files change most often in version control, and where did past faults come from?',
          'Write the list down and show it to someone who knows the business. The owner may say that a double booking is worse than a wrong price, because two people stand at one machine. Then the order changes, and the tests with it.'
        ]
      },
      {
        title: 'know what each level can and cannot find',
        body: [
          'There are four levels, from cheap to expensive. **Static checks** read the code without running it. A type checker sees that you passed a text where a number is needed, and a linter sees an unused variable. They cannot know that the discount should end at 10:00.',
          '**Unit tests** run one piece alone. They are very fast and point at the exact spot, but they cannot see that the form forgets to call the price rule. **Integration tests** run the pieces together, for a screen often in an imitated page (jsdom). They find wiring mistakes and double clicks. They do not use a real server, and jsdom draws no layout.',
          '**End-to-end tests** drive a real browser against the running app. They find a missing file, a wrong address or a server rule that differs from what the page expects. They are slow, and when one fails, the cause can be anywhere.',
          { figure: 'levels' }
        ]
      },
      {
        title: 'choose the cheapest level that would find the fault',
        body: [
          'For every risk, name one fault that could happen, then ask: what is the smallest thing I can run that would see it? If a unit test can see it, a browser test is a waste. If the fault lives between two pieces, a unit test is blind to it.',
          { table: { title: 'Faults and the cheapest catcher', head: ['Fault at Suds Lane', 'Cheapest level', 'Why not lower'], rows: [['A text is passed where a number is needed', 'static', 'nothing is cheaper'], ['10:00 gets the discount', 'unit', 'types are right, the rule is wrong'], ['A double click books twice', 'integration', 'it needs the form and the server call'], ['The server does not send `booking.js`', 'end to end', 'only the real server sends files']] } },
          'This gives the usual shape: many small tests, a fair number of integration tests, and only a few end-to-end tests for the journeys that must work, such as booking a wash. Some teams draw it as a pyramid and others as a "trophy" with integration tests the widest part. Do not argue about the drawing. Ask, for each fault, which test is cheapest.',
          'Speed matters because you run tests often. The figure shows the arithmetic with round story numbers.',
          { figure: 'time' },
          'With 4 workers running in parallel, the unit tests would take about half a second and the end-to-end tests about a minute. Real times differ: in the lab for this guide one small booking trip took under half a second, because the app is tiny.'
        ]
      },
      {
        title: 'find the edge cases methodically',
        body: [
          'Edge cases are not found by clever guessing. Go through a list, for each input and each output. Ask about the **boundaries** (9 and 10 o\'clock), **zero, one, many and the maximum** (no booking, one, several, all 4 machines), the **wrong type** (`\'2\'` instead of `2`), and **bad values** (1.5 washes, `NaN`).',
          { figure: 'edges' },
          'Then ask about **time**. Which time zone does the server use? What happens on the night when the clocks change? And about **people**: a double click, a second tab, the Back button, a slow network. Ask what happens when the request **fails**.',
          'The reminder shows the value of this. "24 hours before" sounds the same as "one day before", and it is, except twice a year.',
          { figure: 'clock' },
          'Run the reminder tests with the laundrette\'s time zone, set in the test configuration. In a run with the zone set to UTC, the correct code **failed** the autumn test, and the wrong 24-hour code gave the very same results as the correct one. A test that runs in a different zone from the server proves nothing about the server. Set the server\'s zone to match, or pass the zone to the code.'
        ]
      },
      {
        title: 'test behaviour, so that tidying does not break tests',
        body: [
          'A test should check what a user sees and does. Testing Library\'s guiding principle says it: the more your tests resemble the way your software is used, the more confidence they give. So find a button by its **role and name**, a field by its **label**, and a result by its **text**.',
          'Compare two changes that were tried on the booking form. First, the class of the total was renamed from `total` to `sum`. The page looks and works the same. The behaviour tests stayed green. The test that looked for `.total` failed, although no customer would notice anything.',
          'Second, the `<button>` was replaced by a styled `<div>` with a click handler. It looked like a tidy-up. The behaviour tests failed with "Unable to find an accessible element with the role button". This time the test was right: a keyboard user can no longer press it. A refactoring that changes what users can do **is not** a refactoring.',
          'The double click test works the same way. It clicks twice and counts the calls to the server. When the line that disables the button was removed, it failed with 2 calls instead of 1.'
        ]
      },
      {
        title: 'write the failing test before the repair',
        body: [
          'A fault that reached users tells you exactly which test was missing. Turn it into a test before touching the code.',
          { stepper: 'bug' },
          'The order matters. If you repair first and write the test afterwards, you never see it fail, so you do not know that it can. A test that has never been red may test nothing.'
        ]
      },
      {
        title: 'read coverage honestly, and let a robot check your tests',
        body: [
          'Coverage says which lines and branches **ran**. It does not say that anything was **checked**. Here is the proof. A tiny suite tried one wash at 09:00, two washes at 14:00, and zero washes. It reported 100% of lines and 100% of branches. Then `startHour < 10` was changed to `startHour <= 10`. The suite stayed green, and coverage stayed at 100%, while every 10:00 customer got the discount.',
          'So use coverage to find code that **never ran**, such as an error path that no test reaches. A low number is a warning. A high number is not a promise, and a team that must reach 100% soon writes tests that run code without asserting anything.',
          '**Mutation testing** asks the harder question. It changes the code on purpose, one small change at a time, and runs the tests. If a test fails, the mutant is **killed**. If all pass, it **survived**, and you have found a gap. You can do it by hand: change a `<` to `<=` and run the tests. Stryker does it automatically.',
          'On the weak suite, Stryker made 20 mutants and 4 survived, a score of 80%. One was exactly `startHour <= 10`. With the fuller tests in the first code block, only one survived: the text of the error message became empty, and no test reads it. Whether that matters is your judgement. Stryker is slow on big code bases, so run it on the files where a mistake costs money.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What not to test' },
      { list: ['**The framework and the browser.** Do not test that `addEventListener` calls your function. Test what your function does.', '**Trivial code**, such as a function that returns a constant, or a getter.', '**Other people\'s services.** Playwright\'s advice is to test only what you control; replace a third-party server with a fake.', '**Snapshots of everything.** A large snapshot fails on any change, and people press "update" without reading. Keep them small and meaningful.'] },
      'A snapshot of the whole booking page would break when a word in the footer changes. A check of the total and the status line breaks when something that matters changes.'
    ],
    staffIntro: 'A strong answer covers what to fake, how to keep tests trustworthy, what a machine can check about accessibility, and how to refuse a test.',
    staffPoints: [
      { title: 'Fake the edges, not your own logic', body: [
        'Replace what is slow, costs money, sends messages or changes by itself: the booking server, the text message service, the clock and random numbers. Vitest can freeze the date with `vi.setSystemTime`. Its documentation warns that the date does not reset between tests by itself.',
        'Do not fake the price rule or your own modules. If the form test replaces `price` with a fake that returns 450, it can no longer see that the price is wrong. The fake in the booking test stands at one edge: the call that leaves the browser.',
        { callout: { kind: 'warn', paras: ['A fake can drift away from the real server. Keep at least one end-to-end trip per important journey, or check the server\'s contract.'] } }
      ] },
      { title: 'Treat a flaky test as a fault', body: [
        'The usual causes are a **fixed wait**, tests that **share data** or depend on their order, the **real clock** or random numbers, the real network, and animations. Each has a cure: wait for the result, give every test its own data, fix the clock and the random source, and fake the network.',
        'A test that waited 30 ms while the fake server answered after 0 to 40 ms failed 80 times out of 400 in one run. Waiting for the word "Booked" passed every one of 200 repeats.',
        'Retries are a bandage. Playwright can retry a failed test and marks it "flaky" when a retry passes. Move such a test out of the blocking build, give it an owner and a date, and repair or delete it. A team that learns to press "run again" no longer reads red.'
      ] },
      { title: 'Let a machine check some of accessibility', body: [
        'An automatic check such as axe finds missing labels, missing names and poor contrast. When the label of one select box was removed, the axe test failed with `select-name`. The authors of axe-core say it finds on average 57% of WCAG issues automatically, and lists others as needing review.',
        'So also go through the booking with the keyboard alone, and with a screen reader now and then. A green automatic check does not mean the page is usable.'
      ] },
      { title: 'Know how to say no', body: [
        'Before writing a test, ask three questions. What would a customer lose if this failed? Would another test already fail? Is there a cheaper level? If the answers are "nothing", "yes" or "yes", do not write it.',
        'Say it kindly and with the reason: "A browser test for every price would add minutes and find nothing a unit test would miss. I will add five unit cases instead." Delete tests that have never found anything and often need repairing.'
      ] }
    ],
    walks: [
      { label: 'price.js and price.test.js: the rule and its boundaries', lang: 'js', code: `// price.js: 6 euros a wash, 4.50 if the slot starts before 10:00
export function price(washes, startHour) {
  if (!Number.isInteger(washes) || washes < 1 || washes > 4) {
    throw new RangeError('1 to 4 washes');
  }
  const centsEach = startHour < 10 ? 450 : 600;
  return washes * centsEach;
}

// price.test.js: the boundaries of the price
import { test, expect } from 'vitest';
import { price } from '../src/price.js';

test.each([
  [1, 9, 450],   // the last hour with the discount
  [1, 10, 600],  // the first hour without it
  [4, 9, 1800],  // the most washes
  [1, 14, 600]
])('%i wash(es) at %i:00 cost %i cents', (washes, hour, cents) => {
  expect(price(washes, hour)).toBe(cents);
});

test.each([0, 5, 1.5, '2', NaN])('refuses %o washes', washes => {
  expect(() => price(washes, 9)).toThrow(RangeError);
});`,
        notes: [
          '`Number.isInteger` refuses the text `\'2\'`, the value 1.5 and `NaN` before any arithmetic.',
          '`startHour < 10` is the boundary. The tests use 9 and 10, one on each side.',
          '`test.each` writes one test for every row, so adding a case costs one line.',
          'The second list checks the refused values, including 0 and 5, which lie just outside 1 to 4.'
        ] },
      { label: 'reminder.js, its test and vitest.config.js', lang: 'js', code: `// reminder.js: remind the day before, at the same time on the clock
export function reminderAt(start) {
  const reminder = new Date(start);
  reminder.setDate(reminder.getDate() - 1);
  return reminder;
}

// reminder.test.js: runs in the time zone of the laundrette
import { test, expect } from 'vitest';
import { reminderAt } from '../src/reminder.js';

const local = date => date.toLocaleString('en-GB', { timeZone: 'Europe/Dublin', dateStyle: 'short', timeStyle: 'short' });

test('the reminder keeps the clock time across the spring change', () => {
  // the clocks go forward in the night to Sunday 28 March 2027
  const slot = new Date(2027, 2, 28, 9, 0);
  expect(local(reminderAt(slot))).toBe('27/03/2027, 09:00');
});

test('and across the autumn change', () => {
  const slot = new Date(2027, 9, 31, 9, 0);
  expect(local(reminderAt(slot))).toBe('30/10/2027, 09:00');
});

// vitest.config.js: every test runs in the laundrette's time zone
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { env: { TZ: 'Europe/Dublin' }, include: ['test/**/*.test.js'], coverage: { include: ['src/price.js'] } }
});`,
        notes: [
          '`setDate` asks the calendar for the day before and keeps the clock time.',
          'The two tests pick the nights when the clocks move in 2027. With `start.getTime() - 24 * 60 * 60 * 1000` the spring test failed with 08:00 and the autumn test with 10:00.',
          'The `env` setting gives every test the zone `Europe/Dublin`. Without it the result depends on the computer.'
        ] },
      { label: 'booking.js and booking.test.js: behaviour', lang: 'js', code: `// booking.js: the booking form on the page
import { price } from './price.js';

export function mountBooking(root, api) {
  const form = root.querySelector('form');
  const button = form.querySelector('button');
  const status = root.querySelector('[role="status"]');
  const read = () => ({ washes: Number(form.elements.washes.value), hour: Number(form.elements.hour.value) });

  const showTotal = () => {
    const { washes, hour } = read();
    root.querySelector('.total').textContent = \`Total: €\${(price(washes, hour) / 100).toFixed(2)}\`;
  };
  form.addEventListener('change', showTotal);
  showTotal();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = 'Booking...';
    try {
      await api.book(read());
      status.textContent = 'Booked';
    } catch {
      status.textContent = 'That time has just been taken';
    } finally {
      button.disabled = false;
    }
  });
}

// @vitest-environment jsdom
// booking.test.js: the form as a customer uses it, with a fake server
import { test, expect, vi, afterEach } from 'vitest';
import { screen, within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { mountBooking } from '../src/booking.js';
import { bookingHtml } from '../src/page.js';

afterEach(() => { document.body.innerHTML = ''; });

function open(api) {
  document.body.innerHTML = bookingHtml;
  mountBooking(document.body, api);
  return userEvent.setup();
}

test('shows the new total when the time changes', async () => {
  const user = open({ book: vi.fn() });
  await user.selectOptions(screen.getByLabelText('Washes'), '2');
  expect(screen.getByText('Total: €9.00')).toBeTruthy();
  await user.selectOptions(screen.getByLabelText('Start time'), '10:00');
  expect(screen.getByText('Total: €12.00')).toBeTruthy();
});

test('a double click books only once', async () => {
  let finish;
  const book = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  const user = open({ book });
  await user.dblClick(screen.getByRole('button', { name: 'Book' }));
  finish();
  expect(book).toHaveBeenCalledTimes(1);
  expect(book).toHaveBeenCalledWith({ washes: 1, hour: 9 });
});

test('tells the customer when the time is gone', async () => {
  const user = open({ book: () => Promise.reject(new Error('409')) });
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect(screen.getByRole('status').textContent).toBe('That time has just been taken');
});`,
        notes: [
          '`button.disabled = true` is set before the `await`, so the second click of a double click arrives at a disabled button.',
          'The test finds things as a customer would: by label, role, name and text.',
          'The fake `book` returns a promise that stays open until `finish()` is called, which is when a double click would do harm.',
          'The third test makes the server refuse, to check the message. A real page would also tell a lost connection apart from a taken time.'
        ] },
      { label: 'Two tests to avoid: tied to internals, and waiting a fixed time', lang: 'js', code: `// @vitest-environment jsdom
// booking.inner.test.js: tied to how the page is built
import { test, expect } from 'vitest';
import { mountBooking } from '../src/booking.js';
import { bookingHtml } from '../src/page.js';

test('writes the sum into the element with class total', () => {
  document.body.innerHTML = bookingHtml;
  mountBooking(document.body, { book: () => {} });
  expect(document.querySelector('.total').textContent).toBe('Total: €4.50');
});

// @vitest-environment jsdom
// flaky.test.js: one test waits a fixed time, one waits for the result
import { test, expect, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { mountBooking } from '../src/booking.js';
import { bookingHtml } from '../src/page.js';

afterEach(() => { document.body.innerHTML = ''; });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const slowServer = { book: () => sleep(Math.random() * 40) };

async function book() {
  document.body.innerHTML = bookingHtml;
  mountBooking(document.body, slowServer);
  await userEvent.click(screen.getByRole('button', { name: 'Book' }));
}

test('waits 30 ms and hopes', { repeats: 199 }, async () => {
  await book();
  await sleep(30);
  expect(screen.getByRole('status').textContent).toBe('Booked');
});

test('waits for the word', { repeats: 199 }, async () => {
  await book();
  await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Booked'));
});`,
        notes: [
          'The first test breaks when the class is renamed, although the page works the same.',
          'The second file compares a fixed wait of 30 ms with `waitFor`, which tries again until the check passes or time runs out.',
          'The fixed wait fails only sometimes, which is what makes flaky tests so hard to trust.'
        ] },
      { label: 'booking.spec.js and two config files: the real browser and the mutants', lang: 'js', code: `// booking.spec.js: one trip through the real page, and an automatic accessibility check
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('a customer can book a wash', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Start time').selectOption('10:00');
  await expect(page.getByText('Total: €6.00')).toBeVisible();
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toHaveText('Booked');
});

test('the page has no violations that axe can find', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map(v => v.id)).toEqual([]);
});

import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome' },
  webServer: { command: 'node server.js', url: 'http://localhost:4173', reuseExistingServer: false }
});

{ "testRunner": "vitest", "mutate": ["src/price.js"], "reporters": ["clear-text"], "vitest": { "configFile": "vitest.config.js" } }`,
        notes: [
          'The first test is one journey through the page and a real server. `server.js` (not shown) serves the page and refuses a fifth wash at one hour.',
          '`AxeBuilder` runs the automatic accessibility check on the live page. The expected list of violations is empty.',
          '`channel: \'chrome\'` uses the Chrome already on the computer. Both browser tests passed in under 2 seconds in one run.',
          'The last block is `stryker.config.json`, which mutates only the price rule.'
        ] }
    ],
    demos: [
      {
        title: 'Which mutants survive your tests?',
        intro: 'The price rule is changed in six ways, one at a time. Tick the test cases you want and see which changes nobody notices.',
        markup: `<div class="demo-controls tw-tests"><label><input type="checkbox" data-t="0" checked> 1 wash at 09:00 is 450</label><label><input type="checkbox" data-t="1" checked> 2 washes at 14:00 are 1200</label><label><input type="checkbox" data-t="2" checked> 0 washes are refused</label><label><input type="checkbox" data-t="3"> 1 wash at 10:00 is 600</label><label><input type="checkbox" data-t="4"> 4 washes at 09:00 are 1800</label><label><input type="checkbox" data-t="5"> 5 washes are refused</label></div>
          <div class="demo-stage"><p>Every branch of the real code ran: <strong class="tw-cov"></strong></p><ul class="tw-list"></ul></div><p class="demo-readout tw-read" aria-live="polite"></p>`,
        css: '.tw-tests label{display:block}.tw-list{margin:0;padding-left:1.2em}.tw-list .is-alive{color:#f87171;font-weight:700}:root[data-theme="light"] .tw-list .is-alive{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const make = o => (w, h) => {
            const bad = !Number.isInteger(w) || (o.low ? w <= 1 : w < 1) || (o.high === 'none' ? false : o.high === 'eq' ? w >= 4 : w > 4);
            if (bad && !o.noCheck) throw new RangeError('1 to 4 washes');
            return w * ((o.hour === 'eq' ? h <= 10 : h < 10) ? (o.swap ? 600 : 450) : (o.swap ? 450 : 600));
          };
          const real = make({});
          const mutants = [['startHour <= 10 instead of < 10', { hour: 'eq' }], ['washes >= 4 is refused', { high: 'eq' }], ['no upper limit', { high: 'none' }], ['washes <= 1 is refused', { low: true }], ['the two prices swapped', { swap: true }], ['no check of washes at all', { noCheck: true }]];
          const cases = [[1, 9, 450], [2, 14, 1200], [0, 9, 'error'], [1, 10, 600], [4, 9, 1800], [5, 9, 'error']];
          const passes = (fn, [w, h, want]) => { try { return fn(w, h) === want; } catch (e) { return want === 'error'; } };
          function update() {
            const chosen = cases.filter((c, i) => root.querySelector('[data-t="' + i + '"]').checked);
            const ok = chosen.filter(c => c[2] !== 'error'), thrown = chosen.some(c => c[2] === 'error');
            const all = thrown && ok.some(c => c[1] < 10) && ok.some(c => c[1] >= 10);
            G.put($('.tw-cov'), all ? 'yes, 100%' : 'no');
            const alive = mutants.map(([name, o]) => [name, chosen.every(c => passes(make(o), c) === passes(real, c))]);
            G.put($('.tw-list'), alive.map(([name, a]) => G.el('li', { class: a ? 'is-alive' : null }, name + (a ? ': survived' : ': killed'))));
            const n = alive.filter(x => x[1]).length;
            G.put($('.tw-read'), n ? n + ' of 6 mutants survived. Each one is a fault your tests would not notice.' : 'All 6 mutants are killed by your tests.');
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('change', update));
          update();
        },
        read: 'With the first three cases the coverage line already says 100%, yet 3 mutants survive. The six mutants are chosen by hand for this demo. Stryker makes more.'
      },
      {
        title: 'What does the suite cost, and how often is it red for no reason?',
        intro: 'Change the numbers. The chance of a red run assumes that each end-to-end test fails by itself, independently, with the rate you pick.',
        markup: `<div class="demo-controls"><label>Unit tests <input type="number" class="tc-u" min="0" max="5000" value="400"></label><label>ms each <input type="number" class="tc-um" min="1" max="1000" value="5"></label><label>End-to-end tests <input type="number" class="tc-e" min="0" max="500" value="40"></label><label>s each <input type="number" class="tc-es" min="0.5" max="60" step="0.5" value="6"></label><label>Workers <input type="number" class="tc-w" min="1" max="16" value="1"></label><label>Random failure rate (%) <input type="number" class="tc-p" min="0" max="20" step="0.5" value="1"></label></div>
          <div class="demo-stage"><p>Unit tests: <strong class="tc-ut"></strong></p><p>End-to-end tests: <strong class="tc-et"></strong></p><p>Runs that go red for no real reason: <strong class="tc-red"></strong></p></div><p class="demo-readout tc-read" aria-live="polite"></p>`,
        css: '.demo-controls input[type="number"]{width:6em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const num = c => Math.max(0, Number($(c).value) || 0);
          const time = s => s < 60 ? Math.round(s * 10) / 10 + ' s' : Math.floor(Math.round(s) / 60) + ' min ' + (Math.round(s) % 60) + ' s';
          function update() {
            const w = Math.max(1, Math.round(num('.tc-w'))), u = num('.tc-u') * num('.tc-um') / 1000 / w, e = num('.tc-e') * num('.tc-es') / w;
            const red = 1 - Math.pow(1 - Math.min(100, num('.tc-p')) / 100, num('.tc-e'));
            G.put($('.tc-ut'), time(u)); G.put($('.tc-et'), time(e));
            G.put($('.tc-red'), Math.round(red * 100) + ' in 100');
            G.put($('.tc-read'), red > 0.2 ? 'Too often. People will stop believing a red build.' : 'Manageable, but every random failure should still be fixed.');
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('input', update));
          update();
        },
        read: 'With 40 tests that each fail 1 time in 100, about 33 runs in 100 are red for no real reason, because 0.99 multiplied by itself 40 times is about 0.67.'
      }
    ],
    mistakes: [
      { wrong: 'We have 100% coverage, so the code is tested.', right: 'Coverage shows what ran. Check what is asserted, and try breaking the code.' },
      { wrong: 'More end-to-end tests give more confidence.', right: 'They are slow and flaky in numbers. Push each check to the cheapest level that finds the fault.' },
      { wrong: 'I test that the component calls `setState` with the right value.', right: 'Test what the user sees. A tidy-up should not break a test.' },
      { wrong: 'This test fails sometimes, just run it again.', right: 'A flaky test is a fault. Find the cause, or move it out of the build with an owner and a date.' },
      { wrong: 'I will write the test after the fix.', right: 'Write it first and watch it fail, so that you know it can see the fault.' },
      { wrong: 'A snapshot of the whole page covers everything.', right: 'It fails on every change and gets approved without reading. Assert the few things that matter.' },
      { wrong: 'The automatic accessibility check passed, so the page is accessible.', right: 'It finds only part of the problems. Try the keyboard and a screen reader as well.' }
    ],
    say: [
      'I do not try to test everything. I rank features by risk: how much damage a fault does, multiplied by how likely it is, for example because the code changes often. Money, data and safety go first.',
      'Then for each risk I pick the cheapest test that would find the fault: types and lint for simple mistakes, unit tests for rules and their boundaries, integration tests for how parts work together, and a few end-to-end tests for the journeys that must never break.',
      'My tests check behaviour, such as the text and buttons a user sees, so that refactoring does not break them. For every fault that reaches users I write a failing test first. I read coverage as a map of what never ran, not as a goal, and I might run mutation testing on money code.',
      'A flaky test is a fault: I find the cause, and if I cannot at once, I move it out of the build with an owner. And I say no to tests that would protect nothing.'
    ],
    follow: [
      ['What would you test first in a codebase with no tests?', 'The riskiest journeys, with one or two end-to-end tests as a safety net, then unit tests for the logic that handles money. The safety net is slow, but it lets you change code while you add better tests below it.'],
      ['How many end-to-end tests are enough?', 'As many as there are journeys that would be a disaster to break, and no more. For the laundrette that is booking a wash, perhaps cancelling. Every extra one costs time on every run.'],
      ['When is a mock a problem?', 'When it replaces your own logic, or when it behaves differently from the real thing. Then tests pass while users fail. Fake only the edges and keep one real journey.'],
      ['Is test-driven development necessary?', 'No, but writing the test first is very useful for bugs and for rules with clear answers. For exploring a new screen, write the code first and add tests once the shape is settled, and then check that they can fail.'],
      ['How do you know a test is good?', 'It fails when the behaviour breaks, stays green when only the inside changes, and its name says what it protects. Mutation testing can check the first of these automatically.']
    ],
    quiz: [
      ['The footer text of the laundrette changes. Should a test fail?', 'No. It is not a risk. If a snapshot fails, the test is too broad.'],
      ['A suite covers every line, yet the discount applies at 10:00. How is that possible?', 'The line ran with other values, but no test tried 10:00. Coverage counts running, not checking.'],
      ['Where would you test that a double click books only once?', 'In an integration test of the form with a fake server call. It needs the form, but not a browser or a server.'],
      ['Your reminder test passes on your laptop and fails in the build. What do you check first?', 'The time zone. Set it in the test configuration, and match the server.'],
      ['Farah renames a CSS class, and one test fails. What does this say about the test?', 'It checked an implementation detail. Rewrite it to look at text or a role.'],
      ['Stryker shows a survivor: `washes > 4` became `washes >= 4`. What is missing?', 'A test with exactly 4 washes, which is the last allowed value.'],
      ['A test fails about 1 time in 5 and passes on retry. What now?', 'Treat it as a fault: find the fixed wait, shared data or clock behind it, or quarantine it with an owner and a date.']
    ],
    takeaways: [
      'Testing is choosing: rank by damage times likelihood.',
      'Pick the cheapest level that would find the fault.',
      'Test what users see and do, not how the code is built.',
      'Test both sides of every boundary, and time zones and double clicks.',
      'Write the failing test before the repair.',
      'Coverage shows what never ran, not what is correct.',
      'A flaky test is a fault with an owner.',
      'It is fine to say no to a test that protects nothing.'
    ],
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
      good: [
        'Rank by risk, then use the cheapest level that would find the fault.',
        'Test behaviour, add a failing test for every fault, and treat coverage as a map and not a goal.'
      ],
      code: { lang: 'js', tags: ['testing'], src: "test.each([[1, 9, 450], [1, 10, 600]])(\n  '%i wash at %i:00 costs %i', (n, hour, cents) => expect(price(n, hour)).toBe(cents));" }
    }
  });
})();
