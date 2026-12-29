(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-behavioural-round', {
    schema: 3,
    id: 'mock-behavioural-round',
    track: 'rapid',
    order: 22,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Mock round: behavioural questions, 45 minutes',
    concepts: ['mock interview', 'behavioural', 'communication'],
    build: { kind: 'talk', time: '45 min', needs: ['Introduce yourself in 90 seconds', 'Five questions about your past, about four minutes each', 'Two questions about the job and your wishes', 'Three good questions of your own'], hints: ['Situation and task in two sentences. Most of the time belongs to what **you** did.', 'Choose the story by the question behind the question: conflict, failure, influence, learning.', 'End each story with a result that can be checked, and with one sentence on what you do differently since then.'] },
    goal: 'After this round you have told five real stories from your work aloud, within the time, and you know which story is still missing.',
    ask: ['What do they **really** want to know with "Tell me about a conflict"?', 'How long may an answer be, and what do you **leave out**?', 'How do you tell a **failure** without harming yourself?', 'Which **questions** do you ask at the end?'],
    plain: 'Many good engineers fail in this round, and not because they lack stories. They tell too much about the background, say "we" the whole time, and stop before the result. This can be trained.',
    start: {
      know: 'You know the STAR method and have written some stories of your own in the behavioural guides.',
      need: 'This round needs **your** stories. Nothing here can be learned by heart. Take a sheet with one line per story, start the clock, and record yourself. Invented stories fall apart at the second follow-up question.'
    },
    words: [
      ['STAR', 'Situation, task, action, result: the order of a story.'], ['Signal', 'What the interviewer writes down about you after an answer.'], ['Ownership', 'You take care of the result, not only of your part of the work.'], ['Scope', 'How large the thing was: people, time, risk.'], ['Metric', 'A number that shows a result.'], ['Reflection', 'What you learned and have done differently since then.']
    ],
    big: [
      { figure: 'share' },
      { ordered: ['**0 to 3:** introduce yourself.', '**3 to 25:** five questions about your past.', '**25 to 33:** why this company, what next?', '**33 to 45:** your questions.'] }
    ],
    lesson: [
      { title: 'The first 90 seconds', body: [
        '"Tell me about yourself" is not a question about your life. It wants three things: what you do now, something you are proud of, and why you are here.',
        { play: { id: 'time', title: 'Try it: how long is your text?', task: 'Paste your own introduction. At about 140 words per minute, it should be between 60 and 90 seconds.', js: 'const text = \'I am a frontend engineer with four years of experience, mostly React and Next.js. \' +\n  \'At the moment I am responsible for the checkout of a shop with two million visits a month. \' +\n  \'Last year I led the move to the new app router and brought the loading time down from 4.1 to 2.3 seconds. \' +\n  \'I enjoy work where speed and accessibility matter, and that is why your product interests me.\';\nconst words = text.split(/\\s+/).length;\nconsole.log(words, \'words, about\', Math.round(words / 140 * 60), \'seconds\');\nconsole.log(\'"we":\', (text.match(/\\bwe\\b/gi) ?? []).length, \'"I":\', (text.match(/\\bI\\b/g) ?? []).length);' } },
        { think: { q: 'The example is short. What could you add without retelling your CV?', a: 'One sentence more about the proud moment: what was difficult, and what you decided. This often becomes the first follow-up question, so you choose the next topic yourself. Leave out school, a list of all technologies, and everything that is on the CV anyway.' } }
      ] },
      { title: 'Five questions about your past', body: [
        { word: ['STAR', 'Two sentences for situation and task, most of it for the action, two sentences for the result.'] },
        { word: ['Signal', 'Think about which one is wanted before you choose a story.'] },
        { table: { title: 'The question behind the question', head: ['Question', 'Wanted signal'], rows: [['1. Tell me about a conflict with a colleague.', 'listens, stays factual, finds a way'], ['2. Tell me about a failure.', 'honest, takes responsibility, learns'], ['3. When did you disagree with a decision?', 'says it clearly, and then supports it'], ['4. What did you improve without being asked?', 'ownership'], ['5. How do you decide with little information?', 'judgement, reversible steps']] } },
        { think: { q: '1. Conflict: what must your answer contain?', a: 'The view of the other person, told fairly, so that one could agree with it. Then what you did to find out who was right: data, a test, a third opinion. Then the result for the project **and** for the relationship. If the other person sounds stupid in your story, the signal turns against you.' } },
        { think: { q: '2. Failure: which one do you choose?', a: 'A real one with a consequence, some time ago. "I work too much" is not a failure. Say in one sentence what your part was, without excuses. Then what you did at once, and the rule you have followed since then. A third of the time is for the learning.' } },
        { word: ['Ownership', 'Question 4 wants this. The size does not matter. What matters is that nobody had asked you.'] },
        { think: { q: '3 to 5: how do you find out whether your story fits?', a: 'Write the wanted signal beside it, and ask: could one underline a sentence in my story that proves it? If not, take another story or add the missing step. One story can serve two questions, but not both in the same conversation.' } }
      ] },
      { title: 'Weak and strong, side by side', body: [
        { stepper: 'better' },
        { word: ['Metric', 'If you have no number, take a comparison or an observation: "since then no ticket about it", "the other team has taken it over".'] },
        { word: ['Scope', '"Three teams, two months, before the largest sale of the year." One such half sentence shows how large it was.'] },
        { play: { id: 'share', title: 'Try it: where does your time go?', task: 'Write down the seconds of your own recording. More than 40 per cent for the situation is the most frequent mistake.', js: 'const story = { situation: 80, task: 15, action: 60, result: 10, reflection: 0 };\nconst total = Object.values(story).reduce((a, b) => a + b);\nfor (const [part, s] of Object.entries(story)) console.log(part.padEnd(11), \'█\'.repeat(Math.round(s / total * 20)), Math.round(s / total * 100) + \'%\');\nconsole.log(story.situation / total > 0.25 ? \'Shorten the beginning.\' : \'Good start.\', story.reflection ? \'\' : \'Say what you learned.\');' } },
        { think: { q: 'You notice while speaking that you have been explaining the background for too long. What now?', a: 'Stop yourself: "Let me come to what I did." Nobody minds. An offer at the end also helps: "I can say more about the technical side if you like." Then the other person decides what they want to hear.' } }
      ] },
      { title: 'The follow-up questions', body: [
        'A good interviewer asks three times. Have an answer ready for each of your stories:',
        { ordered: ['What exactly was **your** part?', 'What would the other person say about it?', 'What would you do differently today?', 'How do you know that it worked?', 'What did you decide **not** to do?'] },
        { word: ['Reflection', 'The third question. "Nothing" is the only wrong answer.'] },
        { think: { q: 'How much may you say about your present company?', a: 'No internal numbers, no names of customers, no unpublished plans. "A large customer in the telecom field" is enough, and percentages instead of absolute numbers. Whoever tells secrets here would later do the same with those of the new company. Good interviewers notice this.' } }
      ] },
      { title: 'Why us, and what next?', body: [
        { think: { q: '6. Why do you want to leave?', a: 'Say what you are looking for, not what you are running away from: "I have worked on one product for four years, and would like to work on something with millions of users." No complaints about people. It must also be true, because the same question comes again from somebody else.' } },
        { think: { q: '7. Why this company?', a: 'One thing about the product that you have tried out yourself, one thing about the work or the team, and the connection to you. Ten minutes with the product beforehand are enough for a sentence that nobody else says: "I noticed that your filter keeps its state in the URL. I like such details."' } }
      ] },
      { title: 'Your questions, and the score', body: [
        { ordered: ['What does somebody do who is very successful in this role after a year?', 'Which part of the frontend would you repair first if you had a month?', 'How do you decide when design, product and engineering do not agree?'] },
        { table: { title: 'Score yourself with the recording', head: ['', 'Weak', 'Strong'], rows: [['length', 'over three minutes', 'about two'], ['person', '"we"', '"I", and what the others did'], ['result', '"it went well"', 'a number or an observation'], ['learning', 'missing', 'one rule since then'], ['fairness', 'others are to blame', 'their view is told too']] } },
        { think: { q: 'Which story is missing?', a: 'Look at your sheet: conflict, failure, disagreement, own initiative, little information, helping somebody, proudest project. If one line is empty, go through your last year: pull requests, tickets, messages. Usually it is not the experience that is missing, only the memory of it.' } }
      ] }
    ],
    deeper: [
      { title: 'A story bank', body: [
        'Six stories are enough for nearly all questions. For each one write: title, scope, your part, result, learning, and two questions for which it fits. Read the sheet on the day before. Do not learn sentences by heart, or it sounds like a poem and falls apart at the first interruption.'
      ] },
      { title: 'If you have little experience', body: [
        'Projects from your studies, an internship, an open source contribution or a voluntary activity count too. What matters is what you did and what you learned. Say openly that the example is small.'
      ] },
      { title: 'Different cultures', body: [
        'In some companies direct disagreement is a good sign, in others it sounds rude. Look at the published principles of the company. Some large ones ask along such a list. Then assign one story to each point.'
      ] },
      { title: 'Nerves', body: [
        'Water, a pause before each answer, and one honest sentence help: "Let me think for a moment which example fits best." Ten seconds of thinking seem calm from outside. Speaking at once and then searching does not.'
      ] }
    ],
    walk: [
      'A complete answer of about 100 seconds. It is invented and only shows the form. Yours must be true:',
      { code: { label: '"Tell me about a time something went wrong"', lang: 'text', src: 'SITUATION  Two years ago I changed the address form of our checkout.\nTASK       I was responsible for it alone, including the release.\n\nACTION     I tested it with addresses from our country and released it\n           on a Friday. On Saturday support reported that customers\n           abroad could not order any more: my check of the postcode\n           accepted digits only.\n           I switched the flag off within ten minutes of the call,\n           wrote to support what they could tell people, and on Monday\n           looked through the logs to see who was affected.\n\nRESULT     About 300 orders were delayed. Two thirds of these people\n           came back after our mail.\n\nLEARNING   I had tested only what I knew. Since then, each form gets\n           test data from five countries, and I do not release on\n           Fridays any more. Two other teams use the same list today.', notes: ['**The mistake is named clearly**, without "unfortunately the requirements were unclear".', '**Three actions** with a verb in the first person.', '**The number is honest**, and not flattering.', '**The learning is a habit**, not a feeling.'] } }
    ],
    mistakes: [
      { wrong: 'Two minutes of background.', right: 'Two sentences, then what you did.' },
      { wrong: '"We decided …" for the whole story.', right: '"I suggested …, the team decided …"' },
      { wrong: 'A failure that is really a strength.', right: 'A real one, with a consequence and a rule since then.' },
      { wrong: 'No questions at the end.', right: 'Three that you really want answered.' }
    ],
    say: [
      'Let me think for a moment which example fits best.',
      'My part was the rollout plan and the check of the logs. The decision to switch it off was mine, and a colleague wrote the mail to customers.',
      'I understood their point: the deadline was fixed for them. So I suggested releasing the smaller part first and measuring it.',
      'What I took from it is a habit: since then I ask which data I have not tested. I can go into the technical side if you like.'
    ],
    follow: [
      ['What if I really have no conflict to tell?', 'A conflict need not be a quarrel. Two opinions about a design, a library or a priority are enough. If you say that you never had one, it sounds as if you avoid them.'],
      ['May I use the same story twice?', 'In one conversation better not. With different interviewers on the same day it is fine, but they compare notes, so use at least four different ones over the day.'],
      ['How honest should I be about weaknesses?', 'Honest about a real one that does not break the job, together with what you do about it: "I underestimate effort, so I now estimate with a colleague and write both numbers down."'],
      ['What do I say about my salary expectations?', 'That usually belongs to the talk with the recruiter, not in this round. Find out the usual range beforehand. You can ask for theirs first.']
    ],
    quiz: [
      ['Which part of the story gets the most time?', 'The action.'],
      ['How long is a good answer?', 'About two minutes.'],
      ['What belongs at the end of each story?', 'A result and what you have learned.'],
      ['How do you speak about somebody with whom you had a conflict?', 'Fairly, with their view included.'],
      ['How many stories are enough for most questions?', 'About six.']
    ],
    takeaways: [
      'Two sentences of background.',
      '"I" for your part, "we" for the team.',
      'A result that can be checked.',
      'A failure with a rule since then.',
      'Your own, true stories.'
    ],
    figures: [
      { id: 'share', viewBox: '0 0 360 100', title: 'Two minutes, well divided', desc: 'Situation and task 20 per cent, action 50, result 15, learning 15.', caption: 'Half of the time is what you did. Most people use it for the situation.',
        svg: `${B(4, 26, 70, 46, 'f-grey', 'S and T')}${B(76, 26, 176, 46, 'f-green', 'what I did')}${B(254, 26, 50, 46, 'f-blue', 'result')}${B(306, 26, 50, 46, 'f-yellow', 'learnt')}${T(38, 92, '20%', 'd-dim d-small d-mid')}${T(164, 92, '50%', 'd-dim d-small d-mid')}${T(279, 92, '15%', 'd-dim d-small d-mid')}${T(331, 92, '15%', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'better', viewBox: '0 0 360 120', title: 'One sentence gets better', desc: 'From we improved performance to a full sentence with action, number and scope.',
        svg: frames([['We improved the performance.', 'Nobody knows what you did, or whether it helped.'], ['I improved the loading time.', 'Now it is clear who. But how, and by how much?'], ['I moved the picture into the HTML.', 'Now one can ask a question. The result is still missing.'], ['… LCP went from 4.1 to 2.3 s.', 'A result that can be checked.'], ['… and three teams copied it.', 'The scope: it had an effect beyond your own work.']].map(([s, t], i) => [t, `${B(10, 34, 340, 52, ['f-red', 'f-yellow', 'f-yellow', 'f-green', 'f-green'][i], s)}`])) }
    ],
    demos: [],
    prereqs: [['star', 'the form of a story'], ['beh-tell-me-about-yourself', 'the introduction'], ['beh-conflict-peer-senior', 'conflicts'], ['beh-failed-missed-deadline', 'a failure'], ['beh-incomplete-data-decision', 'deciding with little information']],
    related: ['star', 'beh-tell-me-about-yourself', 'beh-proudest-project', 'beh-disagree-and-commit', 'mock-full-loop'],
    staff: ['Tell stories in which others became better through you.', 'Show how you changed something without having the authority.', 'Name a decision that you took back, and why.'],
    sources: [
      ['MIT Career Advising: The STAR method', 'https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/']
    ],
    portal: { good: ['About two minutes per story: 20 per cent situation and task, 50 per cent what you did, 15 per cent result, 15 per cent learning. "I" for your part. A result that can be checked.', 'Prepare six true stories: conflict, failure, disagreement, initiative, little information, proudest project. For each: scope, your part, number, rule since then. End with three real questions.'], code: { lang: 'text', tags: ['mock interview', 'behavioural'], src: 'title        postcode check broke orders from abroad\nscope        my form, my release, about 300 orders\nmy part      wrote it, switched it off, checked the logs\nresult       off after ten minutes, two thirds came back\nlearning     test data from five countries, no Friday releases\nfits for     failure, pressure, quality versus speed' } }
  });
})();
