(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('playwright-gitlab-ci', {
    schema: 3,
    id: 'playwright-gitlab-ci',
    track: 'js',
    order: 33,
    level: 'Hard',
    title: 'Playwright in GitLab CI: sharding, blob-report merging, browser images and trace artifacts',
    concepts: ['testing', 'playwright', 'gitlab-ci', 'devops'],
    verified: '2026-12-29',
    goal: 'After this guide you can divide a slow browser test suite among several machines, and put the results together again so that nothing is missing.',
    ask: ['How long do the tests take now, and how long may they take?', 'How many machines may we use at the same time?', 'Are the tests independent of one another? Otherwise that comes first.', 'What should someone see when a test is red?'],
    plain: 'The browser tests take 24 minutes. Nobody waits that long before a merge. The idea: four machines, each does a quarter. So 6 minutes? Not quite. And how do you report come out of four?',
    start: {
      know: 'You know what a browser test is, and that a pipeline runs commands on a foreign machine after each push.',
      need: 'Three tasks: **divide** the tests, let the machines work **in the same surroundings**, and put the results **together**. In the third one most of the mistakes are hidden, because nobody notices when a quarter is missing.'
    },
    words: [
      ['Pipeline', 'The commands that run after each push.'], ['Job', 'One of these pieces, on a machine of its own.'], ['Shard', 'One part of the tests, for example the first quarter.'], ['Worker', 'A process on **one** machine. Several run at the same time.'], ['Artefact', 'A file that a job hands on.'], ['Blob report', 'A half-finished report, meant for putting together.'], ['Browser image', 'A ready-made surrounding with matching browsers.'], ['Trace', 'The recording of a test.'], ['JUnit report', 'A form that GitLab can show directly.']
    ],
    big: [
      { figure: 'flow' },
      { ordered: ['Divide the tests.', 'Divide them **fairly**.', 'The same browsers everywhere.', 'Hand on half reports.', 'Put them together, and count.', 'Keep only what helps.'] }
    ],
    lesson: [
      {
        title: 'Four machines, one line',
        body: [
          { word: ['Pipeline', 'In the file `.gitlab-ci.yml` it says what happens after each push.'] },
          { word: ['Job', 'With `parallel: 4` GitLab starts the same job four times, each on its own machine. Each one receives two numbers: "I am 2 of 4".'] },
          { word: ['Shard', 'You pass these numbers on to Playwright. Then each machine takes only its part:'] },
          { lines: { title: '.gitlab-ci.yml', lang: 'yaml', rows: [
            ['e2e:', 'The name of the job. You can choose it freely.'],
            ['  parallel: 4', 'Four times the same job.'],
            ['  script:', 'The commands that run in it, one after the other.'],
            ['    - npm ci', 'Install exactly what stands in the lock file.'],
            ['    - npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL', 'For example `--shard=2/4`.']
          ] } },
          'The machines do not talk to each other. Each one works out for itself, by the same rule, which tests belong to it.',
          { think: { q: 'Are 24 minutes with four machines then 6 minutes?', a: 'No. Each machine first has to fetch the code and install packages, for example 2 minutes. And you wait for the **slowest** of the four.' } }
        ]
      },
      {
        title: 'Divide fairly',
        body: [
          'By default Playwright divides whole **files**. If one file contains half of all tests, one machine has half of the work.',
          { word: ['Worker', 'With `fullyParallel: true` it may also tear files apart. This has a second effect: tests of one file then also run at the same time in several processes of one machine.'] },
          'So the tests must be independent. But even then: Playwright counts the **number** of tests and not their duration.',
          { play: { id: 'split', title: 'Try it: by number or by time?', js: "const minutes = [6, 5, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1];      // twelve tests, 24 minutes\nconst sum = list => list.reduce((a, b) => a + b, 0);\n\n// as Playwright does: equally many\nconst byCount = [0, 1, 2, 3].map(i => minutes.slice(i * 3, i * 3 + 3));\nconsole.log('by number:', byCount.map(sum), 'waiting:', Math.max(...byCount.map(sum)));\n\n// each test to the machine with the least work, longest first\nconst byTime = [[], [], [], []];\nfor (const m of minutes.toSorted((a, b) => b - a)) {\n  byTime.sort((a, b) => sum(a) - sum(b))[0].push(m);\n}\nconsole.log('by time:  ', byTime.map(sum), 'waiting:', Math.max(...byTime.map(sum)));", task: 'Put an 8 at the beginning instead of the 6. Can more machines still help then?' } },
          'The most effective measure is therefore often: look at the three slowest tests, and make them shorter or divide them.',
          { demo: 0 },
          { think: { q: 'When does the eighth machine no longer help?', a: 'When the preparation takes longer than the tests themselves, or when one single long test decides. Then it only costs money.' } }
        ]
      },
      {
        title: 'Tests that share something',
        body: [
          "On your computer everything is green. With four workers three tests fail, and each time different ones. The tests are not to blame one by one. They get in each other's way.",
          'Why? Four workers sign in as the **same** user. Test A empties the basket while test B is just counting what is in it.',
          { play: { id: 'share', title: 'Try it: who disturbs whom?', task: 'Give each worker its own account. Which line do you have to change?', js: "function run(accountOf) {\n  const baskets = {};\n  const log = [];\n  const steps = [                                         // two workers, their steps mixed up in time\n    [0, b => { b.push('Pen'); }], [1, b => { b.length = 0; }], [0, b => log.push(`worker 0 expects 1, sees ${b.length}`)],\n    [1, b => { b.push('Bag'); }], [1, b => log.push(`worker 1 expects 1, sees ${b.length}`)],\n  ];\n  for (const [worker, step] of steps) step(baskets[accountOf(worker)] ??= []);\n  return log.join(' | ');\n}\nconsole.log('one account: ', run(() => 'test@shop'));\nconsole.log('one for each:', run(worker => `test${worker}@shop`));" } },
          'Three ways to keep tests apart, from the simplest to the most thorough:',
          { table: { title: 'Keep them apart', head: ['Way', 'How', 'Price'], rows: [
            ['own data', 'each test makes its own order and only looks at it', 'the page needs a quick way to make data, best through the API'],
            ['own account', '`test.info().parallelIndex` is a number for each worker. Account 0, account 1, …', 'the accounts must exist'],
            ['own environment', 'each machine starts its own server with its own database', 'slower at the start']
          ] } },
          'With several **machines** there is a trap: `parallelIndex` begins at 0 on each of them. So machine 1 and machine 2 both use account 0! Take the number of the machine into the name as well: `test-${CI_NODE_INDEX}-${parallelIndex}`.',
          { think: { q: 'How do you find out whether tests disturb each other?', a: 'Run them once with `--workers=1`. If they are green then and red with four, they share something. `--repeat-each=10` helps to provoke rare cases.' } }
        ]
      },
      {
        title: 'The same browsers everywhere',
        body: [
          { word: ['Browser image', 'Each version of Playwright needs exactly matching browsers. There is a ready-made surrounding for this, with everything in it. Its version must be the **same** as that of the package:'] },
          { code: { label: 'pinned', lang: 'yaml', src: "e2e:\n  image: mcr.microsoft.com/playwright:v1.66.1-noble     # package.json: \"@playwright/test\": \"1.66.1\"" } },
          'If the two differ, you get: `Executable doesn\'t exist at …`. So never write `latest`, and always update both together.',
          'How many workers per machine? A browser needs a lot of power. On a small machine start with **one** and measure. Too many make the tests slow, and slow tests look flaky.',
          { think: { q: 'Why does it work on your laptop without such a surrounding?', a: 'There you once ran `npx playwright install`. The machine in the pipeline is new each time and has nothing.' } }
        ]
      },
      {
        title: 'Hand on half reports',
        body: [
          'If each machine wrote a finished report, you would have four. Anyone who looks for a mistake must open all of them.',
          { word: ['Blob report', 'So each one writes a **half-finished** one. You cannot open it yourself, but it can be put together.'] },
          { word: ['Artefact', 'And hands it on, because the machine is thrown away afterwards:'] },
          { lines: { title: 'still in the job e2e', lang: 'yaml', rows: [
            ['    - npx playwright test --reporter=blob --shard=…', 'Half-finished.'],
            ['  artifacts:', 'What is kept after the job, for other jobs and for you.'],
            ['    when: always', '**Also if a test is red.** By default only green jobs hand on files.'],
            ['    paths: [blob-report/]', 'This folder. Playwright has written its half report into it.'],
            ['    expire_in: 1 week', 'Then it is deleted.']
          ] } },
          { think: { q: 'What happens without `when: always`?', a: 'Exactly the machine with the red test hands on nothing. The report then contains only the green ones.' } }
        ]
      },
      {
        title: 'Put together, and count',
        body: [
          'A second job fetches the four parts and makes one report out of them:',
          { lines: { title: 'report job', lang: 'yaml', rows: [
            ['report:', 'A job that puts the partial reports together.'],
            ['  needs: [e2e]', 'It waits for the tests and gets their files.'],
            ['  when: always', 'Run also if the tests have failed. That is exactly when you need the report.'],
            ['  script:', 'The commands of this job.'],
            ['    - test "$(ls blob-report/*.zip | wc -l)" -eq 4', 'First count the partial reports. If there are not exactly 4, one part is missing and the job fails.'],
            ['    - npx playwright merge-reports --reporter=html,junit blob-report', 'Turn the parts into one report: once as a web page, and once as a file for GitLab.'],
            ['  artifacts:', 'The files that GitLab should keep.'],
            ['    when: always', 'Keep them also if the job was red.'],
            ['    paths: [playwright-report/]', 'The folder with the web page.'],
            ['    reports:', 'Special files that GitLab understands.'],
            ['      junit: results.xml', 'GitLab reads the test results from this file and shows them at the merge request.']
          ] } },
          { word: ['JUnit report', 'GitLab shows it directly at the merge request: "2 tests failed", with names.'] },
          'Now to the line with `test … -eq 4`. If a machine crashes or runs into its time limit, its part is missing. `merge-reports` does **not** notice it. It says: "90 tests, all green." So count.',
          { stepper: 'merge' },
          { think: { q: 'How do you prevent the time limit from swallowing the part?', a: 'Playwright gets a limit of its own that is a little shorter (`globalTimeout`). Then it stops by itself and still writes its report.' } }
        ]
      },
      {
        title: 'Keep only what helps',
        body: [
          { word: ['Trace', 'The recording is what helps most with a red test in the pipeline. But it is large. So only when something goes wrong:'] },
          { lines: { title: 'playwright.config.js', lang: 'js', rows: [
            ['import { defineConfig } from \'@playwright/test\';', 'The helper gives you suggestions and checks while you write.'],
            ['export default defineConfig({', 'The settings for all tests.'],
            ['  fullyParallel: true,', 'The tests inside one file also run side by side.'],
            ['  forbidOnly: !!process.env.CI,', '`test.only` runs a single test and skips all others. In the pipeline, a forgotten one is an error. `!!` turns the text into `true` or `false`.'],
            ['  retries: process.env.CI ? 1 : 0,', 'In the pipeline, try a failed test once more. On your own computer, do not.'],
            ['  workers: process.env.CI ? 1 : undefined,', 'One test at a time in the pipeline, because the machines there are small. `undefined` means: Playwright decides.'],
            ['  globalTimeout: process.env.CI ? 12 * 60_000 : undefined,', 'After 12 minutes the whole run is stopped, so that nothing hangs for hours.'],
            ['  use: {', 'Settings for every test.'],
            ['    trace: \'on-first-retry\',', 'A trace records each step. We record it only at the second try, because it takes time and space.'],
            ['    screenshot: \'only-on-failure\',', 'Take a picture only if a test has failed.'],
            ['  },', ''],
            ['});', '']
          ] } },
          { demo: 1 },
          'And ask who looks at it. The best report is useless if nobody finds it. A link in the merge request is worth more than a perfect page five clicks deep.',
          { think: { q: 'What does `forbidOnly` protect you from?', a: 'Someone has written `test.only` while searching and forgotten it. Then only this one test runs, and everything looks green.' } },
          '**From the red line to the reason, in four steps:**',
          { ordered: ['In the merge request, open the failed test in the list and read the **first** line of the message. It mostly says what was expected and what was there.', 'Open the HTML report from the job `report`, and click the test.', 'Open its trace. At the top there is a time line, on the left are the steps. Click the red step.', 'Compare **Before** and **After**, then look at **Network** and **Console**. Was an answer missing? Was there an error in the page?'] },
          'If the trace shows a page that looks right, but the test was already over, it is a matter of time. If it shows a wrong page, it is a matter of data or a real mistake.'
        ]
      }
    ],
    deeper: [
      { title: 'Balance by time', body: [
        'If you want more: a small script reads the durations of the last run and makes four lists of files out of them. Only worth it when the simple ways are used up.'
      ] },
      { title: 'Start the red job again', body: [
        'If only the red one runs again, the report job must also run again. Otherwise the old part is still in it.'
      ] },
      { title: 'Not everything each time', body: [
        'For each push only the important ways in one browser. All browsers and all tests at night or before a release.'
      ] },
      { title: 'What costs money', body: [
        'What is paid are the minutes of **all** machines together. Four machines with 8 minutes cost 32, although you wait only 8. Quicker is not cheaper.'
      ] }
    ],
    walk: [
      'The complete file:',
      { code: { label: '.gitlab-ci.yml', lang: 'yaml', src: "stages: [test, report]\n\ne2e:\n  stage: test\n  image: mcr.microsoft.com/playwright:v1.66.1-noble\n  parallel: 4\n  timeout: 15 minutes\n  cache:\n    key: { files: [package-lock.json] }\n    paths: [.npm/]\n  script:\n    - npm ci --cache .npm --prefer-offline\n    - npx playwright test --reporter=blob --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL\n  artifacts:\n    when: always\n    paths: [blob-report/]\n    expire_in: 1 week\n\nreport:\n  stage: report\n  image: mcr.microsoft.com/playwright:v1.66.1-noble\n  needs: [e2e]\n  when: always\n  variables:\n    PLAYWRIGHT_JUNIT_OUTPUT_NAME: results.xml\n  script:\n    - npm ci\n    - test \"$(ls blob-report/*.zip | wc -l)\" -eq 4\n    - npx playwright merge-reports --reporter=html,junit blob-report\n  artifacts:\n    when: always\n    paths: [playwright-report/]\n    reports: { junit: results.xml }\n    expire_in: 1 week" } },
      { lines: { title: 'Why like this?', lang: 'yaml', rows: [
        ['timeout: 15 minutes', 'Longer than `globalTimeout` (12). So Playwright always finishes first.'],
        ['cache: … package-lock.json', 'Packages are only downloaded again if something has changed.'],
        ['--cache .npm --prefer-offline', 'Uses this store.'],
        ['when: always', 'Appears three times. Each time so that red results arrive as well.']
      ] } },
      { play: { id: 'time', title: 'What do you more machine bring?', js: "const tests = 24, start = 2, longest = 3;      // minutes\n\nfor (const machines of [1, 2, 4, 8, 16]) {\n  const wait = start + Math.max(tests / machines, longest);\n  const paid = machines * start + tests;\n  console.log(String(machines).padStart(2), 'machines: wait', wait.toFixed(1), 'min | paid', paid, 'min');\n}", task: 'From which number on do you pay more without waiting less?' } }
    ],
    mistakes: [
      { wrong: '"Four machines make it four times as fast."', right: 'Preparation and the slowest part decide.' },
      { wrong: 'An HTML report per machine.', right: 'Blob reports, put together once.' },
      { wrong: 'Forgetting `when: always`.', right: 'Otherwise the red parts are missing.' },
      { wrong: 'Trusting the put-together report.', right: 'Count the parts first.' },
      { wrong: '`playwright:latest`', right: 'The same version as in `package.json`.' },
      { wrong: 'All workers use the same test account.', right: 'An account per machine **and** worker, or fresh data for each test.' }
    ],
    say: [
      '`parallel: 4` gives me four jobs with two numbers, and I pass them on to `--shard`. With `fullyParallel` files can also be divided.',
      'Playwright divides by number and not by time. So I look at the slowest tests before I order more machines.',
      'Each job writes a blob report and hands it on, also when it is red. A last job puts them together, and before that it counts whether all are there.',
      'The surrounding has the same version as the package, and I keep recordings only from failed tests.'
    ],
    follow: [
      ['Several workers or several machines?', 'First use up one machine, as long as the tests do not become slower. Then more machines.'],
      ['Against which server do the tests run?', 'Best against one that the job starts itself, from exactly this version. A shared test server makes tests flaky.'],
      ['What if the tests get slower and slower?', 'I set a limit and show the ten slowest tests with every run. And I ask of each new one whether it really needs a browser.'],
      ['How does someone find the reason of a red test?', 'Merge request, name of the test, link to the report, open the trace. This way should take less than a minute.'],
      ['Your tests are only red in the pipeline, and different ones each time. What do you suspect?', 'Shared data: several workers use the same account. I compare with one worker, and then give each machine and worker its own.']
    ],
    quiz: [
      ['What does `--shard=2/4` mean?', 'Run the second quarter of the tests.'],
      ['How does Playwright divide without `fullyParallel`?', 'By whole files.'],
      ['Why blob and not HTML?', 'It can be put together.'],
      ['What does `when: always` do?', 'It hands on the files even if the job is red.'],
      ['What happens if a part is missing when putting together?', 'No error. That is why you count.'],
      ['Which two versions must be the same?', 'The image and the package.'],
      ['Machine 1 and machine 2 both use `parallelIndex` for the account. What goes wrong?', 'On both it begins at 0. Two workers get the same account.']
    ],
    takeaways: [
      'Divide with `parallel` and `--shard`.',
      'The slowest part decides.',
      'Same version everywhere.',
      'Hand on red results as well.',
      'Count before putting together.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 200', title: 'Divide and put together',
        desc: 'Push, four jobs 1/4 to 4/4, each hands a blob to the report job, which counts and merges.',
        caption: 'Four machines at the same time, and one that waits for all.',
        svg: `${B(4, 76, 64, 46, 'f-grey', 'push')}${[1, 2, 3, 4].map((n, i) => A(`M68 ${90 + i * 6} L${104} ${26 + i * 49}`) + B(108, 6 + i * 49, 92, 38, 'f-blue', n + ' of 4') + A(`M200 ${25 + i * 49} L${246} ${88 + i * 7}`)).join('')}${B(250, 68, 104, 62, 'f-green', 'report', 'count, merge')}`
      }
    ],
    steppers: [
      {
        id: 'merge', viewBox: '0 0 360 160', title: 'A part is missing',
        desc: 'Four parts, 30 tests each. Part 3 with the red test is lost. Merge says 90 passed. Counting stops with an error.',
        svg: frames([[0, '120 tests, 30 per machine. In the third one a test is red.'], [1, 'This machine runs into its time limit. Its part is never handed on.'], [2, 'Putting together works without a complaint: 90 tests, all green. Nobody asks where the other 30 are.'], [3, 'With counting: 3 parts instead of 4. The job becomes red, and someone looks.']].map(([n, t]) => [t, `${[1, 2, 3, 4].map((k, i) => B(6 + i * 89, 18, 82, 48, k === 3 ? (n ? 'f-grey d-dash' : 'f-red') : 'f-green', k === 3 && n ? 'missing' : '30')).join('')}${T(180, 118, ['119 green, 1 red', 'part 3 is gone', '90 of 90 green', '3 of 4 parts: stop'][n], 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'How many machines are worth it?',
        intro: 'Set your numbers.',
        markup: `<div class="demo-controls"><label>Tests together (minutes) <input type="range" class="hm-t" min="4" max="60" value="24"></label><label>Longest single test <input type="range" class="hm-l" min="1" max="10" value="3"></label><label>Preparation per machine <input type="range" class="hm-p" min="0" max="6" value="2"></label><label>Machines <input type="range" class="hm-m" min="1" max="16" value="4"></label></div><div class="demo-stage"><b class="hm-o"></b></div><p class="demo-readout hm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), v = c => +$(c).value;
          function draw() { const t = v('.hm-t'), l = v('.hm-l'), p = v('.hm-p'), m = v('.hm-m'); const w = p + Math.max(t / m, l); G.put($('.hm-o'), 'waiting: ' + w.toFixed(1) + ' min, paid: ' + (t + p * m) + ' min'); G.put($('.hm-r'), t / m < l ? 'The longest test decides. More machines no longer help: divide this test.' : p > t / m ? 'The preparation now takes longer than the tests. Make that quicker first.' : 'One more machine still helps: ' + (p + Math.max(t / (m + 1), l)).toFixed(1) + ' min.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'This is the best case, with perfectly fair dividing. In reality you wait a little longer.'
      },
      {
        title: 'What arrives in the report?',
        intro: 'Part 3 contains a red test.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ra-a"> artifacts: when: always</label><label><input type="checkbox" class="ra-j"> report job: when: always</label><label><input type="checkbox" class="ra-c"> parts are counted</label></div><div class="demo-stage"><b class="ra-o"></b></div><p class="demo-readout ra-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = $('.ra-a').checked, j = $('.ra-j').checked, c = $('.ra-c').checked; G.put($('.ra-o'), !j ? 'no report at all' : a ? 'complete: 119 green, 1 red' : c ? 'stopped: 3 of 4 parts' : '90 of 90 green'); G.put($('.ra-r'), !j ? 'A job was red, so the report job does not even begin. Exactly now you would need it.' : a ? 'The red test is in it, with its recording.' : c ? 'Not nice, but honest.' : 'The worst case: the report is wrong and looks perfect.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'Tick only the second one. That is the most dangerous combination.'
      }
    ],
    prereqs: [['playwright-flaky-e2e', 'why more machines do not cure flaky tests'], ['testing-basics', 'what a browser test is for'], ['playwright-network-mocking', 'tests that need no shared server']],
    related: ['playwright-flaky-e2e', 'gitlab-ci-mfe-pipeline', 'playwright-network-mocking', 'vitest-sonarqube-coverage', 'lighthouse-ci-pipeline'],
    staff: [
      'Decide what has to run on every push before you add machines.',
      'Repeat a job for a lost machine, never for a red test.',
      'Treat traces as sensitive data: test accounts, short lives, known readers.',
      'Set a time budget for the pipeline, and look at the slowest tests when it is broken.'
    ],
    sources: [
      ['Playwright: Sharding', 'https://playwright.dev/docs/test-sharding'],
      ['Playwright: Continuous Integration (GitLab CI, workers, caching)', 'https://playwright.dev/docs/ci'],
      ['Playwright: Docker', 'https://playwright.dev/docs/docker'],
      ['Playwright: Reporters (blob, JUnit)', 'https://playwright.dev/docs/test-reporters'],
      ['GitLab: CI/CD YAML reference (parallel, needs, when, artifacts, retry)', 'https://docs.gitlab.com/ci/yaml/'],
      ['GitLab: Job artifacts', 'https://docs.gitlab.com/ci/jobs/job_artifacts/'],
      ['GitLab: Unit test reports', 'https://docs.gitlab.com/ci/testing/unit_test_reports/']
    ],
    portal: {
      good: ['`parallel: 4` plus `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL` and `fullyParallel`. Playwright balances by count, not by time, and you wait for the slowest shard plus its start-up. Pin the image to the package version.', 'Shards write blob reports with `artifacts: when: always`, one job with `when: always` merges them. `merge-reports` does not notice a missing part, so count first, and keep `globalTimeout` below the job timeout.'],
      code: { lang: 'yaml', tags: ['testing', 'playwright', 'gitlab-ci', 'devops'], src: "e2e:\n  image: mcr.microsoft.com/playwright:v1.66.1-noble      # same version as @playwright/test\n  parallel: 4\n  script:\n    - npm ci\n    - npx playwright test --reporter=blob --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL\n  artifacts: { when: always, paths: [blob-report/], expire_in: 1 week }\n\nreport:\n  needs: [e2e]\n  when: always\n  script:\n    - npm ci\n    - test \"$(ls blob-report/*.zip | wc -l)\" -eq 4        # a missing part would look green\n    - npx playwright merge-reports --reporter=html,junit blob-report" }
    }
  });
})();
