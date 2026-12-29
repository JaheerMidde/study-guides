(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('lighthouse-ci-pipeline', {
    schema: 3,
    id: 'lighthouse-ci-pipeline',
    track: 'react',
    order: 37,
    level: 'Hard',
    title: 'Build a Lighthouse CI pipeline engineers trust instead of ignoring',
    concepts: ['performance', 'lighthouse', 'ci', 'core-web-vitals', 'testing'],
    verified: '2026-12-29',
    goal: 'After this guide you can build an automatic speed check that is red only if something really has become slower.',
    ask: ['Is there already a check, and does anybody believe it?', 'Which three to five pages matter most?', 'Do you already have numbers from real visitors?', 'Who takes care of it when it is red?'],
    plain: 'The pipeline measures the speed of the page on every change. But it is red at random: yesterday 91 points, today 84, with the same code. So everybody presses "Retry" until it is green. How do you make a check that people trust?',
    start: {
      know: 'You know the three numbers LCP, CLS and INP, and that a pipeline runs checks on each change.',
      need: 'A measurement always varies. First make the variation **small**, then set the limit so that it only reacts to **real** changes. And do not check the overall score but single numbers.'
    },
    words: [
      ['Lighthouse', 'A tool that loads a page and measures it.'], ['Lighthouse CI', 'Runs Lighthouse in the pipeline and checks limits.'], ['Lab data', 'Measured by a machine, always under the same conditions.'], ['Field data', 'Measured with real visitors.'], ['Noise', 'Variation without a reason in the code.'], ['Median', 'The middle one of several values.'], ['Assertion', 'A rule: this value must not be above that limit.'], ['TBT', 'How long the page was blocked while loading.'], ['Budget', 'The agreed limit.'], ['False alarm', 'Red although nothing is broken.']
    ],
    big: [
      { figure: 'noise' },
      { ordered: ['Why nobody believes the check.', 'Remove the noise at its source.', 'Measure five times, take the middle.', 'Single numbers and not the score.', 'Compare with main.', 'First warn, then stop. And ask real visitors.'] }
    ],
    lesson: [
      {
        title: 'Why nobody believes it',
        body: [
          { word: ['False alarm', 'If a check is red nine times without a reason, people click away the tenth time, too. And that one was real.'] },
          'So first count how things stand:',
          { play: { id: 'trust', title: 'Try it: how often was it a false alarm?', js: "// result of the first run, and after \"Retry\" without a change\nconst runs = [\n  ['red', 'green'], ['green'], ['red', 'red', 'green'], ['green'], ['red', 'red', 'red'], ['red', 'green'], ['green'],\n];\nconst red = runs.filter(r => r[0] === 'red');\nconst falseAlarm = red.filter(r => r.at(-1) === 'green');\n\nconsole.log('red at first:', red.length);\nconsole.log('of these for no reason:', falseAlarm.length, '=', Math.round(100 * falseAlarm.length / red.length) + ' %');", task: 'From which percentage on would you yourself stop looking?' } },
          'If it is most of them: set the check to **warn** at once. A check that everybody clicks away does more harm than none, because it teaches people to ignore red.',
          { think: { q: 'Would it not be easier simply to raise the limit until it is green?', a: 'Then it no longer finds anything. The problem is not the limit but the variation.' } }
        ]
      },
      {
        title: 'Remove the noise',
        body: [
          { word: ['Lighthouse', 'Loads your page in a real browser, slowed down like a middling phone, and measures.'] },
          { word: ['Noise', 'The same code gives different values. The reasons lie in the page and in the machine, and most of them can be removed:'] },
          { table: { title: 'Reason and remedy', head: ['Reason', 'Remedy'], rows: [
            ['development version', '`next build` and `next start`'],
            ['changing data, random banners', 'fixed test data'],
            ['third-party scripts (ads, chat)', 'block them, measure them separately'],
            ['first request to a cold server', 'open each page once before'],
            ['several measurements at once', 'one after the other']
          ] } },
          { word: ['Lab data', 'What you get this way are lab data: not how real people experience it, but **comparable**. That is exactly what you need here.'] },
          { think: { q: 'Why not measure the preview address in the network rather than `localhost`?', a: 'There, network and other servers vary along with it. For the question "was it this change?" `localhost` is calmer. The preview can be measured once every night in addition.' } }
        ]
      },
      {
        title: 'Five times, and the middle',
        body: [
          { word: ['Median', 'Sort the values and take the middle one. A single outlier then has no influence:'] },
          { play: { id: 'median', title: 'Try it: which value counts?', js: "const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];\nconst average = list => Math.round(list.reduce((a, b) => a + b) / list.length);\n\nconst before = [2310, 2280, 2350, 4100, 2300];       // one outlier\nconst slower = [2900, 2870, 2950, 2240, 2910];       // really slower, one lucky run\n\nfor (const [name, list] of Object.entries({ before, slower })) {\n  console.log(name, '| best', Math.min(...list), '| average', average(list), '| median', median(list));\n}", task: 'The limit is 2500. Which of the three values judges both cases correctly?' } },
          { word: ['Lighthouse CI', 'Does this for you: start the server, measure several times, check the limits. But beware of a trap: by default the **best** run counts. You must ask for the median:'] },
          { lines: { title: 'lighthouserc.js', lang: 'js', rows: [
            ['const median = (level, max) => [level, { maxNumericValue: max, aggregationMethod: \'median\' }];', 'A small helper. It builds a rule: how strict, how much is allowed, and "take the middle value".'],
            ['module.exports = {', 'The configuration for the tool.'],
            ['  ci: {', 'All settings of the tool go under `ci`.'],
            ['    collect: {', 'First part: measuring.'],
            ['      startServerCommand: \'npm start\',', 'Start the finished app.'],
            ['      url: [\'http://localhost:3000/\', \'http://localhost:3000/products/7\'],', 'Measure these two pages.'],
            ['      numberOfRuns: 5,', 'Measure each page five times, because single measurements vary.'],
            ['    },', ''],
            ['    assert: {', 'Second part: judging.'],
            ['      assertions: {', 'The list of limits.'],
            ['        \'largest-contentful-paint\': median(\'error\', 2500),', 'The largest element may take 2.5 seconds. Above this the pipeline becomes red.'],
            ['        \'cumulative-layout-shift\': median(\'error\', 0.1),', 'The sum of the jumps may be 0.1.'],
            ['        \'total-blocking-time\': median(\'warn\', 300),', '`warn` only gives a warning. This value varies too much for a hard limit.'],
            ['        \'resource-summary:script:size\': [\'error\', { maxNumericValue: 180_000 }],', 'At most 180 kB of JavaScript. The size does not vary, so it needs no middle value.'],
            ['      },', ''],
            ['    },', ''],
            ['  },', ''],
            ['};', '']
          ] } },
          { think: { q: 'Would 15 runs be even better?', a: 'A little, but the pipeline then takes three times as long. If the page itself varies, more runs do not help either. Clean up first.' } }
        ]
      },
      {
        title: 'Single numbers, not the score',
        body: [
          'The score from 0 to 100 is a mixture of five numbers. That makes it bad for a check:',
          { list: ['One number gets worse, another better: the score stays the same.', 'It does not say **what** has become worse.', 'With a new version of Lighthouse the mixture changes.'] },
          { word: ['Assertion', 'So one rule for each number. If it is red, everybody knows where to look.'] },
          { word: ['Budget', 'The most reliable rules are those about **size**: the kilobytes of scripts and pictures do not vary at all. If a package adds 90 KB, this is certain.'] },
          { word: ['TBT', 'For how long long tasks blocked the page while loading. It varies strongly, so it only warns.'] },
          { demo: 0 },
          { think: { q: 'Which of the rules may be the strictest?', a: 'The sizes. They have no noise, so there is no false alarm.' } }
        ]
      },
      {
        title: 'How is the score calculated?',
        body: [
          'You should be able to explain why the score is bad for a check. It is a **weighted average** of five parts. Each value is first turned into points from 0 to 100, and then multiplied by its weight:',
          { play: { id: 'score', title: 'Try it: the score with its weights', task: 'Raise `cls` to 0.25 and lower `tbt` to 0. What happens to the score?', js: "const weights = { fcp: 10, speedIndex: 10, lcp: 25, tbt: 30, cls: 25 };        // Lighthouse 10 and later\n\n// simplified: full points up to \"good\", none from \"bad\" on, a straight line in between\nconst limits = { fcp: [1800, 3000], speedIndex: [3400, 5800], lcp: [2500, 4000], tbt: [200, 600], cls: [0.1, 0.25] };\nconst points = (name, v) => { const [good, bad] = limits[name]; return Math.round(100 * Math.min(1, Math.max(0, (bad - v) / (bad - good)))); };\n\nfunction score(page) {\n  let sum = 0;\n  for (const name in weights) { const p = points(name, page[name]); sum += p * weights[name] / 100; }\n  return Math.round(sum);\n}\nconsole.log('before:', score({ fcp: 1500, speedIndex: 3000, lcp: 2400, tbt: 500, cls: 0.02 }));\nconsole.log('after: ', score({ fcp: 1500, speedIndex: 3000, lcp: 3400, tbt: 250, cls: 0.02 }));" } },
          'The LCP has become a whole second worse, and the score has hardly moved, because the TBT got better at the same time. A check on the score would stay green.',
          'And INP is missing completely. TBT stands in for it, because nobody clicks in the lab. So a score of 100 does not mean that the page reacts quickly to real people.',
          { think: { q: 'Your boss wants "all pages over 90". What do you suggest?', a: 'Keep the score as a number for reports. For the check, use limits for LCP, CLS and the size of the scripts, and for people the 75th percentile of real visits.' } }
        ]
      },
      {
        title: 'Compare with main',
        body: [
          'A fixed limit has a gap. If the page is at 1900 and the limit is 2500, then one change may make it 500 ms slower without anybody noticing.',
          'So measure **twice in the same job**: once `main`, once the change. Same machine, same minute:',
          { play: { id: 'compare', title: 'Try it: was it this change?', js: "const median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];\nconst spread = list => Math.max(...list) - Math.min(...list);\n\nfunction judge(main, change) {\n  const difference = median(change) - median(main);\n  const noise = Math.max(spread(main), spread(change)) / 2;\n  if (difference > Math.max(100, noise)) return 'slower by ' + difference + ' ms';\n  return 'no clear difference (' + difference + ' ms, noise about ' + noise + ')';\n}\n\nconsole.log(judge([1900, 1880, 1950, 1910, 1890], [1930, 1900, 1870, 1960, 1920]));\nconsole.log(judge([1900, 1880, 1950, 1910, 1890], [2310, 2290, 2350, 2280, 2330]));", task: 'What does the function say if the values of the change vary by 900 ms?' } },
          'Do not take saved numbers from last week. Then you would also be comparing two machines.',
          { stepper: 'job' },
          { think: { q: 'Why does the function look at the noise?', a: 'A difference that is smaller than the usual variation proves nothing. So the check stays silent, instead of crying wolf.' } }
        ]
      },
      {
        title: 'Warn first, and ask real visitors',
        body: [
          'A new rule begins as a **warning**. Only when it has had no false alarm for two weeks may it stop a merge. And each rule has an owner, a person or a team that is asked.',
          'There must also be an orderly exception: a label "accept slower" with a reason and a date. Otherwise people will look for a back door.',
          { word: ['Field data', 'And now the most important limit: in the lab nobody clicks. So there is **no INP** there, and no old phones, and no slow networks in trains. That is only shown by real visitors.'] },
          { lines: { title: 'Who finds what?', lang: 'text', rows: [
            ['Lab, before the merge', 'Page has become heavier, picture forgotten, layout jumps.'],
            ['Field, after the release', 'Clicks react slowly, one country is slow, a third-party script gets worse.']
          ] } },
          'Whatever the field finds and the lab could have found becomes a new rule. In this way the check gets better by and by.',
          { demo: 1 },
          { think: { q: 'The lab says 1.8 s, real visitors have 3.4 s. Who is right?', a: 'Both. The real ones have slower devices and networks. The lab says whether **your change** made it worse, the field says how good it **is**.' } }
        ]
      },
      {
        title: 'What should the message say?',
        body: [
          'Whether people trust a check is decided in the second in which it turns red. Compare two messages:',
          { table: { title: 'The same mistake, two messages', head: ['Bad', 'Good'], rows: [
            ['`Performance check failed (exit code 1)`', '"LCP of `/products` is 640 ms slower than main"'],
            ['no cause', '"New: `chart.js`, 92 KB, loaded at the start"'],
            ['no way on', '"Load it later, or ask Priya for an exception"']
          ] } },
          'A good message contains four things: **what** became worse, **by how much**, **compared with what**, and **what you can do**. Write it as a comment in the pull request, and always renew the same comment. Ten comments nobody reads.',
          { code: { label: 'a comment that helps', lang: 'text', src: "Speed: 1 of 4 pages is slower than main\n\npage         number   main     here     allowed\n/products    LCP      1,910    2,550    +200     slower\n/products    scripts  148 KB   240 KB   +10 KB   heavier: chart.js (+92 KB)\n\nReport with pictures: open\nThis is a warning until 15 January." } },
          'Add the link to the complete report. There you see the time line and can compare both runs. Without it, each developer must first reproduce the problem.',
          { think: { q: 'The check is green. Should it write a comment too?', a: 'No, a green tick is enough. Comments are for things to do. Anyone who gets one every time soon stops reading.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Pages behind a sign-in', body: [
        'Lighthouse CI can run a small Puppeteer script before measuring that signs in with a test account. Or you measure in Playwright with `startFlow`.'
      ] },
      { title: 'Can you measure INP in the lab?', body: [
        'If you click yourself by script: Lighthouse has the mode "timespan" for this. It is worth it for one or two important clicks, such as opening the filter.'
      ] },
      { title: 'How do you find the first limits?', body: [
        'Measure main twenty times. Take the median plus the usual variation. So it is green today, and becomes red if it gets worse. Tighten it later.'
      ] },
      { title: 'Does it have to run on every change?', body: [
        'Only if something changed that visitors see. A change in the README needs no measurement. That saves minutes and patience.'
      ] }
    ],
    walk: [
      'The whole job:',
      { code: { label: '.github/workflows/speed.yml', lang: 'yaml', src: "name: speed\non: pull_request\njobs:\n  lighthouse:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v5\n        with: { fetch-depth: 0 }\n      - uses: actions/setup-node@v5\n        with: { node-version: 24, cache: npm }\n\n      - name: measure main\n        run: |\n          git checkout ${{ github.event.pull_request.base.sha }}\n          npm ci && npm run build\n          npx lhci collect && mv .lighthouseci main-results\n\n      - name: measure the change\n        run: |\n          git checkout ${{ github.event.pull_request.head.sha }}\n          npm ci && npm run build\n          npx lhci collect\n\n      - run: node scripts/compare.js main-results .lighthouseci   # difference to main\n      - run: npx lhci assert                                       # fixed limits" } },
      { code: { label: 'scripts/compare.js', lang: 'js', src: "import { readdirSync, readFileSync } from 'node:fs';\n\nconst RULES = { 'largest-contentful-paint': 200, 'total-blocking-time': 150 };     // allowed difference in ms\nconst median = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];\n\nfunction read(folder) {\n  const result = {};\n  for (const file of readdirSync(folder).filter(f => /^lhr-.*\\.json$/.test(f))) {\n    const report = JSON.parse(readFileSync(folder + '/' + file, 'utf8'));\n    const path = new URL(report.finalDisplayedUrl).pathname;\n    for (const id of Object.keys(RULES)) ((result[path] ??= {})[id] ??= []).push(report.audits[id].numericValue);\n  }\n  return result;\n}\n\nconst [main, change] = process.argv.slice(2).map(read);\nfor (const [path, numbers] of Object.entries(change)) {\n  for (const [id, allowed] of Object.entries(RULES)) {\n    if (!main[path]) continue;                                     // a new page\n    const more = Math.round(median(numbers[id]) - median(main[path][id]));\n    console.log(path, id, more > allowed ? 'SLOWER by ' + more + ' ms' : 'fine (' + more + ' ms)');\n    if (more > allowed) process.exitCode = 1;\n  }\n}" } },
      { lines: { title: 'What makes it trustworthy?', lang: 'text', rows: [
        ['both on the same machine', 'The speed of the machine drops out.'],
        ['median of five', 'One outlier does no harm.'],
        ['allowed difference', 'Is larger than the usual noise.'],
        ['the message', 'Names page, number and difference. So you know at once what to look for.']
      ] } }
    ],
    mistakes: [
      { wrong: '"It varies, so 15 runs."', right: 'First make the page and the machine calm.' },
      { wrong: '"`numberOfRuns: 5`, so the median counts."', right: 'By default the best one counts. Set `aggregationMethod`.' },
      { wrong: 'Checking the score.', right: 'LCP, CLS and sizes one by one.' },
      { wrong: 'Comparing with numbers from last week.', right: 'Measure main again in the same job.' },
      { wrong: '"TBT is green, so clicks react quickly."', right: 'Only INP from real visitors shows that.' },
      { wrong: 'A check on the score of Lighthouse.', right: 'Check single numbers. You can get worse while another gets better, and the score stays.' }
    ],
    say: [
      'I begin with trust: how many red runs became green without a change? If it is most of them, I set the check to warn first.',
      'Then I remove the noise: production build, fixed data, no third-party scripts, warm server. What is left I smooth with the median of five runs.',
      'I check single numbers. Sizes have no noise, so they may stop a merge. TBT only warns. In addition I measure main in the same job.',
      'And I say what the lab cannot do: there is no INP. For that I collect values from real visitors, and what they find becomes a new rule.'
    ],
    follow: [
      ['Someone has an urgent repair, and the check is red. What now?', 'There is a label for an exception, with a reason and a date. The merge goes through, and a ticket is made automatically. Without this orderly way people switch the check off.'],
      ['How long may the job take?', 'Under ten minutes, in parallel with the tests. If it takes longer: fewer pages, and only if visible files changed.'],
      ['How do you know that the check still works?', 'I build in a huge picture on purpose from time to time. If it stays green, it is broken.'],
      ['Which pages do you choose?', 'Those with the most visitors and those where money is earned: home, list, product, cart. One of each kind, not all.'],
      ['What does the Lighthouse score consist of?', 'Of FCP, Speed Index, LCP, TBT and CLS with fixed weights, TBT and then LCP and CLS the most. INP is not in it, because nobody clicks in the lab.']
    ],
    quiz: [
      ['Why does the same code give different values?', 'Noise from the page, the data and the machine.'],
      ['Which run does Lighthouse CI use by default?', 'The best one.'],
      ['Why not check the score?', 'It is a mixture and does not say what got worse.'],
      ['Which rule has no noise?', 'The size of files.'],
      ['Why measure main in the same job?', 'Otherwise you compare two machines.'],
      ['What is missing in the lab?', 'INP, because nobody clicks.'],
      ['Which number in the lab stands in for INP?', 'TBT, the total blocking time.']
    ],
    takeaways: [
      'A check lives from trust.',
      'First calm, then median, then limit.',
      'Single numbers and sizes, not the score.',
      'Compare with main on the same machine.',
      'Lab for changes, field for the truth.'
    ],
    figures: [
      {
        id: 'noise', viewBox: '0 0 360 190', title: 'Large noise, small noise',
        desc: 'Left: values scatter over the limit, sometimes red without reason. Right: values close together, limit reacts only to a real change.',
        caption: 'Each dot is a measurement. Only on the right does a red dot mean something.',
        svg: `${T(86, 16, 'before', 'd-dim d-small d-mid')}${T(272, 16, 'after', 'd-dim d-small d-mid')}${L('M8 80 H168')}${L('M192 80 H352')}${T(8, 74, 'limit', 'd-dim d-small')}${T(192, 74, 'limit', 'd-dim d-small')}${[[60, 120], [78, 56], [96, 140], [114, 98], [132, 44], [150, 110]].map(([x, y]) => `<circle class="${y < 80 ? 'f-red' : 'f-green'}" cx="${x}" cy="${y}" r="6"/>`).join('')}${[[232, 124], [250, 130], [268, 122], [286, 128], [304, 52], [322, 48]].map(([x, y]) => `<circle class="${y < 80 ? 'f-red' : 'f-green'}" cx="${x}" cy="${y}" r="6"/>`).join('')}${T(86, 176, 'same code, red at random', 'd-dim d-small d-mid')}${T(272, 176, 'red: really slower', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'job', viewBox: '0 0 360 150', title: 'The job, step by step',
        desc: 'main five times, change five times, compare medians.',
        svg: frames([['main', 'build and warm up', 'Check out main, build it, open each page once.'], ['5 x main', 'median 1900', 'Measure five times, take the middle one.'], ['5 x change', 'median 2310', 'The same with the change, on the same machine.'], ['compare', '+410 ms, allowed 200', 'The difference is larger than allowed: red, with page and number.']].map(([a, b, t], i) => [t, `${B(80, 24, 200, 66, i === 3 ? 'f-red' : 'f-blue', a, b)}${[0, 1, 2, 3].map(k => `<circle class="${k <= i ? 'f-blue' : 'f-grey'}" cx="${150 + k * 20}" cy="116" r="5"/>`).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'How often is it red for no reason?',
        intro: 'The page needs 2300 ms, the limit is 2500. A hundred pipelines with unchanged code.',
        markup: `<div class="demo-controls"><label>Noise (ms) <input type="range" class="nr-n" min="20" max="600" step="20" value="400"></label><label>Runs <select class="nr-r"><option>1</option><option>3</option><option>5</option><option>9</option></select></label></div><div class="demo-stage"><b class="nr-o"></b></div><p class="demo-readout nr-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.nr-n').value, r = +$('.nr-r').value; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const val = () => 2300 + (rnd() + rnd() + rnd() - 1.5) / 1.5 * n; let bad = 0; for (let i = 0; i < 1000; i++) { const v = Array.from({ length: r }, val).sort((a, b) => a - b); if (v[(r - 1) / 2] > 2500) bad++; } const p = Math.round(bad / 10); G.put($('.nr-o'), p + ' of 100 red'); G.put($('.nr-t'), 'Values between ' + (2300 - n) + ' and ' + (2300 + n) + ', median of ' + r + '. ' + (p > 5 ? 'Nobody will believe this check.' : p > 0 ? 'Bearable.' : 'Red now means something.')); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'Compare: nine runs with much noise, or one run with little noise. Cleaning up beats repeating.'
      },
      {
        title: 'Lab or field?',
        intro: 'Who would find this problem?',
        markup: `<div class="demo-stage"><b class="lf-q"></b></div><div class="demo-controls"><button type="button" data-a="0">The lab, before the merge</button><button type="button" data-a="1">Only the field</button><button type="button" class="lf-n">Next</button></div><p class="demo-readout lf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The main picture suddenly has 4 MB', 0, 'The rule for the size of pictures finds it for certain.'], ['A click on the filter takes half a second', 1, 'Nobody clicks in the lab.'], ['A new package makes the JavaScript 90 KB larger', 0, 'Sizes have no noise.'], ['In one country the page is slow', 1, 'The lab is in one place only.'], ['The heading jumps while loading', 0, 'CLS while loading is visible in the lab.'], ['After an hour of use everything becomes sluggish', 1, 'The lab loads the page and stops.']]; let at = 0;
          function draw() { G.put($('.lf-q'), Q[at][0]); G.put($('.lf-r'), 'Problem ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.lf-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Only the field. ' : 'The lab. ')) + w); });
          $('.lf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'You need both. The lab prevents, the field discovers.'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what LCP, INP and CLS measure'], ['lcp-38s-nextjs-pdp', 'how a large picture makes a page slow'], ['tame-third-party-scripts', 'why third-party scripts make numbers jump']],
    related: ['core-web-vitals-lcp-inp-cls', 'lcp-38s-nextjs-pdp', 'cls-regression-nextjs-catalog', 'inp-5000-filter-optimization', 'tame-third-party-scripts'],
    staff: [
      'Watch the share of false alarms as a number of its own, with a target.',
      'Look at a line over time, because many small changes stay below every limit.',
      'Keep the job short: one page per template, sizes first, and the long list at night.',
      'Pin the tool, and raise its version in a pull request of its own.'
    ],
    sources: [
      ['Lighthouse CI: Configuration', 'https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md'],
      ['Lighthouse: Score Variability', 'https://github.com/GoogleChrome/lighthouse/blob/main/docs/variability.md'],
      ['Chrome for Developers: Lighthouse performance scoring', 'https://developer.chrome.com/docs/lighthouse/performance/performance-scoring'],
      ['web-vitals: the library for field data', 'https://github.com/GoogleChrome/web-vitals']
    ],
    portal: {
      good: ['A check lives from trust. Remove noise at its source (production build, fixed data, warm server, no third-party scripts, one run at a time), then use the median of five runs. Lighthouse CI takes the best run unless `aggregationMethod` is set.', 'Rules for single numbers and sizes, not for the score. Measure main in the same job and allow a difference larger than the noise. New rules warn first. The lab has no INP, so also collect values from real visitors.'],
      code: { lang: 'js', tags: ['performance', 'lighthouse', 'ci'], src: "const median = (level, max) => [level, { maxNumericValue: max, aggregationMethod: 'median' }];\nmodule.exports = { ci: {\n  collect: { startServerCommand: 'npm start', url: ['http://localhost:3000/'], numberOfRuns: 5 },\n  assert: { assertions: {\n    'largest-contentful-paint': median('error', 2500),\n    'cumulative-layout-shift': median('error', 0.1),\n    'total-blocking-time': median('warn', 300),                          // much noise: only warns\n    'resource-summary:script:size': ['error', { maxNumericValue: 180_000 }],   // no noise at all\n  } },\n} };" }
    }
  });
})();
