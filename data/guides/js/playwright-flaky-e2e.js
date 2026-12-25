(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: five checks, the state of the button, and what the click does.
  const checks = ['visible', 'enabled', 'stable', 'not inert', 'receives events'];
  const fr = (marks, state, result, kind, note) => `${T(360, 22, 'click on the button Book', 'd-dim d-mid')}
    ${checks.map((c, i) => B(12 + i * 141, 38, 132, 52, marks[i] === 1 ? 'f-green' : marks[i] === 0 ? 'f-red' : 'f-none', [c, 'd-small d-bold'], [marks[i] === 1 ? 'yes' : marks[i] === 0 ? 'no' : 'not looked at', S])).join('')}
    ${B(12, 112, 414, 60, 'f-grey', ['the page right now', S], [state, R])}${A('M426 142 H452')}${B(456, 112, 252, 60, kind, ...result)}${T(360, 204, note, 'd-dim d-mid')}`;

  registerGuide('playwright-flaky-e2e', {
    schema: 2,
    id: 'playwright-flaky-e2e', track: 'js', order: 32, level: 'Hard',
    title: 'Why the E2E suite is 7% flaky: actionability, web-first assertions, isolation and retries that lie',
    concepts: ['testing', 'playwright', 'reliability', 'ci'],
    verified: '2026-12-25',
    goal: 'Seven of a hundred nightly runs of a climbing wall\'s booking tests were red, on code that had not changed. The team added two retries, and the red went away. So did the only warning that two people could book the same last place. By the end of this guide you will be able to turn "7% flaky" into a number per test, sort a flaky test into one of four causes, say exactly what Playwright waits for and what it cannot see, isolate the data as well as the browser, and set up retries that report instead of hide.',
    question: ['Why the E2E suite is 7% flaky: actionability, web-first assertions, isolation and retries that lie.'],
    ask: [
      'The suite is **7% flaky**. Seven per cent of what, and how bad is that?',
      'What does Playwright check before a click, and what can still go wrong **after** all checks pass?',
      'Why is `expect(await locator.isVisible()).toBe(true)` flaky when `await expect(locator).toBeVisible()` is not?',
      'What do **retries** hide, and how do you use them honestly?'
    ],
    plain: 'The same tests on the same code are sometimes red and sometimes green. How do you find out why, and how do you stop the team from simply pressing "run again"?',
    expects: [
      'That you ask for the **unit**: 7% of runs or 7% of tests are very different problems.',
      'That you sort flakes by **cause**: the test did not wait, tests shared data, the environment moved, or the product has a real bug.',
      'That you know the **actionability checks** and their limit: a visible, enabled button may have no listener yet.',
      'That you isolate **server data**, not only cookies and storage.',
      'That you treat a pass on retry as **information**: counted, shown and owned by someone.'
    ],
    words: [
      ['Flaky test', 'A test that gives different results on the same code.'],
      ['Actionability', 'The state an element must be in before Playwright acts on it: for a click, visible, enabled, stable, not inert and able to receive the event.'],
      ['Auto-waiting', 'Playwright repeats those checks until they pass or the time is up. You do not write the waiting yourself.'],
      ['Locator', 'A description of an element, such as "the button named Book". It is looked up again each time it is used.'],
      ['Web-first assertion', 'An assertion on a locator, such as `await expect(locator).toHaveText(...)`, that looks again until it is true or 5 seconds have passed.'],
      ['One-time assertion', 'An assertion on a plain value. It looks once, at whatever the value was at that moment.'],
      ['Hydration', 'The moment a server-rendered page gets its JavaScript listeners. Before it, the page looks ready and does nothing.'],
      ['Test isolation', 'No test can see what another test did: not in the browser, and not on the server.'],
      ['Worker', 'A separate process that runs tests. Several workers run at the same time.'],
      ['Retry', 'A new attempt at a failed test, in a new worker process.'],
      ['Flaky outcome', 'Playwright\'s word for a test that failed first and passed on a retry. The run still counts as passed by default.'],
      ['Trace', 'A recording of a test run: actions, DOM snapshots, network and console, to open in the trace viewer.'],
      ['Quarantine', 'A list of tests that still run but do not block a merge, each with an owner and an end date.'],
      ['Race condition', 'A bug where the result depends on which of two things happens first. Tests can have it, and so can products.']
    ],
    prereqs: [['playwright-network-mocking', 'controlling what the server says in a test'], ['testing-basics', 'what a test promises'], ['predict-event-loop-output', 'why "a moment later" is not a fixed time']],
    analogy: {
      title: 'the smoke alarm',
      paras: [
        'A smoke alarm goes off seven nights in a hundred. Perhaps it hangs too close to the toaster, perhaps the battery is low, perhaps a cable in the wall is getting hot. From the hallway all three sound the same. The family gets used to it: somebody waves a towel, the noise stops, and everyone goes back to bed.',
        'A retry is the towel. It makes the noise stop, and it treats the toaster and the hot cable in the same way. The way out is not a louder alarm or no alarm. It is to write down every time it rings, find out which of the three it was, and move the toaster, so that the next time it rings people get up.'
      ]
    },
    figures: [
      {
        id: 'unit', viewBox: '0 0 720 232', title: 'How often a suite of 40 tests is red, for four per-test rates',
        desc: 'Four bars, to scale. If each of 40 independent tests fails by chance 0.18 percent of the time, 7 percent of runs are red. At 0.5 percent, 18 percent of runs. At 1 percent, 33 percent of runs. At 7 percent, 95 percent of runs are red.',
        caption: '"7% flaky" as a share of **runs** means about 2 bad results in a thousand per test. As a share of **tests**, it means almost no run is ever green.',
        svg: `${T(14, 22, 'chance failure per test', 'd-bold d-small')}${T(200, 22, 'share of runs that are red (40 tests)', 'd-bold d-small')}
          ${[['0.18%', 7, 'f-green'], ['0.5%', 18, 'f-yellow'], ['1%', 33, 'f-orange'], ['7%', 95, 'f-red']].map(([a, p, c], i) => `${T(14, 55 + i * 42, a, 'd-mono')}<rect class="f-none" x="200" y="${36 + i * 42}" width="440" height="28" rx="4"/><rect class="${c}" x="200" y="${36 + i * 42}" width="${p * 4.4}" height="28" rx="4"/>${T(652, 55 + i * 42, p + '%', 'd-bold')}`).join('')}
          ${T(360, 222, '1 - (1 - rate)^40, for tests that fail independently', 'd-dim d-small d-mid')}`
      },
      {
        id: 'poll', viewBox: '0 0 720 250', title: 'Three ways to look at a booking that is confirmed after 220 ms',
        desc: 'A time axis from 0 to 900 milliseconds, with the booking confirmed at 220. Look once at 0: sees pending, red. Sleep 500 then look: sees confirmed at 500, green, but 280 milliseconds were wasted and on a slower day it fails. Poll: looks at 0, 100 and 350, and passes at 350.',
        caption: 'A single look tests your luck. A sleep tests a guess. **Looking until it is true** tests the behaviour, and it costs only as long as the page needs.',
        svg: (() => {
          const x = t => 150 + t * 0.6;
          const dot = (t, y, ok) => `<circle class="${ok ? 'f-green' : 'f-red'}" cx="${x(t)}" cy="${y}" r="8"/>`;
          const row = (y, name, dots, note, k) => `${T(14, y + 5, name, 'd-small d-bold')}${L(`M${x(0)} ${y} H${x(900)}`)}${dots}${T(x(900), y + 26, note, k + ' d-small d-end')}`;
          return `<rect class="f-green" x="${x(220)}" y="34" width="${x(900) - x(220)}" height="16" rx="3"/><rect class="f-yellow" x="${x(0)}" y="34" width="${x(220) - x(0)}" height="16" rx="3"/>${T(x(110), 26, 'pending', 'd-warn d-small d-mid')}${T(x(560), 26, 'confirmed from 220 ms', 'd-good d-small d-mid')}
            ${row(84, 'look once', dot(0, 84, false), 'red, although nothing is wrong', 'd-bad')}
            ${row(140, 'sleep, look', `<rect class="f-grey" x="${x(0)}" y="134" width="${x(500) - x(0)}" height="12" rx="3"/>` + dot(500, 140, true), 'green today, 280 ms too late, red on a slower day', 'd-warn')}
            ${row(196, 'poll', dot(0, 196, false) + dot(100, 196, false) + dot(350, 196, true), 'green at 350 ms, and it can wait up to 5 s', 'd-good')}
            ${[0, 300, 600, 900].map(t => T(x(t), 244, t + (t === 900 ? ' ms' : ''), 'd-dim d-small ' + (t === 900 ? 'd-end' : 'd-mid'))).join('')}`;
        })()
      },
      {
        id: 'shared', viewBox: '0 0 720 262', title: 'Two workers, one member',
        desc: 'Left: worker 1 and worker 2 both use member M-12. Worker 1 clears the list and adds two bookings. Before it counts, worker 2 adds a booking and then clears the list. Worker 1 expects 2 and finds 0, while worker 2 is content. Right: each test has its own member, so both find what they wrote.',
        caption: 'A new browser context gives you clean cookies. It does not give you a **clean server**. Each test needs data that no other test can touch.',
        svg: `${T(180, 24, 'shared: member M-12', 'd-title d-mid')}${T(540, 24, 'own: one member per test', 'd-title d-mid')}
          ${T(94, 48, 'worker 1', S + ' d-mid')}${T(266, 48, 'worker 2', S + ' d-mid')}
          ${B(12, 56, 164, 30, 'f-blue', ['clear, add, add', M])}${B(184, 94, 164, 30, 'f-orange', ['add, clear', M])}${B(12, 132, 164, 30, 'f-red', ['count: 0, not 2', M])}${B(184, 170, 164, 30, 'f-orange', ['count: 0', M])}
          ${L('M360 40 V210', ' d-dash')}
          ${T(454, 48, 'worker 1', S + ' d-mid')}${T(626, 48, 'worker 2', S + ' d-mid')}
          ${B(372, 56, 164, 30, 'f-blue', ['add, add', M])}${B(544, 94, 164, 30, 'f-blue', ['add, clear', M])}${B(372, 132, 164, 30, 'f-green', ['count: 2', M])}${B(544, 170, 164, 30, 'f-green', ['count: 0', M])}
          ${T(180, 228, 'red only when they overlap', 'd-bad d-small d-mid')}${T(540, 228, 'green in any order', 'd-good d-small d-mid')}${T(360, 254, 'time runs downwards', 'd-dim d-small d-mid')}`
      },
      {
        id: 'hydration', viewBox: '0 0 720 226', title: 'A click that passes every check and does nothing',
        desc: 'Two timelines from 0 to 1000 milliseconds. Top: the button is visible and enabled at 300, Playwright clicks at 320, listeners are attached at 900, so the click is lost. Bottom: the button is disabled until the listeners are attached at 900, so Playwright waits and clicks just after 900.',
        caption: 'Playwright can see "enabled". It cannot see "nobody is listening yet". Keep the control **disabled until it works**, and both people and tests wait.',
        svg: (() => {
          const x = t => 150 + t * 0.54;
          const row = (y, name, from, clickAt, ok) => `${T(14, y + 14, name, 'd-small d-bold')}<rect class="f-grey" x="${x(300)}" y="${y}" width="${x(1000) - x(300)}" height="20" rx="4"/>${from > 300 ? T(x(600), y + 15, 'visible, disabled', 'd-small d-mid') : `<rect class="f-blue" x="${x(300)}" y="${y}" width="${x(1000) - x(300)}" height="20" rx="4"/>${T(x(600), y + 15, 'visible, enabled', 'd-small d-mid')}`}${ok ? `<rect class="f-blue" x="${x(900)}" y="${y}" width="${x(1000) - x(900)}" height="20" rx="4"/>` : ''}
            <rect class="f-green" x="${x(900)}" y="${y + 26}" width="${x(1000) - x(900)}" height="20" rx="4"/>${T(x(890), y + 41, 'listeners attached', 'd-small d-end')}
            <circle class="${ok ? 'f-green' : 'f-red'}" cx="${x(clickAt)}" cy="${y - 14}" r="7"/>${T(x(clickAt) + (ok ? -14 : 14), y - 9, ok ? 'click at 920, booked' : 'click at 320, lost', (ok ? 'd-good d-end' : 'd-bad') + ' d-small')}`;
          return `${row(44, 'enabled early', 300, 320, false)}${row(136, 'enabled when ready', 900, 920, true)}${T(x(0), 212, '0', S)}${T(x(500), 212, '500', S + ' d-mid')}${T(x(1000), 212, '1,000 ms', S + ' d-end')}`;
        })()
      },
      {
        id: 'hidden', viewBox: '0 0 720 262', title: 'What two retries did to 400 test results',
        desc: 'Four tests, each run 100 times with two retries. First tries that failed: a member sees two bookings 19 percent, a booking is confirmed 7 percent, a cancelled booking disappears 7 percent, two people cannot take the last place 4 percent. Red at the end: 1, 0, 0 and 0 percent. The last one is the real bug in the product.',
        caption: 'After the retries almost everything is green. The **real product bug** was the rarest of the four, and the retries removed it completely from the result.',
        svg: `${T(14, 22, 'test', 'd-bold d-small')}${T(300, 22, 'first try red', 'd-bold d-small')}${T(590, 22, 'red at the end', 'd-bold d-small')}
          ${[['a member sees two bookings', 19, 1, 'f-orange'], ['a booking is confirmed', 7, 0, 'f-orange'], ['a cancelled booking disappears', 7, 0, 'f-orange'], ['two people, one last place', 4, 0, 'f-red']].map(([t, a, b, c], i) => `${T(14, 56 + i * 46, t, 'd-small' + (i === 3 ? ' d-bold' : ''))}<rect class="${c}" x="300" y="${38 + i * 46}" width="${a * 11}" height="26" rx="4"/>${T(308 + a * 11, 56 + i * 46, a + '%', 'd-small d-bold')}${b ? `<rect class="f-red" x="590" y="${38 + i * 46}" width="${b * 11}" height="26" rx="2"/>` : ''}${T(608, 56 + i * 46, b + '%', 'd-small d-bold')}`).join('')}
          ${T(360, 246, 'orange: a mistake in the test. red: a mistake in the product.', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'click', viewBox: '0 0 720 216', title: 'One click, looked at seven times',
      desc: 'Seven frames, each with the five checks for a click and the state of the page. 1: the button is not visible yet. 2: visible but disabled while free places load. 3: enabled but still sliding in. 4: stable but a cookie bar covers it. 5: the bar is closed, all five pass and the click books a place. 6: with force the checks are skipped and the click lands on the cookie bar. 7: all five pass but no listener is attached, so the click does nothing.',
      svg: `<g class="step-frame" data-caption="Step 1: the test asks for a click on the button Book. The page has not drawn it yet, so the first check fails. Playwright does not give up. It tries again a moment later, until the time limit.">${fr([0], 'loading, no button', [['try again', 'd-bold']], 'f-yellow', 'not visible: no size on the screen yet')}</g>
        <g class="step-frame" data-caption="Step 2: the button is there, but it is disabled while the page asks how many places are free. A person could not press it either. Playwright waits.">${fr([1, 0], 'asking for free places', [['try again', 'd-bold']], 'f-yellow', 'disabled: the page says not yet')}</g>
        <g class="step-frame" data-caption="Step 3: the button is enabled, but it is still sliding into place. Its box must be the same in two animation frames in a row. Without this check, the click could land where the button was a moment ago.">${fr([1, 1, 0], 'the panel slides in', [['try again', 'd-bold']], 'f-yellow', 'not stable: the box moved between two frames')}</g>
        <g class="step-frame" data-caption="Step 4: the button stands still, but the cookie bar lies on top of it. Playwright asks which element would be hit at that point, and the answer is the bar. The log names the element that intercepts the click.">${fr([1, 1, 1, 1, 0], 'the cookie bar covers it', [['try again', 'd-bold']], 'f-yellow', 'something else would receive the click')}</g>
        <g class="step-frame" data-caption="Step 5: the test closes the bar as a visitor would. Now all five checks pass, and the click is sent to the middle of the button. The place is booked.">${fr([1, 1, 1, 1, 1], 'ready, nothing in the way', [['click', 'd-bold'], ['place booked', S]], 'f-green', 'all checks passed: the click is real')}</g>
        <g class="step-frame" data-caption="Step 6: the same page as in step 4, but with force set to true. The checks are skipped, the click is sent to the same point, and the cookie bar receives it. The test goes on and fails later, far from the cause.">${fr([], 'the cookie bar covers it', [['force: click', 'd-bold'], ['the bar gets it', S]], 'f-red', 'force does not move the bar, it only stops looking')}</g>
        <g class="step-frame" data-caption="Step 7: the hard case. The server sent a finished-looking page, so all five checks pass. But the JavaScript that listens to the button has not run yet. The click arrives, and nobody hears it.">${fr([1, 1, 1, 1, 1], 'no listener attached yet', [['click', 'd-bold'], ['nothing happens', S]], 'f-red', 'the checks see the element, not your code behind it')}</g>`
    }],
    bigPicture: [
      'A flaky test is a test with an input you did not write down. The code is the same, so something else changed: how fast the page was, what another test did at the same moment, what time it was. Find that input and the test stops being random.',
      { figure: 'unit' },
      'There are four places to look. **The test did not wait** for the page, or waited for the wrong thing. **Tests share data**, usually on the server. **The environment moves**: clocks, time zones, animations, a busy machine. Or **the product really has a race**, and the test is right. The first three are mistakes in the tests. The fourth is the reason to have tests, and a retry hides it just as well as the others.'
    ],
    stepsIntro: ['The Quarry Lane Climbing Wall takes bookings at `wall.example`. Ewa runs the front desk, and Tunde looks after the site and its 40 browser tests. The session in the examples is Tuesday 8 June 2027, 18:00, with 12 places. The numbers in this guide were measured with Playwright Test 1.66.1 in Node 24.24.0 against a small booking service with one real bug in it. Those tests use Playwright\'s `request` fixture and **no browser**. What is said about clicks comes from the Playwright documentation and source.'],
    steps: [
      {
        title: 'ask "seven per cent of what?", then measure',
        body: [
          'If 7 of 100 **runs** are red and the suite has 40 tests, each test fails by chance about once in 550 tries. That is an ordinary, fixable problem. If each **test** fails 7% of the time, then only 5 of 100 runs are green, and the suite tells you nothing. People say "7% flaky" for both, so ask first.',
          'Then measure on code that does not change. `npx playwright test --repeat-each=100` runs every test 100 times. Leave the number of workers as it is in the pipeline, because many flakes exist only when tests run side by side. Count the **first** attempts, not the final results. The second walk has a small script that reads the JSON report and does that.',
          'Be patient with rare ones. To have a 95% chance of seeing a 7% flake once, you need 42 runs. For a 1% flake you need 299. So "I ran it ten times and it was fine" is no evidence, and neither are 50 clean runs after a fix: a 1% flake survives 50 runs in a row 6 times out of 10.'
        ]
      },
      {
        title: 'know what a click waits for',
        body: [
          { stepper: 'click' },
          'Before a click, Playwright waits until the locator finds exactly one element and that element is visible, enabled, stable, not inert, and the thing that would really be hit at that point. If a check fails it tries again, at first quickly and then every half second, until the time limit. That is why you do not need to sleep before a click.',
          'Two lines in old tests switch this protection off. `click({ force: true })` skips the checks, so the click goes to whatever is on top. And `waitForTimeout(500)` replaces a condition with a guess. When a click needs `force` to work, look at the page: a visitor probably has the same trouble.'
        ]
      },
      {
        title: 'close the gap that the checks cannot see',
        body: [
          { figure: 'hydration' },
          'A server-rendered page looks finished before its JavaScript has run. The button is visible and enabled, so all checks pass, and the click is lost. A person on a slow phone loses the same click. Playwright is a very fast person, so it finds the gap more often.',
          'The best fix is in the product, and the Playwright documentation says the same: keep the control disabled until the page is hydrated. Then both the visitor and the test wait for the right moment. If you cannot change the page today, wait in the test for a sign that the script has run, such as the number of free places, which only the script can fill in.',
          'Do not repeat the click in a loop until something happens. For a button that books a place, that can book two.'
        ]
      },
      {
        title: 'assert on the page, not on a photo of it',
        body: [
          { figure: 'poll' },
          'The difference is where the `await` stands. In `expect(await locator.isVisible()).toBe(true)` the page is asked once, and `expect` compares a plain `true` or `false`. The documentation says it clearly: `isVisible` does not wait. In `await expect(locator).toBeVisible()` the assertion holds the locator, so it can look again until it is true, for 5 seconds by default.',
          { table: { title: 'Looks once, and looks until', head: ['Flaky', 'Steady'], rows: [
            ['`expect(await status.textContent()).toBe(\'Booked\')`', '`await expect(status).toHaveText(\'Booked\')`'],
            ['`expect(await rows.count()).toBe(3)`', '`await expect(rows).toHaveCount(3)`'],
            ['`expect(await button.isEnabled()).toBe(true)`', '`await expect(button).toBeEnabled()`'],
            ['`expect(page.url()).toContain(\'/done\')`', '`await expect(page).toHaveURL(/done/)`'],
            ['`expect(await placesFromApi()).toBe(11)`', '`await expect.poll(placesFromApi).toBe(11)`']
          ], note: 'expect.poll looks at once, then after 100, 250, 500 and 1,000 ms, and then every second.' } },
          'A lint rule finds these faster than a reviewer. On the old booking test, `eslint-plugin-playwright` reported four problems in four lines: the sleep, the `force`, and both one-time assertions. The last two it can correct by itself.',
          'One kind of assertion stays difficult: that something did **not** happen. `toBeHidden()` is true at once if the message has not appeared yet. Wait first for something that comes after it, and then check that it is absent.'
        ]
      },
      {
        title: 'give every test its own data',
        body: [
          { figure: 'shared' },
          'Playwright gives each test a new browser context, so cookies and storage are clean. The server does not know that. If ten tests log in as member M-12, they all edit the same bookings, and with several workers they do it at the same time. In the measured suite, two tests that shared one member failed on the first try 19 and 7 times in 100. The same two tests with one worker never overlap, so on a laptop with `--workers=1` everything is green.',
          'Create what the test needs, through the API and with a name nobody else uses. Build the name from the run, the test and the attempt. The attempt matters, because a retry otherwise finds the half-finished data of the first try. A fixture does this once for all tests, as the third walk shows.',
          'If something can really exist only once, such as a single shared terminal, then say so: put those tests in one file with `test.describe.configure({ mode: \'serial\' })`, or give the project one worker. That is a cost, so keep the list short.'
        ]
      },
      {
        title: 'hold the world still',
        body: [
          'What is left often depends on where and when the test runs. "Tomorrow" is a different date after midnight, and the pipeline\'s clock is usually in UTC while yours is not. Fix the time with `page.clock`, and set `timezoneId` and `locale` in the config. Set `reducedMotion: \'reduce\'`, so a page that respects the setting has nothing to animate.',
          'Everything you do not own should be mocked: maps, payment, analytics. The guide on network mocking shows how to do it without new races. And look at the machine. If tests fail only when the pipeline is busy, try fewer workers. A longer timeout can be right, but only when you can say what is slow. Raised without a reason, it only makes the failure take longer.'
        ]
      },
      {
        title: 'make retries report, not hide',
        body: [
          { figure: 'hidden' },
          'With `retries: 2`, a test that fails 7% of the time fails three times in a row about once in 2,900 runs. That is why retries feel like a cure. Playwright does call such a test `flaky` in its report, but the exit code is 0, the pipeline is green, and few people read the report of a green pipeline.',
          'In the measured run, 37 of 400 first tries were red, and one test was red at the end. The booking service really does sell the last place twice, because it reads the number of free places, waits for the database, and writes back a number that is out of date. That test failed 4 times in 100, and every retry passed. Nobody would have looked.',
          'So keep one retry for merge requests if you must, and make it honest. Record a trace with `trace: \'on-first-retry\'`. Send the list of flaky tests to a place where someone sees it. Run every night with `failOnFlakyTests` switched on, or `--fail-on-flaky-tests`: in the same suite that turned the exit code from 0 to 1.',
          { callout: { kind: 'version', paras: ['Playwright 1.66 can also choose retries by error message, and run them later with `retryStrategy`. `\'isolated\'` runs each retry alone at the end. That is useful for a loaded machine, and dangerous for diagnosis: a test that fails only next to other tests will always pass alone.'] } }
        ]
      }
    ],
    stepsAfter: ['When one test turns flaky, ask in this order. What did the first attempt see, according to the trace? Did the test look once where it should wait? Does it fail with `--workers=1`? If not, which data does it share? Does it fail only at certain hours? If all of that is clean, believe the test and look for the race in the product.'],
    staffIntro: 'A staff-level answer adds four points: the cost of distrust, a rule for quarantine, using the flake as a bug report, and doing less in the browser.',
    staffPoints: [
      { title: 'Count what distrust costs', body: [
        'The minutes for a rerun are the small part. The large part is a habit: people learn that red means "press again". On the day a real bug is red, they press again too.',
        'So publish one number every week: the share of runs on unchanged code that were red or had a flaky pass. It should be close to zero, and one team should own it. A number that nobody owns goes up.'
      ] },
      { title: 'Quarantine with an exit', body: [
        'A test that blocks forty people while its owner is on holiday helps nobody. Move it to a tagged group that still runs and does not block, with a name, a ticket and a date, for example two weeks.',
        { callout: { kind: 'staff', paras: ['When the date passes, fix it or delete it. A deleted test is honest: everybody knows that the path is not covered. A test that has been "in quarantine" since spring looks like coverage and is not.'] } }
      ] },
      { title: 'Read the flake as a bug report', body: [
        'A test that fails 4 times in 100 has found something that happens to customers too, only at another moment. Before you change the test, ask which order of events makes it fail, and whether two visitors could produce that order.',
        'At the wall, the answer changed the server: check the number of places and reduce it in one step. After that, the same test ran 100 times without a red first try, and nothing in the test had been relaxed.'
      ] },
      { title: 'Move work out of the browser', body: [
        'Each browser test adds its own small chance to the total. Forty tests that check forty form errors through the whole site can become two browser tests and a table of component tests.',
        'Keep the browser for what only a browser can show: the main journeys, navigation, payment, focus. A smaller suite that people believe finds more bugs than a large one that they rerun.'
      ] }
    ],
    walks: [
      { label: 'wall.spec.ts before: four tests, four different reasons to be flaky', lang: 'ts',
        code: `// wall.spec.ts (before). baseURL points at the booking service; no browser is needed
import { test, expect } from '@playwright/test';

test('two people cannot take the last place', async ({ request }, info) => {
  const session = \`/sessions/\${info.testId}-\${info.repeatEachIndex}-\${info.retry}\`;
  await request.put(\`\${session}?left=1\`);
  const answers = await Promise.all([request.post(session), request.post(session)]);
  expect(answers.map(a => a.status()).sort()).toEqual([201, 409]);
});

test('a booking is confirmed', async ({ request }, info) => {
  const mine = \`/members/b-\${info.repeatEachIndex}-\${info.retry}\`;
  await request.post(mine);
  await new Promise(done => setTimeout(done, 80));       // "should be enough"
  const [booking] = await (await request.get(mine)).json();
  expect(booking.status).toBe('confirmed');
});

test('a member sees two bookings', async ({ request }) => {
  await request.delete('/members/M-12');
  await request.post('/members/M-12');
  await request.post('/members/M-12');
  expect(await (await request.get('/members/M-12')).json()).toHaveLength(2);
});

test('a cancelled booking disappears', async ({ request }) => {
  await request.post('/members/M-12');
  await request.delete('/members/M-12');
  expect(await (await request.get('/members/M-12')).json()).toHaveLength(0);
});

// The bug the first test is there to find, in the booking service:
//   const left = session.left;          // read
//   await saveToDatabase();             // somebody else reads the same number here
//   session.left = left - 1;            // write a number that is out of date`,
        notes: [
          'The first test is correct. It uses its own session, sends two bookings at the same time, and expects one to be refused. When it is red, both people got the last place.',
          'The second sleeps for 80 ms, while the service needs between 10 and 100 ms to confirm. The third and the fourth are right on their own, but both use member M-12.',
          'All four look the same in a pipeline: red once, green on the next try.'
        ] },
      { label: 'flake-report.mjs: what the first attempt said', lang: 'js',
        code: `// flake-report.mjs: what the first attempt said, before any retry.  node flake-report.mjs results.json
import { readFileSync } from 'node:fs';

const rows = new Map();
const walk = suite => {
  for (const spec of suite.specs ?? []) for (const run of spec.tests) {
    if (run.status === 'skipped') continue;
    const row = rows.get(spec.title) ?? { runs: 0, redFirst: 0, redAtEnd: 0 };
    row.runs++;
    if (run.results[0].status !== run.expectedStatus) row.redFirst++;   // the honest number
    if (run.status === 'unexpected') row.redAtEnd++;                    // what the pipeline shows
    rows.set(spec.title, row);
  }
  suite.suites?.forEach(walk);
};
JSON.parse(readFileSync(process.argv[2], 'utf8')).suites.forEach(walk);

const pct = (n, all) => (100 * n / all).toFixed(1).padStart(5) + '%';
console.log('first try red | red at the end | test');
for (const [title, r] of [...rows].sort((a, b) => b[1].redFirst / b[1].runs - a[1].redFirst / a[1].runs))
  console.log(\`\${pct(r.redFirst, r.runs).padStart(13)} | \${pct(r.redAtEnd, r.runs).padStart(14)} | \${title}\`);

// npx playwright test --repeat-each=100 --workers=4 --retries=2   (reporter: json, results.json)
// first try red | red at the end | test
//         19.0% |           1.0% | a member sees two bookings
//          7.0% |           0.0% | a booking is confirmed
//          7.0% |           0.0% | a cancelled booking disappears
//          4.0% |           0.0% | two people cannot take the last place`,
        notes: [
          'The JSON report keeps every attempt in `results`. The script looks at the first one only and compares it with what the test expected, so a test marked as "should fail" is counted correctly.',
          'The output is from one real run of the file above. Another run gives slightly different numbers, because the timing really is random. The order can change too.',
          'Titles are the key here, so two tests with the same title would be added together. In a large suite, use the file name as well.'
        ] },
      { label: 'wall.spec.ts after: wait for the state, own the data', lang: 'ts',
        code: `// wall.spec.ts (after)
import { test as base, expect } from '@playwright/test';

// a member nobody else uses: unique for this run, this test, this repeat and this retry
const test = base.extend<{ member: string }>({
  member: async ({ request }, use, info) => {
    const id = \`/members/\${process.env.RUN_ID ?? 'local'}-\${info.testId}-\${info.repeatEachIndex}-\${info.retry}\`;
    await use(id);
    await request.delete(id);
  },
});

test('a booking is confirmed', async ({ request, member }) => {
  await request.post(member);
  await expect.poll(async () => (await (await request.get(member)).json())[0].status)
    .toBe('confirmed');
});

test('a member sees two bookings', async ({ request, member }) => {
  await request.post(member);
  await request.post(member);
  expect(await (await request.get(member)).json()).toHaveLength(2);
});

test('a cancelled booking disappears', async ({ request, member }) => {
  await request.post(member);
  await request.delete(member);
  expect(await (await request.get(member)).json()).toHaveLength(0);
});
// 'two people cannot take the last place' stays exactly as it was

// first tries red, tests repaired, service still with its bug (70 runs each):
//   4.3%  two people cannot take the last place         0.0%  the other three
// first tries red, service repaired as well (100 runs each):
//   0.0%  all four`,
        notes: [
          'The sleep became `expect.poll`, which asks until the booking is confirmed. The shared member became a fixture, so the last two tests did not have to change their logic at all.',
          'The two results at the end are the point of the whole exercise. With the three test mistakes gone, the only flake left was the bug in the service. Then the service was repaired, and 400 first tries were green.'
        ] },
      { label: 'the same ideas in the browser: config and one booking test', lang: 'ts',
        code: `// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  retries: process.env.CI ? 1 : 0,
  failOnFlakyTests: process.env.NIGHTLY === '1',   // the nightly run is strict
  use: {
    baseURL: 'https://wall.example',
    trace: 'on-first-retry',
    timezoneId: 'Europe/London',
    locale: 'en-GB',
    reducedMotion: 'reduce',
  },
});

// book.spec.ts: the same steps, first as they were, then as they are now
import { test, expect } from '@playwright/test';

test('before', async ({ page }) => {
  await page.goto('/sessions/tuesday');
  await page.waitForTimeout(500);
  await page.locator('.btn').nth(2).click({ force: true });
  expect(await page.locator('.msg').isVisible()).toBe(true);
  expect(await page.locator('.places').textContent()).toBe('11 places left');
});

test('after', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-08T17:00:00+01:00'));
  await page.goto('/sessions/tuesday');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('status')).toHaveText('You are booked for 18:00');
  await expect(page.getByTestId('places')).toHaveText('11 places left');
});`,
        notes: [
          'The new test has no waiting code, because each line waits for its own condition. It finds the button by its role and name, so a new button before it does not break it, and a missing name is noticed.',
          'The strict nightly run finds flakes without blocking anyone\'s merge in the afternoon. The trace is recorded only on the first retry, so normal runs stay fast.',
          'Both files were type-checked with TypeScript 7.1.2 against Playwright 1.66.1. They were not run in a browser.'
        ] }
    ],
    demos: [
      {
        title: 'When does the click happen?',
        intro: 'Set when each thing becomes true, in milliseconds after the page appears. The demo repeats the checks with the pauses from Playwright\'s source: 0, 20, 100, 100, and then 500 ms each time. Real checks also take a little time themselves, which is left out here.',
        markup: `<div class="demo-controls"><label>Button enabled at <input type="range" class="ck-en" min="0" max="1500" step="50" value="200"><output class="ck-en-o"></output></label><label>Animation ends at <input type="range" class="ck-st" min="0" max="1500" step="50" value="400"><output class="ck-st-o"></output></label><label>Cookie bar gone at <input type="range" class="ck-bar" min="0" max="1500" step="50" value="0"><output class="ck-bar-o"></output></label><label>Listeners attached at <input type="range" class="ck-ls" min="0" max="1500" step="50" value="900"><output class="ck-ls-o"></output></label><label><input type="checkbox" class="ck-force"> force: true</label></div>
          <ol class="ck-log"></ol><p class="demo-readout ck-read" aria-live="polite"></p>`,
        css: '.ck-log li{margin:.2em 0}.demo-controls output{margin-left:.4em;font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const names = ['en', 'st', 'bar', 'ls'];
          function run() {
            const v = {};
            names.forEach(n => { v[n] = Number($('.ck-' + n).value); G.put($(`.ck-${n}-o`), v[n] + ' ms'); });
            const force = $('.ck-force').checked, pauses = [0, 20, 100, 100, 500], rows = [];
            let t = 0, tries = 0;
            for (;;) {
              const why = force ? '' : t < v.en ? 'not enabled' : t < v.st ? 'not stable' : t < v.bar ? 'the cookie bar would get the click' : '';
              rows.push(G.el('li', {}, why ? `${t} ms: ${why}` : `${t} ms: ${force ? 'checks skipped, click sent' : 'all checks pass, click sent'}`));
              if (!why) break;
              t += pauses[Math.min(tries++, pauses.length - 1)];
            }
            G.put($('.ck-log'), rows);
            const text = force && t < v.bar ? 'The click lands on the cookie bar. The test goes on as if it had worked.'
              : force && t < v.en ? 'The button is still disabled, so the browser ignores the click. The test goes on as if it had worked.'
              : t < v.ls ? `The click is sent at ${t} ms, but the listeners come at ${v.ls} ms. Every check passed and nothing happens.`
              : `The click at ${t} ms books the place.`;
            G.put($('.ck-read'), text);
          }
          names.forEach(n => $('.ck-' + n).addEventListener('input', run));
          $('.ck-force').addEventListener('change', run);
          run();
        },
        read: 'Playwright waits for the button, the animation and the cookie bar. It does not wait for the listeners, because it cannot see them. Set "Button enabled at" to the same value as "Listeners attached at", and the click works every time.'
      },
      {
        title: 'What do the retries hide?',
        intro: 'Each square is one pipeline run out of 100, on code that did not change. Choose the size of the suite, how often a single test fails by chance, and the number of retries.',
        markup: `<div class="demo-controls"><label>Tests in the suite <select class="rt-n"><option>10</option><option selected>40</option><option>150</option><option>400</option></select></label><label>One test fails by chance <select class="rt-f"><option value="0.0018">0.18%</option><option value="0.01" selected>1%</option><option value="0.03">3%</option><option value="0.07">7%</option></select></label><label>Retries <select class="rt-r"><option>0</option><option>1</option><option selected>2</option></select></label></div>
          <div class="rt-grid" aria-hidden="true"></div><p class="demo-readout rt-read" aria-live="polite"></p>`,
        css: '.rt-grid{display:grid;grid-template-columns:repeat(20,1fr);gap:3px;max-width:26rem;margin:.6em 0}.rt-grid i{display:block;aspect-ratio:1;border-radius:3px;background:#4ade80}.rt-grid i.is-flaky{background:#fbbf24}.rt-grid i.is-red{background:#f87171}:root[data-theme="light"] .rt-grid i{background:#15803d}:root[data-theme="light"] .rt-grid i.is-flaky{background:#d97706}:root[data-theme="light"] .rt-grid i.is-red{background:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const n = Number($('.rt-n').value), f = Number($('.rt-f').value), r = Number($('.rt-r').value);
            const clean = Math.pow(1 - f, n), red = 1 - Math.pow(1 - Math.pow(f, r + 1), n);
            const nRed = Math.round(100 * red), nClean = Math.min(100 - nRed, Math.round(100 * clean)), nFlaky = 100 - nRed - nClean;
            const cells = [];
            for (let i = 0; i < 100; i++) cells.push(G.el('i', { class: i < nRed ? 'is-red' : i < nRed + nFlaky ? 'is-flaky' : '' }));
            G.put($('.rt-grid'), cells);
            G.put($('.rt-read'), `Of 100 runs, about ${nRed} are red, ${nFlaky} are green only because of a retry, and ${nClean} are green at the first try. ${nFlaky > nRed ? 'The pipeline looks healthy, and the amber squares are the ones nobody reads.' : r === 0 ? 'Without retries you see every failure.' : ''}`);
          }
          for (const s of ['.rt-n', '.rt-f', '.rt-r']) $(s).addEventListener('change', run);
          run();
        },
        read: 'The numbers assume that tests fail independently. With 40 tests at 1% and no retries, about 33 of 100 runs are red. With two retries almost none are red, and the same 33 are amber: the problem has not become smaller, only quieter.'
      }
    ],
    mistakes: [
      { wrong: 'The suite is 7% flaky, so each test fails 7% of the time.', right: 'Ask for the unit. With 40 tests, 7% red runs means about 0.18% per test. At 7% per test, 95% of the runs would be red.' },
      { wrong: 'Playwright waits automatically, so timing cannot be the problem.', right: 'Actions and web-first assertions wait. `isVisible()`, `textContent()` and `count()` look once.' },
      { wrong: 'All checks passed, so the click must have worked.', right: 'The checks look at the element. They cannot see whether a listener is attached. Keep the control disabled until it is.' },
      { wrong: 'Each test has its own browser context, so the tests are isolated.', right: 'Cookies and storage are. The rows on the server are not, unless each test makes its own.' },
      { wrong: '`force: true` fixes the click.', right: 'It skips the checks and clicks whatever is on top. The covering element is still there, for your visitors too.' },
      { wrong: 'It passes on retry, so it is only flaky.', right: 'A race in the product looks exactly like that. Find out which order of events failed before you decide.' },
      { wrong: 'It passed 20 times after my change, so it is fixed.', right: 'A 7% flake passes 20 times in a row about once in four tries. Work out how many runs you need, and watch the first-try number for a week.' }
    ],
    say: [
      'First I would ask what the 7% means. If 7% of the runs are red with 40 tests, each test fails about twice in a thousand tries. If every test fails 7% of the time, almost no run is green. Then I measure on unchanged code with repeat-each, with the same number of workers as the pipeline, and I count first attempts, not final results.',
      'I sort what I find into four causes. The test looked once or slept, so I use web-first assertions, which look until the condition is true. Tests shared data, so each test creates its own, because a new browser context does not clean the server. The environment moved, so I fix the clock, the time zone and the animations. Or the product has a real race, and then the test is right.',
      'Playwright checks that an element is visible, enabled, stable, not inert and not covered before it clicks. It cannot know whether the page has attached its listeners. So a click right after a server-rendered load can be lost, and the fix is to keep the control disabled until it works.',
      'I use at most one retry, with a trace, and I treat a pass on retry as a result that somebody has to read. The nightly run fails on flaky tests. Tests in quarantine have an owner and a date. Otherwise the retries will sooner or later hide a real bug, because a rare race passes on the second try.'
    ],
    follow: [
      ['Would you ban retries completely?', 'Not on merge requests. One retry keeps a network hiccup from stopping a colleague. But I would make every flaky pass visible and run strictly at night. The trade-off is honest: a little less noise in the day, as long as the noise is counted somewhere.'],
      ['How do you find the cause when it never fails on your laptop?', 'Copy what the pipeline has and the laptop has not: more workers, less processor time, another time zone, a cold cache. Run the one file with `--repeat-each=200` and the pipeline\'s worker count, and open the trace of the first red attempt. If only the full suite fails, look for data shared with a test in another file.'],
      ['When is a serial group of tests acceptable?', 'When the steps really build on each other and setting up each one alone is very expensive. The price is that one failure skips the rest, and that a retry repeats the whole group. Creating the state through the API usually removes the need.'],
      ['How do you handle a third-party widget that is slow at random?', 'Mock it in the main suite, so that my tests do not depend on it. Then keep one separate check against the real one, which tells the team and does not block. My own tests should still cover the case where the widget never loads.'],
      ['How do you convince a team to spend a week on this?', 'With two numbers: red runs on unchanged code each week, and the time from push to merge. Then I show one real bug that a retry had hidden. If there is none yet, I would still fix the three worst tests first, because a few tests usually cause most of the noise.']
    ],
    quiz: [
      ['40 tests each fail by chance 1% of the time. How many of 100 runs are red without retries?', 'About 33: 1 - 0.99^40 is 0.33.'],
      ['Why is `expect(await rows.count()).toBe(3)` flaky?', 'It counts once, at a random moment of loading. `await expect(rows).toHaveCount(3)` counts until it is true.'],
      ['Name the five things a click needs besides finding exactly one element.', 'Visible, enabled, stable, not inert, and able to receive the event at that point.'],
      ['A test is red with four workers and green with one. What do you suspect first?', 'Shared data on the server, or a machine that is too busy with four. Look at which records the tests use.'],
      ['A test fails, then passes on its retry. What is the exit code by default?', '0. The test is listed as flaky, and the run counts as passed unless `failOnFlakyTests` is set.'],
      ['A server-rendered button ignores the first click. Which check should have stopped Playwright?', 'None can. The page has to keep the button disabled until its listeners are attached.'],
      ['Why should the name of the test data include the retry number?', 'So that the second attempt does not find the half-finished data of the first.']
    ],
    takeaways: [
      'Ask "7% of what?" and measure first attempts on unchanged code.',
      'A flake has one of four causes: no real waiting, shared data, a moving environment, or a bug in the product.',
      'Actions and web-first assertions wait; one-time reads such as `isVisible()` do not.',
      'Playwright cannot see missing listeners, so keep a control disabled until it works.',
      'A new browser context isolates the browser, not the server: give each test its own data.',
      'Never repair a click with `force` or a wait with a sleep.',
      'Retries turn red into amber. Count the amber, and fail on it at night.',
      'The rarest flake can be the real bug, so read it before you retry it.'
    ],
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
      ['eslint-plugin-playwright', 'https://github.com/mskelton/eslint-plugin-playwright']
    ],
    portal: {
      good: [
        'Measure first attempts on unchanged code, then sort each flake: it did not wait, it shared data, the environment moved, or the product has a race. Retries make all four look green.',
        'Clicks wait for visible, enabled, stable, not inert and uncovered, but not for listeners. Web-first assertions look until true; `isVisible()` looks once. Isolate server data per test, run and retry.'
      ],
      code: { lang: 'typescript', tags: ['testing', 'playwright', 'reliability', 'ci'], src: "// looks once: flaky\nexpect(await page.getByRole('status').isVisible()).toBe(true);\n// looks until it is true, for up to 5 s\nawait expect(page.getByRole('status')).toHaveText('You are booked for 18:00');" }
    }
  });
})();
