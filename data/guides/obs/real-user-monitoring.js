(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('real-user-monitoring', {
    schema: 3,
    id: 'real-user-monitoring',
    track: 'obs',
    order: 3,
    level: 'Medium',
    title: 'Real-user monitoring and performance telemetry: collecting Web Vitals, percentiles and sampling',
    concepts: ['performance', 'monitoring', 'web vitals', 'statistics'],
    verified: '2026-12-29',
    goal: 'After this guide you can collect Web Vitals from real visitors, read percentiles correctly, and avoid the traps of statistics.',
    ask: ['How many visits a day? That decides about **sampling**.', 'Is there already a tool, or shall we build it?', 'Which **groups** do we want to compare: page, device, country, release?', 'What do the lawyers say about consent and storing?', 'Who looks at the numbers, and what do they do then?'],
    plain: 'On your computer the page is fast. But how is it for the visitors? To know this, the page itself has to report. How do you collect these numbers, and how do you read them without fooling yourself?',
    start: {
      know: 'You know LCP, INP and CLS, and you have sent something to a server with `fetch`. New here is how the values of real visitors are collected, sent and read.',
      need: 'Collecting is the easy part: about twenty lines. Most mistakes happen afterwards, **when calculating**. So half of this guide is about percentiles.'
    },
    words: [
      ['RUM', 'Real User Monitoring: measuring with real visitors.'], ['Percentile', 'p75 = 75 of 100 visits are at least this good.'], ['Distribution', 'How the values are spread.'], ['Segment', 'A group of visits, for example "old phones".'], ['Sampling', 'Measuring only a part of the visits.'], ['Rate', 'How large this part is, for example 0.1.'], ['Beacon', 'A small message that is sent even when the page is closed.'], ['Attribution', 'Which element was the cause.'], ['Histogram', 'Counting how many values fall into which range.'], ['Survivor bias', 'Those who gave up are missing in the numbers.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['Measure in the browser, with the cause.', 'Send **once**, when the visitor leaves.', 'With many visits measure only a part.', 'Calculate percentiles, for each group.', 'Know the traps.'] }
    ],
    lesson: [
      {
        title: 'Measure with the library',
        body: [
          { word: ['RUM', 'You could measure it yourself, but there are many special cases (tabs in the background, going back). The small library `web-vitals` from Google knows them.'] },
          { word: ['Attribution', 'Import from `web-vitals/attribution`. Then the cause comes along: which element was the LCP, which button was slow.'] },
          { lines: { title: 'Collect', lang: 'js', rows: [
            ["import { onLCP, onINP, onCLS } from 'web-vitals/attribution';", 'The library from Google. The version with "attribution" also says the cause.'],
            ['const latest = new Map();', 'One entry for each number.'],
            ['const keep = metric => latest.set(metric.name, metric);', 'A newer value replaces the older one.'],
            ['onLCP(keep); onINP(keep); onCLS(keep);', 'Register for all three. Each time a value changes, `keep` stores the newest one.']
          ] } },
          'Why does the newer one replace the older one? INP and CLS can get worse during the visit. Only at the end is it certain how they turned out.',
          { think: { q: 'Which details would you send along, and which not?', a: 'Type of page, class of device, release, country. No names, no mail addresses, and not the full address of the page: it can contain order numbers or search words.' } }
        ]
      },
      {
        title: 'Send once, at the end',
        body: [
          { word: ['Beacon', 'When is "the end"? Not at `unload`: on phones it often does not come at all. The last reliable moment is when the page becomes **hidden**:'] },
          { lines: { title: 'send.js', lang: 'js', rows: [
            ['addEventListener(\'visibilitychange\', () => {', 'This event fires when the tab is hidden, closed or left on a phone.'],
            ['  if (document.visibilityState !== \'hidden\' || latest.size === 0) return;', 'If the page is becoming visible, or there is nothing to report, do nothing.'],
            ['  navigator.sendBeacon(\'/vitals\', JSON.stringify({', 'Send all values in one single message.'],
            ['    page: \'product\',', 'The kind of page and not the address.'],
            ['    release: \'2027-03-05.2\',', 'The version, so that you can compare before and after an update.'],
            ['    values: [...latest.values()].map(m => ({ id: m.id, name: m.name, value: m.value })),', 'Of each measurement only the id, the name and the value. `[...]` turns the values of the `Map` into a list.'],
            ['  }));', ''],
            ['  latest.clear();', 'Empty the store, so that nothing is sent twice.'],
            ['});', '']
          ] } },
          '`sendBeacon` hands the message over to the browser. It is sent even if the tab is already closed, and does not hold anything up.',
          'If someone comes back to the tab and a value gets worse, it is sent once more with the **same `id`**. On the server the newest one counts.',
          { think: { q: 'Why not send each value at once?', a: 'Three times as many requests, and most of the INP values would be out of date a moment later.' } }
        ]
      },
      {
        title: 'Only a part of the visits',
        body: [
          { word: ['Sampling', 'With ten million visits a day you do not need them all. A part gives almost the same result and costs much less.'] },
          { word: ['Rate', 'Draw lots **once per visit** and not for each number. Otherwise one visit has an LCP but no INP. And store the rate with it, so that you can later calculate the real quantity.'] },
          { play: { id: 'sample', title: 'Try it: how well does a part fit?', js: "// 100,000 invented visits, reproducible\nlet seed = 7;\nconst random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;\nconst visits = Array.from({ length: 100000 }, () => 0.8 + random() * 1.5 + (random() < 0.2 ? random() * 5 : 0));\n\nconst p = (list, share) => [...list].sort((a, b) => a - b)[Math.ceil(list.length * share) - 1];\nconst all = p(visits, 0.75);\nconsole.log('all visits: p75 =', all.toFixed(3));\n\nfor (const size of [30, 300, 3000, 30000]) {\n  const errors = Array.from({ length: 20 }, () => {\n    const part = Array.from({ length: size }, () => visits[Math.floor(random() * visits.length)]);\n    return Math.abs(p(part, 0.75) - all) / all * 100;\n  });\n  console.log(String(size).padStart(6), 'visits: up to', Math.max(...errors).toFixed(1), '% off');\n}", task: 'How many visits would you want to have at least before you judge a group?' } },
          'So calculate backwards: how small is the smallest group that you want to judge? With 30 visits a number says almost nothing, with 1000 it is usable.',
          { think: { q: 'Old phones are 2 percent of the visits, and you want 1000 of them a day. How many visits must be measured?', a: '1000 / 0.02 = 50,000 a day. With a million visits a rate of 5 percent is enough.' } }
        ]
      },
      {
        title: 'Percentiles instead of the average',
        body: [
          { word: ['Distribution', 'Loading times have a long tail: many are fast, some are **very** slow. A single number cannot show this.'] },
          { word: ['Percentile', 'So look at three of them: **p50** (the middle), **p75** (compared with the limit) and **p95** (those who really suffer).'] },
          { stepper: 'tail' },
          { demo: 0 },
          { think: { q: 'p75 is good, but support receives complaints. Where do you look?', a: 'At p95, and at the groups. Perhaps it is fine for everybody except for old phones in one country.' } }
        ]
      },
      {
        title: 'Split before you judge',
        body: [
          { word: ['Segment', 'The number for everybody together often hides what matters. Split by type of page, class of device, country and release.'] },
          { play: { id: 'split', title: 'Try it: better everywhere, and yet worse', js: "const before = { phone: { visits: 200, p75: 4.0 }, laptop: { visits: 800, p75: 1.5 } };\nconst after  = { phone: { visits: 800, p75: 3.6 }, laptop: { visits: 200, p75: 1.4 } };\n\n// every visit gets the p75 of its group, only to make it visible\nconst together = groups => {\n  const list = Object.values(groups).flatMap(g => Array(g.visits).fill(g.p75)).sort((a, b) => a - b);\n  return list[Math.ceil(list.length * 0.75) - 1];\n};\n\nconsole.log('phone :', before.phone.p75, 'to', after.phone.p75);\nconsole.log('laptop:', before.laptop.p75, 'to', after.laptop.p75);\nconsole.log('all   :', together(before), 'to', together(after));", task: 'Both groups have become faster. Why does the common number look worse?' } },
          'The reason: after an advertising campaign many more people came with phones. The page has become better, but the **mixture** is another one.',
          { think: { q: 'Which first question do you ask when a number jumps suddenly?', a: '"Has the number of visits changed, and which groups?" Only then "What did we release?"' } }
        ]
      },
      {
        title: 'Two traps',
        body: [
          { word: ['Histogram', '**Trap 1: calculating with percentiles.** The p75 of the week is **not** the average of the seven daily values. So store counts per range. Those can be added up:'] },
          { play: { id: 'merge', title: 'Try it: right and wrong', js: "const p = (list, share) => [...list].sort((a, b) => a - b)[Math.ceil(list.length * share) - 1];\nconst monday = Array(1000).fill(0).map((_, i) => 1 + i / 1000);       // 1000 visits, 1 to 2 s\nconst sunday = Array(50).fill(0).map((_, i) => 5 + i / 50);           // only 50, but slow\n\nconsole.log('average of the two p75:', ((p(monday, 0.75) + p(sunday, 0.75)) / 2).toFixed(2));\nconsole.log('real p75 of all visits:', p([...monday, ...sunday], 0.75).toFixed(2));\n\nconst limits = [1, 1.5, 2, 2.5, 3, 4, 6];\nconst count = list => limits.map((from, i) => list.filter(v => v >= from && v < (limits[i + 1] ?? Infinity)).length);\nconst sum = count(monday).map((n, i) => n + count(sunday)[i]);\nconsole.log('counts added up:', sum);", task: 'In which range does p75 lie, according to the added counts? (787 of 1050 visits.)' } },
          { word: ['Survivor bias', '**Trap 2: who is missing.** Anyone who gives up after ten seconds perhaps never sends a number. If you make the page faster, these people stay, and with their slow phones they make the p75 **worse**. So always look at the number of visits as well.'] },
          { demo: 1 },
          { think: { q: 'After an improvement p75 rises from 2.4 to 2.6, and there are 15 percent more visits from old phones. Is this bad?', a: 'Probably good news: people who used to give up now stay. Look at each group on its own.' } }
        ]
      },
      {
        title: 'Does speed bring money?',
        body: [
          'Your boss asks: "Why should we spend three weeks on it?" The answer "LCP is 3.8 seconds" convinces nobody. "Slow visits buy half as often" does.',
          'For this you put two things together that you already have: the measured speed of a visit, and whether something was **bought** in it. Both reports carry the same visit number.',
          { play: { id: 'money', title: 'Try it: sales by speed', task: 'Which question should you ask before you promise your boss anything?', js: "const visits = [];\nlet seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;\nfor (let i = 0; i < 20_000; i++) {\n  const lcp = 1 + random() ** 2 * 6;                                     // between 1 and 7 seconds\n  visits.push({ lcp, bought: random() < 0.05 - lcp * 0.005 });\n}\nconst groups = Object.groupBy(visits, v => v.lcp <= 2.5 ? 'good (to 2.5 s) ' : v.lcp <= 4 ? 'medium (to 4 s) ' : 'poor (above 4 s)');\nfor (const [name, list] of Object.entries(groups)) {\n  const share = list.filter(v => v.bought).length / list.length * 100;\n  console.log(name, '| visits', String(list.length).padStart(5), '| bought', share.toFixed(1) + ' %');\n}" } },
          'That looks like a proof. But be careful, and say so yourself before someone else does: **slow visits differ in other things too**. They come from old phones, from poor networks, from other countries. Perhaps these people would buy less anyway.',
          'How do you find out what is really due to speed? Two honest ways:',
          { ordered: ['**Compare like with like.** Only phones, only one country, only the product page. If the difference remains there, it is more credible.', '**Try it out.** Half of the visitors get the quick version, the others the old one, by chance. Then both groups are equal, apart from the speed. This is an A/B test.'] },
          { table: { title: 'From a number to a sentence for the boss', head: ['Bad', 'Good'], rows: [
            ['"LCP is 3.8 s"', '"One in four people waits longer than 3.8 seconds for the picture."'],
            ['"INP is poor"', '"The button "Buy" reacts after half a second. Many press twice."'],
            ['"we should improve it"', '"The quick version sold 2 percent more in the test, that is about 400 orders a month."']
          ] } },
          { think: { q: 'Can you also slow the page down on purpose to measure the damage?', a: 'Yes, some companies have done it for a small part of the visitors. It is the cheapest proof, because you do not have to repair anything first. But it needs a clear agreement, because real people wait longer.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Build or buy?', body: [
        'The collecting is quickly written. What is laborious is storing, showing and alarms. With an existing tool (for example Sentry, Datadog, or the one of your hosting) one is ready in a day.'
      ] },
      { title: 'The report from Google', body: [
        'Google publishes field data for larger websites (CrUX), free of charge. Only from Chrome, over 28 days, and without a cause. Good for comparing with others.'
      ] },
      { title: 'Not too many groups', body: [
        'Each new property multiplies the number of groups. Take the class "old phone" and not the exact model, the type of page and not the address.'
      ] },
      { title: 'Consent', body: [
        'Whether you have to ask depends on the country and on what you store. Ask someone who knows the law, before you begin and not afterwards.'
      ] }
    ],
    walk: [
      'The complete collector in the browser:',
      { code: { label: 'vitals.js', lang: 'js', src: "import { onCLS, onINP, onLCP } from 'web-vitals/attribution';\n\nconst RATE = 0.1;                                          // one in ten visits\n\nfunction isChosen() {\n  let chosen = sessionStorage.getItem('rum');              // one lot for the whole visit\n  if (chosen === null) {\n    chosen = Math.random() < RATE ? '1' : '0';\n    sessionStorage.setItem('rum', chosen);\n  }\n  return chosen === '1';\n}\n\nexport function startVitals({ page, release }) {\n  if (!isChosen()) return;\n  const latest = new Map();\n  const keep = m => latest.set(m.name, {\n    id: m.id,\n    name: m.name,\n    value: Math.round(m.value * 1000) / 1000,\n    cause: m.attribution.interactionTarget ?? m.attribution.largestShiftTarget ?? m.attribution.target,\n  });\n  onLCP(keep);\n  onINP(keep);\n  onCLS(keep);\n\n  addEventListener('visibilitychange', () => {\n    if (document.visibilityState !== 'hidden' || latest.size === 0) return;\n    const body = {\n      page, release, rate: RATE,\n      device: navigator.hardwareConcurrency <= 4 ? 'weak' : 'strong',\n      values: [...latest.values()],\n    };\n    navigator.sendBeacon('/vitals', JSON.stringify(body));\n    latest.clear();\n  });\n}" } },
      { lines: { title: 'The decisions', lang: 'js', rows: [
        ["sessionStorage.getItem('rum')", 'All pages of a visit belong together: all are measured or none.'],
        ['cause: …', 'A short selector such as `button.buy`. So you know where to begin.'],
        ['device: … \'weak\' : \'strong\'', 'Two classes are enough. A rough estimate by the number of processor cores.'],
        ['rate: RATE', 'So that the server knows: one entry stands for ten visits.']
      ] } },
      'And the calculation on the server, in its simplest form:',
      { play: { id: 'report', title: 'A small report', js: "const rows = [\n  { page: 'product', device: 'weak', value: 3.9 }, { page: 'product', device: 'weak', value: 4.4 }, { page: 'product', device: 'weak', value: 2.9 },\n  { page: 'product', device: 'strong', value: 1.2 }, { page: 'product', device: 'strong', value: 1.6 },\n  { page: 'home', device: 'weak', value: 2.1 }, { page: 'home', device: 'strong', value: 0.9 }, { page: 'home', device: 'strong', value: 1.1 },\n];\n\nconst groups = Object.groupBy(rows, row => row.page + ', ' + row.device);\nfor (const [name, list] of Object.entries(groups)) {\n  const sorted = list.map(row => row.value).sort((a, b) => a - b);\n  const p75 = sorted[Math.ceil(sorted.length * 0.75) - 1];\n  console.log(name.padEnd(16), 'p75', p75, '| visits', list.length, list.length < 100 ? '(too few!)' : '');\n}", task: 'Why does the warning "too few" belong in every such report?' } }
    ],
    mistakes: [
      { wrong: 'Showing the average.', right: 'p50, p75 and p95.' },
      { wrong: 'Sending at `unload`.', right: '`visibilitychange` to `hidden`, with `sendBeacon`.' },
      { wrong: 'Drawing lots for each number.', right: 'Once per visit, and store the rate.' },
      { wrong: 'Averaging the p75 of the days.', right: 'Add up counts per range.' },
      { wrong: 'Judging a group with 30 visits.', right: 'Wait for a few hundred, better a thousand.' },
      { wrong: '"Slow visits buy less, so speed brings so and so much money."', right: 'Slow visits also come from other devices and countries. Compare equal groups, or make an A/B test.' }
    ],
    say: [
      'The lab tells me why, real visits tell me whether. For the second I collect LCP, INP and CLS with web-vitals, with the cause.',
      'I keep the latest values and send them in one beacon when the page becomes hidden, because INP and CLS are not certain before.',
      'I read percentiles, by type of page, device and release. p75 for the limit, p95 for those who suffer. And I never average percentiles.',
      'And I look at who is missing: anyone who leaves early sends nothing. So a better page can show a worse number.'
    ],
    follow: [
      ['How do you find the cause of a bad INP in these data?', 'I group by the reported element. Mostly three or four buttons make up most of the slow clicks. Then I repeat one of them in the lab, with a slowed-down processor.'],
      ['How do you compare two releases?', 'Same days of the week, same groups, enough visits. Or better: both at the same time, each for a part of the visitors.'],
      ['When do you raise an alarm?', 'If p75 of an important page is above the limit for some hours **and** there are enough visits. A single peak is mostly chance.'],
      ['Does the measuring itself slow the page down?', 'The library is about two kilobytes in size and sends once. I load it after everything important.'],
      ['How do you show that speed matters for the business?', 'I put the speed and the result of each visit together and compare groups. Because groups differ in other things too, I prove it with an A/B test.']
    ],
    quiz: [
      ['When do you send the values?', 'When the page becomes hidden, with `sendBeacon`.'],
      ['How often do you draw lots for the sample?', 'Once per visit.'],
      ['What does p95 = 6 seconds mean?', 'One in twenty visits is even slower than 6 seconds.'],
      ['How do you get the p75 of a week?', 'From all values, or from added-up counts. Not from the average of the days.'],
      ['Why can a better page have a worse p75?', 'Because people with slow devices no longer give up.'],
      ['What belongs beside each number?', 'The number of visits.'],
      ['Why is an A/B test better than comparing slow and fast visits?', 'Chance divides the visitors. So both groups are equal, apart from the speed.']
    ],
    takeaways: [
      'Collect with the library, with the cause.',
      'Send once, when the page is hidden.',
      'Percentiles, never the average.',
      'Split before you judge.',
      'Always look at how many visits there are.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 180', title: 'The way of a number',
        desc: 'Browser measures, keeps latest value, sends once when hidden. Server stores, groups, calculates percentiles.',
        caption: 'The upper row is in the browser, the lower one on the server.',
        svg: `${B(4, 12, 104, 52, 'f-blue', 'measure', 'LCP, INP, CLS')}${A('M108 38 H124')}${B(128, 12, 104, 52, 'f-blue', 'keep', 'the latest')}${A('M232 38 H248')}${B(252, 12, 104, 52, 'f-yellow', 'send', 'when hidden')}${A('M304 64 V104')}${B(252, 108, 104, 52, 'f-green', 'store', 'with groups')}${A('M252 134 H236')}${B(128, 108, 104, 52, 'f-green', 'calculate', 'p50, p75, p95')}${A('M128 134 H112')}${B(4, 108, 104, 52, 'f-green', 'look', 'and repair')}`
      }
    ],
    steppers: [
      {
        id: 'tail', viewBox: '0 0 360 190', title: 'The long tail',
        desc: 'Bars: many visits at 1 to 2 seconds, fewer later. Average 2.3, p50 1.5, p75 2.8, p95 6.',
        svg: frames([['', 'Many visits are fast, and a few very slow. Each bar is a range.'], ['p50', 'p50: half of them are faster. That looks good.'], ['p75', 'p75: this one is compared with the limit of 2.5 seconds. A little too slow.'], ['p95', 'p95: one in twenty visits is even slower. These people write to support.']].map(([m, t]) => { const H = [40, 100, 78, 46, 30, 22, 16, 12, 9, 7]; const at = { p50: 2, p75: 4, p95: 8 }[m]; return [t, `${H.map((h, i) => `<rect class="${at !== undefined && i > at ? 'f-red' : at === i ? 'f-yellow' : 'f-blue'}" x="${14 + i * 34}" y="${132 - h}" width="28" height="${h}" rx="3"/>`).join('')}${L('M8 134 H352')}${T(14, 154, 'fast', 'd-dim d-small')}${T(320, 154, 'slow', 'd-dim d-small')}${m ? T(180, 180, m, 'd-bold d-mid') : ''}`]; }))
      }
    ],
    demos: [
      {
        title: 'What does the average hide?',
        intro: 'A part of the visitors has a very slow network.',
        markup: `<div class="demo-controls"><label>Share of slow visits <input type="range" class="ah-s" min="0" max="50" value="10"></label><label>They need (seconds) <input type="range" class="ah-t" min="3" max="12" value="8"></label></div><div class="demo-stage"><p>average <b class="ah-a"></b> · p50 <b class="ah-5"></b> · p75 <b class="ah-7"></b> · p95 <b class="ah-9"></b></p></div><p class="demo-readout ah-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = +$('.ah-s').value, t = +$('.ah-t').value; const v = Array.from({ length: 100 }, (_, i) => i < 100 - s ? 1 + i / 100 : t).sort((a, b) => a - b); const p = q => v[Math.ceil(100 * q) - 1]; const f = x => x.toFixed(1) + ' s'; G.put($('.ah-a'), f(v.reduce((a, b) => a + b) / 100)); G.put($('.ah-5'), f(p(.5))); G.put($('.ah-7'), f(p(.75))); G.put($('.ah-9'), f(p(.95))); G.put($('.ah-r'), s + ' of 100 visitors wait ' + t + ' seconds. ' + (s <= 4 ? 'Not even p95 shows them.' : s <= 25 ? 'Only p95 shows them. p75 looks fine.' : 'Now p75 shows it, too.')); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Set 26 percent. From one visitor to the next, p75 jumps.'
      },
      {
        title: 'Those who gave up',
        intro: 'You make the page faster. Who stays now?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="gu-c"> the page is twice as fast</label></div><div class="demo-stage"><p>visits that sent a number: <b class="gu-n"></b></p><p>p75: <b class="gu-p"></b></p></div><p class="demo-readout gu-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const f = $('.gu-c').checked ? 0.5 : 1; const v = [...Array(70).fill(2), ...Array(30).fill(14)].map(x => x * f).filter(x => x <= 10).sort((a, b) => a - b); G.put($('.gu-n'), v.length + ' of 100'); G.put($('.gu-p'), v[Math.ceil(v.length * .75) - 1].toFixed(1) + ' s'); G.put($('.gu-r'), f === 1 ? 'Thirty people waited, gave up after 10 seconds and sent nothing. The number looks good.' : 'Now they stay, and you can see them. The number looks worse, although it is better for everybody.'); }
          $('.gu-c').addEventListener('change', draw); draw();
        },
        read: 'So look at the number of visits first, and only then at p75.'
      }
    ],
    prereqs: [['vitals', 'LCP, INP and CLS'], ['frontend-observability', 'what a page should send at all'], ['js-objects-arrays', 'sorting and counting lists']],
    related: ['vitals', 'frontend-observability', 'frontend-error-monitoring', 'core-web-vitals-lcp-inp-cls', 'shipping-safely'],
    staff: [
      'One question per chart.',
      'Two versions at the same time.',
      'Raw values for weeks, histograms for years.',
      'A connection is not a proof.'
    ],
    sources: [
      ['GitHub: web-vitals', 'https://github.com/GoogleChrome/web-vitals'],
      ['web.dev: measuring in the field', 'https://web.dev/articles/vitals-field-measurement-best-practices'],
      ['web.dev: debugging in the field', 'https://web.dev/articles/debug-performance-in-the-field'],
      ['web.dev: why lab and field differ', 'https://web.dev/articles/lab-and-field-data-differences'],
      ['MDN: sendBeacon', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'],
      ['Chrome: CrUX', 'https://developer.chrome.com/docs/crux']
    ],
    portal: {
      good: ['web-vitals/attribution, keep the latest value per metric in a Map, one sendBeacon on visibilitychange hidden, with page type, device, release, rate. Sample once per visit, weight 1/rate.', 'p50, p75, p95, never the average; counts per range can be added up, percentiles cannot be averaged. Split by page, device, release. 30 visits prove nothing, 1,000 are usable. Survivor bias: a better page can show a worse p75, so watch the number of visits.'],
      code: { lang: 'js', tags: ['performance', 'monitoring'], src: "import { onCLS, onINP, onLCP } from 'web-vitals/attribution';\n\nconst RATE = 0.1;\nlet chosen = sessionStorage.getItem('rum');                     // one lot for the whole visit\nif (chosen === null) sessionStorage.setItem('rum', chosen = Math.random() < RATE ? '1' : '0');\n\nif (chosen === '1') {\n  const latest = new Map();\n  const keep = m => latest.set(m.name, { id: m.id, name: m.name, value: m.value,\n    cause: m.attribution.interactionTarget ?? m.attribution.largestShiftTarget ?? m.attribution.target });\n  onLCP(keep); onINP(keep); onCLS(keep);\n  addEventListener('visibilitychange', () => {\n    if (document.visibilityState !== 'hidden' || !latest.size) return;\n    navigator.sendBeacon('/vitals', JSON.stringify({ page: 'product', release: RELEASE, rate: RATE, values: [...latest.values()] }));\n    latest.clear();\n  });\n}\n// server: sort and take a place in the list, no average\nconst p = (list, share) => list.toSorted((a, b) => a - b)[Math.ceil(list.length * share) - 1];" }
    }
  });
})();
