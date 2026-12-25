(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four shard jobs, the pieces they hand over, the report job, the result.
  const fr = (shards, pieces, report, result, note) => `
    ${shards.map(([c, t], i) => B(12, 30 + i * 46, 150, 38, c, [`e2e ${i + 1}/4`, 'd-small d-bold'], [t, S])).join('')}
    ${pieces.map((on, i) => on === null ? '' : `${A(`M162 ${49 + i * 46} H192`, on ? '' : '-bad')}${B(196, 34 + i * 46, 126, 30, on ? 'f-blue' : 'f-none', [on ? `report-${i + 1}.zip` : 'nothing', on ? M : S])}`).join('')}
    ${report ? `${A('M322 118 H352')}${B(356, 84, 156, 68, report[0], ['e2e-report', 'd-small d-bold'], [report[1], S])}` : ''}
    ${result ? `${A('M512 118 H542')}${B(546, 84, 162, 68, result[0], [result[1], 'd-bold d-small'], [result[2], S])}` : ''}
    ${T(360, 244, note, 'd-dim d-mid')}`;
  const ok = ['f-green', 'green'], run = ['f-blue', 'running'];

  registerGuide('playwright-gitlab-ci', {
    schema: 2,
    id: 'playwright-gitlab-ci', track: 'js', order: 33, level: 'Hard',
    title: 'Playwright in GitLab CI: sharding, blob-report merging, browser images and trace artifacts',
    concepts: ['testing', 'playwright', 'gitlab-ci', 'devops'],
    verified: '2026-12-25',
    goal: 'A canoe hire company split its browser tests over four GitLab jobs. The pipeline hardly got faster, one of the four jobs ran no tests at all, and on a bad day the merged report said "18 passed" while a test was broken. Nothing was misconfigured in an obvious way. By the end of this guide you will be able to split a suite so that the parts take similar time, pin the browser image so that it cannot drift from the package, pass report pieces between jobs, merge them into one report that you can trust, and keep traces long enough to be useful and no longer.',
    question: ['Playwright in GitLab CI: sharding, blob-report merging, browser images and trace artifacts.'],
    ask: [
      'How do you run one Playwright suite on **four machines**, and how does Playwright decide which test goes where?',
      'Why does each machine write a **blob** report and not an HTML report?',
      'What happens when the **Docker image** and the npm package have different versions?',
      'How do you make sure that the merged report is **complete**, also when a job was lost?'
    ],
    plain: 'The browser tests take too long on one machine. How do you spread them over several, and still get one honest answer to the question "did it work, and if not, what did the browser show"?',
    expects: [
      'That you map GitLab\'s `parallel` to Playwright\'s `--shard`, and know that shards are balanced by **count, not by time**.',
      'That you use **blob** reports in the shards and one job that merges them.',
      'That the report job runs **also when a shard is red**, and that the shards upload also when they fail.',
      'That you **pin** the image to the exact package version and update both together.',
      'That you notice a **missing piece**, because the merge does not.'
    ],
    words: [
      ['Shard', 'One part of the test suite. `--shard=2/4` means: split into four parts and run the second.'],
      ['`parallel: 4`', 'A GitLab keyword that starts four copies of a job. Each copy knows its number, `CI_NODE_INDEX`, and the total, `CI_NODE_TOTAL`.'],
      ['Worker', 'A process inside one machine that runs tests. Shards split work between machines, workers split it inside one.'],
      ['`fullyParallel`', 'A Playwright setting. With it, single tests can be spread. Without it, a file always stays together.'],
      ['Blob report', 'A zip file with everything one run knows: results, errors, traces, screenshots. It is made to be merged, not read.'],
      ['`merge-reports`', 'The Playwright command that reads a folder of blob reports and writes one HTML, JUnit or other report.'],
      ['Artifact', 'A file that a GitLab job uploads, so that later jobs and people can get it.'],
      ['`artifacts: when`', 'When to upload: only after success (the default), only after failure, or always.'],
      ['`needs`', 'A GitLab keyword that names the jobs this job waits for and takes artifacts from.'],
      ['JUnit report', 'An XML file with test results that GitLab can read and show in the merge request.'],
      ['Browser image', 'The Docker image `mcr.microsoft.com/playwright`, with the browsers and system libraries for one exact Playwright version.'],
      ['Trace', 'A recording of one test: actions, DOM snapshots, network, console. You open it in the trace viewer.'],
      ['`expire_in`', 'How long GitLab keeps an artifact.'],
      ['Machine minutes', 'The time of all jobs added together. This is what you pay for, and it is not the time you wait.']
    ],
    prereqs: [['playwright-flaky-e2e', 'why more machines do not cure flaky tests'], ['testing-basics', 'what an end-to-end test is for'], ['playwright-network-mocking', 'tests that do not depend on a shared server']],
    analogy: {
      title: 'four people check the boats',
      paras: [
        'Before the season, four people check the hire canoes. Owen hands out the racks one by one, three racks each. It sounds fair, but one rack holds the old boats that need an hour each, so three people drink tea while one works. Dividing by number is not the same as dividing by time.',
        'Each person fills in a sheet, and Owen staples the sheets together at the end. Suppose one sheet falls into the river, and it was the one that says "boat 14 leaks". The stapled pile looks perfect: every line says "fine". Owen can only know that something is missing by counting the sheets. That is the job of the last step in this guide.'
      ]
    },
    figures: [
      {
        id: 'split', viewBox: '0 0 720 262', title: 'The same 24 tests on four shards, split by file and by test',
        desc: 'Measured times, to scale. Split by file: shard 1 has 12 booking tests, 4.8 seconds; shard 2 has no tests; shard 3 has 8 tests, 1.5 seconds; shard 4 has 4 tests, 0.6 seconds. Split by test: 6 tests each, taking 2.4, 2.4, 1.1 and 1.0 seconds.',
        caption: 'Without `fullyParallel` a big file cannot be divided, and shard 2 found **nothing to do**. With it, the counts are equal, but the times still are not.',
        svg: (() => {
          const row = (x0, data) => data.map(([n, s], i) => `${T(x0, 66 + i * 42, `${i + 1}/4`, M)}<rect class="${s === 0 ? 'f-none' : s > 3 ? 'f-red' : 'f-blue'}" x="${x0 + 34}" y="${48 + i * 42}" width="${Math.max(s * 48, 4)}" height="28" rx="4"/>${T(x0 + 42 + Math.max(s * 48, 4), 66 + i * 42, `${n} tests, ${s} s`, R)}`).join('');
          return `${T(14, 24, 'by file (the default)', 'd-title')}${T(400, 24, 'by test (fullyParallel)', 'd-title')}
            ${row(14, [[12, 4.8], [0, 0], [8, 1.5], [4, 0.6]].map(([a, b]) => [a, b]))}${row(400, [[6, 2.4], [6, 2.4], [6, 1.1], [6, 1.0]])}
            ${T(14, 236, 'you wait 4.8 s', 'd-bad')}${T(400, 236, 'you wait 2.4 s', 'd-good')}${T(360, 256, 'you always wait for the slowest shard', 'd-dim d-small d-mid')}`;
        })()
      },
      {
        id: 'cost', viewBox: '0 0 720 240', title: 'More machines: the time you wait and the time you pay for',
        desc: 'A calculation for 16 minutes of tests and 1.5 minutes of start-up in each job. 1 job: wait 17.5 minutes, pay 17.5. 2 jobs: 9.5 and 19. 4 jobs: 5.5 and 22. 8 jobs: 3.5 and 28. 16 jobs: 2.5 and 40.',
        caption: 'The wait can never be shorter than the **start-up time**. From 8 to 16 jobs you save one minute and pay for twelve more.',
        svg: `${T(14, 22, 'jobs', 'd-bold d-small')}${T(80, 22, 'minutes', 'd-bold d-small')}
          ${[[1, 17.5, 17.5], [2, 9.5, 19], [4, 5.5, 22], [8, 3.5, 28], [16, 2.5, 40]].map(([n, w, p], i) => `${T(24, 52 + i * 38, n, 'd-mono')}<rect class="f-green" x="80" y="${34 + i * 38}" width="${w * 13}" height="13" rx="3"/><rect class="f-orange" x="80" y="${49 + i * 38}" width="${p * 13}" height="13" rx="3"/>${T(88 + w * 13, 45 + i * 38, w, R)}${T(88 + p * 13, 61 + i * 38, p, R)}`).join('')}
          ${T(520, 38, 'green: you wait', 'd-good d-small')}${T(520, 58, 'orange: you pay', 'd-warn d-small')}${T(360, 234, 'calculated: 16 minutes of tests, 1.5 minutes of start-up in every job', 'd-dim d-small d-mid')}`
      },
      {
        id: 'image', viewBox: '0 0 720 236', title: 'One version number in two places',
        desc: 'Left, matching: the package lock says 1.66.1 and the image tag says v1.66.1-noble, so Playwright finds its browser in the image. Right, not matching: the package was updated to 1.66.1, the image is still v1.65.0-noble, the browser folder for the new version does not exist, and every test fails with the message Please update docker image as well.',
        caption: 'Each Playwright version looks for **its own** browser build. Update the package and the image tag in the same commit.',
        svg: `${T(180, 24, 'same version', 'd-title d-mid')}${T(540, 24, 'package updated, image not', 'd-title d-mid')}
          ${B(12, 40, 336, 40, 'f-blue', ['package-lock.json: 1.66.1', M])}${B(12, 96, 336, 40, 'f-green', ['image: v1.66.1-noble', M])}${B(12, 152, 336, 40, 'f-green', ['browser found, tests run', R])}
          ${A('M180 80 V92')}${A('M180 136 V148', '-good')}
          ${B(372, 40, 336, 40, 'f-blue', ['package-lock.json: 1.66.1', M])}${B(372, 96, 336, 40, 'f-red', ['image: v1.65.0-noble', M])}${B(372, 152, 336, 40, 'f-red', ['"Please update docker image as well."', M])}
          ${A('M540 80 V92')}${A('M540 136 V148', '-bad')}${T(360, 222, 'the message names both versions: the current image and the required one', 'd-dim d-small d-mid')}`
      },
      {
        id: 'when', viewBox: '0 0 720 236', title: 'Two different settings called when',
        desc: 'First row: artifacts when, on the shard job. On success, the default: a red shard uploads nothing. Always: a red shard uploads its blob, but a job that hits its time limit still uploads nothing. Second row: when, on the report job. On success, the default: one red shard and the report job is skipped. Always: the report is made.',
        caption: 'You need **both**. The first makes the red shard hand in its sheet, the second makes someone staple the sheets.',
        svg: `${T(14, 26, 'e2e job: artifacts: when', M + ' d-bold')}${T(14, 136, 'e2e-report job: when', M + ' d-bold')}
          ${B(12, 38, 340, 60, 'f-red', ['on_success (the default)', M], ['a red shard uploads nothing', R])}${B(368, 38, 340, 60, 'f-green', ['always', M], ['a red shard uploads its blob', R])}
          ${T(538, 114, 'except when the job hits its time limit', 'd-warn d-small d-mid')}
          ${B(12, 148, 340, 60, 'f-red', ['on_success (the default)', M], ['one red shard: no report at all', R])}${B(368, 148, 340, 60, 'f-green', ['always', M], ['the report is made in any case', R])}`
      },
      {
        id: 'lost', viewBox: '0 0 720 230', title: 'What merge-reports says when a piece is missing',
        desc: 'Three merges of the same run, in which one test in shard 4 fails. All four pieces: 23 passed, 1 failed. Shard 3 missing: 17 passed, 1 failed. Shard 4 missing: 18 passed, nothing failed. In all three cases the command ends with exit code 0 and does not mention a missing shard.',
        caption: 'The merge reports what it **finds**. It does not know how many pieces there should be, and it never fails because a test failed.',
        svg: `${[['4 of 4', [1, 1, 1, 1], '23 passed, 1 failed', 'f-green', 'complete'], ['shard 3 lost', [1, 1, 0, 1], '17 passed, 1 failed', 'f-orange', '6 tests vanished'], ['shard 4 lost', [1, 1, 1, 0], '18 passed', 'f-red', 'looks perfect, is wrong']].map(([t, p, r, c, n], i) => `${T(14, 48 + i * 60, t, 'd-small d-bold')}${p.map((on, k) => B(120 + k * 56, 26 + i * 60, 48, 36, on ? 'f-blue' : 'f-none', [on ? k + 1 : 'lost', R])).join('')}${A(`M346 ${44 + i * 60} H376`)}${B(380, 26 + i * 60, 176, 36, c, [r, M])}${T(570, 49 + i * 60, n, S)}`).join('')}
          ${T(360, 216, 'exit code 0 all three times', 'd-warn d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'pipeline', viewBox: '0 0 720 258', title: 'One pipeline, on a good day and on two bad ones',
      desc: 'Seven frames. 1: a push starts four copies of the e2e job. 2: each runs its quarter; shard 4 finds a broken test. 3: all four upload a blob report, because artifacts when is always. 4: the report job runs although shard 4 is red. 5: it counts four pieces and merges them: 23 passed, 1 failed. 6: another day, shard 4 hits its time limit and uploads nothing. 7: the count finds three pieces and stops the report job before it can say 18 passed.',
      svg: `<g class="step-frame" data-caption="Step 1: Sabela pushes a commit. GitLab reads parallel: 4 and starts four copies of the job e2e. They are identical except for one number: CI_NODE_INDEX is 1, 2, 3 or 4.">${fr([run, run, run, run], [null, null, null, null], null, null, '--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL')}</g>
        <g class="step-frame" data-caption="Step 2: each job works out the same split of the 24 tests and runs its own 6. In shard 4 the test for the river map fails: the page shows Lock 4 where Lock 5 should be. That job is red.">${fr([ok, ok, ok, ['f-red', '1 of 6 failed']], [null, null, null, null], null, null, 'the jobs do not talk to each other')}</g>
        <g class="step-frame" data-caption="Step 3: every job uploads the folder blob-report. The red one does too, because its artifacts have when: always. With the default, exactly the interesting piece would be missing.">${fr([ok, ok, ok, ['f-red', '1 of 6 failed']], [1, 1, 1, 1], null, null, 'the names contain the shard number, so they do not clash')}</g>
        <g class="step-frame" data-caption="Step 4: the report job needs all four e2e jobs, so it gets all four files in one folder. It has when: always. Without that, GitLab would skip it because an earlier job failed.">${fr([ok, ok, ok, ['f-red', '1 of 6 failed']], [1, 1, 1, 1], ['f-blue', 'counts 4 pieces'], null, 'no browser is needed here, only the npm package')}</g>
        <g class="step-frame" data-caption="Step 5: merge-reports writes one HTML report and one JUnit file: 23 passed, 1 failed, with the trace of the failed test inside. The pipeline is red because shard 4 is red, not because of the report.">${fr([ok, ok, ok, ['f-red', '1 of 6 failed']], [1, 1, 1, 1], ['f-green', 'merged'], ['f-green', '23 passed, 1 failed', 'complete'], 'one place to look, whichever shard failed')}</g>
        <g class="step-frame" data-caption="Step 6: another day. Shard 4 hangs and hits its time limit. GitLab does not upload artifacts from a job that timed out, not even with when: always. The other three pieces arrive.">${fr([ok, ok, ok, ['f-red', 'timed out']], [1, 1, 1, 0], ['f-blue', 'starting'], null, 'three pieces, and nothing says that there should be four')}</g>
        <g class="step-frame" data-caption="Step 7: without a check, the merge would say 18 passed. The small script counts the pieces first, finds no report from shard 4, and stops. Now the report job says what happened, instead of showing a green page.">${fr([ok, ok, ok, ['f-red', 'timed out']], [1, 1, 1, 0], ['f-red', 'counts 3, stops'], ['f-orange', 'no report', 'shard 4 missing'], 'a missing report is better than a wrong one')}</g>`
    }],
    bigPicture: [
      'A sharded suite is one test run that has been cut into pieces. Cutting is one line. The work is in the other direction: putting the pieces together so that the result means the same as if one machine had done everything.',
      { figure: 'lost' },
      'So keep three questions apart. **How fast** is it? That depends on the slowest shard and on the start-up time. **Is it the same everywhere?** That depends on the image and the number of workers. **Is the report true?** That depends on every piece arriving, and no tool checks it for you by default.'
    ],
    stepsIntro: ['The Blackwater Canoe Hire site, `canoe.example`, has 24 browser tests in six files: 12 for booking, 3 for the calendar, 3 for the river map, and 2 each for login, prices and weather. Sabela writes the code, and Owen runs the boathouse. The splits, merges and exit codes in this guide were produced with Playwright Test 1.66.1 in Node 24.24.0. The tests were stand-ins that only wait and compare, so **no browser and no GitLab server** were used. What is said about GitLab comes from its documentation, and the pipeline file was checked against GitLab\'s own schema.'],
    steps: [
      {
        title: 'cut the suite, and look at where the cuts fall',
        body: [
          'In GitLab, `parallel: 4` starts four copies of a job and gives each one a number. Playwright takes the same two numbers: `npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`. Both count from 1, so nothing has to be converted. Every copy computes the same split on its own, so they do not have to talk to each other.',
          { figure: 'split' },
          'By default a test file stays in one piece. The canoe suite has one large file, and the result was 12, 0, 8 and 4 tests. The second job installed everything, ran nothing, and was green. Playwright allows an empty shard as long as another shard has tests.',
          'With `fullyParallel: true`, single tests can be spread, and each shard got 6. This is the first setting to change. It asks something of your tests: two tests from the same file may now run on two machines at the same moment, so they must not depend on each other.'
        ]
      },
      {
        title: 'balance by time, because Playwright balances by count',
        body: [
          'Playwright lists the tests in order and cuts the list into parts with the same **number** of tests. It does not know how long they take. In the measured run, the two shards with booking tests took 2.4 seconds, and the other two took about 1 second. The slow tests lived in one file, so they stayed neighbours.',
          'To improve that, look at the merged report, sorted by duration. Shorten the slowest tests first, for example by creating the booking through the API and not by clicking through six pages. If you still need more, split a slow journey into tests that each start from a prepared state. A few long tests are the real limit: no number of shards makes a run shorter than its longest test.',
          { figure: 'cost' },
          'Then choose the number of shards. Each job pays for its own start: get the image, `npm ci`, start the browser. In the calculation above, going from 1 to 4 jobs saves 12 minutes and costs 4.5 machine minutes. Going from 8 to 16 saves one minute and costs twelve. Stop where the next step is not worth its price, and remember that waiting for a free runner counts as well.'
        ]
      },
      {
        title: 'pin the browser image to the package',
        body: [
          { figure: 'image' },
          'The Playwright image contains the browsers and the system libraries, but not the npm package. The package looks for exactly the browser build that belongs to its version. If the two differ, the browser is not found. Playwright recognises this case in its own image and says so: "Looks like Playwright was just updated to 1.66.1. Please update docker image as well."',
          'So write the full version in the tag, never `latest`, and let your update bot change the package and the tag in one merge request. Do the same for people who run the tests on their own computer in Docker. Screenshots compared between two images can differ in fonts alone.',
          'If you install the browsers in the job instead, you might want to cache them. The Playwright documentation advises against it, because restoring the cache takes about as long as downloading them. The image is the simpler answer.',
          { callout: { kind: 'version', paras: ['`noble` in the tag is the Ubuntu release, 24.04. The part before it must match the package exactly. Check the list of tags when you update, because older Ubuntu variants are dropped from time to time.'] } }
        ]
      },
      {
        title: 'choose the number of workers for the machine you have',
        body: [
          'Inside each shard, Playwright can run several workers. Its documentation recommends **one worker in CI**, for stability: a browser that has to share a small machine gets slow, and slow looks like flaky. Start with one, then try two on a machine with four cores, and compare the time and the number of retries.',
          'Two shards with one worker and one shard with two workers are not the same thing. Shards have separate machines, so they cannot slow each other down, but each pays for its own start. Workers share the start and the processor. When a pipeline has become unstable after someone raised the workers, this is the first number to put back.'
        ]
      },
      {
        title: 'hand over pieces that can be merged',
        body: [
          'An HTML report is finished. Four of them are four pages, and somebody has to open each one to find the red test. A **blob** report is raw material: a zip with all results and attachments. Switch the reporter in CI to `blob`, keep a short one for the job log, and let one later job write the real report.',
          { figure: 'when' },
          'Two settings with nearly the same name decide whether this works on a bad day. On the shard job, `artifacts: when: always` uploads the piece even if the job is red. The default is to upload only after success, which loses exactly the piece you want. On the report job, `when: always` makes it run although an earlier job failed.',
          'The files do not overwrite each other, because their names contain the shard number: `report-1.zip` to `report-4.zip`. If you filter tests on the command line, a short code is added to the name. That matters when one pipeline runs two different selections and merges both.'
        ]
      },
      {
        title: 'merge, and count the pieces first',
        body: [
          { stepper: 'pipeline' },
          'The merge itself is one command, and it runs in a plain Node image, because it needs no browser. What it does **not** do is the important part. In the measured runs it ended with exit code 0 although a test had failed. That is fine, because the shard is already red. It also ended with 0 when a piece was missing, and did not say so. With the wrong piece missing, the report read "18 passed".',
          'How can a piece get lost? The documentation names one way: GitLab uploads artifacts "always", except when the job times out. A runner that disappears is another. So count. Ten lines of script compare the file names with the number of shards and stop the job if one is missing. Set the time limit in Playwright too, with `globalTimeout` a little below the job\'s limit. Then Playwright ends the run itself, and there is a report to upload.'
        ]
      },
      {
        title: 'keep what helps, and let it expire',
        body: [
          'The most useful thing in the report is the trace. With `trace: \'on-first-retry\'` a test is recorded only when it runs for the second time, so green tests cost nothing. If you use no retries in CI, take `\'retain-on-failure\'`: it records every test and throws the good ones away. That is slower, but the first failure is in the trace.',
          'The blob files are useless after the merge, so give them a day. Give the merged report a week or two. Know one exception in the GitLab documentation: by default the artifacts of the **latest** pipeline of each branch are kept, whatever `expire_in` says. With many old branches and large traces, that is where the storage goes.',
          'Finally, bring the result to the reviewer. A JUnit file under `artifacts: reports: junit` makes GitLab list the failed tests in the merge request, and `expose_as` puts a link to the HTML report next to them. GitLab says clearly that a JUnit report does not change the status of a job. The red comes from the exit code of the shard and from nowhere else.'
        ]
      }
    ],
    stepsAfter: ['When a sharded pipeline surprises you, check in this order. Did every shard have tests? Did every shard hand in a file? Is the image the same version as the package? Is one shard always the slowest, and which file is in it? Only then add machines.'],
    staffIntro: 'A staff-level answer adds four points: running less, treating a red shard and a lost shard differently, keeping secrets out of traces, and giving the pipeline a time budget.',
    staffPoints: [
      { title: 'The fastest test is the one you do not run', body: [
        'Before you go from four shards to eight, ask what has to run on every push. A merge request can run the main journeys in one browser. The full set in three browsers can run after the merge or at night. That often saves more than any number of machines.',
        'The price is that some problems are found an hour later. Decide that openly, for each group of tests, and make sure that somebody reads the later run.'
      ] },
      { title: 'A lost machine is not a failed test', body: [
        'GitLab can repeat a job, and it can do so for a chosen reason only. `retry` with `when: runner_system_failure` repeats a job whose machine disappeared, and leaves a red test red. A plain `retry: 2` repeats everything, and hides flaky tests one level higher, where the Playwright report cannot count them.',
        { callout: { kind: 'staff', paras: ['Never put `allow_failure: true` on the shards to "unblock" people. The merged report still looks serious, but nothing stops a merge any more. If a test must not block, quarantine that one test, with an owner and a date.'] } }
      ] },
      { title: 'A trace can contain secrets', body: [
        'A trace holds the network traffic of the test: headers, cookies, bodies. Everybody who can open the job\'s artifacts can read it. Use test accounts that can do nothing outside the test system, and make their tokens short-lived.',
        'Check who can see artifacts before you publish reports as a website. A report that is easy to share is also easy to share with the wrong people.'
      ] },
      { title: 'Give the pipeline a budget', body: [
        'Agree on a number, such as "a merge request has its browser result in eight minutes", and measure it every week, together with the machine minutes. Without a number, the suite grows by a few seconds at each merge, and nobody ever makes it slow.',
        'When the budget is broken, the first answer should be to look at the ten slowest tests. More shards are the second answer, because they hide the growth and send the bill to someone else.'
      ] }
    ],
    walks: [
      { label: 'the two Playwright configs: one for the shards, one for the merge', lang: 'ts',
        code: `// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,                       // single tests can move between shards
  forbidOnly: !!process.env.CI,              // a forgotten test.only turns the job red
  workers: process.env.CI ? 1 : undefined,
  retries: process.env.CI ? 1 : 0,
  globalTimeout: process.env.CI ? 12 * 60_000 : 0,   // less than the 15 minutes of the job
  reporter: process.env.CI ? [['dot'], ['blob']] : 'html',
  use: { baseURL: process.env.BASE_URL, trace: 'on-first-retry' },
});

// merge.config.ts: which reports to write from the four pieces
export default {
  testDir: 'tests',
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'results.xml' }],
    ['dot'],
  ],
};`,
        notes: [
          'In CI each shard prints dots for the log and writes a blob for the merge. On a laptop the normal HTML report appears.',
          '`globalTimeout` ends the whole run before GitLab does. A run that Playwright ends still writes its report. A run that GitLab ends does not upload one.',
          '`forbidOnly` matters more with shards than without them. One forgotten `test.only` would leave three shards empty, and an empty shard is green.'
        ] },
      { label: '.gitlab-ci.yml: four test jobs and one report job', lang: 'yaml',
        code: `# .gitlab-ci.yml
stages: [test, report]

variables:
  PLAYWRIGHT_VERSION: "1.66.1"          # same number as @playwright/test in package-lock.json

e2e:
  stage: test
  image: mcr.microsoft.com/playwright:v\${PLAYWRIGHT_VERSION}-noble
  parallel: 4
  timeout: 15 minutes
  script:
    - npm ci
    - npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL
  retry:
    max: 1
    when: runner_system_failure         # a lost machine, not a red test
  artifacts:
    when: always
    paths: [blob-report/]
    expire_in: 1 day

e2e-report:
  stage: report
  image: node:24
  needs: [e2e]
  when: always                          # also after a red shard
  script:
    - npm ci
    - node scripts/all-shards.mjs blob-report 4
    - npx playwright merge-reports --config=merge.config.ts blob-report
  artifacts:
    when: always
    expose_as: "Browser test report"
    paths: [playwright-report/]
    reports:
      junit: results.xml
    expire_in: 2 weeks`,
        notes: [
          '`needs: [e2e]` waits for all four copies and unpacks their artifacts into the same folder. That is why the merge finds all pieces in `blob-report`.',
          'The number of shards appears twice, in `parallel` and as the argument of the script. Change both in the same commit. If you raise only `parallel`, the script does not know that it should look for the new shard.',
          'The file was checked against the JSON schema that GitLab\'s own editor uses. It was not run on a GitLab server.'
        ] },
      { label: 'scripts/all-shards.mjs: is every piece here?', lang: 'js',
        code: `// scripts/all-shards.mjs: is every shard's report here?  node all-shards.mjs blob-report 4
import { readdirSync } from 'node:fs';

const [dir, total] = [process.argv[2], Number(process.argv[3])];
let files = [];
try { files = readdirSync(dir); } catch { /* no folder means no reports */ }
// report-3.zip, or report-<hash>-3.zip when the tests were filtered on the command line
const found = new Set(files.map(f => f.match(/^report-(?:[0-9a-f]+-)?(\\d+)\\.zip$/)?.[1]).filter(Boolean).map(Number));
const missing = Array.from({ length: total }, (_, i) => i + 1).filter(n => !found.has(n));

console.log(missing.length ? \`No report from shard \${missing.join(', ')} of \${total}. Open that job before you read the report.\`
  : \`All \${total} shards reported.\`);
process.exitCode = missing.length ? 1 : 0;

// all four files:       All 4 shards reported.                                                  exit 0
// report-4.zip missing: No report from shard 4 of 4. Open that job before you read the report.  exit 1`,
        notes: [
          'The script reads names only. That is enough, because Playwright puts the shard number into the name of each blob file.',
          'It runs before the merge, so an incomplete run produces no pretty page. If your team prefers a partial report with a warning, run the merge anyway and let the script fail the job afterwards.'
        ] },
      { label: 'the measured runs: splits, names and exit codes', lang: 'bash',
        code: `# Playwright Test 1.66.1, Node 24.24.0, one worker, 24 stand-in tests in six files

# fullyParallel: false (the default)          # fullyParallel: true
#   1/4   12 tests  4.8 s  booking 12         #   1/4   6 tests  2.4 s  booking 6
#   2/4    0 tests  0.0 s                     #   2/4   6 tests  2.4 s  booking 6
#   3/4    8 tests  1.5 s  calendar 3,        #   3/4   6 tests  1.1 s  calendar 3, login 2, map 1
#                          login 2, map 3     #   4/4   6 tests  1.0 s  map 2, prices 2, weather 2
#   4/4    4 tests  0.6 s  prices 2,
#                          weather 2

# with one broken map test: shards 1, 2 and 3 exit 0, shard 4 exits 1
$ ls blob-report
report-1.zip  report-2.zip  report-3.zip  report-4.zip

$ npx playwright merge-reports --reporter=dot blob-report ; echo "exit $?"
  1 failed
    tests/map.spec.ts:6:1 › map 2
  23 passed (3.1s)
exit 0

$ rm blob-report/report-4.zip                 # the shard that hit its time limit
$ npx playwright merge-reports --reporter=dot blob-report ; echo "exit $?"
  18 passed (3.1s)
exit 0

$ npx playwright merge-reports --reporter=dot empty-folder ; echo "exit $?"
Error: No report files found in empty-folder
exit 1`,
        notes: [
          'The left column is why "we have four shards" does not mean "it is four times faster". The slowest shard decides, and here it had half of all tests.',
          'The last three commands are the reason for the counting script. Only a completely empty folder is an error. A folder with three of four pieces is, for the merge, simply a smaller run.'
        ] }
    ],
    demos: [
      {
        title: 'Where do the cuts fall?',
        intro: 'The demo uses Playwright\'s rule for shards on the 24 canoe tests, with the times of the stand-in tests. Change the number of shards and whether a file may be divided.',
        markup: `<div class="demo-controls"><label>Shards <input type="range" class="sp-n" min="1" max="8" value="4"><output class="sp-no"></output></label><label><input type="checkbox" class="sp-full"> fullyParallel</label><label>Start-up of each job <select class="sp-up"><option value="0">not counted</option><option value="1000" selected>1 s</option><option value="3000">3 s</option></select></label></div>
          <ul class="sp-list"></ul><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-list{list-style:none;padding:0}.sp-list li{margin:.35em 0}.sp-bar{display:flex;height:1rem;margin-top:.15em}.sp-bar i{background:#7c9cff;border-right:1px solid #0b0d12}.sp-bar i.is-up{background:#8791a7}:root[data-theme="light"] .sp-bar i{background:#3b5bdb;border-color:#fff}:root[data-theme="light"] .sp-bar i.is-up{background:#64748b}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const files = [['booking', 12, 400], ['calendar', 3, 200], ['login', 2, 150], ['map', 3, 200], ['prices', 2, 150], ['weather', 2, 150]];
          function run() {
            const n = Number($('.sp-n').value), full = $('.sp-full').checked, up = Number($('.sp-up').value);
            G.put($('.sp-no'), ' ' + n);
            const groups = [];
            files.forEach(([name, count, ms]) => { if (full) for (let i = 0; i < count; i++) groups.push({ name, size: 1, ms }); else groups.push({ name, size: count, ms }); });
            const total = 24, sizes = Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));
            const shards = sizes.map(() => []);
            let at = 0;
            groups.forEach(g => { let from = 0; sizes.forEach((s, i) => { if (at >= from && at < from + s) shards[i].push(g); from += s; }); at += g.size; });
            const times = shards.map(list => list.reduce((sum, g) => sum + g.size * g.ms, 0) + up);
            const longest = Math.max(...times);
            G.put($('.sp-list'), shards.map((list, i) => {
              const tests = list.reduce((s, g) => s + g.size, 0), by = {};
              list.forEach(g => { by[g.name] = (by[g.name] || 0) + g.size; });
              const names = Object.keys(by).map(k => `${k} ${by[k]}`).join(', ') || 'nothing to do';
              return G.el('li', {}, `${i + 1}/${n}: ${tests} tests, ${(times[i] / 1000).toFixed(1)} s (${names})`, G.el('div', { class: 'sp-bar', 'aria-hidden': 'true' }, up ? G.el('i', { class: 'is-up', style: `width:${88 * up / longest}%` }) : null, G.el('i', { style: `width:${88 * (times[i] - up) / longest}%` })));
            }));
            const empty = shards.filter(l => !l.length).length, paid = times.reduce((a, b) => a + b, 0);
            G.put($('.sp-read'), `You wait ${(longest / 1000).toFixed(1)} s and pay for ${(paid / 1000).toFixed(1)} s. ${empty ? `${empty} shard${empty > 1 ? 's have' : ' has'} no tests, and would still be green.` : 'Every shard has tests.'}`);
          }
          for (const [s, e] of [['.sp-n', 'input'], ['.sp-full', 'change'], ['.sp-up', 'change']]) $(s).addEventListener(e, run);
          run();
        },
        read: 'Without fullyParallel, the 12 booking tests stay together, so the wait never gets shorter than that one file. With it, the counts become equal, but the shards with booking tests still take longer.'
      },
      {
        title: 'Can you believe the report?',
        intro: 'The numbers are those of the measured merges. Choose what happens to shard 4 and how the two jobs are set up, and compare the report with the truth.',
        markup: `<div class="demo-controls"><label>Shard 4 <select class="bl-s4"><option value="red">has a failed test</option><option value="time">hits its time limit</option><option value="ok">is green</option></select></label><label>e2e: artifacts: when <select class="bl-art"><option value="on_success">on_success</option><option value="always" selected>always</option></select></label><label>e2e-report: when <select class="bl-rep"><option value="on_success">on_success</option><option value="always" selected>always</option></select></label><label><input type="checkbox" class="bl-count"> count the pieces first</label></div>
          <dl class="bl-out"><dt>Pipeline</dt><dd class="bl-pipe"></dd><dt>Pieces that arrive</dt><dd class="bl-pieces"></dd><dt>The report says</dt><dd class="bl-says"></dd></dl><p class="demo-readout bl-read" aria-live="polite"></p>`,
        css: '.bl-out{display:grid;grid-template-columns:auto 1fr;gap:.25em 1em}.bl-out dt{font-weight:600}.bl-out dd{margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const s4 = $('.bl-s4').value, art = $('.bl-art').value, rep = $('.bl-rep').value, count = $('.bl-count').checked;
            const four = s4 === 'ok' || (s4 === 'red' && art === 'always');
            const runs = rep === 'always' || s4 === 'ok';
            const stopped = runs && count && !four;
            G.put($('.bl-pipe'), s4 === 'ok' ? 'green' : 'red, because shard 4 is red');
            G.put($('.bl-pieces'), four ? '4 of 4' : '3 of 4');
            const says = !runs ? 'nothing, the report job was skipped' : stopped ? 'nothing, the check stopped: no report from shard 4 of 4' : !four ? '18 passed' : s4 === 'ok' ? '24 passed' : '23 passed, 1 failed';
            G.put($('.bl-says'), says);
            G.put($('.bl-read'), says === '18 passed' ? 'The report is wrong and looks perfect. The pipeline is red, and the page that should explain it shows only green tests.' : !runs ? 'No report on the day you need one. Set when: always on the report job.' : stopped ? 'No report, but a clear reason. Someone will open the job of shard 4.' : 'The report is complete and says what happened.');
          }
          for (const s of ['.bl-s4', '.bl-art', '.bl-rep', '.bl-count']) $(s).addEventListener('change', run);
          run();
        },
        read: 'There are two ways to a wrong "18 passed": the default upload rule with a failed test, and a time limit with any rule. Counting the pieces catches both.'
      }
    ],
    mistakes: [
      { wrong: 'Four shards make the suite four times faster.', right: 'You wait for the slowest shard plus its start-up. Here one shard had half of all tests and another had none.' },
      { wrong: 'Playwright balances the shards by how long the tests take.', right: 'It balances the number of tests. With the default setting it cannot even divide a file.' },
      { wrong: 'Each shard should write an HTML report.', right: 'Then you have four half stories. Write blob reports in the shards and merge them once.' },
      { wrong: 'If a piece is missing, the merge will fail.', right: 'It ends with exit code 0 and a smaller number of tests. Count the pieces yourself.' },
      { wrong: '`artifacts: when: always` uploads in every case.', right: 'Not when the job hits its time limit. Let Playwright stop first, with `globalTimeout`.' },
      { wrong: '`playwright:latest` saves us from updating the tag.', right: 'It breaks the day the image moves and your package does not. Pin the exact version and update both together.' },
      { wrong: 'More workers cost nothing, the machine is there anyway.', right: 'Browsers that share a small machine get slow, and slow tests look flaky. Start with one worker and measure.' }
    ],
    say: [
      'I use parallel: 4 in GitLab and pass the two variables to Playwright\'s --shard. I turn on fullyParallel, because otherwise a file cannot be divided and one shard can end up with half the tests and another with none. Playwright balances by number of tests, not by time, so I look at the slowest tests before I add machines. The wait can never be shorter than the start-up of a job.',
      'The jobs run in the official Playwright image, with the tag pinned to the same version as the npm package, because each version looks for its own browser build. I start with one worker for each machine and raise it only if the numbers are good.',
      'Each shard writes a blob report and uploads it with artifacts when always. A report job with when always and needs on the shards merges the pieces into one HTML report and one JUnit file, so the reviewer sees the failed test and its trace in the merge request.',
      'The part people forget is that the merge does not notice a missing piece. If the shard with the failure times out, the report says that everything passed. So I count the pieces before I merge, and I let Playwright stop itself a little before the job\'s time limit.'
    ],
    follow: [
      ['How would you balance the shards by time?', 'First by making the tests more equal: shorten the slowest, and prepare state through the API. If that is not enough, I can group the files myself from the durations of the last report and start each job with its own list. That is more precise, but it is a script that someone has to maintain.'],
      ['Why not put all browsers and all tests into one big matrix?', 'Because each entry pays for its own start-up. Three browsers times four shards is twelve jobs. I would run one browser on every push, and the others after the merge, unless the product really has browser-specific code. The cost is that a WebKit problem is found later.'],
      ['Someone retries only the red job in GitLab. Is the merged report correct afterwards?', 'The repeated shard uploads a new piece, but the report job has to run again as well to see it. I would repeat both, and I would ask why the shard was red first. If it passes on the second try, that test belongs on the flaky list.'],
      ['How do you keep the artifacts from filling the storage?', 'Short lives for the blobs, traces only for retries or failures, no video by default. Then the project setting that keeps the latest artifacts of every branch, because `expire_in` does not apply to those. I would look at the ten largest artifacts before I change any rule.'],
      ['Would you run these tests against a shared test environment?', 'Only a few. With four shards, four machines change the same data at the same time. I prefer to start the app inside each job with a small database of its own. It takes longer to start, but a red test then always belongs to this commit.']
    ],
    quiz: [
      ['What are `CI_NODE_INDEX` and `CI_NODE_TOTAL` in the third of four parallel jobs?', '3 and 4. They fit `--shard=3/4` directly, because both sides count from 1.'],
      ['A suite has one file with 12 tests and five small files. What does `--shard=2/4` run with the default settings?', 'Possibly nothing. In the measured run the big file went to shard 1, and shard 2 was empty and green.'],
      ['Which report format do the shards write, and why?', 'Blob. It keeps all results and attachments, so one later job can write any report from the pieces.'],
      ['A shard is red and its piece is missing in the report. Which setting do you check first?', '`artifacts: when` on the shard job. The default uploads only after success.'],
      ['The merged report says 18 passed, but the suite has 24 tests. What happened?', 'A shard did not hand in its piece. The merge does not warn about it.'],
      ['The npm package was updated, and now every test fails at the start. What do you look at?', 'The tag of the Docker image. It must have the same version, and the error message names the required image.'],
      ['Does a JUnit report with a failed test turn a GitLab job red?', 'No. Only the exit code of the script does. The JUnit file is for showing the result.']
    ],
    takeaways: [
      '`--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL` is the whole connection between GitLab and Playwright.',
      'Turn on `fullyParallel`, or one large file decides how long you wait.',
      'Shards are equal in number of tests, not in time, so shorten the slowest tests first.',
      'Every job pays for its own start-up, so more shards help less and less.',
      'Pin the browser image to the exact package version and update both in one commit.',
      'Write blob reports in the shards, upload them always, and merge them in a job that always runs.',
      'The merge does not notice a missing piece: count the pieces before you merge.',
      'Record traces only for retries or failures, and remember who can open them.'
    ],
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
      good: [
        'Map `parallel: 4` to `--shard=$CI_NODE_INDEX/$CI_NODE_TOTAL` and turn on `fullyParallel`: by default files are not divided, and shards are balanced by count, not by time. Pin the image to the package version.',
        'Shards write blob reports (`artifacts: when: always`), one job with `when: always` merges them. `merge-reports` exits 0 even if a piece is missing, so count the pieces first.'
      ],
      code: { lang: 'yaml', tags: ['testing', 'playwright', 'gitlab-ci', 'devops'], src: "e2e:\n  image: mcr.microsoft.com/playwright:v1.66.1-noble\n  parallel: 4\n  script:\n    - npm ci\n    - npx playwright test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL\n  artifacts:\n    when: always\n    paths: [blob-report/]" }
    }
  });
})();
