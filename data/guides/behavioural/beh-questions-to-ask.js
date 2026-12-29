(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-questions-to-ask', {
    schema: 3,
    id: 'beh-questions-to-ask',
    track: 'behavioural',
    order: 15,
    level: 'Easy',
    title: 'Do you have any questions for us?',
    concepts: ['behavioural', 'communication', 'job search'],
    verified: '2026-12-29',
    goal: 'After this guide you can use the last five minutes of an interview to learn what you really need to know, show that you thought about the role, and choose questions that fit each interviewer.',
    ask: ['**"Do you have any questions for us?"**', 'What should you ask a **manager**, an **engineer** and a **recruiter**?', 'Which questions should you **avoid**?'],
    plain: 'At the end they always ask whether I have questions. I usually say "No, you covered everything." Is that a problem?',
    start: {
      know: 'You know the role from its job description.',
      need: 'This is not a test you pass by asking anything. It is **your interview of them**. Ask what would change your decision to join, and match the question to the person in front of you.'
    },
    words: [
      ['Decision question', 'A question whose answer would change whether you want the job.'],
      ['Role-fit question', 'A question that shows you understand the work, such as how the team ships or measures success.'],
      ['Follow-up question', 'A question built on something the interviewer said earlier in the same interview.'],
      ['Red flag', 'An answer that suggests a problem, such as nobody knowing who owns a decision.'],
      ['Closing question', 'A question about next steps, such as when you will hear back.']
    ],
    big: [
      { figure: 'who' },
      { word: ['Decision question', 'Before each interview, write down two or three things that would make you say yes or no to an offer. Those are your best questions.'] }
    ],
    lesson: [
      {
        title: 'Why "no questions" costs you',
        body: [
          '"No questions" can sound like low interest, and it wastes your only chance to learn how the team really works. Even when much was covered, there is always something about the day-to-day work you do not know yet.',
          { word: ['Follow-up question', 'The strongest question uses what they just said: "You mentioned the design system is being rebuilt. Who decides what goes into it first?"'] },
          { think: { q: 'The interviewer really did answer everything. What can you still ask?', a: 'Ask about them: "What has surprised you most since you joined?" or "What would you change about how the team works if you could?"' } }
        ]
      },
      {
        title: 'Questions for each person',
        body: [
          { table: { title: 'Match the question to the person', head: ['Who', 'Good questions'], rows: [['Hiring manager', 'What does success look like in the first 90 days? What is the team\'s biggest challenge this year? How do you give feedback?'], ['Engineer on the team', 'How does code get from a laptop to production? What happens when something breaks at night? What is a recent technical decision you disagreed with?'], ['Recruiter or HR', 'What are the next steps and the timeline? How is the team structured? Is the role hybrid or remote, and how many days in the office?'], ['Senior leader', 'Where is the product going in the next two years? How does frontend work get prioritised against new features?']] } },
          { word: ['Role-fit question', 'Questions about how work is done show that you already picture yourself in the team.'] },
          { play: { id: 'pick', title: 'Try it: choose questions for the day', task: 'Change the interview list to match your next round, and add your own question for the manager.', js: "const bank = {\n  manager: ['What does success look like in 90 days?', 'What is the team\\'s biggest challenge this year?'],\n  engineer: ['How does code reach production?', 'What happens when something breaks at night?'],\n  recruiter: ['What are the next steps and the timeline?', 'How many office days are expected?'],\n};\n\nconst schedule = ['recruiter', 'engineer', 'manager'];\nschedule.forEach((who, i) => {\n  console.log(`Round ${i + 1} (${who}):`);\n  for (const q of bank[who]) console.log('  -', q);\n});" } },
          { think: { q: 'Why ask the engineer and not the manager how incidents are handled?', a: 'The engineer lives it. Their answer about nights and weekends is usually more honest and more detailed.' } }
        ]
      },
      {
        title: 'Questions to avoid',
        body: [
          { list: ['**Anything on their website**, such as "What does the company do?". It shows you did not prepare.', '**Salary and leave in the first technical round.** Ask the recruiter instead, at the right moment.', '**"Did I get the job?"** It puts the interviewer on the spot. Ask about next steps instead.', '**Yes or no questions**, such as "Do you like it here?". Ask "What do you like most about working here?"', '**Ten questions.** Two or three good ones are enough for most rounds.'] },
          { think: { q: 'Is it fine to ask "What is the salary range?" at all?', a: 'Yes, and it is better to ask early, but ask the recruiter. In a technical round it takes time from questions only that person can answer.' } }
        ]
      },
      {
        title: 'Listen to the answers',
        body: [
          { word: ['Red flag', 'Notice vague answers. "We are a family" in place of how feedback works, or three people giving three different answers about who decides priorities.'] },
          { stepper: 'listen' },
          { play: { id: 'notes', title: 'Try it: compare answers across rounds', task: 'Add a fourth answer that disagrees with the others. Does it count as a warning?', js: "const answers = [\n  { round: 'manager', q: 'who sets priorities', a: 'product manager with tech lead' },\n  { round: 'engineer', q: 'who sets priorities', a: 'product manager with tech lead' },\n  { round: 'senior', q: 'who sets priorities', a: 'whoever shouts loudest' },\n];\n\nconst distinct = new Set(answers.map(x => x.a));\nconsole.log(distinct.size === 1\n  ? 'consistent: the team agrees on how priorities are set'\n  : `${distinct.size} different answers: ask a follow-up in the next round`);" } },
          { think: { q: 'Two interviewers give different answers about on-call. What do you do?', a: 'Ask the recruiter or the next interviewer to clarify. Different answers are not always bad, but you need the real one before you accept.' } }
        ]
      },
      {
        title: 'Close well',
        body: [
          { word: ['Closing question', 'End with "What are the next steps, and when can I expect to hear?" It gives you a date and ends the interview on a clear note.'] },
          'Thank them for one specific thing they said. A short note after the interview, with a line about that same point, is a good habit in many companies.',
          { think: { q: 'Is it fine to ask "Is there anything about my background that worries you?"', a: 'It can work, because it lets you answer a doubt now. Ask it calmly, and only if you are ready to respond without arguing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Questions as a senior engineer', body: [
        'At senior levels, ask about decisions: "How are technical decisions recorded?", "How does a frontend concern reach the roadmap?", "Who would I work with most outside the team?"'
      ] },
      { title: 'Writing them down', body: [
        'Bring a short list on paper or in a note. Looking at it is normal, and it shows you prepared.'
      ] }
    ],
    walk: [
      'A good last five minutes with a hiring manager:',
      { lines: { title: 'End of a manager round', lang: 'text', rows: [
        ['"You mentioned the checkout rewrite. Who will I work with most on it?"', 'A follow-up question, built on their words.'],
        ['"What does a great first 90 days look like in this role?"', 'A role-fit question about success.'],
        ['"How do you usually give feedback to your team?"', 'A decision question about working with them.'],
        ['"What are the next steps, and when should I expect to hear?"', 'A closing question with a date.'],
        ['"Thanks, especially for explaining the release process."', 'A specific thank you.']
      ] } }
    ],
    mistakes: [
      { wrong: '"No, you covered everything."', right: 'Ask at least one follow-up or a question about them.' },
      { wrong: 'Asking what is on the website.', right: 'Ask about the day-to-day work and the team.' },
      { wrong: 'The same questions to every interviewer.', right: 'Match each question to the person.' },
      { wrong: 'Asking and not listening.', right: 'Note the answers and compare them across rounds.' },
      { wrong: '"Did I get the job?"', right: '"What are the next steps?"' }
    ],
    say: [
      'Yes, a few. You mentioned the checkout rewrite earlier. Who will I work with most on it, and what does a great first 90 days look like in this role?',
      'And how do you usually give feedback to your team?',
      'Finally, what are the next steps, and when should I expect to hear?'
    ],
    follow: [
      ['How many questions should you ask?', 'Two or three good ones, or more if time allows and the talk flows.'],
      ['When do you ask about salary?', 'With the recruiter, usually early, before the final rounds.'],
      ['Can you ask about work-life balance?', 'Yes. Ask concretely: "How often are people online after hours?"'],
      ['What if time runs out?', 'Ask one question, and offer to send the rest by email.']
    ],
    quiz: [
      ['What is a decision question?', 'One whose answer would change whether you want the job.'],
      ['What is the strongest kind of question?', 'A follow-up on something the interviewer said.'],
      ['Who should you ask about incidents at night?', 'An engineer on the team.'],
      ['Where do salary questions go?', 'To the recruiter.'],
      ['What do you ask at the very end?', 'The next steps and when you will hear.'],
      ['Why compare answers across rounds?', 'Different answers can show a problem you need to clear up.']
    ],
    takeaways: [
      'Never say "no questions".',
      'Ask what would change your decision.',
      'Match the question to the person.',
      'Listen and compare the answers.',
      'Close with next steps and a specific thank you.'
    ],
    figures: [
      {
        id: 'who', viewBox: '0 0 360 150', title: 'Different people, different questions',
        desc: 'The manager answers about success and feedback. An engineer answers about how work ships. The recruiter answers about process and pay.',
        caption: 'Ask each person what only they can answer well.',
        svg: `${B(10, 20, 108, 60, 'f-blue', 'manager', 'success, feedback')}${B(126, 20, 108, 60, 'f-green', 'engineer', 'shipping, on-call')}${B(242, 20, 108, 60, 'f-yellow', 'recruiter', 'process, pay')}${B(80, 100, 200, 40, 'f-grey', 'you decide')}${A('M64 84 L130 98')}${A('M180 84 V96')}${A('M296 84 L230 98')}`
      }
    ],
    steppers: [
      {
        id: 'listen', viewBox: '0 0 360 120', title: 'Turning answers into a decision',
        desc: 'Ask a question, write down the answer, compare it with other rounds, and follow up where they differ.',
        svg: frames([
          ['Ask: "Who sets the team\'s priorities?"', `${B(20, 30, 320, 60, 'f-blue', 'ask', 'one clear question')}`],
          ['Write down the answer in a few words after the round.', `${B(20, 30, 320, 60, 'f-grey', 'note', 'PM with tech lead')}`],
          ['Compare it with what others said. Here one answer differs.', `${B(20, 30, 150, 60, 'f-green', 'two agree')}${B(190, 30, 150, 60, 'f-red', 'one differs')}`],
          ['Ask a follow-up in the next round, before you decide.', `${B(20, 30, 320, 60, 'f-yellow', 'follow up', 'clear it up first')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['beh-tell-me-about-yourself', 'the opening of the interview']],
    related: ['beh-strengths-weaknesses', 'beh-hr-salary-round', 'beh-proudest-project', 'star'],
    staff: [
      'As a senior hire, ask how decisions are made and written down, not only what the stack is.',
      'Ask to meet a peer from a partner team, if you will work across teams.',
      'Use the answers to plan your first month if you join.'
    ],
    sources: [
      ['Indeed: Good questions to ask at the end of an interview', 'https://www.indeed.com/career-advice/interviewing/good-questions-to-ask-at-the-end-of-an-interview'],
      ['The Muse: Smart questions to ask in an interview', 'https://www.themuse.com/advice/51-interview-questions-you-should-be-asking']
    ],
    portal: {
      good: ['Always ask: follow-ups on what they said, decision questions that would change your choice, and role-fit questions about how work is done.', 'Match questions to the person (manager, engineer, recruiter), avoid website facts and "did I get it", compare answers across rounds, and close with next steps.'],
      code: { lang: 'text', tags: ['behavioural'], src: 'follow-up -> decision question -> next steps' }
    }
  });
})();
