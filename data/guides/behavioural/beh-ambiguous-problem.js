(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-ambiguous-problem', {
    schema: 3,
    id: 'beh-ambiguous-problem',
    track: 'behavioural',
    order: 11,
    level: 'Medium',
    title: 'Tell me about owning an ambiguous problem with no clear spec',
    concepts: ['ownership', 'problem solving', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can make a clear task out of a vague wish, and tell about it in an interview.',
    ask: ['How did you decide what to do **first**?', 'How did you know that it was the **right** problem?', 'How did you get the others to **agree**?', 'What **changed** along the way?'],
    plain: '"Make our search better." Nobody can tell you exactly what is meant. What do you do on the first day? With this question the interviewer wants to see whether you can work without instructions.',
    start: {
      know: 'You have worked on tickets in which it was written down what is to be done.',
      need: 'Here such a ticket does not exist. The task **is** to write it. Two mistakes are common: waiting until somebody explains it, and immediately building the first idea.'
    },
    words: [
      ['Ambiguous', 'It can mean several things.'], ['Specification', 'The description of what exactly is to be built. Spec for short.'], ['Problem sentence', 'One sentence: who has which trouble, and how often.'], ['Assumption', 'Something you believe but have not checked.'], ['Hypothesis', 'An assumption that you write down so that it can turn out wrong.'], ['Spike', 'A short trial to answer one question, after which you throw the code away.'], ['Non-goal', 'What you deliberately do not solve.'], ['One-pager', 'One page that everybody has read.'], ['Success number', 'The number by which you notice that it has become better.'], ['Ownership', 'You make sure that it gets solved, not only that your part is finished.']
    ],
    big: [
      { figure: 'funnel' },
      { ordered: ['Look at what really happens.', 'Say the problem in one sentence.', 'Write one page, and let the others correct it.', 'Try out the most dangerous assumption first.', 'Build something small.', 'Measure in the same way as before.'] }
    ],
    lesson: [
      {
        title: 'Look instead of guessing',
        body: [
          { word: ['Ambiguous', '"Better search" can mean: faster, better results, prettier, or easier to find.'] },
          'Do not begin with "What exactly do you want?". The person mostly does not know. Ask instead: "**What happened that made you think of it?**" Behind each wish there is an event.',
          'Then look yourself. For a search, for example:',
          { play: { id: 'log', title: 'Try it: what are people looking for?', js: "const searches = [\n  { text: 'pen', hits: 12 }, { text: 'bagg', hits: 0 }, { text: 'book', hits: 30 },\n  { text: 'pensil', hits: 0 }, { text: 'bag', hits: 8 }, { text: 'notbook', hits: 0 },\n  { text: 'order A17', hits: 0 }, { text: 'pen', hits: 12 }, { text: 'bagg', hits: 0 },\n];\n\nconst empty = searches.filter(s => s.hits === 0);\nconsole.log(empty.length + ' of ' + searches.length + ' searches find nothing');\n\nconst count = {};\nfor (const s of empty) count[s.text] = (count[s.text] ?? 0) + 1;\nconsole.log(count);", task: 'What do most empty searches have in common? And which one is something completely different?' } },
          { think: { q: 'You cannot talk to any user. What now?', a: 'Take what is there: search words, mails to support, or watch a colleague who is using it for the first time. And say openly that it is only a guess.' } }
        ]
      },
      {
        title: 'Which questions bring you further?',
        body: [
          'You have half an hour with somebody who uses the thing. Many ask: "Would you use a better search?" Everybody says yes, and you know nothing. People are bad at predicting what they will do. They are good at **telling what they did**.',
          { table: { title: 'Questions, turned round', head: ['Brings little', 'Brings a lot', 'Why?'], rows: [
            ['"Would you use that?"', '"When did you last look for something? Show me."', 'the past has happened, the future is polite'],
            ['"What do you want?"', '"What did you do when you did not find it?"', 'detours show how bad it is'],
            ['"Is the search bad?"', '"What did you type in?"', 'no opinion, but a fact'],
            ['"Do you like the new version?"', '"Please order a red cup. I will only watch."', 'one sees where they hesitate']
          ] } },
          'The most valuable answer is a **detour**. "Then I look for it on Google and come back." Somebody has built themselves a bridge, because the hurt is great enough. Where there is no detour, there is often no real problem either.',
          'How many people do you need? Fewer than one thinks. After five or six the same thing repeats itself. If five out of six describe the same detour, you do not need a questionnaire with 500 answers.',
          { play: { id: 'repeat', title: 'Try it: when do you stop asking?', task: 'After which conversation did nothing new come any more?', js: "const talks = [['typing mistake', 'too many hits'], ['typing mistake', 'no picture'], ['typing mistake', 'too many hits'], ['too many hits', 'filter unclear'], ['typing mistake'], ['no picture', 'typing mistake']];\nconst known = {};\ntalks.forEach((things, i) => {\n  const fresh = things.filter(t => !known[t]);\n  things.forEach(t => known[t] = (known[t] ?? 0) + 1);\n  console.log('talk', i + 1, 'new:', fresh.join(', ') || '-');\n});\nconsole.log(Object.entries(known).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} (${n} of ${talks.length})`).join(', '));" } },
          { think: { q: 'The person you ask is very friendly and praises everything. What do you do?', a: 'Do not ask for an opinion any more. Let them do a small task and keep quiet. What the hands do is more honest than what the mouth says.' } }
        ]
      },
      {
        title: 'One sentence',
        body: [
          { word: ['Problem sentence', 'From what you have seen, make one sentence: **who**, **what**, **how often**.'] },
          { table: { title: 'Example (invented)', head: ['Vague', 'Clear'], rows: [['"The search is bad."', '"4 of 10 searches find nothing, mostly because of a typing mistake. After that, half of the people leave."']] } },
          'In the sentence there is **no solution**. "We need a new search engine" is not a problem but an answer to a question that nobody has asked yet.',
          { demo: 0 },
          { think: { q: 'Your sentence contains "and", with two different problems. What do you do?', a: 'Make two sentences out of it, and choose one. Two problems at the same time become neither clear nor finished.' } }
        ]
      },
      {
        title: 'One page',
        body: [
          { word: ['One-pager', 'Write it **on the second or third day**, although you do not know everything yet. Better a wrong page that somebody corrects than no page.'] },
          { lines: { title: 'What is on it', lang: 'text', rows: [
            ['Problem', 'Your sentence.'],
            ['Goal', 'The number: "From 4 of 10 to 2 of 10."'],
            ['Not included', 'What we deliberately leave out.'],
            ['We believe', 'What could be wrong.'],
            ['First step', 'What happens this week.']
          ] } },
          { word: ['Specification', 'This page grows into the description that was missing at the beginning.'] },
          { word: ['Non-goal', '"Finding orders with the search is not included." This line prevents most misunderstandings.'] },
          { word: ['Success number', 'Choose it **before** you build. Afterwards one always finds a number that looks good.'] },
          { think: { q: 'How do you ask for agreement?', a: 'Not "Is this all right?", but "What is wrong here?" and with a date: "If nobody objects by Thursday, I begin like this."' } }
        ]
      },
      {
        title: 'How do you stay capable of acting?',
        body: [
          'Nothing is clear, and everybody asks each day: "How far are you?" Unclear work makes others nervous, and you too. Three habits help:',
          { ordered: ['**Fixed stretches.** "Until Thursday I look. On Thursday you get one page." The end is not the solution, but a date on which you decide together how it goes on.', '**A list with three columns:** what we know, what we believe, what we do not know. Each week something should move from right to left. This is your progress, although nothing is built yet.', '**Decide what can be undone.** Do not wait for certainty. "We begin with misspelled words. If this is wrong, we lose two days."'] },
          { table: { title: 'A report without a result', head: ['Rather not', 'Better'], rows: [
            ['"I am still analysing."', "\"We now know: 4 of 10 searches find nothing. We still do not know why people type 'grey'.\""],
            ['"It is complicated."', '"There are two possible causes. By Thursday I will know which."']
          ] } },
          'In the interview, exactly this is the core of the question. They do not want to hear that you found the brilliant solution. They want to hear that you **do not freeze** when nobody tells you what to do, and that others always knew where you stood.',
          { think: { q: 'After the first stretch you know less than before. What do you report?', a: 'That is a result as well: "We thought it was the design. It is not. That saves us six weeks." Then name the next question and the next date.' } }
        ]
      },
      {
        title: 'The most dangerous assumption',
        body: [
          { word: ['Assumption', 'On your page there are sentences that you only believe. Which one would destroy the whole plan if it were wrong?'] },
          { word: ['Hypothesis', '"We believe that people who find something after a typing mistake will also buy." Now it can be tested.'] },
          { word: ['Spike', 'Test it as cheaply as possible: in two days, a list with the thirty most common typing mistakes. No new search engine.'] },
          { stepper: 'risk' },
          { think: { q: 'Why not begin with what you can certainly do?', a: 'Because it feels good but teaches you nothing. If the dangerous sentence is wrong, all of this work was for nothing.' } }
        ]
      },
      {
        title: 'Build small, measure again',
        body: [
          'Now build the smallest version that helps real people. And then ask the **same question** as at the beginning, in the same way: how many of 10 searches find nothing?',
          'If you compare something else, for example "Everybody liked it", you do not know whether it helped.',
          { word: ['Ownership', 'And stay with it. Tell those who asked you what came out, even if it is only half as much as you had hoped.'] },
          { think: { q: 'The number has not changed. What now?', a: 'You have learned that the assumption was wrong, for a few days of work. Say so, and take the next one from the page.' } }
        ]
      },
      {
        title: 'What changed?',
        body: [
          'In the interview this is the most interesting part. A path without any turn sounds invented.',
          'Say what you **threw away**: "I had planned a new search engine. After looking at the words, I knew that we do not need one."',
          { demo: 1 },
          { think: { q: 'How do you say that the original wish was wrong, without embarrassing anybody?', a: '"The wish was right, something was wrong with the search. Only the cause was a different one from what we all thought, me included."' } }
        ]
      }
    ],
    deeper: [
      { title: 'How long do you search?', body: [
        'When the last three conversations have brought nothing new, that is enough. And set yourself a limit beforehand, for example three days.'
      ] },
      { title: 'The boss already knows the solution', body: [
        'Do not say "wrong". Show what you saw: "Two people mentioned the design, eleven mentioned typing mistakes." If the design is wanted all the same, it is their decision. Then write down what we expect from it.'
      ] },
      { title: 'Several teams', body: [
        'Ask everybody for one sentence: "How would you describe the problem?" If five people say five different things, that is your first result.'
      ] },
      { title: 'When not to dig', body: [
        'If something is broken for customers **now**, first repair it, and look for the causes afterwards.'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "WISH       \"I was told: our search has to get better. That was all.\n\nLOOKED     I asked what had happened. A large customer had complained\n           and found nothing. Then I looked at the search words of one\n           week. 4 of 10 searches found nothing. Most of them were\n           typing mistakes, 'bagg' instead of 'bag'.\n\nSENTENCE   So: 4 of 10 searches find nothing, mostly because of a typing\n           mistake, and half of these people leave.\n\nONE PAGE   On the third day I wrote one page: this sentence, the goal\n           2 of 10, and what we do not do, for example finding orders.\n           I asked: what is wrong here? Ravi from support added that\n           many people type with the name of the city. I had not\n           seen that.\n\nTRIED OUT  What I did not know: do people buy if they find something\n           after a mistake? In two days I entered the thirty most common\n           mistakes by hand. They bought almost as often as the others.\n\nTHREW      I had actually planned a new search engine. We did not need\nAWAY       it. We switched on tolerance for typing mistakes in the old\n           one, and that took a week.\n\nRESULT     Afterwards 2 of 10 searches found nothing. Same count, same\n           week of the month. The rest are mostly things that we\n           do not sell.\n\nTODAY      Today I look at the data on the first day, before I\n           think about solutions.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['I asked what had happened', 'Asked about the event, not about the solution.'],
        ['I had not seen that.', 'The page was corrected by others.'],
        ['In two days … by hand', 'The uncertain part first, and cheaply.'],
        ['We did not need it.', 'You gave up your own idea.']
      ] } },
      { code: { label: 'the one page', lang: 'text', src: "Problem       4 of 10 searches find nothing, mostly because of a typing\n              mistake. After that, half of the people leave.\nGoal          2 of 10, by the end of the month, counted the same way.\nNot included  Finding orders. A new design.\nWe believe    People buy if they find something despite a mistake.  (unsure!)\nThis week     Thirty mistakes by hand, then look.\n\nWhat is wrong here? If nobody objects by Thursday, I begin like this." } }
    ],
    mistakes: [
      { wrong: 'Waiting for clear requirements.', right: 'Making them clear is the task.' },
      { wrong: 'Building the first idea.', right: 'First look at what really happens.' },
      { wrong: 'A solution in the problem sentence.', right: 'Who, what, how often.' },
      { wrong: 'Beginning with what you can do well.', right: 'First the sentence that is important and unsure.' },
      { wrong: 'Showing it only when it is finished.', right: 'One page on the third day, so that somebody can correct it.' }
    ],
    say: [
      'I was told that the search has to get better. I asked what had happened, and looked at a week of search words: 4 of 10 found nothing, mostly because of typing mistakes.',
      'I wrote this on one page, with a goal and with what we leave out, and asked what is wrong with it. Then I tested the uncertain assumption in two days by hand.',
      'Afterwards it was 2 of 10, counted in the same way. I had planned a new search engine. We did not need it.'
    ],
    follow: [
      ['How did you know when to stop looking?', '"I had given myself three days, and on the third day nothing new came up."'],
      ['What if the test had failed?', '"Then I would have lost two days instead of six weeks, and would have taken the next assumption."'],
      ['Did somebody disagree?', 'Say what they were right about: "Ravi knew something that was not in my data. That is why the page goes to everybody early."'],
      ['What if there are no data?', '"Then watch five people. That is little, but much more than none. And I say openly that it is little."'],
      ['How do you ask users without influencing them?', 'I ask about the last time and not about the future: "When did you last look for something? Show me." Detours show me how great the trouble is.'],
      ['How do you report progress if nothing is built yet?', 'With three columns: known, believed, unknown. And a fixed date on which we decide how to go on.']
    ],
    quiz: [
      ['What do you ask instead of "What exactly do you want?"', 'What happened that made you think of it?'],
      ['What belongs in the problem sentence?', 'Who, what, how often. No solution.'],
      ['What is a non-goal?', 'Something you deliberately do not solve.'],
      ['What do you try out first?', 'The assumption that is important and unsure.'],
      ['When do you choose the success number?', 'Before you build.'],
      ['What do you tell about changes?', 'What you threw away, and why.'],
      ['Why is "Would you use that?" a weak question?', 'People are polite and cannot predict their behaviour. Ask what they did the last time.']
    ],
    takeaways: [
      'Making it clear is the task.',
      'Look, then one sentence.',
      'One page, early.',
      'The uncertain part first, and cheaply.',
      'The same question before and after.'
    ],
    figures: [
      {
        id: 'funnel', viewBox: '0 0 360 220', title: 'From the wish to the task',
        desc: 'Vague wish, then look at the data, then one sentence, then one page, then the first small step. It becomes narrower.',
        caption: 'With every step fewer things are possible, and one of them becomes clear.',
        svg: `${[['"Better search"', 340, 'f-red'], ['4 of 10 find nothing', 280, 'f-yellow'], ['one page with a goal', 224, 'f-blue'], ['two days: 30 words', 172, 'f-green']].map(([t, w, c], i) => B(180 - w / 2, 6 + i * 54, w, 38, c, t) + (i < 3 ? A(`M180 ${44 + i * 54} V${57 + i * 54}`) : '')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'risk', viewBox: '0 0 360 200', title: 'Which assumption first?',
        desc: 'Four fields: important or unimportant, sure or unsure. Test first what is important and unsure.',
        svg: frames([['', 'On your page there are three assumptions. Where do they belong?'], ['a', '"We can build it" is important, but we are sure. No test needed.'], ['ab', '"Everybody likes the new icon" is unsure, but unimportant. Forget it.'], ['abc', '"They will also buy" is important and unsure. Test this first.']].map(([s, t]) => [t, `${B(70, 8, 138, 76, s.includes('a') ? 'f-blue' : 'f-grey', s.includes('a') ? 'can be built' : '')}${B(214, 8, 138, 76, s.includes('c') ? 'f-red' : 'f-grey', s.includes('c') ? 'will they buy?' : '', ...(s.includes('c') ? ['test first'] : []))}${B(70, 90, 138, 76, 'f-grey', '')}${B(214, 90, 138, 76, s.includes('b') ? 'f-yellow' : 'f-grey', s.includes('b') ? 'the icon' : '')}${T(2, 50, 'important', 'd-dim d-small')}${T(2, 132, 'less so', 'd-dim d-small')}${T(139, 188, 'sure', 'd-dim d-small d-mid')}${T(283, 188, 'unsure', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Is this a problem sentence?',
        intro: 'Who, what, how often, and no solution.',
        markup: `<div class="demo-stage"><b class="ps-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Yes</button><button type="button" data-a="0">No</button><button type="button" class="ps-n">Next</button></div><p class="demo-readout ps-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"We need a chatbot."', 0, 'That is a solution. For which trouble?'], ['"3 of 10 customers give up at the address, mostly on the phone."', 1, 'Who, where, how often.'], ['"The page is not modern."', 0, 'An opinion. What can somebody not do because of it?'], ['"Every day the support team answers twenty times where an order is."', 1, 'Countable, and later one can count again.'], ['"The code is old and has to be rewritten."', 0, 'Again a solution. What does the old code cost us?']]; let at = 0;
          function draw() { G.put($('.ps-q'), Q[at][0]); G.put($('.ps-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ps-r'), (+b.dataset.a === a ? 'Right. ' : 'Not quite. ') + w); });
          $('.ps-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If you can count it before and after, it is a good sentence.'
      },
      {
        title: 'The first day',
        intro: 'You get a vague wish. Choose your first question.',
        markup: `<div class="demo-stage"><b>"Our order page has to become better."</b></div><div class="demo-controls"><label>You ask <select class="fd-s"><option value="0">What exactly would you like?</option><option value="1">What happened that made you think of it?</option><option value="2">Until when?</option><option value="3">Shall I take the new design library?</option></select></label></div><p class="demo-readout fd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = ['"Well, simply better. You are the expert." You know as much as before.', '"Yesterday three customers called because they had ordered twice." Now you have a place to look.', '"As soon as possible." Important, but only later.', '"If you think so?" Now you are building something, and nobody knows what for.'];
          function draw() { G.put($('.fd-r'), 'The answer: ' + R[+$('.fd-s').value]); }
          $('.fd-s').addEventListener('change', draw); draw();
        },
        read: 'Ask about an event. People can tell about events, but they cannot write specifications.'
      }
    ],
    prereqs: [['star', 'the shape of a story'], ['beh-push-back-scope', 'agreeing on what is left out']],
    related: ['beh-incomplete-data-decision', 'beh-push-back-scope', 'staff-rfc-design-doc', 'star', 'beh-quality-vs-speed'],
    staff: [
      'Say so when a problem is not worth solving.',
      'Set yourself an end for looking around.',
      'Pass on the problem, and not the solution.',
      'Ask who is missing at the gate.'
    ],
    sources: [
      ['GOV.UK Service Manual: Learning about users and their needs', 'https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs'],
      ['GOV.UK Service Manual: How the discovery phase works', 'https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works'],
      ['GOV.UK Service Manual: How the alpha phase works', 'https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works'],
      ['NIST: Confidence intervals for a proportion (Wilson)', 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Amazon: Leadership principles', 'https://www.aboutamazon.com/about-us/leadership-principles']
    ],
    portal: { good: ['A vague request is usually a guessed solution. Go to where it hurts, ask "what was different from what you expected?", write one sentence without a solution in it, agree on one page (problem, goal as a number, not now, "we were wrong if", who decides).', 'Test the guess that is bad if wrong and unsure, by hand and in days, before building. Measure with the same question before and after; 31→9 of 100 is clear, 3→1 of 10 is not. Tell what you threw away.'], code: { lang: 'js', tags: ['ownership', 'problem solving', 'behavioural'], src: '// Which guess first? harm 0-10 if it is wrong, sure 0-1, days to test it\nconst order = gs => gs.map(g => ({ ...g, score: g.harm * (1 - g.sure) / Math.max(g.days, 0.5) }))\n                      .sort((a, b) => b.score - a.score);\n\n// "9 of 100": where could the true value lie? (Wilson, 95 percent)\nfunction range(hits, asked) {\n  const z = 1.96, p = hits / asked, n = 1 + z * z / asked;\n  const mid = (p + z * z / (2 * asked)) / n;\n  const half = (z / n) * Math.sqrt(p * (1 - p) / asked + z * z / (4 * asked * asked));\n  return [mid - half, mid + half].map(x => Math.round(Math.min(1, Math.max(0, x)) * 100));\n}\n// range(31, 100) -> [23, 41]   range(9, 100) -> [5, 16]   range(3, 10) -> [11, 60]\n\n/* ONE PAGE   Problem: who, where, what / We know it because / Goal: a number / Not now /\n              We guess: ... (tested?) / First test / We were wrong if / Decides: name, day\n   THE STORY  headline / the vague words / went to where it hurts / one sentence, one page /\n              smallest test / what changed and what I threw away / habit today */' } },
  });
})();
