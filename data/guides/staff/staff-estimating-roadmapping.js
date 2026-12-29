(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('staff-estimating-roadmapping', {
    schema: 3,
    id: 'staff-estimating-roadmapping',
    track: 'staff',
    order: 5,
    level: 'Hard',
    title: 'Estimating, scoping and roadmapping ambiguous frontend projects',
    concepts: ['staff', 'planning', 'prioritization', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can answer "How long will it take?" honestly and usefully, even if much is still unclear.',
    ask: ['What is the date for?', 'What has to work on that day, and what may come later?', 'What do we not know yet?', 'Who else has to deliver something?'],
    plain: 'In the corridor somebody asks: "The new checkout, how long will that take? Just roughly." You say: "About six weeks." On the same evening it stands in a plan: "Checkout finished on 15 March." In April it is still not finished. Everybody worked hard, nobody made a big mistake. What went wrong? The number was a guess, it was heard as a **promise**, and half of the work had not occurred to anybody.',
    start: {
      know: 'You know how a proposal is written, and that one can leave out part of a task.',
      need: 'Three words that are often mixed up. A **goal** is what somebody wishes. An **estimate** is what you believe. A **promise** is what you stand by. If you say each time which of the three it is, half of the trouble is already gone.'
    },
    words: [
      ['Estimate', 'What you believe, with all uncertainty.'], ['Promise', 'What others may rely on.'], ['Range', '"9 to 14 weeks" instead of one number.'], ['Assumption', 'What has to be true for the estimate to hold.'], ['Spike', 'A short trial to find out something.'], ['Scope', 'What belongs to it and what does not.'], ['Slice', 'A thin piece that goes through everything and works.'], ['Planning fallacy', 'Everybody believes that this time it will go smoothly.'], ['Velocity', 'How much a team really finishes per week.'],
      ['Dependency map', 'A drawing: what must be finished before what?'],
      ['Critical path', 'The longest chain in this drawing. It decides the earliest end.'],
      ['Confidence level', 'How sure you are of a date, in percent.']
    ],
    big: [
      { figure: 'cone' },
      { ordered: ['What is the date for?', 'Find the forgotten half.', 'Three numbers instead of one.', 'The dangerous part first.', 'Slices that work.', 'Speak up early.'] }
    ],
    lesson: [
      {
        title: 'What is the date for?',
        body: [
          { word: ['Estimate', 'In the corridor you say: "I will tell you on Thursday. What do you need it for?" That is no excuse, it is the most important question.'] },
          { word: ['Promise', 'Because the answer decides what you do:'] },
          { table: { title: 'The same question, three meanings', head: ['Answer', 'What you do'], rows: [
            ['"The sale begins on 1 March."', 'The date is fixed. Ask what **fits** into the time.'],
            ['"I am planning the next quarter."', 'A rough range is enough.'],
            ['"We are deciding whether to do it at all."', '"Weeks or months?" is enough.']
          ] } },
          { word: ['Scope', 'With a fixed date the question is: "If this is missing on 1 March, do we postpone the sale?" If the answer is no, it does not belong in the first version.'] },
          { think: { q: 'Your manager insists: "I need a number, now." What do you say?', a: '"Between two and four months. On Thursday I can say it more exactly." This is honest and is hard to misunderstand as a date.' } }
        ]
      },
      {
        title: 'The forgotten half',
        body: [
          { word: ['Planning fallacy', 'We estimate what we **see**: the form, the button. What we do not see we forget, and each time we believe that this time it will go smoothly.'] },
          'For web pages it is nearly always the same things. Go through this list each time:',
          { list: ['error messages, empty and loading states', 'keyboard and screen reader', 'small phones', 'translations', 'old data that does not fit', 'tests, measuring, a slow release', 'questions, meetings, holidays, other people\'s reviews'] },
          { play: { id: 'half', title: 'Try it: what one sees and what one forgets', js: "const seen = { form: 5, payment: 6, summary: 3 };\nconst forgotten = { 'errors and empty': 3, keyboard: 2, phone: 2, 'old orders': 3, tests: 3, 'measure and release': 2 };\nconst sum = o => Object.values(o).reduce((a, b) => a + b, 0);\nconsole.log('seen:', sum(seen), 'days');\nconsole.log('forgotten:', sum(forgotten), 'days');\nconst perWeek = 3.5;                                      // days a week on which one really gets to it\nconsole.log('in calendar weeks:', (sum(seen) / 5).toFixed(1), 'believed,', ((sum(seen) + sum(forgotten)) / perWeek).toFixed(1), 'real');", task: 'Why 3.5 days a week and not 5? Count your own last week.' } },
          { think: { q: 'How do you find what is missing in **your** list?', a: 'Take the last finished project and look at what it really consisted of. The surprises of last time are the best list for next time.' } }
        ]
      },
      {
        title: 'Three numbers',
        body: [
          { word: ['Range', 'Ask yourself for each part: how long if it goes well, how long normally, how long if it goes badly?'] },
          'Payment: 5, 8, 18 days. Notice: upwards there is much more room than downwards. Good luck saves three days, bad luck costs ten.',
          'So one must **not** add up the normal numbers. The sum is nearly always too small. Let the computer play the project through 10,000 times:',
          { play: { id: 'monte', title: 'Try it: play it through 10,000 times', js: "const parts = { seats: [6, 10, 20], payment: [5, 8, 18], errors: [3, 5, 9], phone: [2, 4, 9], release: [2, 3, 8] };\nfunction draw([good, normal, bad]) {\n  const u = Math.random(), turn = (normal - good) / (bad - good);\n  return u < turn ? good + Math.sqrt(u * (bad - good) * (normal - good)) : bad - Math.sqrt((1 - u) * (bad - good) * (bad - normal));\n}\nconst runs = Array.from({ length: 10000 }, () => Object.values(parts).reduce((s, p) => s + draw(p), 0)).sort((a, b) => a - b);\nconst normal = Object.values(parts).reduce((s, p) => s + p[1], 0);\nconsole.log('normal ones added up:', normal, 'days. Holds in', Math.round(runs.filter(r => r <= normal).length / 100), '% of cases');\nconsole.log('holds in 50 %:', Math.round(runs[5000]), ' in 85 %:', Math.round(runs[8500]), 'days');", task: 'Which of these numbers would you give for a date on which others rely?' } },
          { word: ['Assumption', 'And with the number go the conditions: "9 to 12 weeks, if the bank gives us test access by 10 January." If the condition falls, so does the number, and everybody knew it.'] },
          { think: { q: 'May one simply double the number secretly?', a: 'No. If it is found out, nobody believes your next one. Name the reserve openly: "one week at the end in which nothing new is built".' } }
        ]
      },
      {
        title: 'How sure are you?',
        body: [
          '"Finished on 12 March." A date alone hides the most important thing: is this nearly certain, or a coin toss?',
          { word: ['Confidence level', '"50 percent" means: in one of two such projects we are later. "85 percent" means: in one of seven.'] },
          'From the 10,000 runs you can read any level. Sort all results and count up to it. What do you then say to whom?',
          { table: { title: 'Which number for whom?', head: ['For what', 'Level', 'Example'], rows: [
            ['a goal within the team', '50 percent', '"We aim for 1 March."'],
            ['a date on which others rely', '85 percent', '"Sales can plan with 22 March."'],
            ['printed, with penalty', '95 percent, or make the scope smaller', '"On 5 April, or on 1 March without instalments."']
          ] } },
          'Always say both sentences: "Probably 1 March. If you want to print it, 22 March." The other person can then choose what risk they carry. If you give only the first date, they print it. And if you give only the second one, they think you are lazy.',
          'How do you become better at it? Write down your level each time, and afterwards what happened:',
          { play: { id: 'sure', title: 'Try it: are your 80 percent really 80?', task: 'Add ten estimates of your own. Are you too optimistic?', js: "const past = [                       // \"I am 80 percent sure that it takes at most … days\", and what it was\n  [5, 4], [3, 6], [8, 7], [2, 2], [10, 15], [4, 3], [6, 9], [5, 5], [3, 3], [7, 12],\n];\nconst right = past.filter(([said, was]) => was <= said).length;\nconsole.log('said: 80 % sure. Right in', right, 'of', past.length, 'cases');\nconst factors = past.map(([said, was]) => was / said).sort((a, b) => a - b);\nconsole.log('for real 80 percent, multiply your numbers by', factors[Math.ceil(factors.length * 0.8) - 1].toFixed(1));" } },
          'Nearly everybody is right in 6 of 10 cases when they say "80 percent". This is no lack of ability. One simply does not see the surprises beforehand. Whoever knows their factor calculates it in.',
          { think: { q: 'Somebody asks: "Is 85 percent not simply a buffer?"', a: 'It is an honest buffer: visible, calculated, and with a reason. A secret buffer is the opposite. It is discovered at some time, and then every number is cut.' } }
        ]
      },
      {
        title: 'The dangerous part first',
        body: [
          'Most people begin with the easy things, since it feels good: "80 percent finished!" Then comes the interface of the bank, and it can do something quite different.',
          { word: ['Spike', 'So before you give a narrower range, try out the most uncertain part for **two days**. Throw away the code. What you wanted is the answer: does it work at all?'] },
          { stepper: 'order' },
          { play: { id: 'risk', title: 'Try it: which part first?', js: "const parts = [\n  { name: 'form', good: 4, bad: 6 }, { name: 'bank interface', good: 3, bad: 25 },\n  { name: 'summary', good: 2, bad: 4 }, { name: 'old orders', good: 2, bad: 12 },\n];\nfor (const p of parts.toSorted((a, b) => (b.bad - b.good) - (a.bad - a.good)))\n  console.log(p.name.padEnd(15), 'uncertain by', String(p.bad - p.good).padStart(2), 'days', '#'.repeat(p.bad - p.good));", task: 'After the trial you know: the bank takes 8 to 10 days. What becomes of the whole range?' } },
          { think: { q: 'The trial shows that it does not work. Were the two days wasted?', a: 'They were the best two days of the project. The alternative would have been to find out in week eight.' } }
        ]
      },
      {
        title: 'What waits for what? The dependency map',
        body: [
          'Eight tasks of five days each, four people. Is that ten days? Only if nobody has to wait. Mostly they do: the page needs the interface, the interface needs the contract with the bank.',
          { word: ['Dependency map', 'Draw each task as a box, and an arrow to everything that has to wait for it. A sheet of paper is enough.'] },
          { word: ['Critical path', 'The longest chain of arrows. If one task in it takes a day longer, the whole project takes a day longer. Everything else has some air.'] },
          { play: { id: 'path', title: 'Try it: find the longest chain', task: 'Shorten `form` by three days. Does the project become quicker? And `api`?', js: "const tasks = {\n  contract: { days: 4, needs: [] },\n  design:   { days: 5, needs: [] },\n  api:      { days: 8, needs: ['contract'] },\n  form:     { days: 6, needs: ['design'] },\n  payment:  { days: 6, needs: ['api', 'form'] },\n  texts:    { days: 3, needs: ['design'] },\n  test:     { days: 4, needs: ['payment', 'texts'] },\n};\nconst end = {};\nconst finish = name => end[name] ??= Math.max(0, ...tasks[name].needs.map(finish)) + tasks[name].days;\nconst last = Object.keys(tasks).reduce((a, b) => (finish(a) >= finish(b) ? a : b));\nconst path = [last];\nwhile (tasks[path[0]].needs.length) path.unshift(tasks[path[0]].needs.reduce((a, b) => (finish(a) >= finish(b) ? a : b)));\nfor (const name in tasks) console.log(name.padEnd(9), ' '.repeat(finish(name) - tasks[name].days) + '='.repeat(tasks[name].days), path.includes(name) ? '<- on the path' : '');\nconsole.log('altogether', finish(last), 'days:', path.join(' -> '));" } },
          'Three things that one sees only here:',
          { ordered: ['More people on `form` bring nothing. It has a day of air anyway.', 'The most valuable step is to loosen an arrow. If the team agrees on the form of the answer, `payment` can begin with an invented answer and does not have to wait for `api`.', 'Arrows to **other teams** are the most dangerous ones. Mark them in red and ask about them each week.'] },
          { think: { q: 'A task is not on the longest chain. May it be late?', a: 'As long as it has air. If it takes longer than its air, it becomes part of the longest chain itself. So look at the map again each week.' } }
        ]
      },
      {
        title: 'Slices that work',
        body: [
          { word: ['Slice', 'Do not build first all the forms, then all the interfaces, then all the errors. But a **thin** piece that goes through everything: one person can buy one product with one card.'] },
          'It looks poor, but it works from beginning to end. After two weeks you see something real, and the date becomes more certain, since the surprises have already come.',
          { word: ['Velocity', 'And from then on you no longer need to guess. Count how much is really finished in each week:'] },
          { play: { id: 'forecast', title: 'Try it: calculate instead of guessing', js: "const done = [3, 5, 2, 4, 4], left = 30;                      // tasks finished per week\nconst runs = Array.from({ length: 5000 }, () => {\n  let open = left, weeks = 0;\n  while (open > 0) { open -= done[Math.floor(Math.random() * done.length)]; weeks++; }\n  return weeks;\n}).sort((a, b) => a - b);\nconsole.log('left:', left, '| so far per week:', done.join(', '));\nconsole.log('in 50 % of cases after', runs[2500], 'weeks, in 85 % after', runs[4250], 'weeks');", task: 'What happens to the forecast if each week two new tasks are added?' } },
          { demo: 0 },
          { think: { q: 'Why is "payment is 80 percent finished" no useful information?', a: 'Because the last 20 percent often take as long as the first 80. A slice works or it does not. There is nothing in between.' } }
        ]
      },
      {
        title: 'Speak up early',
        body: [
          'In week four an assumption falls: the bank gives access only in February. Most people now hope to catch up. In week eleven they say it, two days before the date. **That** is what destroys trust, not the delay.',
          'So say it on the same day, in four sentences:',
          { ordered: ['**What**: "The access comes three weeks later."', '**What it means**: "With everything, it will be 22 March instead of 1 March."', '**The choice**: "Either postpone. Or begin on 1 March without instalments. Or with the old payment page."', '**Your suggestion**: "I would begin without instalments. Only 4 percent use them."'] },
          'Notice: the estimate is not talked down. What moves is the **scope**.',
          { demo: 1 },
          { think: { q: 'Somebody suggests: "Then we will give you three more people." Does this help?', a: 'Three weeks before the end hardly ever. They have to be trained, and those who train them are the very ones who are missing then. Leaving something out works at once.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A plan for half a year', body: [
        'The further away, the coarser: "now" with tasks, "next" with topics, "later" with questions. No dates for "later", since they would be invented.'
      ] },
      { title: 'Something quite new', body: [
        'If nobody has ever done it, do not estimate the whole, but the next step: "In three weeks I can say whether it works. That costs so much. Then we decide."'
      ] },
      { title: 'Afterwards', body: [
        'Compare what you believed with what it was, for each part. Not in order to find somebody to blame, but to get to know your own factor. Many people are always wrong by the same amount.'
      ] },
      { title: 'Everything is important', body: [
        'Put all parts in one row, and draw a line where the time ends. Then nobody has to call anything unimportant. One only has to say what comes before what.'
      ] }
    ],
    walk: [
      'How an estimate can look in writing. It is (invented):',
      { table: { title: 'New checkout: estimate of 10 December (invented)', head: ['Part', 'Text'], rows: [
        ['For what', 'Sale on 1 March. The date is fixed.'],
        ['Range', '9 to 12 weeks. In 85 of 100 cases by 5 March.'],
        ['In it by 1 March', 'Card, UPI, one address, error messages, keyboard.'],
        ['Later', 'Instalments, several addresses.'],
        ['Assumptions', 'Test access by 10 January. Two people, not less.'],
        ['Most dangerous', 'The interface of the bank. Trial on 12 and 13 December.'],
        ['Next news', 'On 14 December, with a narrower range.']
      ] } },
      'And the calculation for it:',
      { code: { label: 'forecast.js', lang: 'js', src: "// each part: { range: [good, normal, bad], chance } in days\nexport function draw([good, normal, bad], random = Math.random) {\n  if (good === bad) return good;\n  const u = random(), turn = (normal - good) / (bad - good);\n  return u < turn\n    ? good + Math.sqrt(u * (bad - good) * (normal - good))\n    : bad - Math.sqrt((1 - u) * (bad - good) * (bad - normal));\n}\n\nexport function forecast(parts, { runs = 10_000, random = Math.random } = {}) {\n  const totals = Array.from({ length: runs }, () => {\n    const luck = 0.85 + random() * 0.4;                                   // some projects go worse in ALL parts\n    return parts.reduce((sum, { range, chance = 1 }) => sum + (random() < chance ? draw(range, random) * luck : 0), 0);\n  }).sort((a, b) => a - b);\n  const at = share => totals[Math.min(runs - 1, Math.floor(runs * share))];\n  return { half: at(0.5), safe: at(0.85), holds: days => totals.filter(t => t <= days).length / runs };\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['chance', 'For things that may not come at all: "30 percent that the law changes".'],
        ['luck', 'Bad luck often comes together: a sick colleague delays everything.'],
        ['at(0.85)', 'The number for a promise. The middle one is wrong in half of the cases.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A number in the corridor.', right: '"On Thursday. What do you need it for?"' },
      { wrong: 'Adding up the normal values.', right: 'Bad luck costs more than good luck saves. Play it through.' },
      { wrong: 'Estimating only what one sees on the design.', right: 'Go through the list of forgotten things each time.' },
      { wrong: 'The easy parts first.', right: 'Two days for the most dangerous part.' },
      { wrong: 'Hoping until the last week.', right: 'Say it on the same day, with a choice.' },
      { wrong: 'Adding up all tasks and dividing by the number of people.', right: 'Tasks wait for each other. Draw the dependencies. The longest chain gives the earliest end.' },
      { wrong: 'A date without saying how sure it is.', right: '"Probably 1 March, with 85 percent certainty 22 March."' }
    ],
    say: [
      'First I ask what the date is for and what has to work on that day. If it is fixed, I ask what fits into the time.',
      'Then I collect all parts, also those that nobody sees: errors, keyboard, phone, old data, release. For each I give three numbers. The answer is a range with a probability, and with the assumptions on which it rests.',
      'I try out the most dangerous part for two days before I name a narrower range. We build in slices that go through everything, so that something works after two weeks.',
      'If an assumption falls, I say so on the same day: what it means, two or three ways, and which one I would take. Then the scope moves, and not the truth.'
    ],
    follow: [
      ['What if they insist on one single number?', 'Give the one that holds in 85 of 100 cases, and say so: "14 weeks. In half of the cases it will be 12."'],
      ['What do you think of story points?', 'They help a team to talk about size. For a date, it is simpler to count finished tasks per week.'],
      ['You were wrong. How do you tell of it?', 'With numbers: "I said 6 weeks, it took 11. I had forgotten the old data and the release. Since then I go through a list." That is a strong answer.'],
      ['How exact does an estimate have to be?', 'As exact as the decision needs. If one would do it at three as well as at six months, more exact work brings nothing.'],
      ['What is the critical path?', 'The longest chain of tasks that wait for each other. A day of delay in it is a day of delay for the project. So I look at it first, and try to loosen arrows, for example with an agreed answer of the API.'],
      ['Which confidence level do you give?', 'Within the team 50 percent as a goal. For dates on which others rely, about 85. And I say which one it is.']
    ],
    quiz: [
      ['What is the difference between an estimate and a promise?', 'An estimate is what you believe, a promise is what others rely on.'],
      ['Why is the sum of the normal values too small?', 'Bad luck costs more than good luck saves.'],
      ['What do you do first?', 'The most uncertain part, for two days.'],
      ['What is a slice?', 'A thin piece that goes through everything and works.'],
      ['When do you say that it will be late?', 'On the day on which you notice it.'],
      ['What moves if the date is fixed?', 'The scope.'],
      ['A task has two days of air. It gets one day late. What happens to the end?', 'Nothing. Only when the air is used up does the end move.']
    ],
    takeaways: [
      'Goal, estimate, promise: say which.',
      'Half of the work is invisible.',
      'A range, and on what it rests.',
      'First what frightens you.',
      'Bad news early is good news.'
    ],
    figures: [
      {
        id: 'cone', viewBox: '0 0 360 180', title: 'The range gets narrower',
        desc: 'Wide at the beginning, narrower after trial, after slice, end.',
        caption: 'It does not get narrower by thinking longer, but by finding something out.',
        svg: `<path class="f-blue" d="M20 20 L120 44 L220 64 L340 88 L340 92 L220 116 L120 140 L20 164 Z"/>${[[24, '4 to 20'], [120, '7 to 14'], [220, '9 to 12'], [330, '11']].map(([x, t], i) => `<path class="d-line d-dash" d="M${x} ${i === 3 ? 74 : 20} V${i === 3 ? 108 : 164}"/>`).join('')}${T(66, 96, '4 to 20', 'd-bold d-mid')}${T(168, 96, '7 to 14', 'd-bold d-mid')}${T(268, 95, '9 to 12', 'd-bold d-mid')}${T(28, 178, 'idea', 'd-dim d-small')}${T(120, 178, 'after the trial', 'd-dim d-small d-mid')}${T(228, 178, 'first slice', 'd-dim d-small d-mid')}${T(334, 178, 'end', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'order', viewBox: '0 0 360 130', title: 'Easy first, or dangerous first',
        desc: 'Easy first: surprise week 8; dangerous first: surprise week 1.',
        svg: frames([[[['form', 90, 'f-green'], ['summary', 80, 'f-green'], ['', 90, 'f-grey'], ['', 70, 'f-grey']], '"80 percent finished"', 'Easy things first. Everybody is pleased.'], [[['form', 90, 'f-green'], ['summary', 80, 'f-green'], ['bank', 90, 'f-red'], ['', 70, 'f-grey']], 'surprise in week 8', 'Then comes the bank, and it is quite different. There is no time left to react.'], [[['bank', 90, 'f-yellow'], ['', 90, 'f-grey'], ['', 80, 'f-grey'], ['', 70, 'f-grey']], 'surprise in week 1', 'The dangerous part first. The same surprise, but now one can still choose another way.']].map(([p, r, t]) => { let x = 6; return [t, `${p.map(([n, w, c]) => { const s = B(x, 28, w, 48, c, n || ' '); x += w + 5; return s; }).join('')}${T(180, 110, r, 'd-bold d-mid')}`]; }))
      }
    ],
    demos: [
      {
        title: 'How safe is your date?',
        intro: 'Five parts, 30 days if everything goes "normally". Choose the number that you name.',
        markup: `<div class="demo-controls"><label>I say, in days <input type="range" class="sd-d" min="24" max="52" value="30"></label></div><div class="demo-stage"><div class="sd-b" role="img" aria-label="How often each duration occurs"></div></div><p class="demo-readout sd-r" aria-live="polite"></p>`,
        css: `.sd-b{display:flex;align-items:flex-end;height:90px;gap:2px}.sd-b i{flex:1;background:var(--bad);border-radius:2px 2px 0 0}.sd-b i.in{background:var(--good)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), P = [[6, 10, 20], [5, 8, 18], [3, 5, 9], [2, 4, 9], [2, 3, 8]]; const one = ([a, m, b]) => { const u = Math.random(), k = (m - a) / (b - a); return u < k ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); }; const runs = Array.from({ length: 6000 }, () => P.reduce((s, p) => s + one(p), 0)); const bins = Array.from({ length: 34 }, (_, i) => runs.filter(r => r >= 20 + i && r < 21 + i).length), max = Math.max(...bins);
          function draw() { const d = +$('.sd-d').value, h = runs.filter(r => r <= d).length / runs.length; $('.sd-b').replaceChildren(...bins.map((n, i) => { const e = document.createElement('i'); e.style.height = n / max * 100 + '%'; if (20 + i < d) e.className = 'in'; return e; })); G.put($('.sd-r'), d + ' days: holds in ' + Math.round(h * 100) + ' of 100 cases. ' + (h < .35 ? 'That is a wish.' : h < .7 ? 'Like tossing a coin.' : h < .92 ? 'Good for a promise.' : 'Very safe, but perhaps nobody wants to wait that long.')); }
          $('.sd-d').addEventListener('input', draw); draw();
        },
        read: '30 days is the sum of all normal values. Look at how rarely it holds.'
      },
      {
        title: 'The date does not hold. What do you say?',
        intro: 'Choose the better sentence.',
        markup: `<div class="demo-stage"><p><b class="dh-q"></b></p></div><div class="demo-controls"><button type="button" class="dh-a" data-i="0"></button><button type="button" class="dh-a" data-i="1"></button><button type="button" class="dh-n">Next</button></div><p class="demo-readout dh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['In week 4 you notice: three weeks are missing.', ['Say it today, with two ways out.', 'Wait and see. Perhaps we will catch up.'], 0, 'In week 4 there is still a choice. In week 11 there is none.'], ['"Can you do it by 1 March after all?"', ['We will try.', 'Yes, without instalments. With them it will be 22 March.'], 1, '"We will try" is heard as "yes".'], ['"How far is it?"', ['80 percent.', 'Buying with a card works. UPI comes next week.'], 1, 'Say what works, not a percentage.'], ['"Then just work at the weekend."', ['That gives us two days, and we need fifteen. I suggest leaving out X.', 'All right.'], 0, 'Calculate it. The numbers say no, so you do not have to.']]; let at = 0;
          const draw = () => { G.put($('.dh-q'), Q[at][0]); root.querySelectorAll('.dh-a').forEach((b, i) => { b.textContent = Q[at][1][i]; }); G.put($('.dh-r'), 'Situation ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('.dh-a')) b.addEventListener('click', () => { const [, , a, w] = Q[at]; G.put($('.dh-r'), (+b.dataset.i === a ? 'Yes. ' : 'Better the other one. ') + w); });
          $('.dh-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In all good answers the scope moves, and not the truth.'
      }
    ],
    prereqs: [['staff-rfc-design-doc', 'writing a proposal down before building'], ['star', 'telling it as a story']],
    related: ['staff-rfc-design-doc', 'beh-push-back-scope', 'beh-failed-missed-deadline', 'staff-tech-debt-business', 'migration'],
    staff: [
      'A number loses its range on the way up. Give a sentence that can be copied.',
      'The estimate stays, the scope moves.',
      'Do not estimate if the answer changes nothing.',
      'Keep a table: believed, was, why. Never use it against anybody.'
    ],
    sources: [
      ['Basecamp: Shape Up, set boundaries', 'https://basecamp.com/shapeup/1.2-chapter-03'],
      ['Wikipedia: Planning fallacy', 'https://en.wikipedia.org/wiki/Planning_fallacy'],
      ['Wikipedia: Reference class forecasting', 'https://en.wikipedia.org/wiki/Reference_class_forecasting'],
      ['PMI: From Nobel Prize to project management', 'https://www.pmi.org/learning/library/nobel-project-management-reference-class-forecasting-8068'],
      ['Wikipedia: Brooks\'s law', 'https://en.wikipedia.org/wiki/Brooks%27s_law'],
      ['Steve McConnell: Software Estimation', 'https://www.construx.com/books/software-estimation/'],
      ['Basecamp: Shape Up, the whole book', 'https://basecamp.com/shapeup']
    ],
    portal: {
      good: ['Goal, estimate and promise are three things. Ask what the date is **for**, go through the **forgotten half** (errors, keyboard, phone, old data, release), and give good, normal and bad for each part. The sum of the normal values rarely holds, because bad luck costs more than good luck saves. So answer with a **range, a probability and the assumptions**.', 'Two days for the **most dangerous** part first. Build **slices** that go through everything, and later calculate from finished tasks per week. If an assumption falls, say so on the **same day**: what, what it means, two or three ways, your suggestion. The scope moves, not the truth. People added late make it later.'],
      code: { lang: 'js', tags: ['staff', 'estimation', 'monte carlo', 'planning'], src: "// each part: [good, normal, bad] in days\nconst parts = [[6, 10, 20], [5, 8, 18], [3, 5, 9], [2, 4, 9], [2, 3, 8]];\n\nfunction draw([good, normal, bad]) {\n  const u = Math.random(), turn = (normal - good) / (bad - good);\n  return u < turn\n    ? good + Math.sqrt(u * (bad - good) * (normal - good))\n    : bad - Math.sqrt((1 - u) * (bad - good) * (bad - normal));\n}\nconst runs = Array.from({ length: 10_000 }, () => parts.reduce((s, p) => s + draw(p), 0))\n  .sort((a, b) => a - b);\n\nconsole.log('sum of the normal values: 30');\nconsole.log('holds in half of the cases:', Math.round(runs[5000]));\nconsole.log('good for a promise (85 %):', Math.round(runs[8500]));" }
    }
  });
})();
