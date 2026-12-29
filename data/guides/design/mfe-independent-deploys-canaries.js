(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-independent-deploys-canaries', {
    schema: 3,
    id: 'mfe-independent-deploys-canaries',
    track: 'design',
    order: 34,
    level: 'Hard',
    title: 'Independent deploys with per-remote canaries and rollback in seconds',
    concepts: ['microfrontends', 'devops', 'reliability', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can release a part of a page to a few people first, let a program judge it, and go back within seconds.',
    ask: ['How often does each team release?', 'How quickly must one be able to go back?', 'How many visits per minute are there?', 'Does the new version store data in a new form?'],
    plain: 'The basket team releases version 42 on Friday. At 100 percent, for everybody. After ten minutes messages come in: on some phones "Buy" does nothing. "Quick, back!" Reverting the commit, building, testing, uploading: 25 minutes. In this time nobody with such a phone could buy anything. It would have been enough to give the new version to **one percent** first, and to have a switch.',
    start: {
      know: 'You know that a list says which version of each part is live, and that old files stay.',
      need: '**Uploading** and **switching on** are two different things. The files of a new version lie there for a long time before anybody gets them. Switching on is only a number in a small file: "42 for 1 percent". Going back is the same number, set to 0.'
    },
    words: [
      ['Upload', 'The files are there, but nobody uses them yet.'], ['Switch on', 'The plan says that visitors get them.'], ['Canary', 'A new version for a small part of the people.'], ['Share', 'How many percent get it.'], ['Sticky', 'Whoever has the new version keeps it.'], ['Rollback', 'Going back to the old version.'], ['Judge', 'A program that compares old and new.'], ['False alarm', 'The judge stops a version that was all right.'], ['Expand and contract', 'Change the form of data in several steps.'],
      ['Feature flag', 'A switch in the code. The new code is there, but it is on only for certain people.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['Upload and switch on.', 'Who gets it?', 'Let a program judge.', 'Go up in steps.', 'Several teams at once.', 'What the switch does not bring back.'] }
    ],
    lesson: [
      {
        title: 'Upload and switch on',
        body: [
          { word: ['Upload', 'Each version is built **once** and gets a folder of its own: `/basket/42/`. It is never changed. It can lie there for days without anybody noticing.'] },
          { word: ['Switch on', 'A small file, the plan, says who gets what:'] },
          { code: { label: 'plan.json', lang: 'json', src: "{ \"basket\": { \"stable\": \"41\", \"next\": \"42\", \"share\": 1 },\n  \"search\": { \"stable\": \"17\" } }" } },
          { word: ['Rollback', 'Going back means: `share` to 0. The files of 41 are still there. No build, no test, no waiting. New pages have it as soon as the plan has been read again, so after about ten seconds.'] },
          { play: { id: 'back', title: 'Try it: how long does going back take?', js: "const build = { 'revert the commit': 2, 'build': 8, 'tests': 10, 'upload': 3, 'switch on': 0.2 };\nconst sw = { 'change one number': 0.1, 'the plan is read again': 0.2 };\nconst sum = o => Object.values(o).reduce((a, b) => a + b, 0).toFixed(1);\nconst visits = 400;\nconsole.log('with a build: ', sum(build), 'minutes,', Math.round(sum(build) * visits), 'visits are hit');\nconsole.log('with a switch:', sum(sw), 'minutes,', Math.round(sum(sw) * visits), 'visits');", task: 'And if only 1 percent had the new version: how many would have been hit in the second case?' } },
          { think: { q: 'Why build only once and not again for "production"?', a: 'Otherwise you test one thing and release another. Settings that differ belong into the plan or are read at run time.' } }
        ]
      },
      {
        title: 'Who gets it?',
        body: [
          { word: ['Canary', 'The name comes from the birds that miners took along: they noticed bad air first. Here, a few visitors get the new version first.'] },
          { word: ['Sticky', 'If one drew lots for each page, somebody would jump back and forth between old and new. So calculate the group from the number of the visitor:'] },
          { play: { id: 'who', title: 'Try it: the group stays', js: "function place(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) % 10000 / 100; }\nconst has = (visitor, version, share) => place('basket:' + version + ':' + visitor) < share;\nconst people = Array.from({ length: 5000 }, (_, i) => 'v' + i);\nconst at5 = people.filter(v => has(v, 42, 5)), at25 = people.filter(v => has(v, 42, 25));\nconsole.log('5 %:', at5.length, '| 25 %:', at25.length);\nconsole.log('of the first ones still in it at 25 %:', at5.filter(v => at25.includes(v)).length);\nconst next = people.filter(v => has(v, 43, 5));\nconsole.log('hit by 42 and by 43:', at5.filter(v => next.includes(v)).length);", task: 'Take the version out of the text. Who then always gets new versions first?' } },
          'So nobody falls out when the share grows, and next time it hits other people.',
          { think: { q: 'What do you do **before** the first percent?', a: 'Give it to your own people. With an extra setting after signing in as staff, the team can look at the new version on the real page, with real data.' } }
        ]
      },
      {
        title: 'Let a program judge',
        body: [
          { word: ['Judge', 'Nobody stares at curves for two hours. A program looks every minute and compares: errors, speed, "Buy" pressed. With what does it compare?'] },
          'Not with last week, and not with yesterday. But with the **old version at the same moment**. If the payment service fails, both get worse, and the new version is not to blame.',
          { word: ['False alarm', 'And how large may the difference be? "Twice as many errors" sounds sensible, but with few visits it is often only chance:'] },
          { play: { id: 'judge', title: 'Try it: bad, or bad luck?', js: "function judge(old, next) {                                       // { visits, errors }\n  const p = (old.errors + next.errors) / (old.visits + next.visits);\n  const spread = Math.sqrt(p * (1 - p) * (1 / old.visits + 1 / next.visits));\n  const z = (next.errors / next.visits - old.errors / old.visits) / spread;   // how many steps apart\n  return z > 4 ? 'STOP' : z > 2 ? 'keep watching' : 'fine';\n}\nconst rate = x => (x.errors / x.visits * 100).toFixed(1) + ' %';\nfor (const [o, n] of [[{ visits: 40000, errors: 400 }, { visits: 100, errors: 3 }], [{ visits: 40000, errors: 400 }, { visits: 2000, errors: 60 }]])\n  console.log('old', rate(o), '| new', rate(n), 'of', n.visits, 'visits ->', judge(o, n));", task: 'Both times 3 percent against 1. Why does the judge decide differently?' } },
          'Because it looks so often, the limit has to be strict: 4 and not 2. Otherwise it would at some point stop every version.',
          { think: { q: 'The new version is so broken that it does not even report errors. How does one notice?', a: 'Each page says "I have started". If this is missing more often than with the old version, this counts as an error. The worst mistakes are silent.' } }
        ]
      },
      {
        title: 'Go up in steps',
        body: [
          { word: ['Share', 'With each step more people are hit, but one also learns more. A usual staircase: 1, 5, 25, 50, 100 percent.'] },
          { stepper: 'climb' },
          'Each step has a **minimum of time and of visits**. Ten minutes at night with three visits say nothing.',
          { play: { id: 'steps', title: 'Try it: the staircase', js: "const steps = [1, 5, 25, 50, 100];\nfunction next(state, seen) {                                      // seen: since the last step\n  if (seen.verdict === 'STOP') return { ...state, share: 0, done: 'stopped' };\n  if (seen.minutes < 10 || seen.visits < 500) return state;        // not enough yet\n  const i = steps.indexOf(state.share);\n  return steps[i + 1] ? { ...state, share: steps[i + 1] } : { ...state, done: 'is the new stable one' };\n}\nlet s = { version: 42, share: 1 };\nfor (const seen of [{ minutes: 10, visits: 40 }, { minutes: 90, visits: 520 }, { minutes: 10, visits: 1300 }, { minutes: 4, visits: 3000, verdict: 'STOP' }]) {\n  s = next(s, seen);\n  console.log(JSON.stringify(seen), '->', JSON.stringify(s));\n}", task: 'How long does it take at least until 100 percent? Is this too slow for an urgent correction?' } },
          'A stop needs no person. A person is told afterwards. Going up is also automatic, since otherwise everything stands at 5 percent over the weekend.',
          { demo: 0 },
          { think: { q: 'For a correction in an emergency you want to skip the steps. Allowed?', a: 'Going **back** is always at once. For a new version there is a quick way with shorter steps, and it has to be confirmed by a second person.' } }
        ]
      },
      {
        title: 'Flag or canary?',
        body: [
          'Both let few people see something new first. Many use the words as if they were the same. The difference: **what** is divided?',
          { word: ['Feature flag', 'One version of the code with an `if` in it. The switch decides which branch runs.'] },
          { table: { title: 'Two switches', head: ['', 'Canary', 'Flag'], rows: [
            ['what differs?', 'two **versions** of the whole part', 'two branches in **one** version'],
            ['the question', '"Is this version broken?"', '"Should people have this function?"'],
            ['lasts', 'an hour', 'days to weeks'],
            ['who switches?', 'a program', 'often the product manager'],
            ['finds', 'everything, also what one did not think of: a package, a setting', 'only what lies behind the `if`'],
            ['clean up', 'by itself', '**somebody has to delete it**']
          ] } },
          { play: { id: 'flags', title: 'Try it: one after the other', task: 'The new checkout has an error. What do you switch, and who does not notice anything?', js: "const visitors = Array.from({ length: 10_000 }, (_, i) => 'v' + i);\nconst bucket = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h % 100; };\nconst share = { canary: 100, flag: 5 };\nconst sees = v => {\n  const version = bucket(v + ':basket:42') < share.canary ? 42 : 41;\n  const fresh = version === 42 && bucket(v + ':new-checkout') < share.flag;      // the flag only exists in 42\n  return `${version}${fresh ? ' + new checkout' : ''}`;\n};\nconst count = {};\nfor (const v of visitors) count[sees(v)] = (count[sees(v)] ?? 0) + 1;\nconsole.log(count);" } },
          'So one uses them one after the other. First the version goes live with the flag **off**, by canary. If nothing breaks, version 42 is everywhere, and still nobody sees the new checkout. Then you open the flag slowly, for reasons of the subject.',
          'If the function is bad, switch the flag off. All the other changes in 42 remain. If the version is broken, go back to 41.',
          'And the bill for flags: each one doubles the number of possible states. Ten flags are 1,024. So give each one an owner and an end date, and let the pipeline complain when it has passed.',
          { think: { q: 'A new version only contains an update of a package. Flag or canary?', a: 'Canary. An update cannot be put behind an `if` sensibly, and it can break things of which nobody thinks.' } }
        ]
      },
      {
        title: 'Several teams at once',
        body: [
          'Basket tries 42, and at the same time search tries 18. If both hit the **same** people, errors of one are also counted for the other.',
          'The name of the part is in the calculation, so the groups are independent of each other. In both groups of the basket there are then equally many people with the new search:',
          { play: { id: 'both', title: 'Try it: two at once', js: "function place(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) % 10000 / 100; }\nconst people = Array.from({ length: 20000 }, (_, i) => 'v' + i);\nfunction blame(withName) {\n  const has = (v, part) => place((withName ? part + ':' : '') + v) < 20;\n  const r = { new: [0, 0], old: [0, 0] };\n  for (const v of people) {\n    const g = has(v, 'basket') ? r.new : r.old;\n    g[0]++; if (has(v, 'search')) g[1]++;                         // search 18 is broken, basket 42 is fine\n  }\n  return 'errors with new basket ' + (r.new[1] / r.new[0] * 100).toFixed(0) + ' %, with old ' + (r.old[1] / r.old[0] * 100).toFixed(0) + ' %';\n}\nconsole.log('same groups:       ', blame(false));\nconsole.log('independent groups:', blame(true));", task: 'What would the judge of the basket team do in the first case?' } },
          'In addition each error report says which versions stood on the page, and from which part the error comes. So the right team is told.',
          { think: { q: 'Two parts have changed their contract with each other, and the new ones only fit together. What now?', a: 'This should not happen: first both have to understand both forms. Otherwise independent releases are not possible.' } }
        ]
      },
      {
        title: 'What the switch does not bring back',
        body: [
          'Version 42 has a mistake, you go back to 41. All good? Not if 42 has **stored** something that 41 cannot read:',
          { play: { id: 'data', title: 'Try it: going back with new data', js: "const store = {};\nconst v41 = { read: () => Number(store.basket?.count) };                                   // knows only { count }\nconst v42 = { write: () => { store.basket = { items: [{ id: 'pen', n: 2 }] }; } };\nconst careful = { write: () => { store.basket = { count: 2, items: [{ id: 'pen', n: 2 }] }; } };   // both forms\nv42.write();\nconsole.log('42 wrote, 41 reads:     ', v41.read());\ncareful.write();\nconsole.log('both forms, 41 reads:   ', v41.read());", task: 'In which order would you release: reading the new form, writing the new form, dropping the old one?' } },
          { word: ['Expand and contract', 'So with stored data, in `localStorage` as well as in the database: first a version that can **read** both. Only when it is at 100 percent, one that **writes** the new form. So going back is possible at each moment.'] },
          'And one more thing: an **open page** keeps its versions until it is loaded anew. This is right, since a page must not change under somebody\'s fingers. Only for a really dangerous mistake is there a signal that says "please reload".',
          { demo: 1 },
          { think: { q: 'How do you know that the switch works at all?', a: 'Use it regularly, for example once a month with a harmless version. An emergency switch that nobody has ever pressed is a hope.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Two complete environments?', body: [
        'Blue-green means: everything twice, and change over at once. That is simple for one app. With six independent parts, one would always switch all together. Then the independence is gone.'
      ] },
      { title: 'Good tests instead?', body: [
        'Both. Tests find what one has thought of. The canary finds the rest: old phones, strange data, extensions in the browser.'
      ] },
      { title: 'Server parts', body: [
        'If the part is drawn on the server, the same plan applies there. The versions are written into the page, so that the browser goes on with the same ones.'
      ] },
      { title: 'Speed as a judge', body: [
        'Compare not only errors, but also LCP and INP. A version that is 400 ms slower breaks nothing and is still a bad release.'
      ] }
    ],
    walk: [
      'The calculation and the judge together:',
      { code: { label: 'canary.js', lang: 'js', src: "import { createHash } from 'node:crypto';\n\n// the same text always gives the same number from 0 to 100\nconst place = text => createHash('sha256').update(text).digest().readUInt32BE(0) / 2 ** 32 * 100;\n\nexport const pick = (plan, visitor) => Object.fromEntries(\n  Object.entries(plan).map(([part, { stable, next, share = 0 }]) =>\n    [part, next && place(`${part}:${next}:${visitor}`) < share ? next : stable]));\n\nexport function judge(old, next) {                              // { visits, errors } at the same time\n  if (next.visits === 0 || old.visits === 0) return 'wait';\n  const p = (old.errors + next.errors) / (old.visits + next.visits);\n  const spread = Math.sqrt(p * (1 - p) * (1 / old.visits + 1 / next.visits));\n  if (spread === 0) return 'fine';\n  const z = (next.errors / next.visits - old.errors / old.visits) / spread;\n  return z > 4 && next.errors >= 5 ? 'stop' : z > 2 ? 'wait' : 'fine';\n}\n\nconst STEPS = [1, 5, 25, 50, 100];\n\n// called every minute; numbers: since the last step, split by version\nexport function step(entry, numbers, { now, minMinutes = 10, minVisits = 500 }) {\n  if (!entry.next) return entry;\n  const verdict = judge(numbers.old, numbers.next);\n  if (verdict === 'stop') return { stable: entry.stable, stopped: entry.next, at: now };     // back, at once\n  const long = now - entry.at >= minMinutes * 60_000, many = numbers.next.visits >= minVisits;\n  if (verdict === 'wait' || !long || !many) return entry;\n  const up = STEPS.find(s => s > entry.share);\n  if (up === undefined) return { stable: entry.next, at: now };                              // it is the stable one now\n  return { ...entry, share: up, at: now };\n}" } },
      'And reading data in both forms, as long as both versions are about:',
      { code: { label: 'basket-storage.js', lang: 'js', src: "export function readBasket(storage) {\n  const raw = JSON.parse(storage.getItem('basket') ?? 'null');\n  if (!raw) return [];\n  if (Array.isArray(raw.items)) return raw.items;                // new form\n  return Object.entries(raw.byId ?? {}).map(([id, n]) => ({ id, n }));      // old form\n}\n\nexport function writeBasket(storage, items) {                    // both forms, until nobody has the old version\n  storage.setItem('basket', JSON.stringify({ items, byId: Object.fromEntries(items.map(i => [i.id, i.n])) }));\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['`${part}:${next}:${visitor}`', 'Three things: another part, another version, other people.'],
        ["return { stable: entry.stable, … }", 'Going back is a normal result, no emergency.'],
        ['next.errors >= 5', 'Nobody stops because of a single error.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Going back means reverting and building again.', right: 'Change a number in the plan. The old files are there.' },
      { wrong: '`Math.random() < 0.05` for each page.', right: 'Calculate from part, version and visitor.' },
      { wrong: 'Comparing with last week.', right: 'With the old version at the same moment.' },
      { wrong: '"Stop at twice as many errors."', right: 'Ask whether it could be chance, with a strict limit.' },
      { wrong: 'The new version changes the stored form, and the old one cannot read it.', right: 'First read both, then write the new one.' }
    ],
    say: [
      'I separate uploading from switching on. Each version is built once and lies in a folder that never changes. A small plan says which one is stable, which is next, and for how many percent. Going back is one number.',
      'Who gets it is calculated from part, version and visitor. So people keep their version, other people are hit next time, and two teams can try something at the same time.',
      'A program compares every minute with the old version at the same moment, and asks whether the difference could be chance. It goes 1, 5, 25, 50, 100, each with a minimum of time and visits. It stops by itself.',
      'What the switch does not bring back is data. So first a version that reads both forms, and then one that writes the new one.'
    ],
    follow: [
      ['How many visits does one need at 1 percent?', 'To find a doubling from 1 to 2 percent errors, some thousands. With little traffic, therefore begin at 10 percent, or stay longer on one step.'],
      ['What if the plan itself is wrong?', 'It is checked like code: do these versions exist, do their contracts fit, is the share between 0 and 100? And the last good plan stays, so that one can also take back the plan.'],
      ['How do the visitors notice that they have the canary?', 'Not at all. But support can see it: the versions stand in each error report and at the bottom of the page for staff.'],
      ['Who may press the switch?', 'For going back, everybody on duty, without asking. For going up, the team itself. Both are written down with name and reason.'],
      ['Feature flag or canary?', 'Canary asks whether a version is broken, for an hour, judged by a program. A flag asks whether people should have a function, for days, decided by the product. Usually first the canary with the flag off, then the flag.']
    ],
    quiz: [
      ['What is the difference between uploading and switching on?', 'Uploaded files are there, but only the plan decides who gets them.'],
      ['How does one go back?', 'By a number in the plan, without a build.'],
      ['From what is the group calculated?', 'Part, version and visitor.'],
      ['With what does the judge compare?', 'With the old version at the same moment.'],
      ['Why is "twice as many errors" a bad rule?', 'With few visits it is often chance.'],
      ['What does the switch not bring back?', 'Data that the new version has stored.'],
      ['Which of the two must somebody delete at the end?', 'The flag. It stays in the code as an `if`.']
    ],
    takeaways: [
      'Uploading is not releasing.',
      'Going back is a number.',
      'People keep their version.',
      'Compare at the same moment.',
      'First read both forms, then write the new one.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 180', title: 'Two separate steps',
        desc: 'Folders 41 and 42 exist; plan 99 to 41, 1 to 42.',
        caption: 'Both versions lie there all the time. Only the plan decides who goes where.',
        svg: `${B(4, 62, 86, 54, 'f-grey', 'visitors')}${A('M92 89 H118')}${B(122, 50, 100, 78, 'f-yellow', 'plan', '42 for 1 %')}${A('M224 76 L256 44')}${A('M224 104 L256 136')}${T(232, 44, '99 %', 'd-dim d-small d-mid')}${T(234, 142, '1 %', 'd-dim d-small d-mid')}${B(260, 12, 96, 58, 'f-blue', '/basket/41', 'stable')}${B(260, 108, 96, 58, 'f-green', '/basket/42', 'next')}`
      }
    ],
    steppers: [
      {
        id: 'climb', viewBox: '0 0 360 130', title: 'Up in steps, down at once',
        desc: '1, 5, 25, stop 0.',
        svg: frames([[[1], 'fine', 'f-green', '1 percent. Ten minutes and 500 visits: nothing noticeable.'], [[1, 5], 'fine', 'f-green', '5 percent.'], [[1, 5, 25], 'fine', 'f-green', '25 percent. Now rarer phones are among them.'], [[1, 5, 25, 0], 'stop', 'f-red', 'More errors than chance would explain. Back to 0, within seconds, without a person.']].map(([s, v, c, t]) => [t, `<path class="d-line" d="M20 108 H350"/>${s.map((x, i) => `<rect class="${i === s.length - 1 ? c : 'f-grey'}" x="${30 + i * 80}" y="${108 - Math.max(3, x * 3)}" width="60" height="${Math.max(3, x * 3)}" rx="3"/>` + T(60 + i * 80, 124, x + ' %', 'd-dim d-small d-mid')).join('')}${T(310, 24, v, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Be the judge',
        intro: 'The old version has 1 percent errors. The new one has run for a while. Would you stop it?',
        markup: `<div class="demo-stage"><p>New version: <b class="bj-q"></b></p></div><div class="demo-controls"><button type="button" data-a="1">Stop</button><button type="button" data-a="0">Let it run on</button><button type="button" class="bj-n">Next</button></div><p class="demo-readout bj-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [[100, 3], [2000, 60], [10000, 105], [50, 2], [5000, 90]]; let at = 0;
          const z = ([v, e]) => { const o = [40000, 400], p = (o[1] + e) / (o[0] + v); return (e / v - .01) / Math.sqrt(p * (1 - p) * (1 / o[0] + 1 / v)); };
          const draw = () => { const [v, e] = Q[at]; G.put($('.bj-q'), e + ' errors in ' + v + ' visits (' + (e / v * 100).toFixed(1) + ' %)'); G.put($('.bj-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const k = z(Q[at]), stop = k > 4; G.put($('.bj-r'), ((+b.dataset.a === 1) === stop ? 'The program says so too. ' : 'The program decides differently. ') + (stop ? 'Chance hardly ever does this (' : k > 2 ? 'Unusual, so do not go up yet (' : 'Chance does this easily (') + k.toFixed(1) + ' steps, the limit is 4).'); });
          $('.bj-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: '3 percent of 100 visits and 3 percent of 2,000 visits are not the same news.'
      },
      {
        title: 'Friday, 6 PM',
        intro: 'Version 42 breaks "Buy" on every tenth phone. 400 visits per minute.',
        markup: `<div class="demo-controls"><label>Given to <select class="fr-s"><option value="1">1 %</option><option value="25">25 %</option><option value="100" selected>100 %</option></select></label><label>Noticed by <select class="fr-n"><option value="20" selected>messages from customers (20 min)</option><option value="2">the program (2 min)</option></select></label><label>Going back <select class="fr-b"><option value="25" selected>new build (25 min)</option><option value="0.2">number in the plan (10 s)</option></select></label></div><div class="demo-stage"><b class="fr-o"></b></div><p class="demo-readout fr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const m = +$('.fr-n').value + +$('.fr-b').value, n = 400 * m * $('.fr-s').value / 100 / 10; G.put($('.fr-o'), (n < 1 ? 'fewer than 1' : 'about ' + Math.round(n).toLocaleString('en-IN')) + ' visitors could not buy'); G.put($('.fr-r'), 'It lasted ' + (m < 1 ? '10 seconds' : Math.round(m) + ' minutes') + '.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Change one setting at a time. All three multiply.'
      }
    ],
    prereqs: [['mfe-remote-entry-contracts', 'how a part is found by its version'], ['mfe-concurrent-ab-experiments', 'dividing people into groups'], ['mfe-observability-team-attribution', 'errors by part']],
    related: ['mfe-remote-entry-contracts', 'mfe-concurrent-ab-experiments', 'mfe-observability-team-attribution', 'mfe-fault-isolation-degradation', 'mfe-ssr-versions-hydration-cache'],
    staff: [
      'The plan file needs a check and a way by hand of its own.',
      'Practise going back once a month.',
      'Few visitors: no judge, but a quick way back.',
      'Is it broken: canary. Do we want it: flag.'
    ],
    sources: [
      ['Google SRE Workbook: Canarying Releases', 'https://sre.google/workbook/canarying-releases/'],
      ['Martin Fowler: Canary Release (Danilo Sato)', 'https://martinfowler.com/bliki/CanaryRelease.html'],
      ['Martin Fowler: Feature Toggles (Pete Hodgson)', 'https://martinfowler.com/articles/feature-toggles.html'],
      ['Martin Fowler: Parallel Change (Danilo Sato)', 'https://martinfowler.com/bliki/ParallelChange.html'],
      ['Node.js: crypto.createHash', 'https://nodejs.org/api/crypto.html#cryptocreatehashalgorithm-options'],
      ['MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'],
      ['MDN: Window.localStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage']
    ],
    portal: {
      good: ['Separate **uploading** (built once, a folder that never changes) from **switching on** (a plan: stable, next, share). Going back is one number and no build. The group is a hash of part, version and visitor: nobody falls out when the share grows, other people are hit next time, and two canaries do not blame each other.', 'A judge compares every minute with the old version **at the same moment** and asks whether the difference could be chance, with a strict limit. 1, 5, 25, 50, 100 percent, with a minimum of time and visits. First release a version that reads both forms of the data, and then one that writes the new form.'],
      code: { lang: 'js', tags: ['canary', 'rollback', 'deploy', 'hash'], src: "// the same text always gives the same number from 0 to 100\nconst place = text =>\n  createHash('sha256').update(text).digest().readUInt32BE(0) / 2 ** 32 * 100;\n\n// plan: { basket: { stable: '41', next: '42', share: 5 } }\nexport const pick = (plan, visitor) => Object.fromEntries(\n  Object.entries(plan).map(([part, { stable, next, share = 0 }]) => [\n    part,\n    next && place(`${part}:${next}:${visitor}`) < share ? next : stable,\n  ]));\n// going back: share 0. No build, the files of 41 are still there." }
    }
  });
})();
