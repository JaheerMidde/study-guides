(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-incomplete-data-decision', {
    schema: 3,
    id: 'beh-incomplete-data-decision',
    track: 'behavioural',
    order: 12,
    level: 'Hard',
    title: 'Tell me about a decision you made with incomplete data',
    concepts: ['decision making', 'risk', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can tell about a decision for which you did not know everything, so that you see **how** you think.',
    ask: ['What did you know, and what did you only suppose?', 'Why could you not wait?', 'What would have been worse: this mistake or the other one?', 'How would you have noticed that you were wrong?'],
    plain: '"Tell me about a decision that you made with incomplete data." Many answer: "I trusted my gut feeling, and it went well." That sounds confident, but the interviewer learns nothing from it. With every important decision something is missing. They want to see how you deal with the gap: do you guess, do you wait forever, or do you have a method?',
    start: {
      know: 'You know the shape of a story: situation, task, action, result, learning.',
      need: 'The heart of a good answer is **one comparison**: what does it cost if I am wrong in this way, and what if I am wrong in the other? Often one of the two is far more expensive. Then you can decide well, although you do not know what is true.'
    },
    words: [
      ['Incomplete data', 'Something important that you do not know, and cannot find out in time.'], ['Assumption', 'You think it is so, but you do not know it.'], ['Stakes', 'What can be lost.'], ['One-way door', 'A decision that you cannot take back.'], ['Two-way door', 'One that can easily be taken back.'], ['Cost of waiting', 'What happens while you are still looking.'], ['Tripwire', 'A sign, fixed beforehand, that you were wrong.'], ['Outcome bias', 'Judging a decision only by how it turned out.']
    ],
    big: [
      { figure: 'compare' },
      { ordered: ['Find the right story.', 'Known, supposed, unknown.', 'What does waiting cost?', 'Compare the two mistakes.', 'A tripwire.', 'Judge it honestly.'] }
    ],
    lesson: [
      {
        title: 'Find the right story',
        body: [
          { word: ['Incomplete data', 'Look for a moment in which you had to decide **today**, and something important was still open.'] },
          { word: ['Stakes', 'Something has to depend on it: time, money, trust. It does not have to be big. "Do we release this on Friday?" is enough.'] },
          { table: { title: 'Suitable or not?', head: ['Story', 'Suitable?'], rows: [
            ['which colour the button should have', 'no, nothing at stake'],
            ['release although three testers reported something odd', 'yes'],
            ['a new library, without experience with it', 'yes, if there was a deadline'],
            ['my boss decided, I agreed', 'no, it was not your decision']
          ] } },
          { think: { q: 'You have a story that went badly. May you take it?', a: 'Gladly. If your thinking was good, a bad outcome shows it even more clearly. And you can say what you learned.' } }
        ]
      },
      {
        title: 'Known, supposed, unknown',
        body: [
          { word: ['Assumption', 'Separate three things clearly. Most people mix them up and say "we knew that …" about something they only believed.'] },
          'An example (invented): tomorrow a new checkout goes live. Three of 40 testers write that it does not react.',
          { table: { title: 'The evening before (invented)', head: ['Known', 'Supposed', 'Unknown'], rows: [
            ['3 of 40 failed', 'it is because of the device', 'how many customers have this device'],
            ['all three use the same old phone', 'the old checkout works', 'whether it can be repaired by tomorrow']
          ] } },
          { play: { id: 'sort', title: 'Try it: which one is it?', js: "const sentences = [\n  ['Three of 40 testers failed.', 'known'], ['It is because of the old phone.', 'supposed'],\n  ['Many customers have this phone.', 'unknown'], ['The old checkout ran without errors yesterday.', 'known'],\n];\nfor (const [s, kind] of sentences) console.log(kind.padEnd(9), s);\nconsole.log('sentence for the interview: \"I knew two things. I supposed one. What I did not know was …\"');", task: 'Take a decision from your last week and write two facts, one assumption and one gap.' } },
          { think: { q: 'Is "3 of 40" really a fact? What can you conclude from it?', a: 'The three failures are a fact. That it will be 7.5 percent of the customers is not: with so few testers it could just as well be 2 or 20 percent.' } }
        ]
      },
      {
        title: 'How much does a small number say?',
        body: [
          '"3 of 40 testers had the mistake." Does it affect 7.5 percent of all customers? Perhaps. With few cases chance plays along strongly. You do not need statistics for it, only a simulation:',
          { play: { id: 'few', title: 'Try it: what can 3 of 40 really tell you?', task: 'Try it with 30 of 400. How narrow does the range become?', js: "function possible(hits, tested) {\n  const fits = [];\n  for (let share = 0.5; share <= 40; share += 0.5) {             // assume the true share is …\n    let same = 0;\n    for (let round = 0; round < 1500; round++) {\n      let found = 0;\n      for (let i = 0; i < tested; i++) if (Math.random() * 100 < share) found++;\n      if (found === hits) same++;\n    }\n    if (same / 1500 > 0.03) fits.push(share);                    // … then our result is not unusual\n  }\n  return `${hits} of ${tested}: the true share is probably between ${Math.round(fits[0])} and ${Math.round(fits.at(-1))} percent`;\n}\nconsole.log(possible(3, 40));" } },
          'So: somewhere between about 2 and 19 percent. That is a wide range, and it is enough for a decision. If your limit is at 1 percent, you are above it in any case. If it is at 10 percent, you do not know it, and have to look further.',
          'And ask **who** the 40 were. If all testers are colleagues with new phones, the number says little about customers. A small number from the right group is worth more than a large one from the wrong group.',
          { table: { title: 'Before you rely on a number', head: ['Question', 'Example'], rows: [
            ['How many?', '"50 percent" can be 1 of 2'],
            ['Who?', 'only colleagues, only volunteers, only people with a fast network?'],
            ['When?', 'on a Sunday, during a sale, before the last change?'],
            ['What is missing?', 'those for whom the page did not open at all do not appear in any measurement']
          ] } },
          { think: { q: '"Nobody has complained." What does this say?', a: 'Little. Most people leave without a word. Look at whether they still finish what they began.' } }
        ]
      },
      {
        title: 'What does waiting cost?',
        body: [
          { word: ['Cost of waiting', 'The interviewer thinks: "Why did you not simply find out more?" So answer this before they ask, with one sentence and a time: "Until 8 PM the old version could still be tested. After that no longer."'] },
          { word: ['Two-way door', 'If a decision can easily be taken back, decide quickly. Trying it is cheaper than examining it.'] },
          { word: ['One-way door', 'If it cannot be taken back (delete data, send a mail to everybody), take your time.'] },
          { stepper: 'doors' },
          { play: { id: 'check', title: 'Try it: is one more check worth it?', js: "function worth({ hours, couldChangeMind, before }) {\n  if (!couldChangeMind) return 'no: whatever comes out, you would do the same';\n  if (hours > before) return 'no: the result comes too late';\n  return 'yes';\n}\nconsole.log('ask support how many have this phone:', worth({ hours: 1, couldChangeMind: true, before: 3 }));\nconsole.log('a survey among customers:            ', worth({ hours: 72, couldChangeMind: true, before: 3 }));\nconsole.log('test once more on a new phone:       ', worth({ hours: 1, couldChangeMind: false, before: 3 }));", task: 'Which check do you often do only because it calms you?' } },
          { think: { q: 'A question that helps in every situation?', a: '"What result would change my mind?" If none, you have already decided and are only putting it off.' } }
        ]
      },
      {
        title: 'Compare the two mistakes',
        body: [
          'Now the heart. You can be wrong in two ways:',
          { list: ['**Too careful**: you take the old checkout, although the new one would have worked. Cost: about 4 days of work, for certain.', '**Too bold**: you take the new one, and it does not work for many. Cost: perhaps 30 days of repairs, refunds and lost trust.'] },
          'Then carefulness is right as soon as the danger is greater than 4 out of 30, so about **one in eight**. You need not know how great it is. Only on which side of it you are:',
          { play: { id: 'tip', title: 'Try it: the tipping point', js: "function decide(careful, bold, chance) {\n  const tip = careful / bold;                                   // from this chance on, carefulness is right\n  return 'tipping point ' + Math.round(tip * 100) + ' %, I believe ' + Math.round(chance * 100) + ' % -> ' + (chance > tip ? 'be careful' : 'dare it');\n}\nconsole.log(decide(4, 30, 0.3));\nconsole.log(decide(4, 30, 0.05));\nconsole.log(decide(4, 5, 0.3));", task: 'Everybody in the team believes a different chance: 20, 30 and 60 percent. Do they have to agree?' } },
          'This is the trick: a team often argues about the number for an hour, although each of the numbers leads to the **same** decision.',
          { demo: 0 },
          { think: { q: 'Does one have to present such figures in the interview?', a: 'Only roughly, and only if you really thought like this. "Going back cost four days, being wrong perhaps a month" is enough.' } }
        ]
      },
      {
        title: 'A tripwire',
        body: [
          { word: ['Tripwire', 'Before you begin, fix by what you will notice that you were wrong, and what you do then. Three parts: **how much, until when, what then**.'] },
          '"If by noon more than 2 percent of the payments fail, we switch over to the other one. Meena looks at 10 AM and at noon."',
          { play: { id: 'wire', title: 'Try it: a sentence that triggers', js: "const wire = { limit: 2, until: 12, then: 'switch over' };\nfor (const [hour, failed] of [[9, 0.8], [10, 1.4], [11, 2.6]])\n  console.log(hour + ':00', failed + ' %', failed > wire.limit && hour <= wire.until ? '-> ' + wire.then + ', without a discussion' : 'go on');", task: 'Why fix this beforehand? What do you tell yourself at 11 AM otherwise?' } },
          'Anyone who has decided afterwards finds a hundred reasons to go on. A sentence written down beforehand has no pride.',
          'And write down who was **against** it, with their reason. That is fair, and it helps when reviewing.',
          { think: { q: 'What if you were overruled by a colleague\'s good objection?', a: 'Then tell that. "Ravi showed me that I had forgotten the refunds. So I changed my mind." This is one of the strongest sentences in this question.' } }
        ]
      },
      {
        title: 'Buy information cheaply',
        body: [
          'Between "decide blindly" and "examine for three weeks" there is something in between: what is the **smallest** test that could change your mind?',
          { ordered: ['Write down what you would do **without** a test.', 'Ask: which result would make me do something else?', 'If there is none, save yourself the test. You already know the answer.', 'Otherwise look for the quickest way to exactly this result.'] },
          { table: { title: 'Large question, small test', head: ['Question', 'Smallest test'], rows: [
            ['Will people use the feature?', 'a button that says "coming soon", and count the clicks'],
            ['Does the new library work with our data?', 'half a day, with the ugliest page'],
            ['How many customers have this old phone?', 'a look at the statistics, ten minutes'],
            ['Is the supplier reliable?', 'order something small, today']
          ] } },
          'In the story about the checkout this would have been: "How many customers have this phone?" Ten minutes instead of a discussion of an hour. It is strong if you can say in the interview: "We had one question whose answer would have changed everything. I looked for it first."',
          { think: { q: 'A test would take two days, and the decision is on Friday. How do you decide whether it is worth it?', a: 'Compare: what do two days cost, and how likely is it that the result changes the decision? If it changes it in one of ten cases and little depends on it, leave it.' } }
        ]
      },
      {
        title: 'Judge it honestly',
        body: [
          { word: ['Outcome bias', 'It went well, so it was right? No. You can drive through a red light and arrive safely. A decision is judged by what one **knew then**.'] },
          { play: { id: 'four', title: 'Try it: four cases', js: "const cases = [[true, true], [true, false], [false, true], [false, false]];\nfor (const [good, well] of cases)\n  console.log((good ? 'well thought out' : 'badly thought out').padEnd(18), (well ? 'went well ' : 'went badly'), '->',\n    good && well ? 'tell it' : good ? 'tell it too! And what you learned' : well ? 'luck. Better not' : 'only as a mistake that you learned from');", task: 'Which of your stories belongs in the second line?' } },
          'So end with three sentences: how it turned out, whether you would do the same **with the knowledge of that time**, and what you misjudged.',
          '"It went smoothly. I would do it again. But I had put the damage too high, and today we ask about the devices two weeks earlier."',
          { demo: 1 },
          { think: { q: 'Why does the admission "I had put it too high" make the answer stronger?', a: 'It shows that you checked it afterwards. And nobody believes a person who has estimated everything correctly.' } }
        ]
      }
    ],
    deeper: [
      { title: 'And why did you not ask your boss?', body: [
        'Say how you involved them: "I wrote: I will switch back at 7 PM unless you object." So the boss can answer with one word, and you have carried the responsibility.'
      ] },
      { title: 'How long should the answer be?', body: [
        'Two minutes. The most time belongs to the comparison of the two mistakes. The technology only in one sentence.'
      ] },
      { title: 'Similar questions', body: [
        '"A risky decision", "a decision under time pressure", "when did you change your mind?" For all of them this one story is enough, with a different beginning.'
      ] },
      { title: 'If you are just starting out', body: [
        'Take something small: a group project, a job on the side. What counts is the thinking, and that is the same.'
      ] }
    ],
    walk: [
      'The whole answer. It is (invented), so replace everything with your own:',
      { table: { title: 'Two minutes (invented)', head: ['Part', 'Sentence'], rows: [
        ['At stake', '"The next morning our new checkout was to go live, for a sale with about 5,000 orders."'],
        ['Known', '"The evening before, three of 40 testers wrote that it did not react. All three had the same old phone."'],
        ['Unknown', '"I did not know how many customers have it."'],
        ['Waiting', '"By 8 PM I had to decide, otherwise nobody could have tested the old checkout any more."'],
        ['Compare', '"Going back cost us about four days, for certain. If the new one had failed for many, perhaps a month."'],
        ['Decide', '"So going back was right even with a small danger, and we all thought it was greater than that."'],
        ['Objection', '"A colleague was against it, because the old one is slower. We noted that, and a limit at which we would have changed again."'],
        ['Result', '"The sale went smoothly. Later we saw: only 3 percent had this phone. I had put the danger too high."'],
        ['Today', '"I would do the same again. But now we ask about the devices two weeks beforehand."']
      ] } },
      'And a sheet for your preparation:',
      { code: { label: 'my-story.txt', lang: 'text', src: "At stake:        ...                until when: ...\nI knew:          1. ...             2. ...\nI supposed:      ...\nI did not know:  ...\nWaiting would have meant: ...\nToo careful costs: ...              too bold costs: ...\nWrong if:        more than ... by ...     then: ...\nAgainst it was:  ... because ...\nIt turned out:   ...\nI had misjudged: ...                today I do: ..." } },
      { lines: { title: 'Three sentences that always help', lang: 'text', rows: [
        ['"I knew …, I supposed …, I did not know …"', 'Shows a clear head.'],
        ['"What would have been worse?"', 'The heart of the answer.'],
        ['"With what I knew then, …"', 'Separates thinking from luck.']
      ] } }
    ],
    mistakes: [
      { wrong: '"I trusted my gut feeling."', right: 'Say which two mistakes you compared.' },
      { wrong: '"We had no data at all."', right: 'You always know something. Name two facts and one gap.' },
      { wrong: 'Leaving out why you did not wait.', right: 'One reason, with a time.' },
      { wrong: '"It went well, so it was right."', right: 'Right by what you knew. Then the outcome.' },
      { wrong: 'Keeping quiet about what you misjudged.', right: 'One sentence, and what you do differently today.' }
    ],
    say: [
      'The evening before a sale, three of 40 testers wrote that the new checkout did not react. I knew that all three had the same old phone. I did not know how many customers have it, and I had to decide by 8 PM.',
      'So I compared the mistakes. Going back to the old one cost four days, for certain. If I had been wrong with the new one, it would have been perhaps a month. So going back was right even with a small danger.',
      'I noted a colleague\'s objection and a limit at which we would have changed our minds.',
      'It went smoothly. Later I saw that I had put the danger too high. With what I knew then, I would do the same again, but today we ask about the devices two weeks earlier.'
    ],
    follow: [
      ['How sure were you?', 'Say a number: "About 70 percent." And what would have made you surer, and why there was no time for it.'],
      ['What would you have done if it had gone wrong?', 'Name the tripwire and the way back. If you had none at that time, say so: that is then your learning.'],
      ['Tell about one that turned out badly.', 'The same shape. "Thought through well, bad luck" or "I had overlooked X" are both all right, if you say honestly which one it was.'],
      ['When do you collect more data instead?', 'If the decision cannot be taken back, if the check is quick, and if its result could change my mind. All three.'],
      ['How do you deal with small samples?', 'I give a range and not one number: 3 of 40 can mean 2 or 19 percent. Then I look whether the whole range is on the same side of my limit. If so, it is enough.'],
      ['Which information do you get before deciding?', 'Only the one that could change my decision, and in the quickest way. If no result would change it, I decide at once.']
    ],
    quiz: [
      ['What is the heart of the answer?', 'The comparison of the two possible mistakes.'],
      ['Which three things do you separate?', 'Known, supposed, unknown.'],
      ['When is one more check worth it?', 'If it is in time and could change your mind.'],
      ['What belongs to a tripwire?', 'How much, until when, what then.'],
      ['How do you judge a decision?', 'By what one knew at that time.'],
      ['When may you decide quickly?', 'If it can easily be taken back.'],
      ['When is a test not worth it?', 'If no possible result would change your decision.']
    ],
    takeaways: [
      'Something is always missing.',
      'Which mistake is more expensive?',
      'Waiting is a decision, too.',
      'Fix beforehand when you are wrong.',
      'Good thinking, not good luck.'
    ],
    figures: [
      {
        id: 'compare', viewBox: '0 0 360 180', title: 'The two mistakes',
        desc: 'Small bar 4 days certain; large bar 30 days perhaps.',
        caption: 'If one of the bars is much longer, you no longer need to know everything.',
        svg: `${T(10, 30, 'too careful', 'd-bold')}<rect class="f-yellow" x="10" y="42" width="44" height="34" rx="5"/>${T(66, 64, '4 days, for certain', 'd-dim d-small')}${T(10, 112, 'too bold', 'd-bold')}<rect class="f-red" x="10" y="124" width="330" height="34" rx="5"/>${T(175, 146, '30 days, perhaps', 'd-text d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'doors', viewBox: '0 0 360 120', title: 'Two kinds of doors',
        desc: 'Two way: try; one way: think.',
        svg: frames([['a colour, a text', 'back in a minute', 'f-green', 'both', 'A two-way door. Go through, look, and come back if necessary.'], ['a new version', 'back by switch', 'f-green', 'both', 'With a good way back, a dangerous decision also becomes a two-way door.'], ['delete old data', 'gone', 'f-red', 'one', 'A one-way door. Here more questions are worth it, and a night in between.']].map(([a, b, c, d, t]) => [t, `${B(4, 34, 146, 52, 'f-grey', a)}${B(210, 34, 146, 52, c, b)}${A('M154 52 H204')}${d === 'both' ? A('M206 70 H156') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Your own comparison',
        intro: 'Set what both mistakes cost, and how likely you think the danger is.',
        markup: `<div class="demo-controls"><label>Too careful costs, in days <input type="range" class="oc-c" min="1" max="30" value="4"></label><label>Too bold costs, in days <input type="range" class="oc-b" min="1" max="60" value="30"></label><label>Danger, in percent <input type="range" class="oc-p" min="0" max="100" value="30"></label></div><div class="demo-stage"><b class="oc-o"></b></div><p class="demo-readout oc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = +$('.oc-c').value, b = +$('.oc-b').value, p = +$('.oc-p').value, tip = Math.min(100, c / b * 100), d = p - tip; G.put($('.oc-o'), d > 0 ? 'Be careful' : 'Dare it'); G.put($('.oc-r'), c + ' days against ' + b + ': the tipping point is at ' + Math.round(tip) + ' %. You think ' + p + ' %. ' + (Math.abs(d) < 8 ? 'That is close. Here one more question is worth it.' : 'Clear, even if you are off by a good deal.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Move the danger to and fro. Mostly the decision stays the same over a wide range.'
      },
      {
        title: 'Which sentence is stronger?',
        intro: 'Two ways of saying the same thing.',
        markup: `<div class="demo-stage"><p><b class="sg-q"></b></p></div><div class="demo-controls"><button type="button" class="sg-a" data-i="0"></button><button type="button" class="sg-a" data-i="1"></button><button type="button" class="sg-n">Next</button></div><p class="demo-readout sg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The beginning', ['"I had a bad feeling about it."', '"Three of 40 testers failed, all with the same phone."'], 1, 'A fact, not a feeling.'], ['Why not wait?', ['"After 8 PM nobody could have tested the old one."', '"We had little time."'], 0, 'A time makes it believable.'], ['The decision', ['"I decided for the safe way."', '"Four days for certain against perhaps a month."'], 1, 'You can follow the thinking.'], ['The end', ['"I had put the danger too high. I would do it again."', '"In the end I was right."'], 0, 'Honest, and it shows that you checked.']]; let at = 0;
          const draw = () => { G.put($('.sg-q'), Q[at][0]); root.querySelectorAll('.sg-a').forEach((b, i) => { b.textContent = Q[at][1][i]; }); G.put($('.sg-r'), 'Part ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('.sg-a')) b.addEventListener('click', () => { const [, , a, w] = Q[at]; G.put($('.sg-r'), (+b.dataset.i === a ? 'Yes. ' : 'Better the other one. ') + w); });
          $('.sg-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The stronger sentence always contains something that you could check.'
      }
    ],
    prereqs: [['star', 'the frame for each story'], ['beh-ambiguous-problem', 'when even the question is unclear'], ['staff-estimating-roadmapping', 'why a range is more honest than a number']],
    related: ['beh-ambiguous-problem', 'beh-production-incident', 'beh-quality-vs-speed', 'staff-estimating-roadmapping', 'star'],
    staff: [
      'Let everybody write down their number alone first, then show them together.',
      'Have a second story ready in which you waited on purpose.',
      'Make one-way doors smaller until they are two-way doors.',
      'Read your old decisions once a year: in which direction do you err?'
    ],
    sources: [
      ['Amazon: 2015 letter to shareholders (one-way and two-way doors)', 'https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm'],
      ['Amazon: 2016 letter to shareholders (around 70 per cent)', 'https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders'],
      ['Nautilus: Annie Duke on the resulting fallacy', 'https://nautil.us/the-resulting-fallacy-is-ruining-your-decisions-236901'],
      ['Psychology Today: Gary Klein on the pre-mortem method', 'https://www.psychologytoday.com/ie/blog/seeing-what-others-dont/202101/the-pre-mortem-method'],
      ['Amazon Leadership Principles (Bias for Action)', 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles'],
      ['Amazon: a recruiting manager on interview answers', 'https://www.aboutamazon.com/news/workplace/amazon-interview-best-tips'],
      ['Google SRE Book: Managing incidents', 'https://sre.google/sre-book/managing-incidents/']
    ],
    portal: {
      good: ['Not "I had a good feeling" but **how you thought**: what was at stake and until when, two facts, one assumption, one gap, and what **waiting** would have cost. Then compare the **mistakes**: too careful costs 4 days, for certain, too bold perhaps 30. So carefulness is right from a danger of about one in eight. You only need to know on which side of it you are.', 'Fix a **tripwire** beforehand (how much, until when, what then), and note the objection. At the end judge by what you **knew then**, not by the outcome: "I would do it again, I had put the danger too high, and this is what we do differently today."'],
      code: { lang: 'text', tags: ['behavioural', 'decision', 'risk', 'star'], src: "TWO MINUTES\n  0:00  What is at stake, and until when?\n  0:15  I knew: ... and ...   I did not know: ...\n  0:35  Waiting would have meant ...\n  0:45  Too careful costs ..., too bold costs ...\n        So ... was right from a danger of about ...\n  1:15  I would have noticed it by ..., and then ...\n  1:25  ... was against it, because ...\n  1:40  It turned out ...   I had misjudged ...\n  1:50  With what I knew then: the same again. Today we ..." }
    }
  });
})();
