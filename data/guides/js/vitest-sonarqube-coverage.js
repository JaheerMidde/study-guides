(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: Vitest number, SonarQube number, and why.
  const fr = (vitest, sonar, why, note, k = 'd-dim') => `${T(360, 22, 'choir.example: one test run, two numbers', 'd-dim d-mid')}
    ${B(12, 40, 220, 96, 'f-blue', ['Vitest', 'd-bold'], [vitest, 'd-title'])}${B(250, 40, 220, 96, sonar[1], ['SonarQube', 'd-bold'], [sonar[0], 'd-title'])}${B(488, 40, 220, 96, 'f-grey', ...why)}${T(360, 176, note, k + ' d-mid')}`;

  registerGuide('vitest-sonarqube-coverage', {
    schema: 2,
    id: 'vitest-sonarqube-coverage', track: 'js', order: 30, level: 'Hard',
    title: 'Vitest shows 86% coverage, SonarQube shows 0% (then 61%): make coverage numbers trustworthy',
    concepts: ['testing', 'vitest', 'sonarqube', 'ci'],
    verified: '2026-12-25',
    goal: 'A community choir\'s ticket app printed 86% line coverage in Vitest, and SonarQube said 0%. After a fix, SonarQube said 61%, and the pull request failed its quality gate. Nobody had changed a test; the two tools were counting different things. By the end of this guide you will be able to find why SonarQube reports 0%, explain exactly how 86% becomes 61%, reproduce SonarQube\'s number from an `lcov.info` file, set up Vitest and the scanner so both count the same files, and choose coverage rules that say something true about the tests.',
    question: ['Vitest shows 86% coverage, SonarQube shows 0% (then 61%): make coverage numbers trustworthy.'],
    ask: [
      'Why would SonarQube show **0%** coverage while Vitest prints 86%?',
      'After that is fixed, why does SonarQube show **61%** and not 86%?',
      'How does SonarQube compute its single **Coverage** number?',
      'What makes a coverage number **trustworthy**, and what rule would you put in a quality gate?'
    ],
    plain: 'Two tools report coverage for the same tests and disagree wildly. Is one of them wrong, or are they answering different questions, and how do you get one number the team can believe?',
    expects: [
      'That you check the **report hand-off** first: is `lcov.info` produced, at the path the scanner reads, in the same CI job?',
      'That you know Vitest reports only files that tests **loaded** unless `coverage.include` says otherwise.',
      'That you know SonarQube\'s Coverage combines **lines and conditions** into one percentage.',
      'That you align both tools on the same source files, tests and exclusions.',
      'That you prefer a gate on **coverage of new code** over a global number.'
    ],
    words: [
      ['Line coverage', 'The share of executable lines that ran at least once during the tests.'],
      ['Branch or condition coverage', 'The share of possible outcomes of each decision, such as both sides of an `if` or a `? :`, that the tests took.'],
      ['Coverage provider', 'The part of Vitest that measures coverage: `v8` (the engine\'s own counters) or `istanbul` (instrumented code).'],
      ['`lcov.info`', 'A plain-text coverage report: for each file (`SF:`), the hits per line (`DA:`) and per branch (`BRDA:`).'],
      ['Reporter', 'A Vitest coverage output format, such as `text`, `html`, `json` or `lcov`.'],
      ['`coverage.include`', 'The Vitest setting that lists which source files belong in the report, tested or not.'],
      ['Denominator', 'What a percentage is divided by: here, which lines and conditions count as "should be covered".'],
      ['Scanner', 'The SonarQube program that runs in CI, analyses the code and sends the results, including imported coverage, to the server.'],
      ['`sonar.javascript.lcov.reportPaths`', 'The scanner property naming the LCOV files to import, for JavaScript and TypeScript.'],
      ['`sonar.sources` and `sonar.tests`', 'Which folders the scanner treats as production code and which as test code.'],
      ['`sonar.coverage.exclusions`', 'Files that are analysed but left out of coverage, such as stories or generated code.'],
      ['Executable lines', 'Lines the analyser decides can run. SonarQube counts them as uncovered for a source file the report does not mention.'],
      ['Quality gate', 'A set of pass or fail conditions in SonarQube, checked on every analysis.'],
      ['New code', 'The lines changed in the current pull request or period. Gates usually set their coverage condition here.']
    ],
    prereqs: [['vitest-async-mocking', 'testing async code with Vitest'], ['playwright-gitlab-ci', 'artefacts and jobs in a CI pipeline'], ['vite-dev-works-build-breaks', 'build differences that tests should catch']],
    analogy: {
      title: 'the choir\'s attendance register',
      paras: [
        'The choir master counts attendance at a rehearsal by looking at the singers who turned up: 19 of the 22 names on tonight\'s seating plan, 86%. The membership secretary counts against the full membership list, and also counts whether each singer learnt both harmony parts: a much lower number. Both counts are honest. They have different lists and different rules.',
        'And on the night the secretary showed 0%, the register simply never reached them: it had been written in a format they do not read and left in the rehearsal room. Fix the hand-off first, then agree on the list, then agree on what counts.'
      ]
    },
    figures: [
      {
        id: 'handoff', viewBox: '0 0 720 230', title: 'Where the coverage report can get lost',
        desc: 'A CI pipeline left to right: the test job runs vitest with coverage and must write coverage/lcov.info; the file must be passed as an artefact to the scan job; the scanner reads sonar.javascript.lcov.reportPaths; it resolves each SF path to an analysed file; then the server shows coverage. Red notes: Vitest\'s default reporters do not include lcov; a separate job without the artefact sees no file; a wrong property name is ignored; unresolved paths are skipped.',
        caption: 'SonarQube shows 0% when **no** coverage reaches it. Each arrow is a place where the report can disappear without failing the build.',
        svg: `${[['vitest', 'writes lcov.info?'], ['artefact', 'reaches scan job?'], ['scanner key', 'reportPaths set?'], ['SF paths', 'match files?'], ['SonarQube', 'shows coverage']].map(([a, b], i) => `${B(12 + i * 142, 30, 130, 64, i === 4 ? 'f-green' : 'f-blue', [a, 'd-small d-bold'], [b, S])}${i < 4 ? A(`M${142 + i * 142} 62 H${154 + i * 142}`) : ''}`).join('')}
          ${[['defaults:', 'no lcov'], ['other job:', 'no file'], ['wrong key:', 'ignored'], ['no match:', 'paths skipped']].map(([a, b], i) => B(12 + i * 142, 120, 130, 58, 'f-red', [a, R], [b, S])).join('')}
          ${T(360, 200, 'Vitest 5 default reporters: text, html, clover, json', 'd-dim d-small d-mid')}${T(360, 222, 'none of these fail the pipeline; they only lower the number to 0%', 'd-dim d-small d-mid')}`
      },
      {
        id: 'denominator', viewBox: '0 0 720 250', title: 'From 86% to 61%: what each number counts',
        desc: 'Three bars for the choir app. Vitest default, Lines column: 19 of 22 lines in the two files tests loaded, 86.4%. With coverage.include of src, all four files: 19 of 29 lines, 65.5%. SonarQube Coverage, lines plus conditions over all four files: 32 of 52, 61.5%.',
        caption: 'The tests did not change. The **list of files** grew, then **conditions** joined lines in one number.',
        svg: `${[['Vitest, files tests loaded', 19, 22, '19 / 22 lines', '86.4%'], ['Vitest, include src/**', 19, 29, '19 / 29 lines', '65.5%'], ['SonarQube, lines + conditions', 32, 52, '32 / 52', '61.5%']].map(([t, a, b, f, p], i) => { const y = 30 + i * 70, w = Math.round(a / b * 400); return `${T(14, y - 6, t, 'd-small')}<rect class="f-grey" x="12" y="${y}" width="400" height="34" rx="4"/><rect class="${i === 0 ? 'f-blue' : i === 1 ? 'f-orange' : 'f-red'}" x="12" y="${y}" width="${w}" height="34" rx="4"/>${T(212, y + 22, f, 'd-small d-mid')}${T(470, y + 22, p, 'd-title')}`; }).join('')}
          ${T(600, 52, 'smaller set of files', 'd-dim d-small d-mid')}${T(600, 122, 'every source file', 'd-dim d-small d-mid')}${T(600, 192, 'adds 23 conditions', 'd-dim d-small d-mid')}`
      },
      {
        id: 'formula', viewBox: '0 0 720 210', title: 'SonarQube\'s Coverage formula',
        desc: 'Coverage equals lines to cover plus conditions to cover, minus uncovered lines and uncovered conditions, divided by lines to cover plus conditions to cover. For the choir app: lines 29 with 10 uncovered, conditions 23 with 10 uncovered, so 52 minus 20 is 32, divided by 52, 61.5 percent.',
        caption: 'One number for lines **and** conditions, taken from SonarQube\'s own source. Line coverage and condition coverage are separate metrics on the same page.',
        svg: `${B(12, 16, 696, 56, 'f-blue', ['(lines + conditions - uncovered lines - uncovered conditions)', 'd-mono d-small'], ['/ (lines + conditions)', 'd-mono d-small'])}
          ${B(12, 92, 220, 64, 'f-grey', ['lines to cover', R], ['29, uncovered 10', M])}${T(250, 129, '+', 'd-title d-mid')}${B(268, 92, 220, 64, 'f-grey', ['conditions to cover', R], ['23, uncovered 10', M])}${T(506, 129, '=', 'd-title d-mid')}${B(524, 92, 184, 64, 'f-red', ['(52 - 20) / 52', M], ['61.5%', 'd-bold'])}
          ${T(360, 190, 'line coverage 65.5%, condition coverage 56.5%, Coverage 61.5%', 'd-dim d-small d-mid')}`
      },
      {
        id: 'paths', viewBox: '0 0 720 236', title: 'How the scanner matches SF paths to files',
        desc: 'An SF line from lcov.info is matched in order: an exact absolute path; a path relative to the report file, for package-local reports; a path relative to the project; then a match by path suffix. If none works, the path is counted as unresolved, the scanner logs Could not resolve N file paths, and that file gets no coverage. A file also has to be one the scanner analyses, from sonar.sources.',
        caption: 'Recent SonarJS versions try hard to match paths, including by suffix. A file outside `sonar.sources` still never matches.',
        svg: `${B(12, 14, 696, 40, 'f-grey', ['SF:src/discounts.js', M])}
          ${[['1. exact absolute path'], ['2. relative to the report'], ['3. relative to the project'], ['4. path suffix match']].map(([a], i) => `${B(12 + i * 176, 76, 164, 44, 'f-blue', [a, R])}${i < 3 ? A(`M${176 + i * 176} 98 H${188 + i * 176}`) : ''}`).join('')}
          ${A('M360 54 V72')}${A('M622 120 V146')}${B(470, 150, 238, 56, 'f-red', ['no match: unresolved', 'd-small d-bold'], ['"Could not resolve N file paths"', 'd-mono d-small'])}
          ${B(12, 150, 430, 56, 'f-green', ['match: coverage stored for that analysed file', R], ['only files inside sonar.sources can match', S])}`
      },
      {
        id: 'gate', viewBox: '0 0 720 230', title: 'A coverage rule that says something',
        desc: 'Left, a global target of 85% overall coverage: it punishes old untested code, invites tests that execute lines without checking anything, and moves when exclusions change. Right, a gate on new code: 80% coverage on changed lines, both tools on the same file list, tests counted as tests, generated files excluded, and reviewers reading the uncovered lines in the pull request.',
        caption: 'Agree on the denominator once, then gate **new code**, and read the uncovered lines instead of the percentage.',
        svg: `${T(180, 26, 'global target', 'd-title d-mid')}${T(540, 26, 'new-code gate', 'd-title d-mid')}
          ${[['overall Coverage at least 85%'], ['old code drags it down'], ['easy to game with assert-free tests'], ['changes when exclusions change']].map(([t], i) => B(12, 40 + i * 44, 336, 36, i ? 'f-red' : 'f-orange', [t, R])).join('')}
          ${[['Coverage on new code at least 80%'], ['same files in Vitest and SonarQube'], ['tests in sonar.tests, stories excluded'], ['review the uncovered lines in the PR']].map(([t], i) => B(372, 40 + i * 44, 336, 36, 'f-green', [t, R])).join('')}`
      }
    ],
    steppers: [{
      id: 'numbers', viewBox: '0 0 720 190', title: 'From 86% to 0% to 61%',
      desc: 'Seven frames. 1: locally Vitest prints Lines 86.36 percent, 19 of 22, for the two files the tests loaded. 2: SonarQube shows 0 percent: no lcov.info exists, Vitest\'s default reporters do not write one. 3: lcov is added, but the test and scan jobs are separate, so still 0 percent. 4: the artefact is passed; SonarQube shows 74.4 percent: lines and conditions of the two files in the report. 5: the team adds coverage.include so all source files are in the report: Vitest lines fall to 65.5 percent and SonarQube shows 61.5 percent. 6: the difference is conditions: 23 conditions, 13 covered, join the 29 lines. 7: the agreed setup: both tools count the same files and the gate checks new code.',
      svg: `<g class="step-frame" data-caption="Step 1: Marcus runs vitest run --coverage. The text report says Lines 86.36%, 19 of 22, for tickets.js and discounts.js, the two files the tests imported. seating.js and export-csv.js do not appear at all.">${fr('86.4% lines', ['not run', 'f-grey'], [['two files listed', R], ['untested files absent', S]], 'the report lists only files the tests loaded')}</g>
        <g class="step-frame" data-caption="Step 2: the pipeline runs the scanner and SonarQube shows 0.0%. The coverage folder holds html, clover.xml and coverage-final.json: Vitest's default reporters, but no lcov.info, which is what the scanner was told to read.">${fr('86.4% lines', ['0.0%', 'f-red'], [['no lcov.info', 'd-bold d-small'], ['default reporters', S]], 'no report reached SonarQube', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: lcov is added to the reporters, and the test job now writes coverage/lcov.info. The scan runs in a separate CI job with a fresh checkout and no artefact, so it still finds no file: 0.0% again.">${fr('86.4% lines', ['0.0%', 'f-red'], [['file in another job', 'd-bold d-small'], ['no artefact passed', S]], 'the file exists, but not where the scanner runs', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: the test job uploads coverage/ as an artefact and the scan job downloads it. SonarQube now imports the report: 74.4%, which is 19 of 22 lines plus 13 of 21 conditions for the same two files.">${fr('86.4% lines', ['74.4%', 'f-orange'], [['report imported', 'd-bold d-small'], ['lines + conditions', S]], 'same files, but conditions now count')}</g>
        <g class="step-frame" data-caption="Step 5: SonarQube also analyses seating.js and export-csv.js, which no test loads. To count them the same way, the team sets coverage.include to src/**. Vitest's lines fall to 65.5%, 19 of 29, and SonarQube shows 61.5%.">${fr('65.5% lines', ['61.5%', 'f-red'], [['every source file', 'd-bold d-small'], ['untested files count', S]], 'both tools now count the same files', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the last gap is the formula. SonarQube adds the 23 conditions, 13 of them covered, to the 29 lines, 19 covered: 32 of 52 is 61.5%. Condition coverage alone is 56.5%, the same as Vitest's Branch column.">${fr('56.5% branches', ['61.5%', 'f-red'], [['32 of 52', 'd-bold d-small'], ['lines and conditions', S]], 'the numbers match once you compare like with like', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the agreed setup. Vitest writes lcov for all of src, the scanner reads it with tests in sonar.tests, and the quality gate checks coverage on new code. The global 61.5% is now a fact about the project, not a mystery.">${fr('same files', ['same files', 'f-green'], [['gate on new code', 'd-bold d-small'], ['80% of changed lines', S]], 'one denominator, one rule, no surprises', 'd-good')}</g>`
    }],
    bigPicture: [
      'A coverage percentage is a fraction, and both halves are choices. The top is what the tests executed. The bottom is what you decided should have been executed: which files, and whether you count lines, statements, branches, or a mix. Vitest and SonarQube make different default choices, and they also need a file to pass between them, so the same test run can produce three different numbers.',
      { figure: 'handoff' },
      'Debug it in that order. A **0%** in SonarQube means no usable coverage arrived: a missing report, a report in the wrong place, a property the scanner did not read, or paths it could not match. Any **other** number means the report arrived and the question is what is in the denominator. The fixes are configuration, not tests, until the numbers agree; only then is the remaining gap a statement about the tests.'
    ],
    stepsIntro: ['The app is `choir.example`, ticket sales for the Millbrook Community Choir\'s winter concert at St Anne\'s Hall: adult £8, child £4, family £20, with codes CAROLS10 for 10% off and FRIENDS for 20% off for members. Delphine, the choir\'s treasurer, asked for the CSV export; Marcus maintains the code. Coverage was measured with Vitest 5.1.2 and both `@vitest/coverage-v8` and `@vitest/coverage-istanbul` 5.1.2 in Node 24.24.0. SonarQube\'s behaviour is quoted from the source code of SonarQube and SonarJS on GitHub; no SonarQube server was run for this guide.'],
    steps: [
      {
        title: 'check that a report reaches the scanner',
        body: [
          'Run the tests with coverage and list the coverage folder. In Vitest 5.1.2 the default coverage reporters are `text`, `html`, `clover` and `json`; `lcov` is not among them, so a scanner pointed at `coverage/lcov.info` finds nothing. Add `\'lcov\'` to `coverage.reporter`.',
          'Then follow the file. Many pipelines run tests and the scan in separate jobs, each with a fresh checkout. The file has to travel as an artefact from one to the other, and the property must be spelt exactly `sonar.javascript.lcov.reportPaths` (or its alias `sonar.typescript.lcov.reportPaths`). In SonarJS\'s source, when none of the listed files exist the scanner logs "No coverage information will be saved because all LCOV files cannot be found." and carries on: the analysis passes, and coverage is 0%. Search the scanner log for "lcov" before changing anything else.',
          'The healthy log line is the reverse: SonarJS logs "Analysing" followed by the list of LCOV files it found. If that line is there and coverage is still 0%, the file was read, and the problem is further on, in the paths. If it is missing, the problem is the file or the property. That one search splits the problem in half before anyone edits a config file.'
        ]
      },
      {
        title: 'follow the number from 86% to 0% to 61%',
        body: [
          { stepper: 'numbers' },
          'Each change in the stepper is a configuration change. The tests, and what they cover, were the same in every frame. That is the main point to make in an interview: a coverage disagreement is first a question about what is being counted.'
        ]
      },
      {
        title: 'make sure the paths in the report match the analysed files',
        body: [
          { figure: 'paths' },
          'Vitest 5 wrote paths relative to the project root, such as `SF:src/discounts.js`. SonarJS matches each `SF:` path to a file it is analysing: first an exact absolute path, then a path relative to the report, then relative to the project, and finally by matching the end of the path. Paths that still do not match are listed in "Could not resolve N file paths in …", and those files get no coverage.',
          'Older setups often failed here when tests ran in a container at `/app` and wrote absolute paths that did not exist on the scanner\'s machine; the suffix lookup in recent SonarJS versions rescues many of those cases. What it cannot fix is a file the scanner does not analyse: if `sonar.sources` does not include the folder, or `sonar.exclusions` removes the file, there is nothing to match.',
          { callout: { kind: 'version', paras: ['The resolution order above is from SonarJS\'s `LCOVParser` on its main branch in December 2026. Older SonarQube and SonarJS versions matched paths more strictly; check the version your server runs before relying on suffix matching.'] } }
        ]
      },
      {
        title: 'count the same files in both tools',
        body: [
          { figure: 'denominator' },
          'Vitest\'s report lists the files the tests loaded. In the choir app, tests imported `tickets.js` and `discounts.js`, so 19 of 22 lines, 86.36%, was the share of those two files. `seating.js` and `export-csv.js` were never loaded and never listed. With `coverage.include: [\'src/**\']`, Vitest added them at 0%, and the Lines column fell to 65.51%, 19 of 29.',
          'SonarQube analyses every file in `sonar.sources`, and SonarJS records the executable lines of each one. A source file that the report does not mention therefore counts its executable lines as uncovered, by the analyser\'s own count. Setting `coverage.include` puts every file in the report, so both tools use Vitest\'s count. The other half is telling the scanner what is a test: test files left inside `sonar.sources` without `sonar.tests` are analysed as production code with no coverage. Exclude stories, mocks and generated code from coverage in **both** tools with the same patterns.',
          'Once the lists agree, Vitest\'s own `coverage.thresholds` can fail the test job on the same denominator SonarQube uses, for example `lines: 65`. That catches a drop on a developer\'s machine, before the pull request, and it makes the local number and the dashboard number the same kind of fact. Keep the threshold just under the current value and raise it as tests are added, so it works as a ratchet rather than a target nobody believes.'
        ]
      },
      {
        title: 'reproduce SonarQube\'s number from lcov.info',
        body: [
          { figure: 'formula' },
          'SonarQube\'s Coverage metric is computed in its source as covered elements over elements, where the elements are lines to cover plus conditions to cover. For the choir app\'s full report that is 29 lines with 19 covered and 23 conditions with 13 covered: 32 of 52, 61.54%, shown as 61.5%. A 30-line script that reads `LF`, `LH`, `BRF` and `BRH` from `lcov.info` gives the same number, which is a quick way to settle an argument before opening SonarQube.',
          'SonarQube shows line coverage and condition coverage as separate metrics too: 65.5% and 56.5% here, the same as Vitest\'s Lines and Branch columns once the file lists match. Compare those, not Vitest\'s Lines against SonarQube\'s Coverage.'
        ]
      },
      {
        title: 'know when the provider matters',
        body: [
          'Vitest can measure with V8\'s built-in counters or with Istanbul\'s instrumentation. On the choir app, the two providers in Vitest 5.1.2 produced identical tables and identical `lcov.info` totals, with and without `coverage.include`, because current Vitest maps V8\'s results onto the source structure in the same way. Older versions differed, especially in branch counts, so pin the provider and its version, and do not switch providers to change a number.',
          'Branch counts are also where tools legitimately differ: whether `a && b` is one decision or two, whether a `default` case counts. When a branch number looks odd, open the HTML report and look at the line rather than comparing totals.'
        ]
      },
      {
        title: 'gate on new code and read the uncovered lines',
        body: [
          { figure: 'gate' },
          'A global target such as "85% overall" mostly measures the age of the codebase, and it is easy to satisfy with tests that run code without checking anything. SonarQube\'s default way of working sets the coverage condition on new code: the lines changed in the pull request. That asks the right question, "did you test what you just wrote?", and it does not punish untouched old files.',
          'Keep the numbers honest with the setup in this guide, then treat them as a pointer, not a grade. The useful output is the list of uncovered lines in the change: `discounts.js` lines 14 and 15 here, the FRIENDS and unknown-code descriptions, which is a concrete review comment. A reviewer can ask for a test of the FRIENDS description, or decide that the description of an unknown code does not need one, and either answer is better than arguing about a percentage. Over time, look at which folders keep collecting uncovered lines: that is where the next bug is most likely to hide.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: coverage as one signal among several, ownership of the configuration, consistency across a monorepo, and how to avoid gaming the metric.',
    staffPoints: [
      { title: 'Coverage says what ran, not what was checked', body: [
        'A test that calls every function and asserts nothing reaches 100% line coverage. Coverage finds code no test touches; it cannot tell you whether the touched code was verified. Mutation testing, which changes the code and checks that a test fails, answers that question for critical modules.',
        'So use coverage to find gaps and start conversations, and keep stronger checks for the code that handles money, like the discount rules.'
      ] },
      { title: 'One owner, one configuration', body: [
        'Coverage settings live in two places: `vitest.config` and the scanner properties. Keep the include and exclude patterns in one shared file, or generate one from the other, so they cannot drift.',
        { callout: { kind: 'staff', paras: ['Fail the CI job if `lcov.info` is missing or empty before the scan runs. A 0% that arrives as a failed check is found in minutes; one that arrives as a dashboard number can sit for weeks.'] } }
      ] },
      { title: 'Monorepos need one report per package, read once', body: [
        'Each package writes its own `lcov.info` with paths relative to that package. List all of them in `sonar.javascript.lcov.reportPaths` (it takes a comma-separated list) and let the scanner resolve them relative to each report, rather than merging files by hand with rewritten paths.',
        'Check the scanner log for unresolved paths after every structural change, such as moving a package.'
      ] },
      { title: 'Do not let the metric drive the design', body: [
        'When the gate is the goal, teams exclude awkward files, delete defensive branches, or write assertion-free tests. Review changes to coverage exclusions as carefully as code, and look at the trend of uncovered lines in critical folders rather than one global number.',
        'A short note in the repository saying what is excluded and why keeps the next person from widening it quietly.'
      ] }
    ],
    walks: [
      { label: 'the choir app before: coverage that never reaches SonarQube', lang: 'yaml',
        code: `# vitest.config.js (before)
#   export default { test: { coverage: { provider: 'v8' } } }   # default reporters, no include

# sonar-project.properties (before)
sonar.projectKey=millbrook-choir
sonar.sources=.
sonar.javascript.lcov.reportPaths=coverage/lcov.info

# .gitlab-ci.yml (before)
test:
  stage: test
  script:
    - npm ci
    - npx vitest run --coverage      # prints "Lines 86.36% ( 19/22 )"
sonar:
  stage: quality
  script:
    - sonar-scanner                  # fresh job: no coverage folder here`,
        notes: [
          'Vitest 5.1.2\'s default reporters are text, html, clover and json, so `coverage/lcov.info` is never written.',
          'Even with lcov added, the scan runs in another job without an artefact, so the file is not there; and `sonar.sources=.` makes the scanner analyse the test files as production code.',
          'With no `coverage.include`, the local 86.36% covers only the two files the tests imported.'
        ] },
      { label: 'what Vitest writes, and what the scanner says about it', lang: 'bash',
        code: `# Vitest 5.1.2, @vitest/coverage-v8 5.1.2, Node 24.24.0, default reporters
$ npx vitest run --coverage
 % Coverage report from v8
File          | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
All files     |   85.18 |     61.9 |     100 |   86.36 |
 discounts.js |   76.92 |    53.33 |     100 |      80 | 14-15
 tickets.js   |   92.85 |    83.33 |     100 |   91.66 | 7
$ ls coverage
base.css  block-navigation.js  clover.xml  coverage-final.json  discounts.js.html  favicon.png
index.html  init.js  prettify.css  prettify.js  ...  tickets.js.html  tooltip.js
# no lcov.info

# What SonarJS logs in that case (from its CoverageSensor source, not from a run here):
#   No coverage information will be saved because all LCOV files cannot be found.
# And for SF paths it cannot match (from the same source):
#   Could not resolve 2 file paths in [/builds/choir/coverage/lcov.info]

# After adding reporter: ['text', 'lcov']:
$ grep '^SF' coverage/lcov.info
SF:src/discounts.js
SF:src/tickets.js`,
        notes: [
          'The table is the 86% everyone saw. The coverage folder has every format except the one the scanner reads.',
          'The two log lines are the messages to search for in the scan job\'s output; both are warnings, not failures, so the pipeline stays green.',
          'With lcov added, the report holds paths relative to the project root and still lists only the two loaded files.'
        ] },
      { label: 'sonar-number.mjs: SonarQube\'s Coverage from lcov.info', lang: 'js',
        code: `// sonar-number.mjs: compute SonarQube's "Coverage" from an lcov file, using the formula in
// SonarQube's source: (lines + conditions - uncovered lines - uncovered conditions) / (lines + conditions).
import fs from 'node:fs';
const files = fs.readFileSync(process.argv[2], 'utf8').split('end_of_record').filter(s => s.includes('SF:'));
let L = 0, LH = 0, C = 0, CH = 0;
for (const f of files) {
  const get = k => Number((f.match(new RegExp(\`^\${k}:(\\\\d+)\`, 'm')) || [, 0])[1]);
  L += get('LF'); LH += get('LH'); C += get('BRF'); CH += get('BRH');
  console.log(f.match(/^SF:(.*)$/m)[1].padEnd(20), \`lines \${get('LH')}/\${get('LF')}, conditions \${get('BRH')}/\${get('BRF')}\`);
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : '-') + '%';
console.log(\`line coverage \${pct(LH, L)} | condition coverage \${pct(CH, C)} | SonarQube coverage \${pct(LH + CH, L + C)}\`);

// node sonar-number.mjs coverage/lcov.info          (only the files tests loaded)
// src/discounts.js     lines 8/10, conditions 8/15
// src/tickets.js       lines 11/12, conditions 5/6
// line coverage 86.4% | condition coverage 61.9% | SonarQube coverage 74.4%

// node sonar-number.mjs coverage-all/lcov.info      (coverage.include: ['src/**'])
// src/discounts.js     lines 8/10, conditions 8/15
// src/export-csv.js    lines 0/4, conditions 0/0
// src/seating.js       lines 0/3, conditions 0/2
// src/tickets.js       lines 11/12, conditions 5/6
// line coverage 65.5% | condition coverage 56.5% | SonarQube coverage 61.5%

// @vitest/coverage-istanbul 5.1.2 gave the same totals in both runs.`,
        notes: [
          'The formula is SonarQube\'s own: its coverage counter adds lines and conditions, subtracts the uncovered ones, and divides by the total.',
          'With only the loaded files the combined number is 74.4%. With every source file in the report it is 61.5%, the number in the title.',
          'Line coverage 65.5% and condition coverage 56.5% match Vitest\'s Lines and Branch columns for the same run, so the tools agree once they count the same files.'
        ] },
      { label: 'after: one list of files, one report, a gate on new code', lang: 'yaml',
        code: `# vitest.config.js (after)
#   export default { test: { coverage: {
#     provider: 'v8',
#     reporter: ['text', 'html', 'lcov'],
#     include: ['src/**/*.js'],
#     exclude: ['src/**/*.stories.js', 'src/generated/**'],
#   } } }

# sonar-project.properties (after)
sonar.projectKey=millbrook-choir
sonar.sources=src
sonar.tests=test
sonar.coverage.exclusions=src/**/*.stories.js,src/generated/**
sonar.javascript.lcov.reportPaths=coverage/lcov.info

# .gitlab-ci.yml (after)
test:
  stage: test
  script:
    - npm ci
    - npx vitest run --coverage
    - test -s coverage/lcov.info     # fail here, not on the dashboard
  artifacts:
    paths: [coverage/]
sonar:
  stage: quality
  needs: [test]                      # downloads the coverage artefact
  script:
    - sonar-scanner

# Result with this configuration (Vitest 5.1.2):
#   Lines 65.51% ( 19/29 ), Branches 56.52% ( 13/23 )
#   SonarQube Coverage from the same lcov.info: 61.5% (line 65.5%, condition 56.5%)
# Quality gate condition: Coverage on New Code is less than 80% -> fail`,
        notes: [
          'Vitest now reports every source file and writes lcov; the include and exclude patterns are the same ones the scanner uses for sources and coverage exclusions.',
          'Tests are declared in `sonar.tests`, so they are not counted as uncovered production code; the CI job fails if the report is missing, and the scan job receives it.',
          'The numbers are now explainable from one file, and the gate checks changed lines instead of the whole history. The SonarQube figures are computed from the report with the formula above; no server was run here.'
        ] }
    ],
    demos: [
      {
        title: 'Which coverage number?',
        intro: 'These are the real per-file counts from the choir app\'s run. Choose which files count and how, and see which number each tool would show.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="cv-all"> include files no test loads (coverage.include)</label><label><input type="checkbox" class="cv-cond"> count conditions as well as lines (SonarQube Coverage)</label><label><input type="checkbox" class="cv-tests"> test file analysed as source (no sonar.tests)</label></div>
          <div class="demo-stage"><table class="cv-table"><thead><tr><th scope="col">File</th><th scope="col">Lines</th><th scope="col">Conditions</th></tr></thead><tbody class="cv-rows"></tbody></table><p>Result: <strong class="cv-out"></strong></p></div><p class="demo-readout cv-read" aria-live="polite"></p>`,
        css: '.cv-table{border-collapse:collapse;font-size:.9rem}.cv-table td,.cv-table th{padding:.2em .6em;text-align:left}.cv-table tr.is-off{opacity:.45}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          // [file, covered lines, lines, covered conditions, conditions, loaded by tests]
          const files = [['src/tickets.js', 11, 12, 5, 6, true], ['src/discounts.js', 8, 10, 8, 15, true], ['src/seating.js', 0, 3, 0, 2, false], ['src/export-csv.js', 0, 4, 0, 0, false]];
          // Illustration only: the test file's own lines, if the scanner treats it as production code.
          const testFile = ['test/tickets.test.js', 0, 14, 0, 0, false];
          function run() {
            const all = $('.cv-all').checked, cond = $('.cv-cond').checked, tests = $('.cv-tests').checked;
            const list = files.concat(tests ? [testFile] : []);
            let l = 0, lh = 0, c = 0, ch = 0;
            G.put($('.cv-rows'), list.map(f => {
              const on = f[5] || all || f === testFile;
              if (on) { lh += f[1]; l += f[2]; ch += f[3]; c += f[4]; }
              return G.el('tr', { class: on ? '' : 'is-off' }, [G.el('td', {}, f[0]), G.el('td', {}, `${f[1]} / ${f[2]}`), G.el('td', {}, `${f[3]} / ${f[4]}`)]);
            }));
            const top = cond ? lh + ch : lh, bottom = cond ? l + c : l;
            const pct = (100 * top / bottom).toFixed(1) + '%';
            G.put($('.cv-out'), `${pct} (${top} of ${bottom} ${cond ? 'lines and conditions' : 'lines'})`);
            G.put($('.cv-read'), !all && !cond && !tests ? 'This is Vitest\'s default Lines figure: only the files the tests loaded.' : all && cond && !tests ? 'This is SonarQube\'s Coverage with every source file in the report: the 61.5% from the title.' : tests ? 'A test file analysed as source adds lines nobody will ever cover, so the number drops for no reason.' : 'Each choice changes the denominator, not the tests.');
          }
          for (const s of ['.cv-all', '.cv-cond', '.cv-tests']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Nothing ticked gives 86.4%. Ticking the first two gives 61.5%. The third box shows how a misconfigured scanner can push it lower still, with the same tests.'
      },
      {
        title: 'Will SonarQube get the report?',
        intro: 'Set up the pipeline. The demo follows the report through the same checks the scanner\'s source code makes, and says where it stops.',
        markup: `<div class="demo-controls"><label>Vitest reporters <select class="hd-rep"><option value="default">default (text, html, clover, json)</option><option value="lcov">text and lcov</option></select></label><label>Scan runs <select class="hd-job"><option value="same">in the test job</option><option value="other">in another job, no artefact</option><option value="artefact">in another job, with the artefact</option></select></label><label>Property <select class="hd-prop"><option value="ok">sonar.javascript.lcov.reportPaths</option><option value="alias">sonar.typescript.lcov.reportPaths</option><option value="typo">sonar.javascript.coverage.reportPaths</option></select></label><label>Paths in the report <select class="hd-path"><option value="rel">relative: src/discounts.js</option><option value="abs">absolute, from another machine: /app/src/discounts.js</option><option value="outside">for files outside sonar.sources</option></select></label></div>
          <ol class="hd-steps"></ol><p class="demo-readout hd-read" aria-live="polite"></p>`,
        css: '.hd-steps li.is-bad{color:#f87171}.hd-steps li.is-good{color:#4ade80}:root[data-theme="light"] .hd-steps li.is-bad{color:#b91c1c}:root[data-theme="light"] .hd-steps li.is-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const rep = $('.hd-rep').value, job = $('.hd-job').value, prop = $('.hd-prop').value, path = $('.hd-path').value;
            const steps = []; let ok = true;
            const add = (text, good) => { steps.push(G.el('li', { class: good ? 'is-good' : 'is-bad' }, text)); if (!good) ok = false; };
            add(rep === 'lcov' ? 'Vitest writes coverage/lcov.info' : 'No lcov.info: the default reporters do not include lcov', rep === 'lcov');
            if (ok) add(job === 'other' ? 'The scan job has a fresh checkout: the file is not there' : 'The scanner can see coverage/lcov.info', job !== 'other');
            if (ok) add(prop === 'typo' ? 'The scanner does not know this key, so it reads no report' : 'The scanner reads the report from the property', prop !== 'typo');
            if (ok) add(path === 'outside' ? 'No analysed file matches: Could not resolve N file paths' : path === 'abs' ? 'No exact match; a recent SonarJS matches by path suffix' : 'Matched relative to the project', path !== 'outside');
            G.put($('.hd-steps'), steps);
            G.put($('.hd-read'), ok ? (path === 'abs' ? 'Coverage imported, thanks to suffix matching in recent SonarJS; older versions would show 0%.' : 'Coverage imported: SonarQube shows a real number.') : 'SonarQube shows 0% coverage, and the pipeline still passes.');
          }
          for (const s of ['.hd-rep', '.hd-job', '.hd-prop', '.hd-path']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Every wrong choice ends at 0% with a green pipeline. Only lcov, a file the scanner can see, the right key and matching paths give a number.'
      }
    ],
    mistakes: [
      { wrong: 'SonarQube shows 0%, so the tests must not be running in CI.', right: 'Usually no report arrived: no lcov reporter, no artefact between jobs, a wrong property, or unmatched paths. Read the scanner log for "lcov".' },
      { wrong: 'Vitest writes lcov.info by default.', right: 'Vitest 5.1.2\'s defaults are text, html, clover and json. Add `lcov` to `coverage.reporter`.' },
      { wrong: 'Vitest\'s 86% covers the whole project.', right: 'Without `coverage.include` it covers only files the tests loaded. Untested files are simply missing from the report.' },
      { wrong: 'SonarQube\'s Coverage should equal Vitest\'s Lines column.', right: 'SonarQube\'s Coverage combines lines and conditions. Compare its line coverage with Vitest\'s Lines instead.' },
      { wrong: 'Putting tests in `sonar.sources` is harmless.', right: 'Without `sonar.tests`, test files are analysed as production code with no coverage, which lowers the number.' },
      { wrong: 'Switching from v8 to istanbul will fix the difference.', right: 'In Vitest 5.1.2 both gave identical numbers here. The difference was the file list and the formula.' },
      { wrong: 'A high global coverage target improves quality.', right: 'It mostly rewards old tested code and assertion-free tests. Gate coverage on new code and read the uncovered lines.' }
    ],
    say: [
      'First I separate the two problems. Zero percent in SonarQube means no usable coverage arrived, so I check the hand-off: Vitest\'s default reporters do not write lcov, the scan often runs in another job without the artefact, the property must be sonar.javascript.lcov.reportPaths, and the SF paths must match files in sonar.sources. The scanner only warns about each of these.',
      'Any other number means the report arrived, and then it is about the denominator. Vitest by default reports only files the tests loaded, while SonarQube analyses every source file and counts unreported ones as uncovered. I set coverage.include so both use the same list, declare tests in sonar.tests, and exclude the same generated files in both.',
      'Then the formula: SonarQube\'s Coverage is lines plus conditions covered over lines plus conditions. In the choir example that is 32 of 52, 61.5 percent, while line coverage is 65.5 and condition coverage 56.5, matching Vitest\'s columns. I can reproduce it from lcov.info with a small script.',
      'Finally I make the number useful: the quality gate checks coverage on new code, CI fails if the report is missing, and reviewers read the uncovered lines in the change rather than chasing a global percentage.'
    ],
    follow: [
      ['Why do statements, lines and branches give three different percentages?', 'They count different things. A line can hold several statements, or a statement can span lines; a branch counts each outcome of a decision. Vitest shows all three, and SonarQube combines lines and conditions into one number.'],
      ['How would you merge coverage from unit tests and end-to-end tests?', 'Produce lcov from both, with paths relative to the same root, and list both files in `sonar.javascript.lcov.reportPaths`; SonarQube combines reports for the same file. Make sure both use the same source maps, or the line numbers will not agree.'],
      ['What does "Coverage on New Code" use as new code?', 'The lines changed since the reference point the project defines: usually the target branch for a pull request, or a previous version or number of days for a branch. It uses the same formula, on those lines only.'],
      ['Is 100% coverage a good target?', 'Rarely. The last few percent are often error paths that are expensive to trigger and cheap to review. A team that reaches 100% under pressure usually does it with tests that execute without asserting.'],
      ['How do you stop coverage exclusions from growing quietly?', 'Keep them in one shared file, review changes to it like code, and record why each pattern is there. Watch the count of analysed lines as well as the percentage.']
    ],
    quiz: [
      ['Which coverage reporters does Vitest 5.1.2 use by default?', 'text, html, clover and json. Not lcov.'],
      ['Which property tells the SonarQube scanner where the LCOV file is for JavaScript?', '`sonar.javascript.lcov.reportPaths`.'],
      ['Tests never import `seating.js`. Does Vitest\'s default report include it?', 'No. Only with `coverage.include` covering it.'],
      ['Lines 19 of 29 covered, conditions 13 of 23. What does SonarQube\'s Coverage show?', '(19 + 13) / (29 + 23) = 32 / 52 = 61.5%.'],
      ['The scanner logs "Could not resolve 2 file paths". What happened to those files\' coverage?', 'It was not imported; the paths did not match any analysed file.'],
      ['Why should test files be in `sonar.tests` and not `sonar.sources`?', 'Otherwise they are analysed as production code and count as uncovered lines.'],
      ['What is a better quality gate condition than a global coverage target?', 'A minimum coverage on new code, such as 80% of changed lines.']
    ],
    takeaways: [
      'Debug 0% as a hand-off problem: report, artefact, property, paths.',
      'Vitest 5 does not write lcov unless you ask for it.',
      'Vitest reports only loaded files unless `coverage.include` says otherwise.',
      'SonarQube counts every analysed source file, tested or not.',
      'SonarQube\'s Coverage combines lines and conditions into one number.',
      'Use the same include, exclude and test patterns in both tools.',
      'Fail CI when the report is missing, before the scan runs.',
      'Gate coverage on new code and read the uncovered lines, not just the percentage.'
    ],
    related: ['vitest-async-mocking', 'playwright-gitlab-ci', 'vite-dev-works-build-breaks', 'testing-basics', 'cancellation-abort-backpressure'],
    staff: [
      'Treat coverage as a pointer to untested code, not proof that code was checked.',
      'Keep one shared definition of sources, tests and exclusions for Vitest and the scanner.',
      'List every package\'s lcov file and check the scanner log for unresolved paths.',
      'Review changes to coverage exclusions like code, and gate on new code.'
    ],
    sources: [
      ['Vitest: Coverage', 'https://vitest.dev/guide/coverage'],
      ['Vitest: coverage configuration', 'https://vitest.dev/config/coverage'],
      ['SonarJS: CoverageSensor source', 'https://github.com/SonarSource/SonarJS/blob/master/sonar-plugin/sonar-javascript-plugin/src/main/java/org/sonar/plugins/javascript/lcov/CoverageSensor.java'],
      ['SonarJS: LCOVParser source', 'https://github.com/SonarSource/SonarJS/blob/master/sonar-plugin/sonar-javascript-plugin/src/main/java/org/sonar/plugins/javascript/lcov/LCOVParser.java'],
      ['SonarQube: coverage formula source', 'https://github.com/SonarSource/sonarqube/blob/master/server/sonar-ce-task-projectanalysis/src/main/java/org/sonar/ce/task/projectanalysis/formula/coverage/LinesAndConditionsWithUncoveredCounter.java'],
      ['SonarQube docs: JavaScript and TypeScript test coverage', 'https://docs.sonarsource.com/sonarqube-server/latest/analyzing-source-code/test-coverage/javascript-typescript-test-coverage/'],
      ['LCOV file format (geninfo)', 'https://github.com/linux-test-project/lcov/blob/master/man/geninfo.1']
    ],
    portal: {
      good: [
        'SonarQube 0% means no report arrived: Vitest 5 does not write lcov by default, the scan job may lack the artefact, the key must be `sonar.javascript.lcov.reportPaths`, and SF paths must match analysed files.',
        'Vitest counts only loaded files unless `coverage.include` is set; SonarQube counts every source file and combines lines and conditions: (19 + 13) / (29 + 23) = 61.5%.'
      ],
      code: { lang: 'js', tags: ['testing', 'vitest', 'sonarqube', 'ci'], src: "coverage: {\n  provider: 'v8',\n  reporter: ['text', 'html', 'lcov'],\n  include: ['src/**/*.js'],\n}" }
    }
  });
})();
