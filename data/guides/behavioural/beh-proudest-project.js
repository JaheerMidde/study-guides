(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-proudest-project', {
    schema: 3,
    id: 'beh-proudest-project',
    track: 'behavioural',
    order: 3,
    level: 'Medium',
    title: 'Your proudest project: impact and metrics',
    concepts: ['behavioural', 'communication', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can choose one of your projects and tell it in two minutes so that your own part, your decision and the effect are clear.',
    ask: ['**Which** of your projects do you take?', 'What was the hardest **decision**, and what did you not do?', 'How do you know that it **worked**?', 'What would you do differently **today**?'],
    plain: '"Which project are you most proud of?" Almost every interview contains this question. Which project do you choose, and what do you tell about it?',
    start: {
      know: 'You know the shape of a story: situation, task, action, result, learning.',
      need: 'It does not have to be the largest project. The interviewer wants to see how you **think**: which problem you saw, what you decided, and whether you checked the effect.'
    },
    words: [
      ['Impact', 'What became better for people because of it.'], ['Metric', 'A number that shows the effect.'], ['Baseline', 'The number before.'], ['Headline', 'One sentence at the beginning that says everything.'], ['Trade-off', 'You gain something and give up something else for it.'], ['Proxy', 'A substitute number if the real one is not known.'], ['Hindsight', 'What you know today and did not know then.'], ['Deep dive', 'The interviewer keeps asking, further and further into detail.'], ['Confidential', 'What you may not tell outside the company.']
    ],
    big: [
      { figure: 'time' },
      { ordered: ['Choose the right project.', 'Begin with the people and the result.', 'Put the difficult decision in the middle.', 'Name numbers that you can explain.', 'Say what your part was.', 'Prepare for further questions.'] }
    ],
    lesson: [
      {
        title: 'Which project?',
        body: [
          { word: ['Impact', 'Take one in which something became better for somebody. "I used React 19" is not an effect.'] },
          'Check your candidates with five questions:',
          { list: ['Did a real person have a problem?', 'Is your own part clear?', 'Did you have to decide something difficult?', 'Do you know how it turned out?', 'Could you draw it in one minute?'] },
          { demo: 0 },
          { think: { q: 'You were one of twenty people on a famous project, and alone on a small tool. Which one do you take?', a: 'Mostly the small one. There you decided things, and you can answer every further question.' } }
        ]
      },
      {
        title: 'Begin with the headline',
        body: [
          { word: ['Headline', 'One sentence: for whom, what, and what came of it.'] },
          { table: { title: 'The first sentence', head: ['Weak', 'Strong'], rows: [['"I built a dashboard with Next.js and Redux."', '"I built a page with which support answers questions about orders in 1 minute instead of 9."'], ['"We modernised the frontend."', '"Our checkout lost the entries of people on slow phones. I changed that."']] } },
          'After this the interviewer knows what it is about, and listens to the rest differently. The technology comes later, if it matters for the decision.',
          { think: { q: 'The interviewer is no developer. What do you change?', a: 'Hardly anything, if you begin with people and results. Only leave out technical names.' } }
        ]
      },
      {
        title: 'The path to the number: one example, worked out',
        body: [
          'You know that your page was good. But "how much did it bring?" Most people say: "We did not measure it." Usually there is still a way. Go through these four questions with your project:',
          { table: { title: 'From work to effect', head: ['Question', 'Example (invented)'], rows: [
            ['What did I build?', 'a page that shows everything about an order'],
            ['What can people do **now** that they could not do before?', 'support finds the answer without asking the warehouse'],
            ['How often does it happen?', 'about 40 questions a day'],
            ['What does this save or bring each time?', '9 minutes before, 1 minute now']
          ] } },
          { play: { id: 'effect', title: 'Try it: calculate it', task: 'Take your own numbers. Which of them is the least certain?', js: "const perDay = 40, before = 9, after = 1;                // minutes\nconst solved = 0.9;                                      // in nine of ten cases the page is enough\nconst saved = perDay * solved * (before - after);\nconsole.log('per day about', Math.round(saved / 60 * 10) / 10, 'hours');\nconsole.log('per year about', Math.round(saved / 60 * 220 / 1650 * 10) / 10, 'full-time jobs');\nconsole.log('for the conversation: \"about', Math.round(saved / 60), 'hours of waiting less each day\"');" } },
          'Notice the last line. In the conversation you do not say "0.6 full-time jobs". You say a number that one can imagine, and "about". And if somebody asks, you can calculate it aloud. This is often more convincing than the number itself.',
          'And if really nothing can be counted? Then three other things are proof. Somebody else has taken it over. It still runs two years later. Or a person said something about it that you can quote.',
          { think: { q: 'Is it honest to calculate the number only now?', a: 'Yes, if you say so: "I calculated it afterwards from the number of questions." It becomes dishonest if you present it as if it had been measured.' } }
        ]
      },
      {
        title: 'The decision in the middle',
        body: [
          'A third of the time belongs to **one** difficult decision. Without it, the story is only a list of tasks.',
          { word: ['Trade-off', 'Name two or three ways that were really possible, with their price. Then how you chose:'] },
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['Way 1', '"Load everything at once: simple, but 9 seconds on a phone."'],
            ['Way 2', '"Store everything on the device: fast, but private data would be there."'],
            ['Way 3', '"First the last 5 orders, the rest on request."'],
            ['How I chose', '"I looked at 40 real questions. 36 of them were about one of the last 5 orders."']
          ] } },
          'The last line is the strongest: you did not guess, you found out.',
          { think: { q: 'What is wrong with "Way 2 was simply bad"?', a: 'Then there was nothing to decide. Say why somebody could have chosen it.' } }
        ]
      },
      {
        title: 'Numbers that hold',
        body: [
          { word: ['Metric', 'One or two numbers are enough: before and after.'] },
          { word: ['Baseline', 'Without "before", a number says nothing. "2 seconds" is good only if it was 9.'] },
          { stepper: 'number' },
          { word: ['Proxy', 'You do not know the number? Then say what you know: "We did not measure it. But questions about it no longer came to our team. Today I would measure it from the beginning."'] },
          { word: ['Confidential', 'Is the number secret? Then use a relation: "about a third fewer", without names of customers.'] },
          { think: { q: 'You remember "about 40 percent", but not from where. Do you say it?', a: 'No. The next question is "How did you measure that?" Say only what you can explain.' } }
        ]
      },
      {
        title: '"I" and "we"',
        body: [
          'Say **once** clearly who did what: "Ravi built the server, Meena designed it, the page and the decision about loading were mine." After that, "I" is understandable and fair.',
          { word: ['Hindsight', 'And one honest sentence at the end: what would you do differently today?'] },
          { table: { title: 'Looking back', head: ['Empty', 'Real'], rows: [['"I would write more tests."', '"I would sit beside support for a day **before** I begin. I only did it after three weeks."'], ['"Nothing, it was perfect."', '"I would measure the time from the first day."']] } },
          { think: { q: 'Does admitting a mistake not make the proud project smaller?', a: 'No. It shows that you go on learning. "Nothing" sounds as if you had not thought about it.' } }
        ]
      },
      {
        title: 'Further questions',
        body: [
          { word: ['Deep dive', 'After two minutes the actual conversation begins. They go deeper: "Why not …? How exactly …?"'] },
          'Write down the **five questions that you like least**, and an answer to each. Usually these:',
          { ordered: ['Why not the simpler way?', 'What was the worst moment?', 'What did the others do?', 'How did you measure it?', 'What would a critic say about it?'] },
          { demo: 1 },
          'And practise a drawing: four boxes, one minute. "I can draw it, if you like" is a good last sentence.',
          { think: { q: 'You do not know the answer to a detail question. What do you say?', a: '"I do not remember that exactly. I believe …, but I would have to look it up." Inventing is noticed at the next question.' } }
        ]
      },
      {
        title: 'Draw it in one minute',
        body: [
          '"Can you draw how it is built?" With this question they test whether you really understood the project. Practise it on paper until you can do it without thinking.',
          { ordered: ['**The person** on the left. Whom does it start with?', '**Four boxes** at most: page, server, database, foreign service.', '**One arrow** that you follow aloud: "Somebody types the number, the page asks here, …"', '**One cross** where it was difficult: "Here the old system answered only after six seconds."'] },
          'The cross is the most important thing. It leads the conversation to the place where you have the most to say.',
          { table: { title: 'What do they ask then?', head: ['They point at …', 'Prepare'], rows: [
            ['an arrow', 'what happens if it fails?'],
            ['the database', 'why this one, and what is stored?'],
            ['the page', 'how does it behave with ten times as much data?'],
            ['nothing, they only look', '"Shall I say more about the slow part?"']
          ] } },
          'You do not know a box because a colleague built it? Say it: "Ravi built that. I know that it keeps the answers for a minute, but not how." This costs you nothing. Making something up costs you everything.',
          { think: { q: 'You draw, and the interviewer says: "I would have done that differently." What do you do?', a: 'Ask: "What would you have done?" Then compare: "This would have saved us the second request. At that time we did not know that …" They want to see how you react and not whether you give in.' } }
        ]
      }
    ],
    deeper: [
      { title: 'You are only starting out', body: [
        'A project from your studies or a small page for a club is all right, if somebody used it. Tell what you observed and changed: "Nobody found the button, so I took out half of the functions."'
      ] },
      { title: 'An internal tool', body: [
        'Your colleagues are users, too. "Twelve people waited 11 minutes, six times a day" is a problem that everybody understands.'
      ] },
      { title: 'The project was stopped', body: [
        'Say it in one sentence, without complaining: "After a year it was ended, because the company left this market. Until then 400 people used it every day."'
      ] },
      { title: 'At higher levels', body: [
        'There they ask about the effect beyond your own team: what do others do differently since then? And what did you decide **not** to build?'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. Read it aloud, about two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "HEADLINE  \"I built a page with which our support answers questions\n          about orders in one minute instead of nine.\n\nWHY       Eight people in support had to look into four programs for\n          each call. I timed ten calls: nine minutes on average.\n\nMY PART   Ravi built the server, Meena designed the page. The page itself\n          and how it loads its data were my part.\n\nDECISION  The difficult thing was speed. Loading everything took nine\n          seconds. Storing everything on the device would have been\n          fast, but then private data would have been there.\n          So I looked at 40 real questions. 36 were about one of the last\n          five orders. So I load these five at once, and the rest only\n          on request. The price: for old orders one waits longer.\n\nRESULT    After a month I timed again: 70 seconds on average. Part of it\n          comes from Meena's clearer layout, not only from the loading.\n\nTODAY     Today I would sit beside support for a day before I begin.\n          I only did it after three weeks, and then threw away two views.\n\nOFFER     I can draw how it loads, if you like.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['nine minutes on average', 'A number before, and one knows where it comes from.'],
        ['36 of 40 questions', 'The decision rests on something.'],
        ['The price: …', 'You know the weakness of your solution.'],
        ['Part of it comes from Meena', 'Honest, so one believes the rest.']
      ] } },
      { code: { label: 'your card', lang: 'text', src: "Headline   for whom, what, what came of it\nWhy        who had which problem, number BEFORE\nMy part    X did …, Y did …, mine was …\nDecision   2 or 3 ways with a price; how I chose\nResult     before -> after, what else helped\nToday      one thing I do differently\nOffer      \"I can draw it.\"" } }
    ],
    mistakes: [
      { wrong: 'A list of technologies.', right: 'A person with a problem, and a number for before.' },
      { wrong: 'The most famous project, with a tiny part of your own.', right: 'A smaller one in which you decided something.' },
      { wrong: '"We improved the performance massively."', right: '"From 9 seconds to 1, on an average phone."' },
      { wrong: 'A story without any difficulty.', right: 'Two or three ways, with a price, and how you chose.' },
      { wrong: 'Inventing a percentage.', right: 'What you know, how you know it, and what you would measure today.' }
    ],
    say: [
      'I built a page with which support answers questions about orders in one minute instead of nine. Eight people had to look into four programs for each call.',
      'The hardest decision was how it loads. Everything at once was too slow, everything on the device too risky. I looked at 40 real questions, and 36 were about the last five orders. So these come first.',
      'After a month it was 70 seconds, and part of that comes from the clearer layout by Meena. Today I would sit beside support for a day before I begin.'
    ],
    follow: [
      ['Why not simply make the server faster?', '"We tried that for two days. It brought it from nine to six seconds. The four old programs behind it were not ours."'],
      ['That does not sound difficult.', 'Stay calm: "Technically it was simple. The difficult thing was finding out which five orders people really need."'],
      ['May I use an AI to prepare?', 'For asking you questions, yes. But do not let it write the story: it then sounds like all the others, and it likes to invent numbers.'],
      ['How long should the answer be?', 'Two minutes. Then stop and let them ask.'],
      ['How do you know that it was a success if nothing was measured?', 'I calculate from what I know: how often it happens and what is saved each time. I say that it is calculated. Or I name a proof that one can see: it is still running, another team took it over.']
    ],
    quiz: [
      ['What do you begin with?', 'With a headline: for whom, what, what came of it.'],
      ['What takes up a third of the time?', 'The difficult decision.'],
      ['What does every number need?', 'A before, and where it comes from.'],
      ['How do you make your part clear?', 'Say once who did what.'],
      ['What do you do if the number is secret?', 'Use a relation.'],
      ['What do you prepare besides the story?', 'The five questions you like least.'],
      ['Which mark in your drawing leads the conversation?', 'The cross at the place where it was difficult.']
    ],
    takeaways: [
      'Not the largest, but the clearest project.',
      'People and result first.',
      'One real decision with a price.',
      'Only numbers that you can explain.',
      'One thing you do differently today.'
    ],
    figures: [
      {
        id: 'time', viewBox: '0 0 360 130', title: 'Two minutes',
        desc: 'Headline 15 seconds, why 25, my part 10, decision 40, result 15, today 15.',
        caption: 'The decision gets the most time.',
        svg: `${[['Head', 48, 'f-grey', '15 s'], ['Why', 62, 'f-blue', '25 s'], ['Me', 38, 'f-grey', '10 s'], ['Decision', 104, 'f-green', '40 s'], ['Res.', 46, 'f-blue', '15 s'], ['Now', 42, 'f-yellow', '15 s']].reduce(([s, x], [n, w, c, t]) => [s + B(x, 30, w, 60, c, n, t), x + w + 2], ['', 5])[0]}`
      }
    ],
    steppers: [
      {
        id: 'number', viewBox: '0 0 360 150', title: 'A number becomes believable',
        desc: 'First only "fast". Then after. Then before and after. Then also how it was measured and what else helped.',
        svg: frames([['"much faster"', 'f-red', '', '"Much faster" says nothing. Everybody says that.'], ['"1 minute"', 'f-yellow', '', 'A number, but is that good?'], ['"9 -> 1 minute"', 'f-yellow', '', 'Now one sees the effect.'], ['"9 -> 1 minute"', 'f-green', 'timed with 10 calls each', 'And now one also knows where it comes from. This holds every further question.']].map(([a, c, b, t]) => [t, `${B(60, 24, 240, 50, c, a)}${b ? B(60, 86, 240, 40, 'f-green', b) : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Is this the right project?',
        intro: 'Think of one of your projects and tick.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="rp"> somebody had a real problem</label><label><input type="checkbox" class="rp"> my part is clear</label><label><input type="checkbox" class="rp"> I had to decide something difficult</label><label><input type="checkbox" class="rp"> I know how it turned out</label><label><input type="checkbox" class="rp"> I can draw it in a minute</label></div><div class="demo-stage"><b class="rp-o"></b></div><p class="demo-readout rp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.rp')]; const H = ['Whom did it help? Without this it stays a technology story.', 'You will have to say "we" all the time. Rather take a smaller one.', 'Look again: what did you leave out, or do differently from what was planned?', 'Ask former colleagues, or say honestly what you do not know.', 'Practise it. If it does not work, you do not understand it well enough yet.'];
          function draw() { const v = I.map(i => i.checked), n = v.filter(Boolean).length, m = v.indexOf(false); G.put($('.rp-o'), n + ' of 5'); G.put($('.rp-r'), n === 5 ? 'Take it.' : n === 0 ? 'Tick what is true.' : 'Missing: ' + H[m]); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'Go through three projects like this. Often the best one is not the one you thought of first.'
      },
      {
        title: 'The questions afterwards',
        intro: 'Answer aloud, then look at the hint.',
        markup: `<div class="demo-stage"><b class="qa-q"></b></div><div class="demo-controls"><button type="button" class="qa-h">Hint</button><button type="button" class="qa-n">Next question</button></div><p class="demo-readout qa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Why not the simpler way?', 'Name it, say what speaks for it, and then why it was not enough.'], ['What was the worst moment?', 'One concrete day. What did you do then?'], ['What did the others do?', 'By name, and with appreciation.'], ['How did you measure it?', 'How often, with whom, and what the number does not show.'], ['What would a critic say?', 'The real weakness. Then why you accepted it.']]; let at = 0;
          function draw() { G.put($('.qa-q'), Q[at][0]); G.put($('.qa-r'), 'Question ' + (at + 1) + ' of ' + Q.length + '. Speak for 20 seconds.'); }
          $('.qa-h').addEventListener('click', () => G.put($('.qa-r'), Q[at][1])); $('.qa-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Whoever has answered these five aloud once is no longer surprised in the interview.'
      }
    ],
    prereqs: [['star', 'the shape of a two-minute story'], ['beh-tell-me-about-yourself', 'the opening of the interview'], ['staff-rfc-design-doc', 'comparing options, with the price of each']],
    related: ['star', 'beh-tell-me-about-yourself', 'beh-failed-missed-deadline', 'staff-influence-without-authority', 'beh-quality-vs-speed'],
    staff: [
      'Say why you worked on this and not on something else.',
      'Tell one scene with a person who did not want to.',
      'Have a second project ready for the next interviewer.',
      'End with what lives on without you.'
    ],
    sources: [
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide'],
      ['targetjobs: What is your most significant achievement?', 'https://targetjobs.co.uk/careers-advice/interviews-and-assessment-centres/what-your-most-significant-achievement-tricky-graduate-interview-question'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['MIT Career Advising: Using the STAR method', 'https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],
      ['Inc.: The X-Y-Z formula for results, from Google recruiters', 'https://www.inc.com/bill-murphy-jr/google-recruiters-say-these-5-resume-tips-including-x-y-z-formula-will-improve-your-odds-of-getting-hired-at-google.html'],
      ['Amazon: Three tips for a job interview', 'https://aboutamazon.com/news/workplace/amazon-interview-best-tips']
    ],
    portal: { good: ['Pick by: a person had a problem, your part is clear, a hard decision, known result, you can draw it. Open with the result and the person, give a third of the time to the decision (2 to 3 real ways, their price, how you chose), say once who did what.', 'Every number: before, after, origin, what else helped. Secret: use a relation. None: say what you saw and what you would measure now. One honest hindsight with the habit that came of it. Prepare the five worst follow-ups and a one-minute drawing.'], code: { lang: 'text', tags: ['behavioural', 'communication'], src: 'MY CARD (points, not sentences; about 2 minutes, 280 words)\nHEADLINE     what it is, for whom, what came of it          15 s\nWHY          who had which problem, number for BEFORE       25 s\nMINE         "X did ..., Y did ..., mine was ..."            10 s\nDECISION     way 1 / way 2 / way 3, reason and price each   40 s\n             how I found out, what we left out\nRESULT       before -> after, for people, what else helped  15 s\nTODAY        one thing I do differently since then          15 s\nOFFER        "I can draw it, if you like."\n\nNUMBERS      number | where from | how sure\nTHE FIVE WORST QUESTIONS\n1 why not the simpler way?   2 what was the worst moment?   3 what did the others do?\n4 how did you measure it?    5 what would a critic say?' } },
  });
})();
