(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-full-loop', {
    schema: 3,
    id: 'mock-full-loop',
    track: 'rapid',
    order: 23,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Mock loop: a complete interview day for an SDE 2 frontend role',
    concepts: ['mock interview', 'planning', 'revision'],
    build: { kind: 'talk', time: '240 min', needs: ['Round 1: JavaScript and React questions, 45 minutes', 'Round 2: machine coding, 60 minutes', 'Round 3: system design, 45 minutes', 'Round 4: behavioural, 45 minutes', 'Pauses of about 15 minutes, and a score for each round directly afterwards'], hints: ['Prepare everything on the evening before: empty project, paper, water, tasks in envelopes.', 'Score directly after each round, but do not look up any answers before the end.', 'If a round goes badly, close it: write one line, stand up, and begin the next one freshly.'] },
    goal: 'After this day you know how you work in the fourth hour, which round is your weakest, and what you train in the last week.',
    ask: ['What does a **loop** consist of, and who decides at the end?', 'What do they expect at the level **SDE 2**?', 'How do you stay fresh over **four hours**?', 'How do you turn the result into a **plan**?'],
    plain: 'A single round is one thing. Four in a row, with strangers, tired and hungry, are another. This page puts everything together once, before it counts.',
    start: {
      know: 'You have done each of the other mock rounds at least once.',
      need: 'Reserve half a day. Best ask somebody to read the tasks to you. Alone it works too, if you do not read ahead. Take tasks from the lists below that you have **not** practised yet.'
    },
    words: [
      ['Loop', 'All interviews with one company, often on one or two days.'], ['Debrief', 'The meeting in which all interviewers compare their notes and decide.'], ['Levelling', 'Deciding for which level somebody fits, for example SDE 2 or senior.'], ['Hiring bar', 'The standard that a candidate must reach. It is the same for everybody.'], ['Weak signal', 'The interviewer could not tell whether you can do something.'], ['Bar raiser', 'An interviewer from another team who watches over the standard.']
    ],
    big: [
      { figure: 'day' },
      { table: { title: 'What they expect at SDE 2', head: ['Area', 'Expected', 'Not yet expected'], rows: [['Coding', 'works, tidy, with edge cases', 'knowing every trick'], ['Design', 'one feature or page completely', 'the architecture of several teams'], ['Independence', 'an unclear ticket becomes a finished feature', 'setting the direction for a year'], ['Cooperation', 'reviews, helps, says no with a reason', 'leading many people'], ['Depth', 'explains the why of the tools used', 'having written the tools']] } }
    ],
    lesson: [
      { title: 'Before: how a decision is made', body: [
        { word: ['Loop', 'Each interviewer has other topics. Nobody sees everything.'] },
        { word: ['Debrief', 'They write their notes first, alone, and compare them afterwards.'] },
        { word: ['Weak signal', 'Often worse than a small mistake. "I could not find out whether they can test" counts against you.'] },
        { think: { q: 'What follows from this for you?', a: 'Every round stands for itself: the next person knows nothing about the last one. A weak round is not the end if the others are strong. And you must **show** things: say that you would test, why you chose this state, what you left out. What nobody hears cannot be written down.' } }
      ] },
      { title: 'Round 1: questions, 45 minutes', body: [
        'Choose three from the first line, two from the second, and one coding task. Two minutes for each question.',
        { ordered: ['**JavaScript:** closures and memory, `this`, microtasks, prototypes, cancelling a request, modules, copying.', '**React and browser:** what a render is, effects, keys, context, LCP, caching, CORS, XSS.', '**Coding, 20 minutes:** `throttle` with leading and trailing call; `pipe` for async functions; a `Map` with expiring entries; `groupBy` with several keys.'] },
        { think: { q: 'How do you score this round?', a: 'One point per question for: right, own example, limit named, less than two minutes, calm. Out of six questions, take the average. For the coding task use the score sheet. Write it down at once, because after the next round you will not remember it.' } }
      ] },
      { title: 'Round 2: machine coding, 60 minutes', body: [
        'Choose one that you have never built. The requirements are short on purpose:',
        { ordered: ['**Expenses:** people, amounts, who paid for whom, and at the end the fewest payments that settle everything.', '**Quiz:** ten questions from an interface, 20 seconds each, result with corrections.', '**Shopping cart:** quantities, a voucher, free shipping from a certain sum, survives a reload.', '**Habit tracker:** seven days, ticking, longest streak, adding and deleting with undo.'] },
        { play: { id: 'settle', title: 'The core of the first task', task: 'Try it only after the round. Who pays whom if Ravi has also paid 300 for all?', js: 'const paid = { Asha: 900, Ravi: 0, Meena: 300 };\nfunction settle(paid) {\n  const names = Object.keys(paid), share = names.reduce((s, n) => s + paid[n], 0) / names.length;\n  const minus = [], plus = [];\n  for (const n of names) (paid[n] < share ? minus : plus).push([n, Math.abs(paid[n] - share)]);\n  const result = [];\n  while (minus.length && plus.length) {\n    const amount = Math.min(minus[0][1], plus[0][1]);\n    if (amount > 0) result.push(minus[0][0] + \' pays \' + plus[0][0] + \' \' + amount);\n    minus[0][1] -= amount; plus[0][1] -= amount;\n    if (minus[0][1] === 0) minus.shift(); else plus.shift();\n  }\n  return result;\n}\nconsole.log(settle(paid));' } },
        { think: { q: 'After 40 minutes, only half of it works. What do you do?', a: 'Say it, and choose: "I have 20 minutes left. I will finish the calculation and leave out the reload. For that I would use `localStorage` in one place." Then finish one thing completely. Two halves count less than one whole and a clear plan.' } }
      ] },
      { title: 'Round 3: system design, 45 minutes', body: [
        { ordered: ['**A calendar for teams** with invitations and time zones.', '**A widget for comments** that other websites embed.', '**A kitchen screen** with new orders, for a restaurant with a bad network.', '**An editor for forms** with a public page to fill in.'] },
        'Go by the method: questions, page, data, loading, two deep dives, quality, summary.',
        { play: { id: 'dice', title: 'Let chance choose', task: 'Change the number to your date, and take what comes. In the real loop, you cannot choose either.', js: 'const seed = 29;\nconst tasks = {\n  coding: [\'throttle\', \'async pipe\', \'expiring map\', \'groupBy\'],\n  build: [\'expenses\', \'quiz\', \'cart\', \'habits\'],\n  design: [\'calendar\', \'comments widget\', \'kitchen screen\', \'form editor\'],\n  story: [\'conflict\', \'failure\', \'initiative\', \'disagreement\']\n};\nObject.entries(tasks).forEach(([round, list], i) => console.log(round.padEnd(7), list[(seed * (i + 3) + i) % list.length]));' } },
        { think: { q: 'You do not know the field of the task at all, for example kitchens. Is that a disadvantage?', a: 'No, it is a chance to ask good questions: how many orders per hour, how far away does one stand from the screen, what happens if one is overlooked? The interviewer does not expect knowledge about restaurants. They want to see how you get into a new subject.' } }
      ] },
      { title: 'Round 4: behavioural, 45 minutes', body: [
        'Your introduction, four stories, two questions about the role, and your own questions. Now, after three hours, comes the round in which people see how you are to work with.',
        { word: ['Bar raiser', 'If there is one, they often lead this round. They ask more deeply than others: three or four times about the same story.'] },
        { think: { q: 'You are tired, and the third round went badly. How do you begin the fourth?', a: 'Stand up, drink something, walk for five minutes, do not read any notes about round three. This interviewer does not know how it went. If they ask how the day was, one honest and friendly sentence is enough: "Intense, and the design task was interesting."' } }
      ] },
      { title: 'Afterwards: the evaluation', body: [
        { word: ['Hiring bar', 'Nobody needs 10 of 10. Solid in all rounds beats brilliant in one and empty in another.'] },
        { word: ['Levelling', 'A strong coding round with a weak design round can lead to an offer for a lower level. So for SDE 2 the design matters.'] },
        { stepper: 'plan' },
        { think: { q: 'Your scores: questions 8, building 5, design 7, stories 6. What do you do in the last week?', a: 'Three days building: one unknown task per day against the clock, because that has the lowest value and the most weight. One day stories, with a recording. One day design. The questions only for ten minutes each morning, with the rapid-fire sets. The day before the interview is free.' } }
      ] }
    ],
    deeper: [
      { title: 'Differences between companies', body: [
        'Start-ups often have a take-home task and a talk about it. Large companies have fixed loops with four to six rounds, some with algorithms. Agencies like to look at your portfolio. Ask the recruiter for each round: how long, which topic, which tool, is AI allowed, who will be there? They are glad to answer this.'
      ] },
      { title: 'During the real day', body: [
        'Test camera, microphone and editor on the evening before. Keep a second connection ready, for example your phone. Write the name of each person down at the beginning. After each round note one line: what was asked, what you want to look up. This helps for the next loop.'
      ] },
      { title: 'If it is a no', body: [
        'Ask for feedback, even if you only get one sentence. Write down the questions while you still remember them. Many companies allow a new application after 6 to 12 months. One no says little: with several interviewers, chance plays a large part.'
      ] },
      { title: 'If it is a yes', body: [
        'Say thank you, and ask for the offer in writing and for some days to think. Look at the whole: work, team, salary, shares, leave, place. Ask politely whether there is room, with a reason. Such questions are normal and hardly ever put an offer at risk.'
      ] }
    ],
    walk: [
      'The plan for the day. Print it, and write your points into it:',
      { code: { label: 'half a day', lang: 'text', src: '09:00  prepare: project starts, paper, water, phone away\n09:15  round 1   questions and small coding      45 min   __ / 10\n10:00  score, pause\n10:15  round 2   machine coding                  60 min   __ / 10\n11:15  score, pause, eat something\n11:35  round 3   system design                   45 min   __ / 10\n12:20  score, pause, go outside\n12:35  round 4   behavioural                     45 min   __ / 10\n13:20  score, one line per round\n\ntomorrow: read the answers, choose the two weakest areas', notes: ['**The pauses are short on purpose.** In a real loop they are no longer.', '**No looking up in between.** The feeling of not knowing something and going on anyway is part of the training.', '**The evaluation comes on the next day.** Today you are too strict or too tired.'] } }
    ],
    mistakes: [
      { wrong: 'Choosing tasks that you already know.', right: 'Unknown ones, best chosen by chance.' },
      { wrong: 'Thinking about round two during round three.', right: 'One line, and it is closed.' },
      { wrong: 'Improving five areas in the last week.', right: 'The two weakest ones.' },
      { wrong: 'Learning until the evening before.', right: 'A free day and enough sleep.' }
    ],
    say: [
      'I would like to clarify the scope first, then show you my plan, and then start. Please stop me if you want to go somewhere else.',
      'I have twenty minutes left. I will finish the core and describe how I would add the rest.',
      'I do not know that one. My guess would be this, and I would check it by trying it out.',
      'Which part of the role would you like to hear more about? And what does success look like after a year?'
    ],
    follow: [
      ['How many such days do I need?', 'Two are enough: one about three weeks before the first real interview, and one a week before. In between you train single areas.'],
      ['How long should I prepare in total?', 'That depends on your experience and your time. Better measure than count days: when all four rounds are at 7 or more with unknown tasks, begin to apply. Do not wait for 10.'],
      ['Should I apply to my favourite company first?', 'Better not. Do two or three others before, which you would seriously consider. Each real interview teaches more than any practice.'],
      ['What if the loop also contains algorithms?', 'Ask the recruiter beforehand. If so, plan separate weeks for it. For many frontend roles it is one round, in some companies two.']
    ],
    quiz: [
      ['When do you score a round?', 'Directly afterwards.'],
      ['What is a debrief?', 'The meeting in which the interviewers compare their notes and decide.'],
      ['Why is a weak signal a problem?', 'Nobody can write down that you are able to do it.'],
      ['How many areas do you train in the last week?', 'The two weakest.'],
      ['What do you do after a bad round?', 'Write one line, close it, begin the next one freshly.']
    ],
    takeaways: [
      'Each round begins at zero.',
      'Show and say what you can do.',
      'Solid everywhere beats brilliant once.',
      'Unknown tasks, chosen by chance.',
      'The two weakest areas, then a free day.'
    ],
    figures: [
      { id: 'day', viewBox: '0 0 360 120', title: 'Half a day, four rounds', desc: 'Questions 45, coding 60, design 45, behavioural 45, with pauses.', caption: 'The order changes from company to company. The behavioural round often comes last, when you are tired.',
        svg: `${[[4, 76, 'f-blue', 'questions', '45'], [90, 98, 'f-green', 'building', '60'], [198, 76, 'f-purple', 'design', '45'], [284, 72, 'f-yellow', 'stories', '45']].map(([x, w, c, a, b]) => B(x, 24, w, 60, c, a, b + ' min')).join('')}${T(85, 108, '15', 'd-dim d-small d-mid')}${T(193, 108, '20', 'd-dim d-small d-mid')}${T(279, 108, '15', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'plan', viewBox: '0 0 360 160', title: 'From points to a plan', desc: 'Scores 8, 5, 7, 6; the two lowest marked; days assigned.',
        svg: frames([[0, 'The points of the day: questions 8, building 5, design 7, stories 6.'], [1, 'The two lowest ones are marked: building and stories.'], [2, 'They get the days of the last week: three for building, one for stories, one for design.']].map(([s, t]) => [t, `${[['questions', 8, 'mornings'], ['building', 5, '3 days'], ['design', 7, '1 day'], ['stories', 6, '1 day']].map(([n, p, d], i) => { const low = s > 0 && p < 7; return `<rect class="${low ? 'f-red' : 'f-green'}" x="${20 + i * 86}" y="${110 - p * 10}" width="60" height="${p * 10}" rx="4"/>${T(50 + i * 86, 102 - p * 10, String(p), 'd-bold d-mid')}${T(50 + i * 86, 128, n, 'd-small d-mid')}${s === 2 ? T(50 + i * 86, 148, d, 'd-dim d-small d-mid') : ''}`; }).join('')}`])) }
    ],
    demos: [],
    prereqs: [['mock-javascript-round', 'round 1'], ['mock-react-round', 'round 1'], ['mock-machine-coding-round', 'round 2'], ['mock-system-design-round', 'round 3'], ['mock-behavioural-round', 'round 4']],
    related: ['mock-javascript-round', 'mock-machine-coding-round', 'mock-system-design-round', 'mock-behavioural-round', 'take-home-project'],
    staff: ['For senior roles, the design round has more weight, and often there are two.', 'Prepare a project that you can explain for 30 minutes, down to the decisions.', 'Ask what the team would like to be able to do in a year that it cannot do today.'],
    sources: [
      ['GreatFrontEnd: Front End Interview Playbook', 'https://www.greatfrontend.com/front-end-interview-playbook'],
      ['Tech Interview Handbook', 'https://www.techinterviewhandbook.org/']
    ],
    portal: { good: ['A full practice loop: 45 minutes questions, 60 building, 45 design, 45 stories, with short pauses, unknown tasks and a score directly after each round. Evaluate on the next day.', 'Each interviewer sees only their own round and writes down what you show. Solid everywhere beats brilliant once. In the last week train the two weakest areas, and keep the day before free.'], code: { lang: 'text', tags: ['mock interview', 'planning'], src: 'round            minutes   score   one line\nquestions        45        8       context was vague\nbuilding         60        5       no plan, CSS too early\ndesign           45        7       forgot failure cases\nstories          45        6       conflict story too long\n\nnext week: building x3, stories x1, design x1, day before: free' } }
  });
})();
