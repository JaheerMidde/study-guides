(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('playwright-flaky-e2e', {
    schema: 3,
    id: 'playwright-flaky-e2e',
    track: 'js',
    order: 32,
    level: 'Hard',
    title: 'Why the E2E suite is 7% flaky: actionability, web-first assertions, isolation and retries that lie',
    concepts: ['testing', 'playwright', 'reliability', 'ci'],
    verified: '2026-12-29',
    goal: 'After this guide you can find out why a browser test sometimes fails, repair the cause, and say why "just run it again" is dangerous.',
    ask: ['7 percent **of what**: of the runs, or of the tests?', 'Since when? Did something change then?', 'Does it also happen on one\'s own computer, or only in the pipeline?', 'Are failed tests repeated automatically?'],
    plain: 'The tests are red. Somebody presses "Run again", and they are green. Nobody has changed anything. Such tests are called flaky. How do you find the reason, and why is it worse than it looks?',
    start: {
      know: 'You know that a test opens a page, clicks and checks something.',
      need: 'If the same code is sometimes green and sometimes red, something is **different** between the two runs: the time, the data, the surroundings, or the page itself has a mistake. There are only these four possibilities.'
    },
    words: [
      ['Flaky', 'Sometimes green, sometimes red, with the same code.'], ['Locator', 'A description of an element. Is searched for anew each time.'], ['Auto-waiting', 'Playwright waits by itself before it clicks.'], ['Web-first assertion', 'A check that looks again until it is true.'], ['Hydration', 'React makes a finished HTML page usable.'], ['Isolation', 'Tests do not influence each other.'], ['Worker', 'One of several processes that run tests at the same time.'], ['Retry', 'Repeat a failed test automatically.'], ['Trace', 'A recording of the whole test.'], ['Quarantine', 'Set aside a flaky test for a limited time.'],
      ['expect.poll', 'Asks a function again and again until the value is right.'],
      ['toPass', 'Repeats a whole block of steps until it goes through.'],
      ['Serial mode', 'Tests of a group run one after the other and depend on each other.']
    ],
    big: [
      { figure: 'four' },
      { ordered: ['What does 7 percent mean?', 'Cause 1: not waited.', 'Cause 2: shared data.', 'Cause 3: other surroundings.', 'Cause 4: a real mistake.', 'Repeating, but honestly.'] }
    ],
    lesson: [
      {
        title: 'Percent of what?',
        body: [
          { word: ['Flaky', 'Always ask first what is meant. The difference is enormous:'] },
          { play: { id: 'math', title: 'Try it: calculate it', js: "const tests = 40;\n\n// each single test fails in 7 % of the cases\nconsole.log('red runs:', ((1 - 0.93 ** tests) * 100).toFixed(0) + ' %');\n\n// 7 % of the RUNS are red. How often does a single test fail then?\nconst single = 1 - 0.93 ** (1 / tests);\nconsole.log('single test:', (single * 100).toFixed(2) + ' %');\n\n// repaired? How probable are 20 green runs by chance?\nconsole.log('20 x green by luck:', (0.93 ** 20 * 100).toFixed(0) + ' %');", task: 'How many green runs do you need so that luck is below 1 percent?' } },
          'The third line is important. After a repair, 20 green runs prove little: in about a quarter of all cases this also happens without any repair.',
          'So measure: `npx playwright test cart.spec.js --repeat-each=100`, with the same number of processes as in the pipeline.',
          { think: { q: 'Each test is 99.8 percent reliable. Is this good enough for 500 tests?', a: '0.998 to the power of 500 is about 37 percent. Two out of three runs would be red. With many tests each single one must be very reliable.' } }
        ]
      },
      {
        title: 'Cause 1: looked only once',
        body: [
          { word: ['Auto-waiting', 'Before a click Playwright checks: is the element visible, does it stand still, is it enabled, does nothing lie on top of it? It waits until all this is true.'] },
          { word: ['Web-first assertion', 'Checks with `await expect(locator)…` also wait. But there are others that look only **once**:'] },
          { lines: { title: 'Photo or film?', lang: 'js', rows: [
            ['expect(await page.locator(\'.done\').isVisible()).toBe(true)', 'A photo. If the element comes 50 ms later: red.'],
            ["await expect(page.locator('.done')).toBeVisible()", 'A film. Looks up to 5 seconds long.'],
            ['await page.waitForTimeout(2000)', 'Hopes. Too short on a slow day, too long on all others.']
          ] } },
          { word: ['Locator', 'Is not a found element, but the **description** of one. It is searched for anew at each step. So it does not matter if React replaces the element in between.'] },
          { demo: 0 },
          { think: { q: 'Where must the `await` stand so that the check waits?', a: 'In front of `expect`, and the locator without `await` goes in. If `await` stands **inside** the brackets, it has already been looked at.' } }
        ]
      },
      {
        title: 'Waiting for something that is not on the page',
        body: [
          'A check with a locator waits by itself. But sometimes you want to wait for something that is no element: an order in the database, an answer of a server, a number in your own code. Then there are two tools.',
          { word: ['expect.poll', 'You give a function that fetches a **value**. Playwright calls it again and again, until the check behind it is true.'] },
          { lines: { title: 'Has the server finished the order?', lang: 'js', rows: [
            ['await expect.poll(async () => {', 'This function is called several times.'],
            ["  const answer = await request.get('/api/orders/17');", 'Ask the server.'],
            ['  return (await answer.json()).status;', 'Return the value that is to be checked.'],
            ["}, { timeout: 10_000 }).toBe('paid');", 'Until it is `paid`, for ten seconds at most.']
          ] } },
          { word: ['toPass', 'Repeats a whole **block**: several steps, and the checks in it. If one of them fails, it starts again from the top.'] },
          { lines: { title: 'A menu that sometimes does not open the first time', lang: 'js', rows: [
            ['await expect(async () => {', 'The block that is repeated.'],
            ["  await page.getByRole('button', { name: 'Menu' }).click();", 'Perhaps React is not ready yet.'],
            ["  await expect(page.getByRole('menu')).toBeVisible({ timeout: 500 });", 'A **short** limit. Otherwise the first attempt uses up all the time.'],
            ['}).toPass({ timeout: 10_000 });', '**Always give a limit.** By default `toPass` has none of its own and goes on until the whole test runs out of time.']
          ] } },
          { play: { id: 'poll', title: 'Try it: build poll yourself', task: 'How many times was it asked? Then set the limit to 60 and read the message.', js: "async function poll(ask, wanted, limit) {\n  const start = Date.now();\n  let value, asked = 0;\n  for (const pause of [0, 20, 50, 100, 100, 100]) {     // the pauses get longer\n    await new Promise(done => setTimeout(done, pause));\n    if (Date.now() - start > limit) break;\n    value = await ask();\n    asked++;\n    if (value === wanted) return 'right after ' + asked + ' questions';\n  }\n  throw new Error('expected ' + wanted + ', last value was ' + value);\n}\n\nconst start = Date.now();\nconst status = () => Date.now() - start > 120 ? 'paid' : 'open';\n\npoll(status, 'paid', 1000).then(console.log, e => console.log(e.message));" } },
          '**Careful with `toPass`:** the block runs several times. If "Buy" is in it, it perhaps buys twice. So put in only steps that may be repeated.',
          { table: { title: 'Which one do I take?', head: ['I wait for', 'Tool'], rows: [['an element on the page', '`await expect(locator)…`'], ['a value from somewhere else', '`expect.poll`'], ['several steps together', '`toPass`, the last choice']] } },
          { think: { q: 'A test only works with `toPass` around a click. Is it repaired?', a: 'The test is, but perhaps not the page. A visitor has to click twice as well. First ask why the first click does nothing.' } }
        ]
      },
      {
        title: 'What waiting cannot see',
        body: [
          { word: ['Hydration', 'With Next.js the HTML comes finished from the server. The button is visible. But React needs a moment until the click function hangs on it.'] },
          { stepper: 'hydrate' },
          'Playwright sees: visible, still, enabled. It clicks, and nothing happens. The test then waits in vain for the result.',
          'Remarkable: a quick **visitor** has exactly the same problem. So do not repair the test but the page: let the button be `disabled` until it works. Then Playwright waits by itself, and the visitor sees it, too.',
          { think: { q: 'A colleague writes `click({ force: true })`. What does it do?', a: 'It skips all checks. If something is lying on top of the button, that is what gets clicked. The test no longer shows what a person experiences.' } }
        ]
      },
      {
        title: 'Cause 2: shared data',
        body: [
          { word: ['Isolation', 'Each test has a fresh browser. But not a fresh **server**. If two tests use the same user, they disturb each other.'] },
          { word: ['Worker', 'Playwright runs several tests at the same time. That is why it does not show when you run a single one:'] },
          { play: { id: 'shared', title: 'Try it: two tests, one shopping basket', js: "const pause = () => new Promise(done => setTimeout(done, Math.random() * 10));\nconst server = {};\n\nasync function cartTest(user) {\n  server[user] = [];                       // start with an empty basket\n  await pause();\n  server[user].push('pen');\n  await pause();\n  return server[user].length === 1 ? 'green' : 'RED (' + server[user].length + ')';\n}\n\nasync function main() {\n  for (let run = 1; run <= 5; run++) {\n    const same = await Promise.all([cartTest('asha'), cartTest('asha')]);\n    const own = await Promise.all([cartTest('asha-' + run + 'a'), cartTest('asha-' + run + 'b')]);\n    console.log('same user:', same.join(', '), '| own user:', own.join(', '));\n  }\n}\nmain();", task: 'Run it several times. The left column changes, the right one never does.' } },
          'So the rule is: each test makes its **own** data, with a name that occurs only once. And it does not rely on another test having run before.',
          { think: { q: 'Is it a solution to run the tests one after the other?', a: 'It hides the problem and makes everything slow. As soon as two people start the tests at the same time, it is back.' } },
          '**And if tests build on each other on purpose?** Test 1 creates an order, test 2 changes it, test 3 deletes it. For this there is a special mode:',
          { word: ['Serial mode', '`test.describe.serial(…)`: these tests run in one process, one after the other. If one fails, the rest are skipped. On a retry **all** start again.'] },
          { table: { title: 'What serial costs', head: ['Consequence', 'Why it is a problem'], rows: [['Test 3 cannot run alone', 'To look for a mistake you always have to run all of them'], ['One mistake hides the others', 'The skipped tests say nothing'], ['A retry repeats everything', 'Slow, and the data of the first attempt are perhaps still there'], ['No division among workers', 'The whole group is one long block']] } },
          'Playwright itself advises against it. The better way is almost always: **one** longer test with `test.step(…)` for the parts, or three tests that each create their own order over the API.'
        ]
      },
      {
        title: 'Causes 3 and 4',
        body: [
          '**Cause 3: other surroundings.** At midnight the date changes. In the pipeline the time zone is another one. An animation is still running. A font is missing. So nail everything down:',
          { code: { label: 'nailed down', lang: 'js', src: "// playwright.config.js\nuse: { timezoneId: 'Asia/Kolkata', locale: 'en-IN',\n       contextOptions: { reducedMotion: 'reduce' } }\n\n// in the test\nawait page.clock.setFixedTime(new Date('2027-03-05T10:00:00+05:30'));" } },
          '**Cause 4: the page itself.** Two requests are on their way, and sometimes the old answer arrives last. Then a **real visitor** sees the wrong result as well, only more rarely. The test is right!',
          { word: ['Trace', 'How do you find out what it was? With the recording. It contains every step, every request and a picture of each moment: `npx playwright show-trace trace.zip`.'] },
          'Compare the recording of a red run with that of a green one, and look for the first place at which they differ.',
          { demo: 1 },
          { think: { q: 'How do you provoke cause 4 so that you can repair it?', a: 'Delay one of the answers on purpose with `page.route`. If it is then red every time, you have found it.' } }
        ]
      },
      {
        title: 'Repeating, but honestly',
        body: [
          { word: ['Retry', 'With `retries: 2` a failed test may try again. If it is green the second time, the whole run is green.'] },
          'This is convenient, and it lies. A mistake that hits one visitor in twenty passes two repetitions practically always. The tests say "all well".',
          { play: { id: 'lie', title: 'Try it: what retries hide', js: "for (const share of [0.5, 0.2, 0.05]) {\n  const seen = retries => (share ** (retries + 1) * 100).toFixed(3) + ' %';\n  console.log('mistake hits ' + share * 100 + ' % | red without retry: ' + seen(0) + ' | with 2: ' + seen(2));\n}", task: 'A mistake hits 5 percent of the visitors. In how many runs do you notice it with two retries?' } },
          'So: at most **one** retry, always with `trace: \'on-first-retry\'`, and count "green on the second try" as a result that somebody looks at.',
          { word: ['Quarantine', 'If a test disturbs everybody and the cause is not clear yet, set it aside: it still runs, but does not stop anybody. With a **name** and a **date** by which it is repaired or deleted.'] },
          { think: { q: 'What do people do if the tests are often red without a reason?', a: 'They stop looking. Then the real mistake passes as well. That is the actual damage of flaky tests.' } }
        ]
      },
      {
        title: 'What do you do with a red test? A plan',
        body: [
          'In the interview comes the question: "A test is sometimes red. What do you do, step by step?" Answer with an order, not with a tool:',
          { ordered: ['**Look before you repeat.** Open the trace: at which step, what was visible, what did the network say?', '**Measure.** `--repeat-each=50`. Does it fail 1 in 50 or 1 in 5? Without this number you do not know later whether the repair helped.', '**Find the cause.** Not waited, shared data, other surroundings, or a real mistake?', '**Provoke it.** Slow down the answer, turn round the order, run it with many workers. As soon as it is red every time, it is easy.', '**Repair, and measure again**, with the same number as before or higher.'] },
          { play: { id: 'triage', title: 'Try it: sort the reports', task: 'A test fails only when it runs together with others. Which line catches it?', js: "const reports = [\n  { name: 'search shows hits',   alone: 0.00, together: 0.06, slowNetwork: 0.00 },\n  { name: 'buy with card',       alone: 0.04, together: 0.04, slowNetwork: 0.90 },\n  { name: 'date in the invoice', alone: 0.00, together: 0.00, slowNetwork: 0.00, night: 1.00 },\n  { name: 'open the menu',       alone: 0.05, together: 0.05, slowNetwork: 0.05 },\n];\nfunction suspicion(r) {                                        // compare the failure rates\n  if (r.night > 0) return 'other surroundings: date or time zone';\n  if (r.together > r.alone + 0.02) return 'shared data';\n  if (r.slowNetwork > r.alone + 0.2) return 'not waited, or a real race in the page';\n  return 'look at the trace: hydration, animation?';\n}\nfor (const r of reports) console.log(r.name.padEnd(21), '->', suspicion(r));" } },
          'The idea behind it: change **one** condition and look whether the failure rate changes. This is quicker than staring at the code.',
          { think: { q: 'You have found nothing after half a day. What then?', a: 'Quarantine with an owner and a date, and a cheaper test for the same rule, for example a component test. A test that nobody believes any more protects nothing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Only in the pipeline', body: [
        'The machines there are mostly weaker. Slow down your own: `--workers=8` on a laptop, or a slowed-down processor in the developer tools. Then it often shows at home, too.'
      ] },
      { title: '`networkidle`', body: [
        'Waiting "until the network is quiet" sounds good but is not reliable: statistics and chats never keep quiet. Wait for something visible instead.'
      ] },
      { title: 'Several elements fit', body: [
        'If a locator suddenly finds two elements, Playwright complains. That is good. Describe it more exactly instead of writing `.first()`.'
      ] },
      { title: 'Fewer browser tests', body: [
        'The most reliable test is one that needs no browser. Check calculations with Vitest, and leave only the important ways to Playwright.'
      ] }
    ],
    walk: [
      'A flaky test, and what is wrong with it:',
      { code: { label: 'flaky', lang: 'js', src: "test('buy', async ({ page }) => {\n  await page.goto('/cart?user=test');                               // everybody uses \"test\"\n  await page.waitForTimeout(1000);                                  // hope\n  await page.locator('.btn').first().click({ force: true });        // any button\n  expect(await page.locator('.message').textContent()).toBe('Order received');   // a photo\n  expect(await page.locator('.date').textContent()).toBe(new Date().toLocaleDateString());   // midnight\n});" } },
      { code: { label: 'reliable', lang: 'js', src: "test('buy', async ({ page, request }, info) => {\n  const user = 'buyer-' + info.workerIndex + '-' + Date.now();      // own data\n  await request.post('/test/users', { data: { user, cart: ['pen'] } });\n  await page.clock.setFixedTime(new Date('2027-03-05T10:00:00+05:30'));\n\n  await page.goto('/cart?user=' + user);\n  await page.getByRole('button', { name: 'Buy' }).click();          // waits by itself\n\n  await expect(page.getByRole('status')).toHaveText('Order received');\n  await expect(page.getByTestId('date')).toHaveText('5 Mar 2027');\n});" } },
      { lines: { title: 'Line by line', lang: 'js', rows: [
        ["'buyer-' + info.workerIndex", 'Cause 2: nobody shares anything.'],
        ['page.clock.setFixedTime', 'Cause 3: it is always the same day.'],
        ["getByRole('button', { name: 'Buy' })", 'Exactly this button. If it is still `disabled`, Playwright waits.'],
        ['await expect(…).toHaveText', 'Cause 1: looks until it is true.']
      ] } }
    ],
    mistakes: [
      { wrong: '"Run it again" as the solution.', right: 'Find out which of the four causes it is.' },
      { wrong: '`expect(await x.isVisible()).toBe(true)`', right: '`await expect(x).toBeVisible()`' },
      { wrong: '`waitForTimeout(2000)`', right: 'Wait for something visible.' },
      { wrong: 'One test user for all.', right: 'Each test makes its own data.' },
      { wrong: '20 green runs as proof.', right: 'Calculate how many you need.' },
      { wrong: '`toPass()` without a limit, around a click on "Buy".', right: 'Give a `timeout`, and only repeat steps that may happen twice.' },
      { wrong: '`test.describe.serial` so that tests can use the data of the one before.', right: 'Each test makes its own data. Or it is one single test with steps.' }
    ],
    say: [
      'First I ask: 7 percent of the runs or of the tests? Then I measure with `--repeat-each`, and count the first try.',
      'There are four causes: looked too early, shared data, other surroundings, or a real mistake in the page. In the last case the test is right.',
      'Playwright waits before clicks and with `await expect`. What it cannot see is whether the click function is already attached.',
      'I allow at most one retry, with a recording, and count it. Otherwise it hides exactly those mistakes that hit only a few visitors.'
    ],
    follow: [
      ['Would you forbid retries completely?', 'No. A network can really stumble. But each "green on the second try" gets into a list that somebody reads.'],
      ['How do you begin with 40 flaky tests?', 'I count which ones fail most often. Mostly a handful makes up most of it, and often with the same cause.'],
      ['How do you deal with a foreign widget?', 'I replace it in the tests with `page.route`. We do not test other people\'s servers.'],
      ['How do you convince the team to spend time on it?', 'With numbers: so many red runs a week without a reason, times the waiting time. And one real mistake that got through because of it.'],
      ['`expect.poll` or `toPass`?', '`poll` for one value that comes from somewhere else, such as an API. `toPass` for a block of several steps. For elements neither, because locator checks wait by themselves.'],
      ['When would you use serial mode?', 'Hardly ever. One mistake skips the rest, and no test can run alone. I write one test with steps instead.'],
      ['A test is sometimes red. How do you go about it?', 'Trace first, then measure the rate with `--repeat-each`. Change one condition at a time until it is red every time. Then repair, and measure again.']
    ],
    quiz: [
      ['Which four causes are there?', 'Not waited, shared data, other surroundings, a real mistake.'],
      ['Which check waits?', '`await expect(locator)…`'],
      ['What does Playwright not see before a click?', 'Whether the click function is attached.'],
      ['Why is it only red with several workers?', 'Tests share data on the server.'],
      ['What do retries hide?', 'Mistakes that occur only sometimes, also real ones.'],
      ['What belongs to a quarantine?', 'A name and a date.'],
      ['What does `toPass` repeat?', 'The whole block, with all steps in it.'],
      ['Which limit does `toPass` have by default?', 'None of its own. So always set `timeout`.'],
      ['What happens in serial mode after a failed test?', 'The following ones are skipped.'],
      ['A test is only red when others run at the same time. What is the likely cause?', 'Shared data: the same user, the same order, the same shopping basket.']
    ],
    takeaways: [
      'First ask: percent of what?',
      'A film instead of a photo.',
      'Own data for each test.',
      'Nail down time and surroundings.',
      'Count the second try, do not hide it.',
      'Element: locator check. Value: `expect.poll`. Block: `toPass` with a limit.',
      'Serial mode hides mistakes. Better independent tests.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 180', title: 'Four causes',
        desc: 'Not waited, shared data, surroundings, real mistake. Three are repaired in the test, one in the page.',
        caption: 'Before you repair the test, make sure that it is not the fourth one.',
        svg: `${B(6, 10, 168, 60, 'f-blue', '1 not waited', 'looked too early')}${B(186, 10, 168, 60, 'f-blue', '2 shared data', 'tests disturb')}${B(6, 86, 168, 60, 'f-blue', '3 surroundings', 'time, zone, fonts')}${B(186, 86, 168, 60, 'f-red', '4 real mistake', 'the test is right')}${T(90, 168, 'repair the test', 'd-dim d-small d-mid')}${T(270, 168, 'repair the page', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'hydrate', viewBox: '0 0 360 150', title: 'Visible, but not ready yet',
        desc: '0 ms HTML visible, 80 ms Playwright clicks, 300 ms React attaches. With disabled: click waits until 300 ms.',
        svg: frames([['f-yellow', '', 'The HTML is there. The button is visible and looks finished.'], ['f-red', 'click: nothing happens', 'Playwright clicks at once. No function hangs on the button yet.'], ['f-green', 'too late for the click', 'Only now does React attach the function. The click is lost.'], ['f-grey d-dash', 'click waits by itself', 'Better: the button is disabled until React is ready. Playwright waits, and so do visitors.']].map(([c, s, t], i) => [t, `${B(110, 20, 140, 54, c, 'Buy', ['visible', 'no function', 'ready', 'disabled'][i])}${T(180, 112, s, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Photo, film or hope?',
        intro: 'The message appears after a random time.',
        markup: `<div class="demo-controls"><label>Message appears after (ms) <input type="range" class="ph-t" min="0" max="4000" step="100" value="700"></label></div><div class="demo-stage"><p>isVisible(): <b class="ph-1"></b></p><p>waitForTimeout(1000), then isVisible(): <b class="ph-2"></b></p><p>await expect().toBeVisible(): <b class="ph-3"></b></p></div><p class="demo-readout ph-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const t = +$('.ph-t').value; G.put($('.ph-1'), t === 0 ? 'green' : 'red'); G.put($('.ph-2'), t <= 1000 ? 'green after 1000 ms' : 'red'); G.put($('.ph-3'), 'green after ' + t + ' ms'); G.put($('.ph-r'), t === 0 ? 'On a quick day all three are green. That is why nobody notices it.' : t <= 1000 ? 'The hope works, but wastes ' + (1000 - t) + ' ms.' : 'A slow day: two of the three are red, although the page is right.'); }
          $('.ph-t').addEventListener('input', draw); draw();
        },
        read: 'The third is both the quickest and the most reliable.'
      },
      {
        title: 'Which cause is it?',
        intro: 'Read what you see and decide.',
        markup: `<div class="demo-stage"><b class="ca-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Not waited</button><button type="button" data-a="1">Shared data</button><button type="button" data-a="2">Surroundings</button><button type="button" data-a="3">Real mistake</button><button type="button" class="ca-n">Next</button></div><p class="demo-readout ca-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Not waited', 'Shared data', 'Surroundings', 'Real mistake']; const Q = [['Red only between 00:00 and 05:30', 2, 'The pipeline runs in UTC. There it is still yesterday.'], ['Alone always green, together sometimes red', 1, 'Two tests use the same thing on the server.'], ['The search sometimes shows results for the previous word', 3, 'An old answer overtakes the new one. Visitors see this, too.'], ['textContent() is sometimes empty', 0, 'It looks only once.'], ['The picture comparison differs by one line', 2, 'Another font or another computer.'], ['The order is sometimes sent twice', 3, 'The button is not locked. Good that the test found it.']]; let at = 0;
          function draw() { G.put($('.ca-q'), Q[at][0]); G.put($('.ca-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ca-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.ca-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two of the six are mistakes in the page. Whoever only presses "Run again" releases them.'
      }
    ],
    prereqs: [['playwright-network-mocking', 'deciding in a test what the server says'], ['testing-basics', 'what a test promises'], ['predict-event-loop-output', 'why "a moment later" is not a fixed time']],
    related: ['playwright-network-mocking', 'playwright-gitlab-ci', 'testing-basics', 'vitest-async-mocking', 'accessibility-testing-ci-axe'],
    staff: [
      'Publish the share of runs on unchanged code that were red or flaky, and give that number an owner.',
      'Quarantine with a name and a date, and then fix the test or delete it.',
      'Ask what order of events made the test fail before you change the test.',
      'Keep the browser suite small, and move checks of single states to cheaper tests.'
    ],
    sources: [
      ['Playwright: Auto-waiting (actionability)', 'https://playwright.dev/docs/actionability'],
      ['Playwright: Assertions', 'https://playwright.dev/docs/test-assertions'],
      ['Playwright: Retries', 'https://playwright.dev/docs/test-retries'],
      ['Playwright: Navigations (hydration)', 'https://playwright.dev/docs/navigations'],
      ['Playwright: TestConfig (failOnFlakyTests, retryStrategy)', 'https://playwright.dev/docs/api/class-testconfig'],
      ['Playwright source: dom.ts, how an action is retried', 'https://github.com/microsoft/playwright/blob/v1.66.1/packages/playwright-core/src/server/dom.ts'],
      ['eslint-plugin-playwright', 'https://github.com/mskelton/eslint-plugin-playwright'],
      ['Playwright: Parallelism, serial mode', 'https://playwright.dev/docs/test-parallel']
    ],
    portal: {
      good: ['Ask "percent of what?", measure first tries with `--repeat-each`, then sort: not waited, shared data, surroundings, or a real race in the product. Retries make all four look green.', 'Clicks wait for visible, enabled, still and uncovered, but not for listeners (keep the button `disabled` until hydrated). `await expect(locator)` looks until it is true, `isVisible()` looks once. Own server data per test, fixed clock and time zone, one retry with a trace.'],
      code: { lang: 'js', tags: ['testing', 'playwright', 'reliability', 'ci'], src: "// a photo: flaky\nexpect(await page.getByRole('status').isVisible()).toBe(true);\n// a film: looks again for up to 5 s\nawait expect(page.getByRole('status')).toHaveText('Order received');\n\ntest('buy', async ({ page, request }, info) => {\n  const user = `buyer-${info.workerIndex}-${Date.now()}`;           // own data on the server\n  await request.post('/test/users', { data: { user, cart: ['pen'] } });\n  await page.clock.setFixedTime(new Date('2027-03-05T10:00:00+05:30'));\n  await page.goto(`/cart?user=${user}`);\n  await page.getByRole('button', { name: 'Buy' }).click();          // waits while disabled\n  await expect(page.getByRole('status')).toHaveText('Order received');\n});" }
    }
  });
})();
