(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('vitest-sonarqube-coverage', {
    schema: 3,
    id: 'vitest-sonarqube-coverage',
    track: 'js',
    order: 30,
    level: 'Hard',
    title: 'Vitest shows 86% coverage, SonarQube shows 0% (then 61%): make coverage numbers trustworthy',
    concepts: ['testing', 'vitest', 'sonarqube', 'ci'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why two tools show different coverage for the same code, repair the way between them, and say what the number is worth.',
    ask: ['Is it exactly **0 percent**, or only another number?', 'Do the tests and the scan run in the same job?', 'Which files does each of the two count?', 'Is it about all code or only about **new** code?'],
    plain: 'Vitest prints 86 percent. SonarQube shows 0. After a repair it shows 61. Three numbers, one code base. Which one is right? All three, only each one measures something different.',
    start: {
      know: 'You have written tests, and you know that "coverage" says which lines were run while testing.',
      need: 'SonarQube does **not** run your tests. It only reads a report file that Vitest has written. So there are two questions: does the report arrive? And do both count the same?'
    },
    words: [
      ['Line coverage', 'How many lines were run.'], ['Condition coverage', 'How many branches of `if` and `?:` were taken.'], ['lcov.info', 'The report file that both understand.'], ['Reporter', 'Decides in which form Vitest writes.'], ['Scanner', 'The program that sends your code to SonarQube.'], ['Denominator', 'The number below the line: out of how many?'], ['Exclusion', 'Files that are not to be counted.'], ['Quality gate', 'The rule that can stop a merge.'], ['New code', 'Only what this change has touched.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['0 percent: the report did not arrive.', 'Another number: something different was counted.', 'The formula of SonarQube.', 'What a good rule looks like.'] }
    ],
    lesson: [
      {
        title: '0 percent means: nothing arrived',
        body: [
          { word: ['Scanner', 'It reads your source code, looks for the report, and sends both. If it does not find the report, it writes only a warning in the log and reports 0.'] },
          'There are four places at which the way can break. Check them in this order:',
          { word: ['Reporter', '**1. Is the file written at all?** By default Vitest does not write `lcov`. You have to order it.'] },
          { word: ['lcov.info', '**2. Is it still there when scanning?** If this is another job in the pipeline, the file must be handed on as an artefact.'] },
          { ordered: ['File written?', 'Handed on to the scan job?', 'The right setting: `sonar.javascript.lcov.reportPaths` (for TypeScript as well)?', 'Do the **paths** in the report fit the files that SonarQube sees?'] },
          { code: { label: 'all three places', lang: 'text', src: "vitest.config.js            coverage: { reporter: ['text', 'lcov'] }\n\npipeline                    test job:  artifacts: coverage/lcov.info\n                            scan job:  needs: the test job\n\nsonar-project.properties    sonar.javascript.lcov.reportPaths=coverage/lcov.info" } },
          { demo: 0 },
          { think: { q: 'How do you find the reason within a minute?', a: 'Look in the log of the scan job for "lcov". There it says either how many files were read or that nothing was found.' } }
        ]
      },
      {
        title: 'How does one know which line has run?',
        body: [
          'Behind the number there is a program that counts. How does it do it? There are two ways, and Vitest offers both:',
          { table: { title: 'Two ways to count', head: ['Way', 'How', 'Good, and not so good'], rows: [
            ['`istanbul`', 'rewrites your code **beforehand** and puts a counter before each statement', 'works everywhere, but the code becomes slower'],
            ['`v8` (default)', 'asks the engine itself, which counts anyway', 'quick. The engine speaks of characters, so the lines have to be calculated back.']
          ] } },
          'The first way you can build yourself. This is what "instrumenting" means:',
          { play: { id: 'count', title: 'Try it: build a counter', task: 'Take out the call `price(2, true)`. Which counter stays at 0?', js: "const source = [\n  'function price(n, member) {',\n  '  let sum = n * 50;',\n  '  if (member) {',\n  '    sum = sum * 0.9;',\n  '  }',\n  '  return sum;',\n  '}',\n];\nconst hits = {};\nconst counted = source.map((line, i) => {\n  if (/^\\s+(let|sum|return|if)/.test(line)) { hits[i + 1] = 0; return `hits[${i + 1}]++; ${line}`; }\n  return line;\n}).join('\\n');\nconst price = new Function('hits', counted + '; return price;')(hits);\nprice(2, true); price(3, false);\nsource.forEach((line, i) => console.log(String(hits[i + 1] ?? '').padStart(3), '|', line));\nconsole.log('lines:', Object.values(hits).filter(Boolean).length, 'of', Object.keys(hits).length);" } },
          'From this you see at once what coverage can do and what not. It counts whether a line was **run**. It has no idea whether anybody looked at the result.',
          'And you see why numbers of two tools differ. What counts as a line? Is an `import` one, or a closing bracket? Each tool decides a little differently. So a difference of one or two percent is no mistake. A difference of twenty is one.',
          { think: { q: 'After changing from `istanbul` to `v8` the number falls by 1.5 percent. Do you look for the reason?', a: 'Only briefly. They count a little differently. Fix the limit anew once, and then compare only numbers of the same way.' } }
        ]
      },
      {
        title: 'What is in the report?',
        body: [
          '`lcov.info` is a simple text file. You can read it:',
          { lines: { title: 'lcov.info', lang: 'text', rows: [
            ['SF:src/price.js', 'Source file. This path must fit.'],
            ['DA:3,5', 'Line 3 was run 5 times.'],
            ['DA:7,0', 'Line 7 never.'],
            ['BRDA:4,0,1,0', 'A branch in line 4 was never taken.'],
            ['LF:10  LH:8', '10 lines found, 8 hit.'],
            ['BRF:4  BRH:1', '4 branches, 1 taken.'],
            ['end_of_record', 'The next file follows.']
          ] } },
          'A typical mistake with several packages in one repository: the report says `src/price.js`, but SonarQube knows the file as `packages/shop/src/price.js`. Then it does not fit, and it counts as not covered.',
          { think: { q: 'Which line in the file do you look at first if everything is 0?', a: 'One with `SF:`. Compare its path with the path that SonarQube shows for the same file.' } }
        ]
      },
      {
        title: 'Out of how many?',
        body: [
          { word: ['Denominator', 'Now the report has arrived, but instead of 86 it says 61. The first reason lies in the number **below** the line.'] },
          'Vitest by default counts only files that were **loaded by a test**. A file without any test does not appear at all, and so does not lower the number. SonarQube counts all files.',
          { play: { id: 'files', title: 'Try it: the forgotten file', js: "const files = [\n  { name: 'price.js',  lines: 10, hit: 9, loaded: true },\n  { name: 'cart.js',   lines: 12, hit: 10, loaded: true },\n  { name: 'export.js', lines: 14, hit: 0, loaded: false },   // no test at all\n];\nconst percent = list => {\n  const sum = key => list.reduce((s, f) => s + f[key], 0);\n  return (sum('hit') / sum('lines') * 100).toFixed(0) + ' %';\n};\n\nconsole.log('only loaded files:', percent(files.filter(f => f.loaded)));\nconsole.log('all files:        ', percent(files));", task: 'Which of the two numbers would you show to your team?' } },
          'The repair is one line: `coverage.include: [\'src/**/*.{js,jsx,ts,tsx}\']`. Now Vitest also counts files without a test.',
          { word: ['Exclusion', 'And both need the **same** list of exceptions: generated files, stories, the tests themselves. In SonarQube they are called `sonar.coverage.exclusions`.'] },
          { think: { q: 'After this repair the number in Vitest falls. Has the code become worse?', a: 'No, the number has become honest. Say so before somebody else asks.' } }
        ]
      },
      {
        title: 'The formula is a different one',
        body: [
          { word: ['Line coverage', 'Vitest shows four columns: statements, branches, functions, lines.'] },
          { word: ['Condition coverage', 'SonarQube mixes lines **and** branches into one single number:'] },
          { code: { label: 'the formula', lang: 'text', src: "            covered branches + covered lines\ncoverage =  --------------------------------\n               all branches + all lines" } },
          { play: { id: 'formula', title: 'Try it: calculate it from lcov', js: "const lcov = `SF:src/price.js\nLF:10\nLH:9\nBRF:8\nBRH:4\nend_of_record\nSF:src/export.js\nLF:19\nLH:10\nBRF:15\nBRH:9\nend_of_record`;\n\nconst sum = key => [...lcov.matchAll(new RegExp('^' + key + ':(\\\\d+)', 'gm'))].reduce((s, m) => s + Number(m[1]), 0);\nconst LF = sum('LF'), LH = sum('LH'), BRF = sum('BRF'), BRH = sum('BRH');\nconst show = (a, b) => a + ' of ' + b + ' = ' + (a / b * 100).toFixed(1) + ' %';\n\nconsole.log('lines:   ', show(LH, LF));\nconsole.log('branches:', show(BRH, BRF));\nconsole.log('Sonar:   ', show(LH + BRH, LF + BRF));", task: 'The third number lies between the first two. Why always?' } },
          'The three numbers side by side:',
          { stepper: 'num' },
          'So do not compare "Coverage" with "Lines", but "Line Coverage" with "Lines". SonarQube shows it, too, one click deeper.',
          { think: { q: 'Is it a disadvantage that branches count as well?', a: 'No. A line with `a ? b : c` counts as covered even if only one side was ever tested. The branches show the other one.' } }
        ]
      },
      {
        title: 'What the number is worth',
        body: [
          'Coverage says: this line was **run**. It does not say that somebody **checked** the result.',
          { play: { id: 'empty', title: 'Try it: 100 percent and useless', js: "function price(amount, isMember) {\n  if (isMember) return amount * 1.1;       // mistake: should be 0.9\n  return amount;\n}\n\n// a test that covers everything and finds nothing\nprice(100, true);\nprice(100, false);\nconsole.log('100 % covered, no complaint');\n\n// a test that checks\nconst result = price(100, true);\nconsole.log(result === 90 ? 'fine' : 'found: expected 90, received ' + result.toFixed(0));", task: 'By how much does the second test raise the coverage?' } },
          'So read it the other way round: a line that is **not** covered is certainly not tested. This is the useful information.',
          { think: { q: 'What happens if the boss demands 90 percent everywhere?', a: 'People write tests for the easy parts and without checking anything. The number rises, the safety does not.' } },
          '**A better question than "how many percent?"** Take one line that is not covered and ask: what would happen if this line were wrong? If the answer is "somebody pays twice", write a test today. If the answer is "a log text is wrong", leave it.',
          { table: { title: 'Where a test is worth most', head: ['Code', 'Worth a test?'], rows: [['Calculating prices, checking rights, dates', 'Yes, with all borders'], ['Error branches: no network, empty list', 'Yes. Nobody tries them by hand.'], ['Passing a value on to a component', 'Hardly. An integration test covers it anyway.'], ['Generated code, configuration', 'No. Exclude it openly.']] } }
        ]
      },
      {
        title: 'Test the tests: mutation',
        body: [
          '"Every line is run." Would the tests notice if one of them were wrong? This can be tried out: **break** the code on purpose and see whether a test turns red.',
          { play: { id: 'mutants', title: 'Try it: who survives?', task: 'Add the test `price(100) === 90`. Which mutant now dies?', js: "const original = 'return n >= 100 ? n * 0.9 : n;';\nconst mutants = { '>= to >': original.replace('>=', '>'), '0.9 to 1.1': original.replace('0.9', '1.1'), '100 to 101': original.replace('100', '101'), 'always n': 'return n;' };\nconst tests = [f => f(200) === 180, f => f(50) === 50];\nconst green = body => { const f = new Function('n', body); return tests.every(t => t(f)); };\nconsole.log('original green:', green(original));\nfor (const [name, body] of Object.entries(mutants)) console.log(name.padEnd(12), green(body) ? 'SURVIVED: no test notices it' : 'dead, a test is red');" } },
          'Coverage here is 100 percent, and yet two mistakes at the border 100 would slip through. A "mutant" that survives shows you exactly which test is missing.',
          'Tools such as Stryker do this automatically with hundreds of changes. It takes long, because all tests run for each mutant. So do it at night, and only for the files in which mistakes are expensive: prices, rights, dates.',
          { think: { q: 'The boss wants to know how good the tests are. Which number do you give?', a: 'Rather three facts than one number. Which important ways have a test? What share of the mutants dies in the price module? How many mistakes reached customers in the last quarter?' } }
        ]
      },
      {
        title: 'A good rule',
        body: [
          { word: ['Quality gate', 'SonarQube can stop a merge if a rule is not met.'] },
          { word: ['New code', 'The best rule looks only at what **this change** has touched, for example "at least 80 percent of the new code". Nobody has to repair ten-year-old files, and nevertheless it gets better.'] },
          { demo: 1 },
          'Three more things belong to it:',
          { list: ['The pipeline **fails** if the report is missing, instead of silently showing 0.', 'Exceptions are in the repository, so that one sees them in a review.', 'In the review one looks at the uncovered lines and asks: does it matter?'] },
          { think: { q: 'A change has 60 percent on new code. Uncovered are only log outputs. What do you do?', a: 'Talk instead of cheating. Either one accepts it this once, with a reason, or one takes such lines out generally. A test without a purpose would be the worst answer.' } }
        ]
      }
    ],
    deeper: [
      { title: 'v8 or istanbul?', body: [
        'Two ways in which Vitest measures. `v8` uses the engine and is quicker, `istanbul` changes your code for it. The results are nearly the same today. Switching does not explain a large difference.'
      ] },
      { title: 'Several reports', body: [
        '`reportPaths` takes a list with commas. SonarQube puts them together: a line counts as covered if **one** of the reports has hit it. So unit tests and browser tests can be added up.'
      ] },
      { title: 'Tests counted as code', body: [
        'If you do not enter `sonar.tests` and `sonar.test.inclusions`, the test files count as normal code without coverage and lower the number.'
      ] },
      { title: 'Mutation tests', body: [
        'Tools such as Stryker build small mistakes into the code and see whether a test turns red. That measures what coverage cannot: whether tests really check something.'
      ] }
    ],
    walk: [
      'The complete, matching settings:',
      { code: { label: 'vitest.config.js', lang: 'js', src: "import { defineConfig } from 'vitest/config';\n\nexport default defineConfig({\n  test: {\n    environment: 'jsdom',\n    coverage: {\n      provider: 'v8',\n      reporter: ['text', 'html', 'lcov'],          // lcov is for SonarQube\n      include: ['src/**/*.{js,jsx,ts,tsx}'],       // also files without a test\n      exclude: ['src/**/*.test.*', 'src/**/*.stories.*', 'src/generated/**'],\n    },\n  },\n});" } },
      { code: { label: 'sonar-project.properties', lang: 'text', src: "sonar.sources=src\nsonar.tests=src\nsonar.test.inclusions=src/**/*.test.*\nsonar.exclusions=src/generated/**\nsonar.coverage.exclusions=src/**/*.stories.*\nsonar.javascript.lcov.reportPaths=coverage/lcov.info" } },
      { lines: { title: 'What must match', lang: 'text', rows: [
        ['include / sonar.sources', 'The same source files.'],
        ['exclude / …exclusions', 'The same exceptions.'],
        ['lcov / reportPaths', 'The same file.']
      ] } },
      'And a check that prevents the silent 0:',
      { code: { label: 'pipeline', lang: 'text', src: "test:\n  script:\n    - npx vitest run --coverage\n    - test -s coverage/lcov.info          fails if the file is missing or empty\n    - grep -q \"^SF:src/\" coverage/lcov.info\n  artifacts:\n    paths: [coverage/lcov.info]\n\nscan:\n  needs: [test]\n  script:\n    - sonar-scanner -Dsonar.qualitygate.wait=true" } }
    ],
    mistakes: [
      { wrong: '"0 percent, so the tests do not run."', right: 'Mostly the report did not arrive.' },
      { wrong: '"Vitest writes lcov by itself."', right: 'It has to be in the list of reporters.' },
      { wrong: 'Comparing "Coverage" with "Lines".', right: 'SonarQube mixes lines and branches.' },
      { wrong: 'Leaving files without tests out of the count.', right: 'Set `coverage.include`.' },
      { wrong: 'A high target for everything.', right: 'A rule for new code.' }
    ],
    say: [
      'First I separate two cases. 0 percent means the report did not arrive. Another number means that something different was counted.',
      'For 0 percent I check: is lcov written, is it handed on to the scan job, is the setting right, do the paths fit?',
      'If the numbers differ: Vitest counts only loaded files, SonarQube all of them, and it mixes lines and branches. I can recalculate it from lcov.info.',
      'For the rule I take new code. And I say openly that coverage shows what is **not** tested, not what is well tested.'
    ],
    follow: [
      ['Which value do you find sensible?', 'About 80 percent on new code. More important than the number is that somebody looks at the uncovered lines.'],
      ['How do you keep the list of exceptions from growing?', 'It is in the repository, and each new entry needs a reason in the review.'],
      ['Do browser tests count, too?', 'One can measure them and add them up. I rather keep them separate: they run through a lot of code and check little of it.'],
      ['What if the team only writes tests for the number?', 'Then I would talk about mistakes from the last weeks: which test would have found them? That is what one writes.'],
      ['How does coverage work technically?', 'Either the code is rewritten and gets counters before each statement (istanbul), or the engine counts itself (v8). In the end, both say which places have run.'],
      ['How do you find out whether tests are any good?', 'I break the code on purpose, by hand or with a mutation tool, and see whether something turns red.']
    ],
    quiz: [
      ['Does SonarQube run your tests?', 'No. It reads the report.'],
      ['What does 0 percent mostly mean?', 'The report did not arrive.'],
      ['Which reporter does Vitest need?', '`lcov`'],
      ['What does Vitest leave out by default?', 'Files that no test has loaded.'],
      ['What does SonarQube calculate?', 'Covered lines plus branches, divided by all lines plus branches.'],
      ['What does a covered line prove?', 'Only that it was run.'],
      ['A mutant survives. What does that mean?', 'The code was changed and no test noticed it. So a test is missing there.']
    ],
    takeaways: [
      'SonarQube only reads a file.',
      '0 percent: follow the way of the file.',
      'Another number: same files, same formula?',
      'Coverage shows what is not tested.',
      'The rule applies to new code.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 190', title: 'The way of the report',
        desc: 'Vitest writes lcov.info, artefact to the scan job, scanner reads with source code, SonarQube.',
        caption: 'If one arrow is missing, SonarQube shows 0 percent, without an error.',
        svg: `${B(6, 14, 96, 50, 'f-blue', 'Vitest', 'runs tests')}${A('M102 39 H124')}${B(128, 14, 104, 50, 'f-yellow', 'lcov.info', 'reporter')}${A('M232 39 H254')}${B(258, 14, 96, 50, 'f-yellow', 'artefact', 'next job')}${A('M306 64 V108')}${B(258, 112, 96, 50, 'f-blue', 'scanner', 'fits paths')}${A('M258 137 H236')}${B(122, 112, 110, 50, 'f-green', 'SonarQube', 'calculates')}`
      }
    ],
    steppers: [
      {
        id: 'num', viewBox: '0 0 360 170', title: 'From 86 to 61',
        desc: 'Loaded files, lines: 19 of 22, 86 percent. All files, lines: 19 of 29, 66 percent. With branches: 32 of 52, 62 percent.',
        svg: frames([['19 of 22', 86, 'Vitest: only files that a test has loaded, only lines.'], ['19 of 29', 66, 'Now with the file nobody has tested. The same 19 hits, but more below the line.'], ['32 of 52', 62, 'SonarQube also adds the branches: 13 of 23. The result lies between the two.']].map(([s, p, t]) => [t, `${T(180, 44, s, 'd-bold d-mid')}<rect class="f-grey" x="30" y="62" width="300" height="34" rx="6"/><rect class="f-blue" x="30" y="62" width="${3 * p}" height="34" rx="6"/>${T(180, 128, p + ' percent', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Why is it 0?',
        intro: 'Tick what is in order.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wz"> lcov is in the reporters</label><label><input type="checkbox" class="wz"> handed on to the scan job</label><label><input type="checkbox" class="wz"> reportPaths is set correctly</label><label><input type="checkbox" class="wz"> the paths fit</label></div><div class="demo-stage"><b class="wz-o"></b></div><p class="demo-readout wz-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), X = [...root.querySelectorAll('.wz')]; const M = ['No lcov.info is written. Vitest does not do it by itself.', 'The file was made and then thrown away together with the job.', 'The scanner does not know where to look.', 'The file is read, but none of its paths belongs to a known file.'];
          function draw() { const i = X.findIndex(x => !x.checked); G.put($('.wz-o'), 'SonarQube: ' + (i < 0 ? '61.5 %' : '0 %')); G.put($('.wz-r'), i < 0 ? 'The report arrives. From here on it is about what is counted.' : M[i]); }
          for (const x of X) x.addEventListener('change', draw); draw();
        },
        read: 'Three of four are not enough. That is why one checks them in order.'
      },
      {
        title: 'Which rule stops what?',
        intro: 'An old project with 40 percent. Someone changes 50 lines.',
        markup: `<div class="demo-controls"><label>Covered of the new lines (percent) <input type="range" class="qg-n" min="0" max="100" step="10" value="50"></label><label>Rule <select class="qg-r"><option value="0">whole project at least 80</option><option value="1">whole project not worse than before</option><option value="2">new code at least 80</option></select></label></div><div class="demo-stage"><b class="qg-o"></b></div><p class="demo-readout qg-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.qg-n').value, r = +$('.qg-r').value; const ok = r === 0 ? false : r === 1 ? n >= 40 : n >= 80; G.put($('.qg-o'), ok ? 'may be merged' : 'stopped'); G.put($('.qg-t'), r === 0 ? 'Stopped, however good the change is. After a week somebody will switch the rule off.' : r === 1 ? 'From 40 percent on everything passes. The project never gets better.' : n >= 80 ? 'The new code is good. The old may stay as it is.' : 'The new code has too few tests. This can be repaired in this change.'); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'Only the third rule can be met today, and nevertheless makes the project better.'
      }
    ],
    prereqs: [['vitest-async-mocking', 'testing async code with Vitest'], ['playwright-gitlab-ci', 'jobs and artefacts in a pipeline'], ['vite-dev-works-build-breaks', 'differences in the build that tests should find']],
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
      ['LCOV file format (geninfo)', 'https://manpages.debian.org/trixie/lcov/geninfo.1.en.html']
    ],
    portal: {
      good: ['SonarQube runs no tests, it reads `lcov.info`. 0% means nothing arrived: `lcov` missing in the reporters, no artefact between jobs, wrong `sonar.javascript.lcov.reportPaths`, or `SF:` paths that do not fit.', 'Another number means another denominator: Vitest counts only loaded files unless `coverage.include` is set, and SonarQube calculates (covered lines + branches) / (all lines + branches). Gate on new code; a covered line was run, not checked.'],
      code: { lang: 'js', tags: ['testing', 'vitest', 'sonarqube', 'ci'], src: "// vitest.config.js\ncoverage: {\n  provider: 'v8',\n  reporter: ['text', 'html', 'lcov'],            // lcov is not among the defaults\n  include: ['src/**/*.{js,jsx,ts,tsx}'],         // also files without a test\n  exclude: ['src/**/*.test.*', 'src/generated/**'],\n}\n// recalculate SonarQube's number from lcov.info\nconst sum = key => [...lcov.matchAll(new RegExp(`^${key}:(\\\\d+)`, 'gm'))].reduce((s, m) => s + Number(m[1]), 0);\nconst coverage = (sum('LH') + sum('BRH')) / (sum('LF') + sum('BRF')) * 100;" }
    }
  });
})();
