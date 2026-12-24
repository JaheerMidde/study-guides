(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const ms = n => n.toLocaleString('en-GB') + ' ms';
  // A bar that starts at x and is drawn to scale, with its text inside at the left.
  const bar = (x, y, w, h, c, s) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>${T(x + 10, y + h / 2 + 5, s)}`;
  // One stepper frame: main on the left, the measurement in the middle, the branch of Ines on the right.
  const fr = (time, main, mid, branch, note, k = 'd-dim', arrows = '') => `${T(360, 20, time, 'd-dim d-mid')}${T(105, 44, 'main', 'd-bold d-mid')}${T(360, 44, 'the check', 'd-bold d-mid')}${T(615, 44, 'the branch of Ines', 'd-bold d-mid')}
    ${B(12, 56, 186, 92, main[0], ...main[1])}${B(262, 56, 196, 92, mid[0], ...mid[1])}${B(522, 56, 186, 92, branch[0], ...branch[1])}${arrows}${T(360, 184, note, k + ' d-mid')}`;

  registerGuide('lighthouse-ci-pipeline', {
    schema: 2,
    id: 'lighthouse-ci-pipeline', track: 'react', order: 37, level: 'Hard',
    title: 'Build a Lighthouse CI pipeline engineers trust instead of ignoring',
    concepts: ['performance', 'lighthouse', 'ci', 'core-web-vitals', 'testing'],
    verified: '2026-12-24',
    goal: 'A website for concert tickets has a speed check on every pull request. In four weeks it was red 40 times. 34 times somebody clicked "run again", and it turned green without any change. Since then nobody reads it. By the end of this guide you will be able to explain where the noise comes from, set up a check whose red means something, compare a change with the main branch, and say what this check can never tell you.',
    question: ['Build a Lighthouse CI pipeline engineers trust instead of ignoring.'],
    ask: [
      'Why does the **same commit** get different numbers, and what do you do about it?',
      'What do you let the build **fail** on, and what is only a warning?',
      'How do you find out whether **this change** has made the page slower?',
      'Why is there **no INP** in the report, and where do you get it from?'
    ],
    plain: 'A robot measures how fast the page is before each release. It cries wolf so often that nobody listens any more. How do you build it so that people stop when it calls?',
    expects: [
      'That you treat **trust** as the goal, and not strict limits.',
      'That you remove the **causes** of the noise first, and only then take the median.',
      'That you check **single numbers and sizes**, and not the total score.',
      'That you compare with **main on the same machine**, in the same job.',
      'That you say clearly that a lab run **cannot replace real visitors**.'
    ],
    words: [
      ['Lighthouse', 'A tool from Google that loads a page in Chrome and measures it under fixed conditions.'],
      ['CI', 'Continuous integration: a server that builds and tests every change automatically.'],
      ['Lighthouse CI', 'A tool around Lighthouse. It runs it several times, checks limits, and stores the reports.'],
      ['Lab data', 'Measured by a machine that loads the page alone, always in the same way.'],
      ['Field data', 'Measured in the browsers of real visitors.'],
      ['LCP', 'Largest Contentful Paint: when the largest picture or text in the visible area appears.'],
      ['CLS', 'Cumulative Layout Shift: how much the content jumps while loading.'],
      ['TBT', 'Total Blocking Time: how long the page was too busy during loading to react to a click.'],
      ['INP', 'Interaction to Next Paint: how long the page takes to show a reaction to a click or a key.'],
      ['Median', 'The value in the middle, after sorting. Half are below it and half above.'],
      ['Assertion', 'A rule with a limit. If the value is over the limit, it warns or fails.'],
      ['Budget', 'An agreed upper limit, for example 300 KB of pictures per page.'],
      ['False alarm', 'The check is red although the change is fine.'],
      ['Regression', 'Something has become worse through a change.']
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what LCP, INP and CLS measure'], ['lcp-38s-nextjs-pdp', 'how a large picture makes a page slow'], ['tame-third-party-scripts', 'why foreign scripts make numbers jump']],
    analogy: {
      title: 'the smoke alarm above the toaster',
      paras: [
        'In a flat, the smoke alarm hangs right above the toaster. It goes off nearly every morning. In the first week everybody runs into the kitchen. In the third week somebody waves a towel at it, without getting up properly. In the fifth week the battery lies in the drawer. The alarm was never broken. It hung in the **wrong place**.',
        'Your check is this alarm, and "run again" is the towel. A stricter alarm does not help here. You hang it where there is no toast, you let it wait for a second look before it rings, and you agree who gets up. And even a perfect alarm in the kitchen does not tell you what the people in the bedroom are breathing. For that you need a second one, and this is the field data.'
      ]
    },
    figures: [
      {
        id: 'runs', viewBox: '0 0 720 250', title: 'Five runs of the same commit',
        desc: 'Five bars for the LCP of the concert page, drawn to scale. Runs 1, 2, 4 and 5 took between 2,020 and 2,040 milliseconds. Run 3 took 3,310 milliseconds, because another job was busy on the same machine. The limit is at 2,500 milliseconds. The median is 2,030 milliseconds and lies below it.',
        caption: 'With a single run, it is **luck** whether this commit is green. With the median of five, one bad run does no harm.',
        svg: `${T(470, 18, 'limit 2,500 ms', 'd-warn d-mid')}
          ${[2030, 2020, 3310, 2040, 2030].map((v, i) => { const y = 32 + i * 34; return `${T(12, y + 18, 'run ' + (i + 1), 'd-bold')}${bar(120, y, v * 0.14, 26, v > 2500 ? 'f-red' : 'f-green', ms(v))}`; }).join('')}
          <path class="d-line d-dash" d="M470 26 V204"/>${T(594, 118, 'busy neighbour', S)}
          ${T(12, 234, 'median', 'd-bold')}${T(120, 234, '2,030 ms: green', 'd-good')}${T(470, 234, 'run 3 alone: red', 'd-bad d-mid')}`
      },
      {
        id: 'sources', viewBox: '0 0 720 262', title: 'Where the noise comes from, and what helps',
        desc: 'Four rows. The page varies through a random banner and new concerts, and a fixed test concert helps. The server is slow at its first answer, and a warm-up visit helps. The machine has other jobs at the same time, and one run after the other helps. The browser always varies a little, and the median of five runs helps.',
        caption: 'The median is the **last** of the four remedies. It smooths what is left, and it does not repair a page that is different each time.',
        svg: `${T(290, 20, 'what varies', 'd-dim d-mid')}${T(585, 20, 'what helps', 'd-dim d-mid')}
          ${[['the page', 'random banner, new concerts', 'one fixed test concert'], ['the server', 'slow first answer', 'a visit to warm it up'], ['the machine', 'other jobs at the same time', 'one run after the other'], ['the browser', 'always a little', 'median of five runs']].map(([a, b, c], i) => { const y = 32 + i * 57; return `${T(12, y + 28, a, 'd-bold')}${B(150, y, 280, 44, 'f-orange', b)}${A(`M430 ${y + 22} H454`, '-good')}${B(462, y, 246, 44, 'f-green', c)}`; }).join('')}`
      },
      {
        id: 'score', viewBox: '0 0 720 292', title: 'What is in the score, and what it hides',
        desc: 'Above: a bar for the 100 points of the performance score, to scale. FCP has 10, Speed Index 10, LCP 25, TBT 30 and CLS 25. Below: three measured versions of the concert page with a poster of 180, 430 and 650 kilobytes. The LCP bars are to scale: 2,030, 3,230 and 4,350 milliseconds. The scores are 99, 93 and 85. The limit for the LCP is 2,500 milliseconds.',
        caption: 'The version in the middle is clearly over the LCP limit, and still has **93 points**. A rule "at least 90" lets it through.',
        svg: `${[['FCP 10', 70, 'f-grey'], ['SI 10', 70, 'f-grey'], ['LCP 25', 175, 'f-blue'], ['TBT 30', 210, 'f-purple'], ['CLS 25', 175, 'f-cyan']].reduce(([x, out], [s, w, k]) => [x + w, out + B(x, 30, w - 4, 40, k, s)], [12, ''])[1]}${T(12, 20, '100 points for the speed of loading', 'd-dim')}
          ${T(12, 112, 'poster', 'd-dim')}${T(120, 112, 'LCP', 'd-dim')}${T(320, 112, 'limit 2,500 ms', 'd-warn d-mid')}${T(560, 112, 'score', 'd-dim')}
          ${[['180 KB', 2030, '99', 'f-green', ''], ['430 KB', 3230, '93', 'f-red', 'passes 90'], ['650 KB', 4350, '85', 'f-red', 'fails 90']].map(([a, v, s, k, n], i) => { const y = 124 + i * 50; return `${T(12, y + 23, a, 'd-bold')}${bar(120, y, v * 0.08, 36, k, ms(v))}${T(560, y + 23, s, 'd-title')}${T(600, y + 23, n, 'd-dim')}`; }).join('')}
          <path class="d-line d-dash" d="M320 118 V270"/>`
      },
      {
        id: 'compare', viewBox: '0 0 720 282', title: 'The limit alone, and the comparison with main',
        desc: 'Three pairs of LCP bars, drawn to scale, with a limit at 2,500 milliseconds. On a quiet machine, main and branch both have 2,030. Both rules are green. On a busy machine, main has 2,610 and branch 2,620. The limit is red, although the change is fine, and the comparison is green. With slower code, main has 2,030 and branch 2,400. The limit is still green, and the comparison is red.',
        caption: 'A slow machine hits **both** bars. A slow change hits only one of them. That is why the comparison sees what the limit cannot see.',
        svg: `${T(490, 18, 'limit 2,500 ms', 'd-warn d-mid')}
          ${[['quiet machine', 2030, 2030, ['limit: green', 'd-good'], ['compared: green', 'd-good']], ['busy machine', 2610, 2620, ['limit: false alarm', 'd-bad'], ['compared: green', 'd-good']], ['slower code', 2030, 2400, ['limit: misses it', 'd-bad'], ['compared: red', 'd-good']]].map(([a, m, b, l, c], i) => { const y = 32 + i * 82; return `${T(12, y + 34, a, 'd-bold')}${bar(190, y, m * 0.12, 26, 'f-grey', 'main ' + ms(m))}${bar(190, y + 30, b * 0.12, 26, 'f-blue', 'branch ' + ms(b))}${T(560, y + 18, l[0], l[1])}${T(560, y + 48, c[0], c[1])}`; }).join('')}
          <path class="d-line d-dash" d="M490 26 V262"/>`
      },
      {
        id: 'halves', viewBox: '0 0 720 232', title: 'Two halves of one picture',
        desc: 'Left: the lab. It measures before the release, on one known machine, and gives LCP, CLS, TBT and sizes. Right: the field. It measures after the release, on all real devices, and gives LCP, CLS and INP. An arrow for the release goes from left to right. An arrow back says that a problem in the field becomes a new check in the lab.',
        caption: 'The lab answers "has this change made it worse?". The field answers "**is it good** for the people?".',
        svg: `${B(12, 40, 280, 150, 'f-blue', ['LCP, CLS, TBT, sizes', 'd-bold'], 'before the release', 'one known machine', 'nobody clicks')}${B(428, 40, 280, 150, 'f-purple', ['LCP, CLS, INP', 'd-bold'], 'after the release', 'all real devices', 'real people click')}
          ${T(152, 26, 'lab: Lighthouse CI', 'd-title d-mid')}${T(568, 26, 'field: real visitors', 'd-title d-mid')}
          ${A('M292 82 H420', '-good')}${T(356, 72, 'release', 'd-dim d-mid')}${A('M428 148 H300')}${T(360, 138, 'new check', 'd-dim d-mid')}${T(360, 218, 'what hurts in the field gets a rule in the lab', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 200', title: 'A new poster goes through the check',
      desc: 'Seven frames with main on the left, the check in the middle, and the branch of Ines on the right. Ines replaces a poster of 180 kilobytes with one of 650. Both versions are built and warmed up on the same machine. Each is measured five times. The limits for pictures and LCP are broken. The comparison shows 2,030 against 4,350 milliseconds. Ines makes the poster smaller, and the check turns green. After the release, the field data show something that the lab did not know.',
      svg: `<g class="step-frame" data-caption="Step 1: Ines gets a new poster for the concert page from the band, and puts it in as it is. The file has 650 KB instead of 180 KB. On her fast laptop she notices nothing.">${fr('the pull request is opened', ['f-grey', [['poster 180 KB', 'd-text']]], ['f-grey', [['has not started', S]]], ['f-yellow', [['poster 650 KB', 'd-text']]], '"it is only a picture"')}</g>
        <g class="step-frame" data-caption="Step 2: the check builds both versions and starts them on the same machine, one on port 3001 and one on port 3002. It visits each page once, so that nobody has to pay for the first slow answer.">${fr('build, start, warm up', ['f-blue', [['port 3001', M], ['warm', S]]], ['f-blue', [['one machine', 'd-text'], ['same hour', S]]], ['f-blue', [['port 3002', M], ['warm', S]]], 'npm run build, and never the development server', 'd-dim', A('M262 102 H206') + A('M458 102 H514'))}</g>
        <g class="step-frame" data-caption="Step 3: each page is measured five times, one after the other. In the third run, another job was busy on the machine. The median ignores this on both sides.">${fr('five runs each', ['f-blue', [['2,030 ms', 'd-bold'], ['2,030 2,020 3,310', S], ['2,040 2,030', S]]], ['f-blue', [['median', 'd-bold'], ['of the LCP', S]]], ['f-blue', [['4,350 ms', 'd-bold'], ['4,350 4,340 5,630', S], ['4,360 4,350', S]]], 'one bad run in each row, and no harm done', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: now the limits. The pictures have 652 KB, and 300 KB are allowed. The LCP is 4,350 ms, and 2,500 ms are allowed. Both are errors, so the check is red.">${fr('the agreed limits', ['f-grey', [['not checked here', S]]], ['f-red', [['2 limits broken', 'd-bold'], ['exit code 1', M]]], ['f-red', [['pictures 652 KB', 'd-text'], ['LCP 4,350 ms', 'd-text']]], 'pictures at most 300 KB, LCP at most 2,500 ms', 'd-bad', A('M522 102 H466', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 5: the comparison shows what really counts for Ines: main has 2,030 ms and her branch 4,350 ms. It cannot be the machine, because main was measured on the same one.">${T(360, 20, 'compared with main', 'd-dim d-mid')}${T(12, 71, 'main', 'd-bold')}${bar(130, 48, 243.6, 36, 'f-green', '2,030 ms')}${T(12, 121, 'branch', 'd-bold')}${bar(130, 98, 522, 36, 'f-red', '4,350 ms')}<path class="d-line d-dash" d="M430 40 V142"/>${T(430, 158, 'limit 2,500 ms', 'd-warn d-mid')}${T(360, 184, 'SLOWER largest-contentful-paint /concerts/demo', 'd-mono d-bad d-mid')}</g>
        <g class="step-frame" data-caption="Step 6: the message names the page, the file type and the number. Ines saves the poster in a smaller format with 190 KB and pushes again. The check is green, and nobody has clicked on run again.">${fr('20 minutes later', ['f-green', [['2,030 ms', 'd-bold']]], ['f-green', [['all green', 'd-bold'], ['40 ms more', S], ['200 are allowed', S]]], ['f-green', [['poster 190 KB', 'd-text'], ['2,070 ms', 'd-bold']]], 'a red check, a clear reason, a real repair', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: one week after the release, the field data arrive. The LCP is good. But the seat plan reacts to a tap only after 340 ms. The lab has never clicked on it, so it could not know this.">${T(360, 20, 'field data, one week after the release', 'd-dim d-mid')}${T(182, 44, 'the lab sees this too', 'd-bold d-mid')}${T(538, 44, 'only the field sees this', 'd-bold d-mid')}${B(12, 56, 340, 92, 'f-green', ['LCP 2,300 ms', 'd-bold'], ['good: at most 2,500 ms', S])}${B(368, 56, 340, 92, 'f-red', ['INP 340 ms on the seat plan', 'd-bold'], ['good: at most 200 ms', S])}${T(360, 184, '75 of 100 visits are at least as fast as this', 'd-dim d-mid')}</g>`
    }],
    bigPicture: [
      'A check has only one power: people stop when it turns red. Each false alarm takes away a piece of this power, and it does not come back by itself.',
      { figure: 'runs' },
      'The old check of the ticket shop measured once and compared the total score with 90. Whether it was red was often decided by the machine and not by the code. Of the 40 red checks, 34 were such cases. The worst was one of the other 6. It was a real problem close to the limit. On the third attempt it turned green, and so it went live.'
    ],
    stepsIntro: ['The shop is `balcony.example`. Checked are its start page and one concert page. We ran everything here on a small copy of the shop, with Lighthouse CI 0.18.0 and the Lighthouse 13.9.0 inside it. The four weeks, the busy machine, the repaired poster of 190 KB and the values from real visitors belong to the story. The numbers for the three posters were measured and rounded.'],
    steps: [
      {
        title: 'admit that the old check is broken',
        body: [
          'First count, for the last four weeks: how often was the check red, and how often did it turn green **without a change**? Here it was 40 and 34, so 85 percent false alarms.',
          'Then switch the check from "fails" to "warns" at once. That sounds like giving up. But a check that everybody clicks away protects nobody, and it teaches people to click other checks away too. From now on, every rule has to **earn** the right to stop somebody.'
        ]
      },
      {
        title: 'take the noise out of the page and the machine',
        body: [
          { figure: 'sources' },
          'The page itself is usually the greatest source. The start page showed the concerts of tonight and a random banner. So there is now a **fixed test concert** with a poster of its own, always at the same address, dated 1 January 2030. Banners and foreign scripts are switched off in this build. What they cost, the field data will show.',
          'Measure a **production build**. A development server sends files that are not made small, and it translates them on demand.',
          'Warm up the server. We let our test server take 1.5 seconds longer for its very first answer. In the first run the content appeared after 1,355 ms, and in the four others after 601 ms. One visit with `curl` before the measuring is enough.',
          'And run **one after the other**. The documentation of Lighthouse warns in capital letters against several runs at the same time on one machine, because they take the processor away from each other.'
        ]
      },
      {
        title: 'measure five times, and take the right median',
        body: [
          'What is left is the small, unavoidable noise. According to Lighthouse, the median of 5 runs is **twice as stable** as a single run. In Lighthouse CI you set `numberOfRuns: 5`. Without this it is 3.',
          { callout: { kind: 'warn', paras: ['Now comes a trap. If you write only a limit, Lighthouse CI does **not** take the median. The default is `optimistic`: the best of all runs counts. We gave it four runs with 4,350 ms and one with 2,030 ms, and a limit of 2,500. The check was green. With `aggregationMethod: "median"` it was red, as it should be.'] } },
          'There is also `median-run`. It looks for the one run that is most typical as a whole, and takes all numbers from there. That is good for a report that you want to open and read. For a limit on one number, `median` is clearer, because it sorts exactly this number.'
        ]
      },
      {
        title: 'check single numbers, not the score',
        body: [
          { figure: 'score' },
          'The score mixes five measurements into one number. FCP and Speed Index (SI) say how early something appears at all. If the score falls, you still do not know why. If it stays the same, one part may have become worse and another one better.',
          { table: { title: 'The rules for the concert page', head: ['What', 'Limit', 'Level', 'Why'], rows: [['Size of all scripts', '150 KB', 'error', 'Hardly any noise. Finds a library that slipped in'], ['Size of all pictures', '300 KB', 'error', 'Hardly any noise. Finds the poster'], ['CLS', '0.1', 'error', 'Mostly stable, as long as the page is fixed'], ['LCP', '2,500 ms', 'error, median', 'What people wait for'], ['TBT', '300 ms', 'warn, median', 'Depends most on the machine'], ['Total score', 'none', 'off', 'Says that, but not what']], note: 'In Lighthouse CI these sizes are given in bytes, and in an extra `budget.json` file in kilobytes. You can use only one of the two ways.' } },
          'Sizes are the quiet heroes here. A file has 652 KB on every machine. A size rule alone would have caught this poster, and it needs no luck and no median.'
        ]
      },
      {
        title: 'compare with main on the same machine',
        body: [
          { stepper: 'journey' },
          'A fixed limit answers: "Is the page fast enough?" The author of a change has another question: "Was it **me**?" For that you need main, and not the main from last Tuesday, but one that is measured now, in the same job.',
          { figure: 'compare' },
          'How much difference do you allow? Ask your own pipeline. Measure main against main, 20 times. All differences that you see there are noise. If they are up to 150 ms, then 200 ms is a sensible limit. On our quiet computer the five runs of a page were only 3 ms apart. On a shared CI machine, expect many times more.'
        ]
      },
      {
        title: 'warn first, then switch to red, and name an owner',
        body: [
          'New rules begin as `warn` for two weeks. In this time you see whether they ring without reason. Then the sizes become `error`, and two weeks later CLS, LCP and the comparison.',
          'For every red check there must be an answer to "Whose turn is it?". In this team, the **author** of the pull request repairs the page. The **owner of the check**, a named person and not "the team", repairs false alarms. And if a rule rings falsely twice in a month, it goes back to `warn` until it is repaired.',
          'Sometimes a higher limit is right, for example for a new seat plan that is worth its 40 KB. Then the limit is changed in `lighthouserc.cjs`, in the same pull request and with a reason. So it is seen, discussed and written down.'
        ]
      },
      {
        title: 'add the second half: real visitors',
        body: [
          { figure: 'halves' },
          'You will look for INP in the report in vain. For INP somebody has to click, and in a normal Lighthouse run nobody does. **TBT** stands in for it: a page that is busy for a long time while loading will probably also react slowly. But a seat plan that takes 340 ms after a tap has a TBT of nearly 0.',
          'So collect LCP, INP and CLS from real browsers, for each kind of page and with the version of the release. Look at the value that 75 of 100 visits reach or beat. This is also how Google judges a page.',
          'Then close the circle. If the field shows a problem that the lab did not report, ask: "Which rule would have found it?" Sometimes it is a new page in the list, and sometimes a separate test that clicks on the seat plan.',
          { ordered: ['Does the same commit get the same verdict ten times?', 'Does a heavy poster make it red, on purpose, as a test?', 'Does the message name the page, the number and the difference from main?', 'Does everybody know whose turn it is?', 'Are there field data that can contradict the lab?'] }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The rule for the wall' },
      { ordered: ['Fix the page and the machine first. Then the median.', 'Sizes and single numbers, never the score.', 'Compare with main, in the same job.', 'Red means: stop. If it does not, take the rule away.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: measuring the trust itself, the slow drift that no single check sees, the price of the pipeline, and what a new version of the tool does to your numbers.',
    staffPoints: [
      { title: 'Measure the check itself', body: [
        'The check is a product, and the developers are its customers. So it needs numbers of its own: how many red checks turn green without a change, how long the job takes, and how many problems reach the visitors although the check was green.',
        { callout: { kind: 'staff', paras: ['I would put the first number on the same dashboard as the speed of the pages, with a target of less than 1 in 10. If it rises, repairing the check comes before new rules. A team forgives a check that misses something now and then. It does not forgive false alarms.'] } }
      ] },
      { title: 'See the slow drift', body: [
        'The comparison allows 200 ms. Ten pull requests with 60 ms each are all green, and together they cost 600 ms.',
        'The fixed limit is the last barrier against this. It is better to look at a line over time. Lighthouse CI has a server of its own that keeps the reports of all commits and draws such lines. A small table with one row per commit on main does the job too. Look at it once a month, together, and decide on one thing to make faster.'
      ] },
      { title: 'Know what it costs', body: [
        'Two pages, two builds and five runs are 20 runs. On our computer they took about a minute and a half. With ten pages it would be more than seven minutes, and people would begin to merge without waiting.',
        { callout: { kind: 'staff', paras: ['So take one page per template and not every page. The sizes can be checked in seconds, before Lighthouse even starts. And the long list with all pages runs at night on main, where nobody is waiting for it.'] } }
      ] },
      { title: 'Treat the tool as a dependency', body: [
        'A new Lighthouse may measure or weigh differently. Then all your numbers move, and no line of the shop has changed. So pin the exact version, and raise it in a pull request of its own, in which nothing else happens.',
        { callout: { kind: 'version', paras: ['Lighthouse CI 0.18.0 came out on 17 December 2026 with Lighthouse 13.9.0, and needs Node 22.19 or newer. Lighthouse has renamed many checks in the last versions. `uses-responsive-images`, for example, has become part of `image-delivery-insight`. Lighthouse CI still translates the old names and prints a warning, but it says that this will end. Clean up such rules.'] } }
      ] }
    ],
    walks: [
      { label: 'lighthouserc.cjs: five runs, few limits, one median', lang: 'js',
        code: `// lighthouserc.cjs: five runs, few limits, one median
const pages = ['/', '/concerts/demo'];
const main = 'http://localhost:3001';
const branch = 'http://localhost:3002';
const median = limit => ({ maxNumericValue: limit, aggregationMethod: 'median' });

module.exports = {
  ci: {
    collect: {
      url: [...pages.map(p => main + p), ...pages.map(p => branch + p)],
      numberOfRuns: 5
    },
    assert: {
      assertMatrix: [{
        matchingUrlPattern: '^' + branch,
        assertions: {
          'resource-summary:script:size': ['error', median(150_000)],
          'resource-summary:image:size': ['error', median(300_000)],
          'cumulative-layout-shift': ['error', median(0.1)],
          'largest-contentful-paint': ['error', median(2500)],
          'total-blocking-time': ['warn', median(300)]
        }
      }]
    }
  }
};`,
        notes: [
          'Both versions stand in the same list, main on port 3001 and the branch on port 3002. So one command measures all of them, one after the other.',
          '`assertMatrix` with `matchingUrlPattern` applies the limits only to the branch. Main may be too slow already, and Ines cannot help that.',
          'The function `median` writes the `aggregationMethod` into every rule. So nobody can forget it and get the optimistic default.',
          'There are five rules and no preset. The preset `lighthouse:recommended` switches on dozens at once, and then nobody knows which of them matter.'
        ] },
      { label: 'scripts/compare-with-main.mjs: was it this change?', lang: 'js',
        code: `// scripts/compare-with-main.mjs: one machine, one hour, two builds
import { readFileSync, readdirSync } from 'node:fs';

const allowed = { 'largest-contentful-paint': 200, 'total-blocking-time': 100 };
const files = readdirSync('.lighthouseci').filter(f => /^lhr-.*\\.json$/.test(f));
const values = {};

for (const file of files) {
  const report = JSON.parse(readFileSync(\`.lighthouseci/\${file}\`, 'utf8'));
  const { port, pathname } = new URL(report.finalDisplayedUrl);
  for (const metric of Object.keys(allowed)) {
    const pair = values[\`\${metric} \${pathname}\`] ??= { 3001: [], 3002: [] };
    pair[port].push(report.audits[metric].numericValue);
  }
}

const median = list => list.toSorted((a, b) => a - b)[Math.floor(list.length / 2)];

for (const [name, pair] of Object.entries(values)) {
  const main = Math.round(median(pair[3001]));
  const branch = Math.round(median(pair[3002]));
  const slower = branch - main > allowed[name.split(' ')[0]];
  console.log(\`\${slower ? 'SLOWER' : 'ok    '} \${name}: \${main} ms on main, \${branch} ms here\`);
  if (slower) process.exitCode = 1;
}`,
        notes: [
          'After `lhci collect`, there is one JSON file for each run in `.lighthouseci`. The script needs nothing else, and no package.',
          'The port says which version it is, and the path says which page. So the right two are always compared.',
          'For the poster it printed: `SLOWER largest-contentful-paint /concerts/demo: 2028 ms on main, 4353 ms here`. With this, somebody can begin to work.',
          '`process.exitCode = 1` makes the step red, but the loop goes on. Ines sees all problems at once, and not one per attempt.'
        ] },
      { label: '.github/workflows/lighthouse.yml: main and branch, side by side', lang: 'yaml',
        code: `# .github/workflows/lighthouse.yml: main and branch, side by side
name: Lighthouse
on: pull_request
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - name: Build main and branch
        run: |
          git worktree add ../main origin/main
          (cd ../main && npm ci && npm run build)
          npm ci && npm run build
      - name: Start both and warm them up
        run: |
          (cd ../main && PORT=3001 npm start &)
          (PORT=3002 npm start &)
          for url in localhost:300{1,2}/{,concerts/demo}; do
            curl -sf -o /dev/null --retry 20 --retry-connrefused $url
          done
      - name: Five runs for each page
        run: npx lhci collect
      - name: The agreed limits
        run: npx lhci assert
      - name: Compare with main
        if: always()
        run: node scripts/compare-with-main.mjs
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: lighthouse-reports
          path: .lighthouseci
          include-hidden-files: true`,
        notes: [
          '`git worktree` puts main into a second folder. Both are built with the same tools, on the same machine.',
          'The loop with `curl` waits until the servers answer, and warms up every page at the same time.',
          '`if: always()` matters. If a limit is broken, the comparison and the reports are needed most.',
          'We ran all commands of this file on our own computer, but not on GitHub. For the first two weeks, add `continue-on-error: true` to the two steps that check.'
        ] },
      { label: 'lib/field.js: what real visitors experience', lang: 'js',
        code: `// lib/field.js: what real visitors experience
import { onCLS, onINP, onLCP } from 'web-vitals';

const page = location.pathname.replace(/^\\/concerts\\/[^/]+$/, '/concerts/:id');
const { version } = document.documentElement.dataset;

function send({ id, name, value }) {
  const body = JSON.stringify({ id, name, value, page, version });
  navigator.sendBeacon('/vitals', body);
}

onLCP(send);
onINP(send);
onCLS(send);`,
        notes: [
          '`web-vitals` is a small library from Google. It reports each value when it is final, INP for example when the page is left.',
          '`sendBeacon` still sends when the page is just being closed. A normal request would often be lost there.',
          'All concerts are counted under `/concerts/:id`. With a line for each single concert, you would have too few visits in each.',
          '`version` comes from an attribute on the `html` element. Only with this can you see after a release whether it was better before.'
        ] }
    ],
    demos: [
      {
        title: 'How often does the check lie?',
        intro: 'Here 200 builds are checked, with an LCP limit of 2,500 ms. On average, every fifth run is disturbed by another job. Choose what has happened to the page, and how you measure.',
        markup: `<div class="demo-controls"><label>The change <select class="nl-case"><option value="same">changes nothing, 2,030 ms</option><option value="slow">makes the page slow, 2,700 ms</option><option value="random">random banner, 2,030 or 3,500 ms</option></select></label><label>Runs per build <select class="nl-runs"><option>1</option><option>3</option><option>5</option><option>9</option></select></label><label>Which run counts <select class="nl-how"><option value="median">median</option><option value="best">the best (optimistic)</option><option value="worst">the worst (pessimistic)</option></select></label></div>
          <div class="demo-stage"><div class="nl-grid" aria-hidden="true"></div></div><p class="demo-readout nl-read" aria-live="polite"></p>`,
        css: '.nl-grid{display:grid;grid-template-columns:repeat(25,1fr);gap:4px}.nl-grid i{display:block;height:14px;border-radius:3px;background:#22c55e}.nl-grid i.is-red{background:#ef4444}:root[data-theme="light"] .nl-grid i{background:#15803d}:root[data-theme="light"] .nl-grid i.is-red{background:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const what = $('.nl-case').value, runs = Number($('.nl-runs').value), how = $('.nl-how').value; let seed = 7, red = 0;
            const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
            const one = () => { const base = what === 'slow' ? 2700 : what === 'random' && rand() < 0.5 ? 3500 : 2030; const wobble = (rand() - 0.5) * 80; return base + wobble + (rand() < 0.2 ? 500 + rand() * 1000 : 0); };
            const cells = Array.from({ length: 200 }, () => {
              const list = Array.from({ length: runs }, one).sort((a, b) => a - b), value = how === 'best' ? list[0] : how === 'worst' ? list[runs - 1] : list[(runs - 1) / 2], bad = value > 2500;
              if (bad) red++; return G.el('i', { class: bad ? 'is-red' : null });
            });
            G.put($('.nl-grid'), cells);
            const text = red + ' of 200 builds are red. ';
            G.put($('.nl-read'), text + (what === 'same' ? (red ? 'All of them are false alarms.' : 'Right, nothing has changed.') : what === 'slow' ? (red === 200 ? 'Right, the page has become slow.' : (200 - red) + ' slow builds slip through.') : red > 20 && red < 180 ? 'The same commit is sometimes red and sometimes green.' : red <= 20 ? 'The slow banner stays nearly invisible.' : 'Nearly always red, although half of the visits are fast.'));
          }
          ['.nl-case', '.nl-runs', '.nl-how'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'More runs make the false alarms rare when nothing has changed. But choose the random banner: even nine runs with the median do not help. You have to fix the page there, and not the statistics.'
      },
      {
        title: 'What the total score hides',
        intro: 'The score is calculated here as Lighthouse 13 does it for mobile phones. FCP and Speed Index are set to very good. Move the three others, and compare the two ways to check.',
        markup: `<div class="demo-controls"><label>LCP in ms <input type="range" class="ts-lcp" min="1000" max="5000" step="50" value="3250"></label><label>TBT in ms <input type="range" class="ts-tbt" min="0" max="800" step="20" value="0"></label><label>CLS <input type="range" class="ts-cls" min="0" max="0.4" step="0.01" value="0"></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Rule</th><th scope="col">Value</th><th scope="col">Result</th></tr></thead><tbody class="ts-rows"></tbody></table></div><p class="demo-readout ts-read" aria-live="polite"></p>`,
        css: '.ts-rows .is-ok{color:#4ade80;font-weight:700}.ts-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .ts-rows .is-ok{color:#15803d}:root[data-theme="light"] .ts-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          // The curve of Lighthouse: 0.9 at p10, 0.5 at the median, rounded to two places.
          const erf = x => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-a * a)); };
          const points = (value, p10, median) => value <= 0 ? 1 : Math.round((1 - erf(Math.log(value / median) * 0.9061938024368232 / -Math.log(p10 / median))) / 2 * 100) / 100;
          function draw() {
            const lcp = Number($('.ts-lcp').value), tbt = Number($('.ts-tbt').value), cls = Number($('.ts-cls').value);
            const score = Math.round((0.1 + 0.1 + 0.25 * points(lcp, 2500, 4000) + 0.3 * points(tbt, 200, 600) + 0.25 * points(cls, 0.1, 0.25)) * 100);
            const rules = [['Score at least 90', String(score), score >= 90], ['LCP at most 2,500 ms', lcp.toLocaleString('en-GB') + ' ms', lcp <= 2500], ['TBT at most 300 ms', tbt + ' ms', tbt <= 300], ['CLS at most 0.1', cls.toFixed(2), cls <= 0.1]];
            G.put($('.ts-rows'), rules.map(([a, b, ok]) => G.el('tr', {}, G.el('th', { scope: 'row' }, a), G.el('td', {}, b), G.el('td', { class: ok ? 'is-ok' : 'is-bad' }, ok ? 'passes' : 'fails'))));
            const broken = rules.slice(1).filter(r => !r[2]).map(r => r[0].split(' ')[0]);
            G.put($('.ts-read'), broken.length && score >= 90 ? 'The score lets it through. The single rules name the problem: ' + broken.join(' and ') + '.' : broken.length ? 'Both ways are red. Only the single rules say why: ' + broken.join(' and ') + '.' : score >= 90 ? 'Both ways are green.' : 'The score is red, although every single rule passes.');
          }
          ['.ts-lcp', '.ts-tbt', '.ts-cls'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'The page starts with an LCP of 3,250 ms, about as slow as the version with the poster of 430 KB. The score still passes. Now set the LCP to 2,500, TBT to 300 and CLS to 0.1: every single rule passes, and the score fails.'
      }
    ],
    mistakes: [
      { wrong: 'The check is flaky, so I take the median of 15 runs.', right: 'If the page is different each time, no median helps. Fix the page, the server and the machine first. Then five runs are enough.' },
      { wrong: 'I have set `numberOfRuns: 5`, so the median is checked.', right: 'The default is `optimistic`, so the best run counts. Write `aggregationMethod: "median"` into each rule.' },
      { wrong: 'We fail below 90 points. That is simple and everybody understands it.', right: 'An LCP of 3,230 ms still had 93 points in our test. Check LCP, CLS, TBT and sizes one by one.' },
      { wrong: 'TBT is green, so the page reacts quickly.', right: 'TBT looks only at the loading. What happens after a tap on the seat plan is shown by INP from real visitors.' },
      { wrong: 'I store the numbers of main from last week and compare with them.', right: 'Then you also compare two machines and two weeks. Measure main again in the same job.' },
      { wrong: 'The strictest preset is the best, we want high quality.', right: 'Dozens of rules at once are dozens of ways to ring falsely. Begin with a few, and let each one earn its red.' },
      { wrong: 'Now everything is green, so the shop is fast.', right: 'It is fast for one robot. Look at the field data, and test the check itself from time to time with a poster that is far too large.' }
    ],
    say: [
      'I would begin with trust. I count how many red checks turned green without a change. If that is most of them, I switch the check to warnings, because a check that everybody clicks away does more harm than good.',
      'Then I remove the causes: a production build, fixed test data, no random banners, a warm server, and one run after the other. What remains, I smooth with the median of five runs. In Lighthouse CI I have to write that down, because by default the best run counts.',
      'I fail on single things and not on the score: the size of scripts and pictures, CLS, and the median of LCP. TBT only warns. In the same job I measure main as well, so the author sees whether it was this change. New rules warn for two weeks before they may stop somebody, and each has an owner.',
      'And I say what the lab cannot do. Nobody clicks there, so there is no INP, and TBT is only a stand-in. So I collect LCP, INP and CLS from real visitors, per page and per release. If the field finds something that the lab has missed, I add a rule for it.'
    ],
    follow: [
      ['Why not measure the preview address instead of `localhost`?', 'The preview is closer to reality, with a network and a CDN. But exactly these bring in new noise, and the cause of a red check may then lie outside of the change. For the question "Was it this change?" I prefer `localhost`. In addition I would check the preview or the real page once every night, only as a warning. Then I also notice wrong settings of the CDN, which `localhost` can never show.'],
      ['How do you check a page behind a login?', 'Lighthouse CI can run a Puppeteer script before measuring, which logs in and sets the cookies. I would use a test customer with fixed data, for example with the same two tickets in the cart every time. The price is one more part that can break. If the login fails, Lighthouse measures the login page, and that is fast and green. So the script should stop with an error if it does not arrive.'],
      ['Can INP not be measured in the lab at all?', 'Not in a normal run that only loads the page. Lighthouse has a second mode in which a script clicks while it measures, and there INP exists. Then you know how long your scripted click took, on this one machine. That protects the seat plan, once you know that it is the problem. It does not tell you what people click on, or with which phones. Only the field knows that.'],
      ['How do you find the first limits?', 'From today and not from a wish. I measure main, take the median, and add what the comparison of main with main has shown as noise. After that, I lower the limit each time the page has become faster. A limit that is red from the start is ignored from the start.'],
      ['Somebody has an urgent repair, and the check is red. What now?', 'There must be a way around it, or people will build one. I would allow a label on the pull request that turns the red into a warning. It is visible, and it creates a task with a name and a date by itself. If the label appears every week, I do not talk about discipline. Then either the check rings falsely, or the limits do not fit the work.']
    ],
    quiz: [
      ['Five runs give an LCP of 2,400, 2,450, 3,900, 2,420 and 2,600 ms. The limit is 2,500. What does the median say?', 'Green. Sorted, the value in the middle is 2,450 ms. The one run with 3,900 does not matter.'],
      ['The same five runs, and the rule has no `aggregationMethod`. Which value is checked?', '2,400 ms, the best one. The default is `optimistic`.'],
      ['Main has 2,610 ms today and the branch 2,620. Yesterday main had 2,030. Did the branch make it slow?', 'No. Both are slow, so the machine is slow today. The difference between them is only 10 ms.'],
      ['The score rose from 88 to 91, and CLS went from 0.02 to 0.18. Is that a good change?', 'Not without a second look. Something else has become better, but the page jumps more now. With a CLS limit of 0.1 it would be red.'],
      ['The first run after the start is always twice as slow as the others. What do you do?', 'Visit every page once before measuring. The first answer of a server is often slower, and this says nothing about the change.'],
      ['TBT is 0 ms in the lab, and INP is 340 ms in the field. Is one of the two wrong?', 'No. TBT measures the busy time while loading. INP measures reactions during the whole visit, for example on the seat plan.'],
      ['A rule was red five times this month, and four times without reason. What happens to it?', 'It goes back to `warn` at once. The owner looks for the cause, and it may stop people again only after two quiet weeks.']
    ],
    takeaways: [
      'The aim is a check for which people stop. Every false alarm costs trust.',
      'Remove the causes of the noise first: page, server, machine. Then take the median of five runs.',
      'Write `aggregationMethod: "median"`, because by default the best run counts.',
      'Check sizes and single numbers. The score can hide a slow page.',
      'Measure main in the same job, and compare the two.',
      'New rules warn first, and each one has an owner with a name.',
      'Pin the version of Lighthouse, because a new one can move all numbers.',
      'The lab has no INP. Collect it from real visitors, and turn what you find into new rules.'
    ],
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
      good: [
        'Fix the noise at its source (production build, fixed data, warm server, one run at a time), then take the median of five runs. Lighthouse CI uses the best run by default, so set `aggregationMethod`.',
        'Fail on sizes, CLS and LCP and not on the score, compare with main in the same job, start as a warning, and collect INP from real visitors.'
      ],
      code: { lang: 'js', tags: ['performance', 'lighthouse', 'ci'], src: "assertions: {\n  'resource-summary:image:size': ['error', { maxNumericValue: 300_000 }],\n  'largest-contentful-paint': ['error', {\n    maxNumericValue: 2500,\n    aggregationMethod: 'median'\n  }]\n}" }
    }
  });
})();
