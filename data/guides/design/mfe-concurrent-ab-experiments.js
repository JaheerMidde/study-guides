(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-concurrent-ab-experiments', {
    schema: 3,
    id: 'mfe-concurrent-ab-experiments',
    track: 'design',
    order: 32,
    level: 'Hard',
    title: 'Run 30 concurrent A/B experiments across micro-frontends without flicker or cache poisoning',
    concepts: ['microfrontends', 'experiments', 'caching', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can run many experiments at the same time on a page of several parts, without anything flickering, and without the cache handing people the wrong version.',
    ask: ['How many experiments run at the same time?', 'Is the page kept in the CDN?', 'May you person be in several experiments?', 'What decides at the end, and after how long?'],
    plain: 'You want to know whether a green button sells more than a blue one. So half of the people get green. That is simple. But there are 30 such experiments from six teams, and the page comes finished from the CDN. The first visitor gets green, the CDN keeps this page, and now **everybody** gets green. And with thirty experiments, one of them always "wins", even if nothing was changed at all.',
    start: {
      know: 'You know what a CDN cache key is, and that a page can be put together from several parts.',
      need: 'Three ideas. The group of a person is **calculated** and not drawn by lot. The page is kept only **once**, with gaps, and the gaps are filled in just before delivery. And before anybody looks at the winner, you check whether the experiment itself is sound.'
    },
    words: [
      ['Experiment', 'Different people see different versions, and you compare.'], ['Variant', 'One of these versions: A or B.'], ['Hash', 'Calculates a fixed number from a text.'], ['Edge', 'A server of the CDN near the visitor. It can run small programs.'], ['Cache key', 'By this the CDN finds a kept page.'], ['Poisoned cache', 'A wrong page has been kept and is given to everybody.'], ['Flicker', 'First A appears, then it jumps to B.'], ['Layer', 'Experiments that exclude each other share one.'], ['Exposure', 'This person has really seen the variant.'], ['p-value', 'How often chance alone would give such a difference.'],
      ['Holdout', 'A small group of visitors that gets none of the experiments for a long time.']
    ],
    big: [
      { figure: 'fill' },
      { ordered: ['Calculate the group.', 'The page once, with gaps.', 'No flicker.', 'Experiments that get in each other\'s way.', 'Check the division first.', 'Do not be fooled by chance.'] }
    ],
    lesson: [
      {
        title: 'Calculate the group',
        body: [
          { word: ['Experiment', 'If one draws lots on each visit, someone sees green today and blue tomorrow. Then nothing can be measured.'] },
          { word: ['Hash', 'So calculate the group from the number of the visitor. The same input always gives the same result:'] },
          { play: { id: 'hash', title: 'Try it: always the same group', js: "function bucket(text, n = 100) {\n  let h = 2166136261;\n  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);\n  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;\n  return (h >>> 0) % n;\n}\nconst variant = (visitor, experiment) => bucket(visitor + ':' + experiment) < 50 ? 'A' : 'B';\nconsole.log('v7:', variant('v7', 'button'), variant('v7', 'button'), variant('v7', 'button'));\n\nconst people = Array.from({ length: 10000 }, (_, i) => 'v' + i);\nconst bButton = people.filter(v => variant(v, 'button') === 'B');\nconsole.log('B in button:', bButton.length, '| of these also B in text:', bButton.filter(v => variant(v, 'text') === 'B').length);", task: 'Leave the name of the experiment out of the hash. Of the people with B in "button", how many then have B in "text"?' } },
          { word: ['Variant', 'The name of the experiment **has** to be in it. Otherwise the same people are always in B, in all experiments. And no part needs to ask anybody: all six calculate the same.'] },
          { think: { q: 'Where does the number of the visitor come from?', a: 'From a cookie with a random number that is set at the first visit. Signed-in people can also use their id, so that all their devices show the same.' } }
        ]
      },
      {
        title: 'Once, with gaps',
        body: [
          { word: ['Cache key', 'The CDN keeps a page under a key, usually the address. If the variant is **not** in the key, the first visitor decides for all.'] },
          { word: ['Poisoned cache', 'This is what one calls it: a page for one group is given to everybody. You do not see it, since each page looks fine by itself.'] },
          'So put all variants into the key? Calculate this once:',
          { play: { id: 'keys', title: 'Try it: how many pages?', js: "for (const n of [1, 2, 5, 10, 30]) console.log(n + ' experiments:', (2 ** n).toLocaleString('en-IN'), 'versions of each page');\nconst visitors = 100_000;\nconsole.log('with 30: practically nobody finds a kept page, although there are', visitors.toLocaleString('en-IN'), 'visitors');", task: 'From how many experiments on would you no longer do this?' } },
          { word: ['Edge', 'Better: keep **one** neutral page with marked gaps. A small program at the edge fills them in just before delivery, different for each person:'] },
          { stepper: 'fill' },
          { play: { id: 'fill', title: 'Try it: fill in at the edge', js: "const kept = '<h1>Pen</h1><!--gap:button--><!--gap:text-->';                    // one page for all\nconst pieces = { button: { A: '<button>Buy</button>', B: '<button class=green>Buy</button>' }, text: { A: '', B: '<p>Only 3 left</p>' } };\nconst fill = (html, groups) => html.replace(/<!--gap:([\\w-]+)-->/g, (_, id) => pieces[id]?.[groups[id]] ?? pieces[id]?.A ?? '');\nconsole.log('Asha:', fill(kept, { button: 'A', text: 'B' }));\nconsole.log('Ravi:', fill(kept, { button: 'B', text: 'A' }));\nconsole.log('no groups known:', fill(kept, {}));", task: 'Why does `fill` fall back to A if it does not know the group?' } },
          { think: { q: 'An experiment changes the whole arrangement of the page. There is no small gap.', a: 'Then this one may go into the key. One or two at the same time are all right: four versions of each page. Not more.' } }
        ]
      },
      {
        title: 'No flicker',
        body: [
          { word: ['Flicker', 'Many tools decide only in the browser: the page appears with blue, a script loads, and the button jumps to green. That is ugly, and it falsifies the result, because people notice B more.'] },
          'Some therefore hide the page until the script has decided. Then all see white for a second or two. That costs more than most experiments bring.',
          { table: { title: 'Where is it decided?', head: ['Where', 'What the visitor sees'], rows: [
            ['at the edge, before delivery', 'the right version at once'],
            ['on the server, page not kept', 'the same, but slower'],
            ['in the browser', 'flicker, or white']
          ] } },
          'With React there is one more thing: if the HTML is from B, the script must also know that it is B. So the edge writes the groups into the page, as a small JSON. Otherwise there is a mismatch when hydrating.',
          { think: { q: 'When is deciding in the browser all right?', a: 'If it concerns something that appears only later, for example a dialog after a click.' } }
        ]
      },
      {
        title: 'When the page is not loaded again',
        body: [
          'The edge writes the groups into the page. But many shops are single page apps (SPA). They load only **one** page, and after that the script changes the content. This is called client-side navigation. The person goes from the list to the product, and no request passes the edge. Three things go wrong then:',
          { table: { title: 'Changing the page without loading', head: ['Problem', 'Remedy'], rows: [
            ['the new page has other experiments', 'the edge writes **all** groups of this visitor into the first page, not only those of this page'],
            ['the exposure is reported once and never again', 'report per experiment when the place becomes visible, each time a page is opened, and count each person once'],
            ['the page has been open for two hours, the experiment has ended', 'the list has a date. Ask for it again every few minutes, but do not change anything that one is just looking at.']
          ] } },
          { play: { id: 'spa', title: 'Try it: what is reported?', task: 'Go to the product page twice. How often may "exposed" be counted per person?', js: "const groups = { button: 'B', gallery: 'A', filter: 'B' };           // from the first HTML\nconst uses = { '/list': ['filter'], '/pen': ['button', 'gallery'], '/help': [] };\nconst reported = new Set();\nfunction open(path) {\n  for (const id of uses[path]) {\n    const key = id;                                                  // once per person and experiment\n    if (reported.has(key)) { console.log(path, id, groups[id], '(already counted)'); continue; }\n    reported.add(key);\n    console.log(path, id, groups[id], 'EXPOSED');\n  }\n  if (!uses[path].length) console.log(path, 'nothing to report');\n}\n['/list', '/pen', '/help', '/pen'].forEach(open);" } },
          'The important rule: while someone is on the page, their variant **does not change**. Imagine that the button jumps from green to blue while they are reaching for it. New groups only apply from the next page on.',
          { think: { q: 'Someone signs in in the middle of the visit. Their number changes from the cookie to the account. What happens to the groups?', a: 'They would be calculated again, and the person would jump. So keep the cookie number for experiments that begin before signing in, or divide by account only behind the sign-in.' } }
        ]
      },
      {
        title: 'In each other\'s way',
        body: [
          'Two teams change the same button. You make it green, the other writes "Order now". Four mixtures arise, and one of them is green text on a green ground.',
          { word: ['Layer', 'Such experiments go into one **layer**. The people in it are divided up, so that each one is in **at most one** of them:'] },
          { play: { id: 'layer', title: 'Try it: share a layer', js: "function bucket(text, n = 100) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) % n; }\nconst experiments = [\n  { id: 'colour', layer: 'button', from: 0, to: 50 },              // places 0 to 49\n  { id: 'words', layer: 'button', from: 50, to: 100 },             // places 50 to 99\n  { id: 'reviews', layer: 'reviews', from: 0, to: 100 },           // disturbs nobody\n];\nfunction groups(visitor) {\n  const r = {};\n  for (const e of experiments) {\n    const place = bucket(visitor + ':layer:' + e.layer);\n    if (place >= e.from && place < e.to) r[e.id] = bucket(visitor + ':' + e.id) < 50 ? 'A' : 'B';\n  }\n  return r;\n}\nfor (const v of ['v1', 'v2', 'v3', 'v4']) console.log(v, groups(v));\nconst all = Array.from({ length: 5000 }, (_, i) => groups('v' + i));\nconsole.log('in both button experiments:', all.filter(g => g.colour && g.words).length);", task: 'What does it cost to share a layer? Think of how many people each experiment gets.' } },
          'Everything else may overlap freely. Since the hashes are independent, B people of one experiment are spread evenly over the groups of the others.',
          { think: { q: 'Who decides about the layers?', a: 'One common list for all teams: name, layer, place on the page, owner, end date. Anyone who wants to change the same place sees it there.' } }
        ]
      },
      {
        title: 'Check the division first',
        body: [
          'After two weeks: B has sold 4 percent more! Do not celebrate yet. First ask: were there really as many people in A as in B?',
          { play: { id: 'srm', title: 'Try it: is the division right?', js: "function check(a, b) {\n  const n = a + b, off = Math.abs(a - n / 2) / Math.sqrt(n / 4);         // how many steps from the expected value\n  return (a / n * 100).toFixed(1) + ' % : ' + (b / n * 100).toFixed(1) + ' %  -> ' + (off > 3.3 ? 'BROKEN, no result' : 'fine') + ' (' + off.toFixed(1) + ')';\n}\nconsole.log(check(5050, 4950));\nconsole.log(check(50400, 49600));\nconsole.log(check(52000, 48000));", task: 'The first line is off by half a percent and fine. Is it still fine with a million people?' } },
          'If the division is not right, **people are missing** in one group, and not by chance. Perhaps B crashes on old phones, or the cache was poisoned. Then the result is worthless, no matter how nice it looks.',
          { word: ['Exposure', 'And only count those who have really **seen** the place. An experiment far down on the page does not concern anyone who never scrolled there.'] },
          { demo: 0 },
          { think: { q: 'The exposure is reported when the place becomes visible. By what?', a: 'By an `IntersectionObserver`, once per person and experiment. And in A exactly as in B, otherwise the division is wrong again.' } }
        ]
      },
      {
        title: 'Do not be fooled by chance',
        body: [
          { word: ['p-value', 'Even if A and B are **exactly the same**, there is always some difference. The p-value says how often chance alone gives one as large as this. Below 5 percent one usually says: "real".'] },
          'But 5 percent means: one in twenty tests without any effect looks like a winner. With thirty experiments:',
          { play: { id: 'luck', title: 'Try it: false winners', js: "for (const n of [1, 5, 10, 30]) console.log(n + ' experiments without any effect: at least one \"winner\" in', Math.round((1 - 0.95 ** n) * 100) + ' % of cases');", task: 'What does it mean for a team that proudly reports three winners from forty experiments?' } },
          'It gets worse if you look **every day** and stops as soon as it turns green. Chance goes up and down, and at some point it is green for a moment.',
          'So decide beforehand and write it down: **one** deciding number, the duration, and the smallest effect that interests you. And look at the result once, at the end.',
          { demo: 1 },
          { think: { q: 'May you look in between to see whether something has broken?', a: 'Yes, at errors and speed. This is for safety, and one stops if it gets worse. Only not at the winner.' } }
        ]
      },
      {
        title: 'Did all of it together bring anything?',
        body: [
          'In one year 30 experiments "won", each with 1 or 2 percent more. So nearly 60 percent more sales? Of course the sales have not risen like that. Where has it gone?',
          { list: ['Some of them were chance.', 'Some effects fade when the novelty is over.', 'Some take from each other: two experiments bring the same customers to buy earlier.'] },
          { word: ['Holdout', '2 to 5 percent of the visitors get the **old** page for a whole quarter, without any of the new things. At the end you compare them with everybody else.'] },
          { play: { id: 'holdout', title: 'Try it: the honest sum', task: 'Set the share of real winners to 0.9. How large is the gap then?', js: "let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;\nlet claimed = 1, real = 1;\nfor (let i = 0; i < 30; i++) {\n  const measured = 0.01 + random() * 0.01;                  // each \"winner\" says 1 to 2 percent\n  claimed *= 1 + measured;\n  if (random() < 0.3) real *= 1 + measured * 0.6;           // only some are real, and part of it fades\n}\nconsole.log('sum of all winners: +' + ((claimed - 1) * 100).toFixed(0) + ' %');\nconsole.log('against the holdout: +' + ((real - 1) * 100).toFixed(0) + ' %');" } },
          'The second number is sobering, and it is the honest one. Management should see this one.',
          "How do you build it? The holdout is a calculation **before** all others: `bucket(visitor + ':holdout-2027-q1') < 3 %`. Anyone who is in it gets A everywhere. At the beginning of the next quarter there is a new name, so that not the same people always wait.",
          'What must not be in it: corrections of mistakes, safety and laws. Nobody may be kept on a broken page for the sake of a number.',
          { think: { q: 'What does a holdout cost?', a: '3 percent of the visitors do not get the improvements for three months, and old code has to stay that long. So not for every small team, but once for the whole shop.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How long?', body: [
        'At least one or two whole weeks, since Monday and Saturday are different. The number of people follows from the smallest effect that interests you. For half the effect you need four times as many.'
      ] },
      { title: 'Turning it off quickly', body: [
        'The list of experiments is a small file that the edge reads every few seconds. Setting `on: false` is enough, and everybody gets A. No release is needed.'
      ] },
      { title: 'Without cookies', body: [
        'Anyone who allows none gets A and is not counted. Do not try to recognise them by other means.'
      ] },
      { title: 'Tidying up', body: [
        'After the decision, the losing version and the switch have to go out of the code. Therefore each experiment has an end date and an owner. Otherwise after a year nobody knows what still applies.'
      ] }
    ],
    walk: [
      'The decision and the edge in one file. The parts use the same `decide`:',
      { code: { label: 'experiments.js', lang: 'js', src: "export function bucket(text, n = 10_000) {\n  let h = 2166136261;\n  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);\n  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;\n  return (h >>> 0) % n;\n}\n\nexport function decide(visitor, page, experiments) {\n  const groups = {};\n  if (!visitor) return groups;                                          // no cookie: A everywhere, not counted\n  for (const e of experiments) {\n    if (!e.on || !e.pages.includes(page)) continue;\n    const place = bucket(`${visitor}:layer:${e.layer}`);\n    if (place < e.from || place >= e.to) continue;                      // others have this place in the layer\n    groups[e.id] = e.variants[bucket(`${visitor}:${e.id}`, e.variants.length)];\n  }\n  return groups;\n}\n\nexport function fill(html, groups, pieces) {\n  return html\n    .replace(/<!--gap:([\\w-]+)-->/g, (_, id) => pieces[id]?.[groups[id]] ?? pieces[id]?.A ?? '')\n    .replace('<!--groups-->', () => `<script type=\"application/json\" id=\"groups\">${JSON.stringify(groups).replace(/</g, '\\\\u003c')}</script>`);\n}\n\nexport function createEdge({ getKept, getExperiments, pieces }) {\n  return async function handle(request) {\n    const url = new URL(request.url);\n    const visitor = /visitor=([\\w-]+)/.exec(request.headers.get('cookie') ?? '')?.[1];\n    const kept = await getKept(url.pathname);                           // asked for WITHOUT cookies: one for all\n    const groups = decide(visitor, url.pathname, await getExperiments());\n    return new Response(fill(kept, groups, pieces), {\n      headers: { 'Content-Type': 'text/html', 'Cache-Control': 'private, no-store' },   // the filled one is never kept\n    });\n  };\n}" } },
      'And the check before anybody looks at a winner:',
      { code: { label: 'split-check.js', lang: 'js', src: "export function splitIsFine(counts) {                    // { A: 50400, B: 49600 }, planned equally\n  const values = Object.values(counts), n = values.reduce((a, b) => a + b, 0), planned = n / values.length;\n  const chi = values.reduce((s, v) => s + (v - planned) ** 2 / planned, 0);\n  const limit = { 2: 10.83, 3: 13.82, 4: 16.27 }[values.length];           // by chance only 1 in 1,000\n  return chi < limit;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['`${visitor}:${e.id}`', 'The name of the experiment is in the hash.'],
        ['getKept(url.pathname)', 'The server that draws knows no groups, so it cannot poison anything.'],
        ["'private, no-store'", 'What is filled in belongs to one person.']
      ] } }
    ],
    mistakes: [
      { wrong: '`Math.random()` on each visit.', right: 'Calculate from visitor and experiment.' },
      { wrong: 'The same hash for all experiments.', right: 'The name of the experiment belongs in it.' },
      { wrong: 'All variants in the cache key.', right: 'One page with gaps. Only large changes go into the key.' },
      { wrong: 'Hiding the page until a script has decided.', right: 'Decide before the page arrives.' },
      { wrong: 'Looking every day, and stopping when it is green.', right: 'Fix duration and number beforehand.' },
      { wrong: 'Adding up the profits of all winners.', right: 'Some were chance, some fade. A holdout group shows the real sum.' },
      { wrong: 'Changing the variant while someone is on the page.', right: 'New groups only apply from the next page on.' }
    ],
    say: [
      'The group is calculated: a hash of visitor and experiment. So everybody always sees the same, no database is needed, and all parts arrive at the same result.',
      'With thirty experiments the variants cannot go into the cache key, that would be two to the power of thirty pages. So the page is kept once with gaps, and the edge fills them in before delivery. Nothing flickers.',
      'Experiments that could contradict each other share a layer, so that each person is in at most one. All others may overlap.',
      'Before I look at the winner, I check the division. If it is not right, there is no result. Duration and deciding number are fixed beforehand, because with thirty experiments one almost always wins by chance.'
    ],
    follow: [
      ['What if someone uses two devices?', 'Not signed in, they count as two people. This makes the result a little less sharp, but not wrong. For experiments that concern the account, take the id of the person.'],
      ['How do you deal with thirty results at once?', 'Fewer experiments with a clear question. And for many at once a stricter limit, for example 1 instead of 5 percent. Or repeat a surprising winner once more.'],
      ['Is an experiment always necessary?', 'No. Mistakes are repaired, rules are followed, without a test. An experiment is worth it when reasonable people disagree and the answer changes something.'],
      ['Does it also work for the micro-frontends themselves?', 'Yes. "Version 42 for 5 percent" is the same calculation. There you ask whether it has broken, and not whether it sells more.'],
      ['What is a holdout group?', 'A few percent who get none of the new things for a quarter. The comparison with them shows what all the experiments together really brought.'],
      ['What is different when changing the page in a single page app?', 'No request goes through the edge when changing the page. So the first page brings all groups along, the exposure is reported per place, and a variant never changes while one is looking at it.']
    ],
    quiz: [
      ['From what is the group calculated?', 'From the visitor and the name of the experiment.'],
      ['What is a poisoned cache?', 'A page for one group is kept and given to everybody.'],
      ['How often is a page kept?', 'Once, with gaps that the edge fills in.'],
      ['What is a layer for?', 'So that each person is in at most one of several conflicting experiments.'],
      ['What do you check before the winner?', 'Whether the division is as planned.'],
      ['Why not look every day?', 'At some point chance alone makes it green.'],
      ['Who gets into the holdout group for the next quarter?', 'Other people, because the name in the hash changes.']
    ],
    takeaways: [
      'Calculate, do not draw lots.',
      'One page, many gaps.',
      'Decide before delivery.',
      'First the division, then the winner.',
      'Chance always wins sometimes.'
    ],
    figures: [
      {
        id: 'fill', viewBox: '0 0 360 180', title: 'One page for everybody',
        desc: 'Kept page with gaps; edge fills; Asha A, Ravi B.',
        caption: 'The CDN keeps one page only. The difference arises on the last metre.',
        svg: `${B(4, 56, 104, 68, 'f-grey', 'kept page', 'with gaps')}${A('M110 90 H136')}${B(140, 52, 92, 76, 'f-yellow', 'edge', 'calculates')}${A('M234 76 L262 46')}${A('M234 104 L262 134')}${B(266, 14, 90, 62, 'f-blue', 'Asha', 'gets A')}${B(266, 104, 90, 62, 'f-green', 'Ravi', 'gets B')}`
      }
    ],
    steppers: [
      {
        id: 'fill', viewBox: '0 0 360 130', title: 'Three ways to keep the page',
        desc: 'No key: poisoned; all in key: too many; gaps: one page.',
        svg: frames([['key: address', [['B', 'f-red']], 'everybody gets B', 'Ravi comes first and gets B. The page is kept under the address. From now on all get B: poisoned.'], ['key: address + all groups', [['AAB', 'f-grey'], ['ABA', 'f-grey'], ['BAB', 'f-grey'], ['…', 'f-grey']], 'a billion pages', 'Each combination is kept for itself. Hardly anybody finds a finished one.'], ['key: address, with gaps', [['neutral', 'f-green']], 'one page, filled in later', 'One neutral page. The edge fills in the gaps for each person.']].map(([k, b, r, t]) => [t, `${T(180, 18, k, 'd-dim d-small d-mid')}${b.map(([x, c], i) => B(180 - b.length * 40 + i * 80 + (b.length === 1 ? -10 : 2), 32, b.length === 1 ? 100 : 76, 46, c, x)).join('')}${T(180, 110, r, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Is the division sound?',
        intro: 'Planned was 50 to 50. Move the measured division and the number of people.',
        markup: `<div class="demo-controls"><label>Share of B <input type="range" class="sr-p" min="46" max="54" step="0.1" value="49"></label><label>People <select class="sr-n"><option>1000</option><option selected>10000</option><option>100000</option></select></label></div><div class="demo-stage"><b class="sr-o"></b></div><p class="demo-readout sr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const p = +$('.sr-p').value, n = +$('.sr-n').value, z = Math.abs(p / 100 - .5) / Math.sqrt(.25 / n); G.put($('.sr-o'), 'A ' + (100 - p).toFixed(1) + ' %, B ' + p.toFixed(1) + ' %'); G.put($('.sr-r'), z > 3.3 ? 'Broken. With so many people chance does not do this. Do not look at the winner, look for the mistake.' : z > 2 ? 'Unusual, but possible.' : 'Quite normal chance.'); }
          root.addEventListener('input', draw); draw();
        },
        read: '49 percent with 1,000 people is nothing. With 100,000 it is an alarm.'
      },
      {
        title: 'Thirty experiments without any effect',
        intro: 'A and B are exactly the same everywhere. Run them.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="tl-p"> look every day for 20 days, stop when green</label><button type="button" class="tl-g">Run 30 experiments</button></div><div class="demo-stage"><div class="tl-b" role="img" aria-label="Results of thirty experiments"></div></div><p class="demo-readout tl-r" aria-live="polite"></p>`,
        css: `.tl-b{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;max-width:320px}.tl-b i{height:22px;border-radius:4px;background:var(--line)}.tl-b .w{background:var(--good)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); const g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.28318 * Math.random()); let runs = 0, tot = 0;
          $('.tl-g').addEventListener('click', () => { const peek = $('.tl-p').checked; let w = 0; $('.tl-b').replaceChildren(...Array.from({ length: 30 }, () => { let s = 0, hit = false; for (let d = 1; d <= 20; d++) { s += g(); if ((peek || d === 20) && Math.abs(s) / Math.sqrt(d) > 1.96) { hit = true; break; } } const e = document.createElement('i'); if (hit) { e.className = 'w'; w++; } return e; })); runs++; tot += w; G.put($('.tl-r'), w + ' of 30 "won", although nothing was changed. On average over ' + runs + (runs > 1 ? ' runs: ' : ' run: ') + (tot / runs).toFixed(1)); });
          $('.tl-p').addEventListener('change', () => { runs = tot = 0; }); G.put($('.tl-r'), 'Press the button.');
        },
        read: 'Run it several times, and then tick "look every day". The false winners become many times more.'
      }
    ],
    prereqs: [['mfe-ssr-versions-hydration-cache', 'kept pages and their labels'], ['mfe-federated-nextjs-routing', 'the gate in front of the parts'], ['mfe-cross-communication', 'one decision for all parts']],
    related: ['mfe-ssr-versions-hydration-cache', 'mfe-independent-deploys-canaries', 'mfe-observability-team-attribution', 'mfe-cut-lcp-pdp', 'mfe-federated-nextjs-routing'],
    staff: [
      'After its date, an experiment turns the pipeline red.',
      'Two per cent of visitors get nothing new, for comparison.',
      'One list, one calculation, one format for all teams.',
      'Some things are decided and not tested.'
    ],
    sources: [
      ['Kohavi and others: Trustworthy Online Controlled Experiments', 'https://experimentguide.com/'],
      ['Microsoft Research: Diagnosing Sample Ratio Mismatch', 'https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/'],
      ['Google: Overlapping Experiment Infrastructure (layers)', 'https://research.google/pubs/overlapping-experiment-infrastructure-more-better-faster-experimentation/'],
      ['MDN: Vary, and what belongs in a cache key', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary'],
      ['MDN: Intersection Observer API', 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API'],
      ['Cloudflare: HTMLRewriter at the edge', 'https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/'],
      ['React: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot']
    ],
    portal: {
      good: ['The group is a hash of visitor **and** name of the experiment. Without the name, all experiments have the same groups. Thirty variants in the cache key would be 2^30 pages. So one neutral page with gaps is kept, and the edge fills them in: nothing flickers. A variant in the HTML but not in the key poisons the cache.', 'Conflicting experiments share a **layer**, so each person is in at most one. First check the division, then the winner. Exposure counts only if the place was visible. Fix duration and number beforehand: of 30 experiments without effect, at least one "wins" in 79 percent of cases.'],
      code: { lang: 'js', tags: ['a/b testing', 'cache key', 'srm', 'edge'], src: "function decide(visitor, page, experiments) {\n  const groups = {};\n  for (const e of experiments) {\n    if (!e.on || !e.pages.includes(page)) continue;\n    const place = bucket(`${visitor}:layer:${e.layer}`);            // 0 to 9999\n    if (place < e.from || place >= e.to) continue;                  // not in this one\n    groups[e.id] = e.variants[bucket(`${visitor}:${e.id}`, e.variants.length)];\n  }\n  return groups;\n}\n// edge: one kept page for all, only the gaps differ\nconst fill = (html, groups, pieces) =>\n  html.replace(/<!--gap:([\\w-]+)-->/g, (_, id) => pieces[id]?.[groups[id]] ?? pieces[id]?.A ?? '');" }
    }
  });
})();
