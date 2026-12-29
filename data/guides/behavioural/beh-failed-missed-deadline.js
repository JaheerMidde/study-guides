(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-failed-missed-deadline', {
    schema: 3,
    id: 'beh-failed-missed-deadline',
    track: 'behavioural',
    order: 4,
    level: 'Medium',
    title: 'Tell me about a time you failed or missed a deadline',
    concepts: ['behavioural', 'communication', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can talk about a failure of your own honestly and calmly, so that it speaks for you.',
    ask: ['What was **your** part in it?', 'When did you **notice**, and when did you **say** it?', 'What did you do **then**?', 'What has **changed** in the way you work, and does it hold?'],
    plain: '"Tell me about a time you failed." You do not want to look bad, and you do not want to lie. What do you tell?',
    start: {
      know: 'You know the shape of a story: situation, task, action, result, learning.',
      need: 'The interviewer already knows that you make mistakes, because everybody does. They want to see what you **do** then: hide it, blame others, or say it, repair it and change something.'
    },
    words: [
      ['Ownership', 'You stand by your part without a "but".'], ['Humble brag', 'A strength disguised as a failure: "I work too much."'], ['Mitigation', 'Making the damage smaller while it is happening.'], ['Stakeholder', 'Someone who depends on your work.'], ['Estimate', 'A guess how long something will take.'], ['Planning fallacy', 'We almost always guess too short.'], ['Early signal', 'The first sign that something is going wrong.'], ['Spike', 'A short trial of the most uncertain part, before you promise anything.'], ['Proof', 'A later case in which your new habit worked.']
    ],
    big: [
      { figure: 'thirds' },
      { ordered: ['Take a real failure of the right size.', 'Say it in the first sentence.', 'Name your part.', 'Tell what you did on that day.', 'Say what it cost.', 'End with what is different today.'] }
    ],
    lesson: [
      {
        title: 'Which failure?',
        body: [
          { word: ['Humble brag', '"I am a perfectionist." Every interviewer has heard this a hundred times. It says: does not want to answer.'] },
          { table: { title: 'The right size', head: ['Too small', 'Good', 'Rather not'], rows: [['a typing mistake', 'a date was missed because you estimated wrongly', 'something dishonest'], ['a meeting forgotten', 'a release with a mistake that customers noticed', 'something secret, or before a court']] } },
          'It must have cost something, your part must be clear, and it must be **over**, so that you can tell it calmly.',
          { demo: 0 },
          { think: { q: 'You cannot think of a failure. Where do you look?', a: 'In your messages: when did you write "sorry"? In the calendar: which date was moved? And ask a colleague: "What did I make harder for you last year?"' } }
        ]
      },
      {
        title: 'In the first sentence',
        body: [
          'Many people first explain the circumstances for a minute. The interviewer notices that something unpleasant is coming, and waits. Do it the other way round:',
          { table: { title: 'The first sentence', head: ['Rather not', 'Better'], rows: [['"Well, it was a difficult time, and the other team …"', '"I promised a release for the 1st of March, and it came three weeks later. My estimate was wrong."'], ['"Mistakes were made."', '"I made a mistake: I released without testing on a phone."']] } },
          { word: ['Ownership', '"My estimate", "I had not …". Then **no** "but". If the others are to blame too, wait until someone asks.'] },
          { think: { q: 'Why does it seem stronger to say it straight away?', a: 'Anyone who says it first seems to have it under control. Anyone who has to have it drawn out of them does not.' } }
        ]
      },
      {
        title: 'What are they really afraid of?',
        body: [
          'With this question the interviewer has a worry in mind. They have worked with people who hide mistakes, and it was expensive. So they listen for signals:',
          { table: { title: 'What they hear', head: ['You say', 'They think'], rows: [
            ['"I am a perfectionist, so it took longer."', 'avoids the question. What do they hide in everyday life?'],
            ['"The others did not deliver."', 'next time it will be us'],
            ['"I noticed it on Tuesday and said it on Tuesday."', 'with this person I can plan'],
            ['"It was terrible, I still feel bad about it."', 'can they work after a mistake?'],
            ['"Since then I do it like this, last month it helped."', 'the mistake was worth its price']
          ] } },
          'So the size of the mistake is not decisive. Decisive is the **time** between your noticing it and your saying it. If you have only one sentence in the story that you check carefully, then the one with this time in it.',
          'And if the time was long? Then this is the actual mistake, and the better story: "I noticed it on Tuesday and only said it on Friday. The three days were worse than the wrong estimate." Hardly anybody dares to say this. That is why it is remembered.',
          { think: { q: 'The interviewer says nothing after your story and writes. Should you add something good?', a: 'No. Do not soften it afterwards. If you want to say something, then ask: "Would you like to know how we solved it?"' } }
        ]
      },
      {
        title: 'Your part, down to a habit',
        body: [
          { word: ['Estimate', '"The estimate was wrong" is not enough yet. Ask yourself **why**, a few times:'] },
          { stepper: 'why' },
          { word: ['Planning fallacy', 'All people guess too short, because they imagine that everything goes well. So the solution is not "estimate better", but to find out earlier.'] },
          'At the end there should be something that you can **change**: a habit. "I was unlucky" is none.',
          { think: { q: 'After three times "why" you arrive at: "the documentation was wrong". Go on?', a: 'Yes: "Why did I notice it only so late?" Then you are with yourself again.' } }
        ]
      },
      {
        title: 'What you did on that day',
        body: [
          { word: ['Early signal', 'When did you notice it for the first time? And when did you say it? If there were days in between, **say so**. This is often the most believable sentence of the whole story.'] },
          { word: ['Stakeholder', 'Then: whom did you inform? Good is: yourself, at once, and with a proposal.'] },
          { word: ['Mitigation', 'And what did you do to make the damage smaller?'] },
          { lines: { title: 'A message on that day (invented)', lang: 'text', rows: [
            ['What', '"The export will not be ready on 1 March. That is my mistake: I estimated the PDF part without trying it."'],
            ['Where we are', '"The list works. The PDF is missing, about 2 to 3 weeks."'],
            ['Two ways', '"A) List on 1 March, PDF later. B) Everything on 22 March."'],
            ['Recommendation', '"I would take A. I need your answer by Thursday."']
          ] } },
          { think: { q: 'Why two ways, and not only "sorry"?', a: 'An apology leaves the other person alone with the problem. With two ways they can decide something.' } }
        ]
      },
      {
        title: 'What it cost',
        body: [
          '"In the end everything was fine" makes the story worthless: then it was no failure. Say calmly what it cost, best with a number:',
          { list: ['"Twelve customers had to be called and put off."', '"Meena moved her holiday by a day because of it."', '"The page was unusable on phones for four hours."'] },
          'Do not make yourself small. "I was so stupid" is embarrassing for everybody. Say it once, and go on.',
          { demo: 1 },
          { think: { q: 'The damage was really great, for example lost data. Can you tell that?', a: 'Yes, if it is over and something reliable has come of it. Say plainly how large it was, and use most of the time for what prevents it today.' } }
        ]
      },
      {
        title: 'What is different today',
        body: [
          { table: { title: 'Learning', head: ['Resolution', 'Habit'], rows: [['"I communicate better now."', '"If I lose more than two days, I say it on the same day."'], ['"I test more carefully."', '"Before each release I open the page on a real phone."']] } },
          { word: ['Spike', 'A useful habit with dates: try out the **most uncertain** part for a day before you promise anything.'] },
          { word: ['Proof', 'And then the strongest sentence: a later case in which it worked. "In September I tried the payment part first, and noticed after one day that a contract was missing. We moved the date before anybody had been promised anything."'] },
          { think: { q: 'You have no proof yet, because it was only recently. What do you say?', a: 'What you do now, and honestly: "I have done it like this for two months. It has not had to prove itself yet."' } }
        ]
      },
      {
        title: 'Test the learning',
        body: [
          '"I have learned to communicate better." How do you find out whether your learning is a real one? Ask it four questions:',
          { ordered: ['**When** does it happen? "Before each estimate" is a moment. "In future" is none.', '**What** do I do, so that someone could film it?', 'Would it have **prevented** the failure at that time?', 'Has it already **helped** once?'] },
          { play: { id: 'learn', title: 'Try it: real or empty?', task: 'Add your own learning. Which question does it fail?', js: "const learnings = [\n  { text: 'I communicate better now.', when: false, visible: false, prevents: false, proof: false },\n  { text: 'I add 20 percent to every estimate.', when: true, visible: true, prevents: false, proof: false },\n  { text: 'Before I estimate, I try the unknown part for half a day.', when: true, visible: true, prevents: true, proof: true },\n];\nfor (const { text, ...points } of learnings) {\n  const missing = Object.entries(points).filter(([, ok]) => !ok).map(([name]) => name);\n  console.log(missing.length === 0 ? 'STRONG' : missing.length > 2 ? 'EMPTY ' : 'HALF  ', '|', text, missing.length ? '| missing: ' + missing.join(', ') : '');\n}" } },
          'The second line is interesting. Adding 20 percent sounds sensible, but it would not have prevented a delay of three weeks. The estimate was not 20 percent too small. It was blind in one place. So the learning has to hit the **cause** that you found with "why".',
          { think: { q: 'Your habit has failed again since then. Can you say that?', a: 'Yes: "Once I left it out, because it seemed clear. It promptly went wrong again. Now it is in our checklist." This is honest, and shows that you no longer rely on your memory.' } }
        ]
      }
    ],
    deeper: [
      { title: '"Was it not really the fault of the others?"', body: [
        'One sentence of facts, then back to you: "The documentation was old, that is true. But I could have found out in an hour, and did not try."'
      ] },
      { title: 'The date was unrealistic from the beginning', body: [
        'Then your part is often the yes: "I had doubts on the first day, and only told a colleague, not the person who had set the date."'
      ] },
      { title: 'Private reasons', body: [
        'You do not have to name them. "At that time I had less strength than usual, and should have said so earlier" is enough.'
      ] },
      { title: 'Two different questions', body: [
        '"Missed deadline" wants to hear about estimating and saying it early. "Failure" may also be something else, for example a feature that nobody used. Prepare one of each.'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "FAILURE   \"I had promised an export for the 1st of March, and it came three\n          weeks later. My estimate was wrong.\n\nAT STAKE  Our sales team had already announced it to twelve customers.\n\nMY PART   I had said two weeks because I knew the list part well. I had\n          never tried the PDF part. After five days I noticed that our\n          library could not do Hindi letters. And then I said nothing\n          for four days, because I hoped to find a trick.\n\nTHEN      On the ninth day I went to Meena, who led the project, with two\n          ways: the list on time and the PDF later, or everything later.\n          We took the first. I called sales myself, and wrote them\n          a text for the customers.\n\nCOST      Twelve customers were put off, and two of them were annoyed.\n          The four silent days would have made the calls easier.\n\nTODAY     Since then I try out the most uncertain part for a day before\n          I name a date. And if I lose more than two days, I say it on\n          the same day. In September I noticed like this after one day\n          that a contract was missing, before we had promised anything.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['My estimate was wrong.', 'In the first ten seconds, without a "but".'],
        ['I said nothing for four days', 'Unpleasant, and therefore believable.'],
        ['I called sales myself', 'Did not leave the unpleasant part to others.'],
        ['In September …', 'The proof that the habit works.']
      ] } },
      { code: { label: 'your card', lang: 'text', src: "First sentence   what failed, by how much, \"my …\"\nAt stake         who depended on it\nMy part          what I did or did not do; how long I said nothing\nThen             whom I told, which ways\nCost             one number, for people\nToday            \"I do <what>, <when>.\" and a later case\n\nCross out        to be honest, unfortunately, mistakes were made,\n                 everything was fine in the end, perfectionist" } }
    ],
    mistakes: [
      { wrong: '"My failure is that I am a perfectionist."', right: 'A real failure that cost something.' },
      { wrong: 'A minute about the circumstances.', right: 'The failure in the first sentence.' },
      { wrong: '"To be fair, the other team …"', right: 'Your own part. The others only if someone asks.' },
      { wrong: '"In the end everything was fine."', right: 'Say what it cost.' },
      { wrong: '"I learned that communication is important."', right: 'A habit with a when and a what.' }
    ],
    say: [
      'I had promised an export for the 1st of March, and it came three weeks later. My estimate was wrong: I had never tried the PDF part.',
      'After five days I noticed it, and then said nothing for four days. Then I went to the project lead with two ways. The list came on time, the PDF later, and I called sales myself.',
      'Since then I try out the most uncertain part before I name a date, and I say it on the same day if I lose more than two days. In September this worked: we noticed a missing contract before we had promised anything.'
    ],
    follow: [
      ['Why did you wait four days?', '"I hoped to solve it before anybody noticed. That was the real mistake, larger than the estimate."'],
      ['What did your manager say?', 'Say it honestly, also if it was unpleasant: "I would have liked to know it earlier. That is where the rule with the two days comes from."'],
      ['Do you have a second example?', 'Have one ready, from another area. If the first one was about time, take one about a wrong decision.'],
      ['How do you deal with mistakes of others?', 'As you would like it yourself: first repair, then ask how it could happen, without looking for a guilty person.'],
      ['What would have happened if you had said it earlier?', 'Have the answer ready: "Sales would have moved two appointments instead of twelve." This shows that you know the price of being silent.']
    ],
    quiz: [
      ['Where does the failure stand in the story?', 'In the first sentence.'],
      ['What is a humble brag?', 'A strength disguised as a failure.'],
      ['What belongs in the message on the same day?', 'What, where we are, two ways, a recommendation.'],
      ['What comes after "my part"?', 'No "but".'],
      ['What is a spike?', 'Trying out the most uncertain part before promising.'],
      ['What is the strongest end?', 'A later case in which the new habit worked.'],
      ['Which stretch of time do interviewers look at most?', 'The one between noticing the problem and saying it.']
    ],
    takeaways: [
      'A real failure, not a disguised strength.',
      'First sentence, without "but".',
      'Say how long you were silent.',
      'Two ways instead of only "sorry".',
      'A habit, and the proof that it works.'
    ],
    figures: [
      {
        id: 'thirds', viewBox: '0 0 360 120', title: 'Three equal parts',
        desc: 'One third the mistake, one third the repair, one third the change.',
        caption: 'Most people use nearly all the time for the first part.',
        svg: `${B(6, 26, 112, 60, 'f-red', 'Mistake', 'and my part')}${B(124, 26, 112, 60, 'f-yellow', 'Repair', 'on that day')}${B(242, 26, 112, 60, 'f-green', 'Change', 'and proof')}`
      }
    ],
    steppers: [
      {
        id: 'why', viewBox: '0 0 360 190', title: 'Ask why, until a habit is there',
        desc: 'Too late. Why? Estimated wrongly. Why? Did not know the PDF part. Why? Did not try it out before promising.',
        svg: frames([[1, 'The export came three weeks too late. That is what everybody saw.'], [2, 'Why? I had estimated two weeks.'], [3, 'Why was that wrong? I did not know the PDF part at all.'], [4, 'Why did I not know that? I named the date without trying it out. This is a habit, and I can change it.']].map(([n, t]) => [t, `${['three weeks late', 'estimated wrongly', 'PDF part unknown', 'not tried out first'].slice(0, n).map((x, i) => B(70, 6 + i * 46, 220, 36, i === n - 1 ? (n === 4 ? 'f-green' : 'f-yellow') : 'f-grey', x)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Does this failure fit?',
        intro: 'What would the interviewer think?',
        markup: `<div class="demo-stage"><b class="df-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Fits</button><button type="button" data-a="0">Rather not</button><button type="button" class="df-n">Next</button></div><p class="demo-readout df-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"I always want to do everything perfectly."', 0, 'A disguised strength. Everybody recognises it.'], ['"I released on a Friday evening, and the page was down for four hours."', 1, 'Real, with a cost, and your part is clear.'], ['"Our server team failed."', 0, 'That is the failure of others.'], ['"I built a feature for two months, and nobody used it, because I had asked nobody."', 1, 'A good one: the lesson is in it.'], ['"Once I came five minutes late."', 0, 'Too small. It sounds as if you were hiding something.'], ['"I said yes to a date although I had doubts."', 1, 'Common, honest, and you can change something about it.']]; let at = 0;
          function draw() { G.put($('.df-q'), Q[at][0]); G.put($('.df-r'), 'Example ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.df-r'), (+b.dataset.a === a ? 'Right. ' : 'I see it differently. ') + w); });
          $('.df-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Check your own story with the same question: did it cost something, and was it mine?'
      },
      {
        title: 'What does waiting cost?',
        intro: 'You notice on day 5 that it does not work. When do you say it?',
        markup: `<div class="demo-controls"><label>Say it on day <input type="range" class="wc-d" min="5" max="14" value="9"></label></div><div class="demo-stage"><b class="wc-o"></b></div><p class="demo-readout wc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const d = +$('.wc-d').value, l = 14 - d; G.put($('.wc-o'), 'Day ' + d + ': ' + l + (l === 1 ? ' day' : ' days') + ' left until the date'); G.put($('.wc-r'), d <= 6 ? 'Everything is still possible: do less, get help, move the date.' : d <= 9 ? 'You can still move the date or leave something out. Help comes too late.' : d < 14 ? 'Only apologising is left. The others have already promised it.' : 'They find out from the customer. That is the worst way.'); }
          $('.wc-d').addEventListener('input', draw); draw();
        },
        read: 'The mistake stays the same size. What others can still do becomes less every day.'
      }
    ],
    prereqs: [['star', 'the shape of a two-minute story'], ['staff-incident-blameless-postmortem', 'looking for causes without blaming anybody'], ['staff-estimating-roadmapping', 'giving a date with a range']],
    related: ['star', 'beh-push-back-scope', 'staff-incident-blameless-postmortem', 'beh-production-incident', 'staff-estimating-roadmapping'],
    staff: [
      'Tell a wrong decision, with what you knew then.',
      'Ask in each talk what worries people, and thank them for it.',
      'Compare old estimates with the real time.',
      '"I" for the mistake, "we" for the repair.'
    ],
    sources: [
      ['targetjobs: What has been your biggest failure?', 'https://targetjobs.co.uk/careers-advice/interviews-and-assessment-centres/what-has-been-your-biggest-failure-tricky-graduate-interview-question'],
      ['Elon University: Failure versus perfectionism', 'https://www.elon.edu/u/news/2021/04/07/failure-vs-perfectionism-navigating-the-interview-question-that-exposes-your-flaws/'],
      ['Buehler, Griffin and Ross, 1994: Exploring the planning fallacy (PDF)', 'https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf'],
      ['Wikipedia: Planning fallacy', 'https://en.wikipedia.org/wiki/Planning_fallacy'],
      ['World Economic Forum: How to answer "tell me about a time you failed"', 'https://www.weforum.org/stories/jobs-and-the-future-of-work/how-to-answer-tell-me-about-a-time-you-failed/'],
      ['Hays: Tell me about a failure', 'https://www.hays.co.uk/career-advice/article/tell-me-about-a-failure-interview-question']
    ],
    portal: { good: ['Real, cost something, over; not a disguised strength, nothing dishonest or confidential. Failure and "my mistake" in sentence one, no "but". About equal time for the mistake, the repair and the change. Say how long you stayed silent.', 'On the day: tell it yourself, bring two ways and a recommendation, look after those who bear it. Name the cost with a number. End with a habit (when + what) and a later case in which it worked. Know your answer to "why did you wait?" and "whose fault was it really?".'], code: { lang: 'text', tags: ['behavioural', 'communication'], src: 'THE STORY (2 minutes, about 280 words)\nFIRST SENTENCE  what failed, by how much, "and it was my ..."\nAT STAKE        who counted on it\nMY PART         what I did or did not do; how long I said nothing\nTHEN            told whom, which ways, who was helped\nCOST            one number, for people\nSINCE THEN      "I do <what>, <when>."  + the later case\n\nTHE MESSAGE WHEN IT HAPPENS (send it on the same day)\n<X> will not be ready on <date>. That is my mistake: <one reason>.\nWorks: ...    Missing: ..., <range> more days\nA) ... costs ...     B) ... costs ...\nI would take <A/B>. I need your answer by <day, hour>.\n\nWORDS TO CROSS OUT\nto be fair, actually, unfortunately, mistakes were made, everything was fine, perfectionist, so stupid' } },
  });
})();
