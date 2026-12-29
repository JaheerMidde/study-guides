(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-strengths-weaknesses', {
    schema: 3,
    id: 'beh-strengths-weaknesses',
    track: 'behavioural',
    order: 14,
    level: 'Easy',
    title: 'What are your strengths and weaknesses?',
    concepts: ['behavioural', 'self-awareness', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can name one real strength with proof, one real weakness with what you do about it, and answer the follow-up questions without sounding rehearsed.',
    ask: ['What is your **greatest strength**?', 'What is your **biggest weakness**?', 'What would your **last manager** say you should improve?', 'What **feedback** have you received that was hard to hear?'],
    plain: '"What is your biggest weakness?" If I say "I work too hard", they roll their eyes. If I say something real, will they reject me?',
    start: {
      know: 'You know the shape of a short story: situation, action, result.',
      need: 'Both questions test the same thing: **do you see yourself clearly?** A strength needs proof. A weakness needs a plan and a sign that the plan works.'
    },
    words: [
      ['Strength with proof', 'A strength named in a few words, followed by one short story where it made a difference.'],
      ['Real weakness', 'Something true that slows you down, but is not a core skill of the job you are applying for.'],
      ['Humble brag', 'A strength dressed up as a weakness, such as "I am a perfectionist". Interviewers have heard it many times.'],
      ['Mitigation', 'What you do now so the weakness hurts less, such as a habit, a tool or asking for help.'],
      ['Evidence of change', 'A recent moment where the mitigation worked.']
    ],
    big: [
      { figure: 'shape' },
      'Keep each answer under a minute. The interviewer can always ask for more, and a short answer leaves room for the question they actually care about.'
    ],
    lesson: [
      {
        title: 'Pick a strength that fits the job',
        body: [
          { word: ['Strength with proof', 'Say it in one sentence, then prove it with one story. "I make vague problems concrete" means nothing until you tell how you turned "make search better" into three measurable fixes.'] },
          { table: { title: 'Weak and strong versions', head: ['Weak', 'Strong'], rows: [['"I am a fast learner."', '"I get productive in new code fast. In my last team I shipped a fix to a payments service in my second week by reading its tests first."'], ['"I am a team player."', '"I unblock others. I run a short weekly session where juniors bring stuck pull requests."'], ['"I am passionate about frontend."', '"I care about how pages feel on slow phones. I cut our product page load from 4.1 to 2.3 seconds on a mid-range Android phone."']] } },
          { think: { q: 'You have three strengths. Which one do you name?', a: 'The one the job description asks for most, and that you have the best story for. Mention a second only if they ask.' } }
        ]
      },
      {
        title: 'Pick a real weakness',
        body: [
          { word: ['Real weakness', 'Choose something true, specific and fixable. Good areas: speaking up in large meetings, estimating, delegating, saying no, writing long documents, a technology you use less.'] },
          { word: ['Humble brag', 'Avoid "I care too much" and "I am a perfectionist". They sound like you did not take the question seriously.'] },
          { play: { id: 'filter', title: 'Try it: is this weakness safe to use?', task: 'Add your own weakness as a new entry and fill in the three answers honestly.', js: "const ideas = [\n  { text: 'I am a perfectionist', true: false, coreSkill: false, fixing: false },\n  { text: 'I am slow to write tests', true: true, coreSkill: true, fixing: true },\n  { text: 'I stay quiet in large meetings', true: true, coreSkill: false, fixing: true },\n  { text: 'I underestimate work', true: true, coreSkill: false, fixing: true },\n];\n\nfor (const w of ideas) {\n  const why = !w.true ? 'not real, sounds like a humble brag'\n    : w.coreSkill ? 'too close to the core of this job'\n    : !w.fixing ? 'no plan yet, so it sounds like an excuse'\n    : 'good: real, not the core skill, and you are working on it';\n  console.log(w.text.padEnd(32), '->', why);\n}" } },
          { think: { q: 'You are applying for a senior React role. Is "I struggle with React hooks" a good weakness?', a: 'No. It is the core skill of the job. Choose something real but further away, such as estimating or public speaking.' } }
        ]
      },
      {
        title: 'Show what you do about it',
        body: [
          { word: ['Mitigation', 'Say what you do now. "I write my estimate, then add a line for unknowns, and check it with a teammate before I commit to a date."'] },
          { word: ['Evidence of change', 'End with a recent result. "On my last two features, I was within a day of the estimate."'] },
          { stepper: 'answer' },
          { think: { q: 'Why does the evidence matter more than the weakness?', a: 'Everyone has weaknesses. The interviewer wants to know whether you notice them and act. The evidence is what shows that.' } }
        ]
      },
      {
        title: 'The follow-up questions',
        body: [
          { list: ['**"What would your manager say?"** Use real feedback you received, in their words, and what you did after it.', '**"Tell me about feedback that was hard to hear."** Show the moment you disagreed at first, then what changed your mind.', '**"Any other weakness?"** Have a second one ready, just as real and short.', '**"How do you know it is a strength?"** Point to what others asked you to do because of it.'] },
          { play: { id: 'timer', title: 'Try it: how long is your answer?', task: 'Paste your own answer into `answer`. Aim for 40 to 150 words, which is under a minute when spoken.', js: "const answer = `I underestimate work. Early in my career I promised a feature in a week and needed three. Now I write my estimate, add a line for unknowns, and check it with a teammate before I give a date. On my last two features I was within a day.`;\n\nconst words = answer.trim().split(/\\s+/).length;\nconst seconds = Math.round(words / 2.5);   // about 150 words a minute when speaking\nconsole.log(words, 'words, about', seconds, 'seconds');\nconsole.log(words < 40 ? 'too short: add the plan or the result' : words > 160 ? 'too long: cut the story' : 'a good length');" } },
          { think: { q: 'The interviewer pushes: "That does not sound like a real weakness." What now?', a: 'Do not defend it. Say "Fair. A bigger one is..." and give your second, more honest example.' } }
        ]
      },
      {
        title: 'Practise without sounding rehearsed',
        body: [
          'Write the points, not the sentences: the strength in five words, the story in three bullets, the weakness, the habit, the result. Say it aloud a few times, each time in different words.',
          { think: { q: 'Why not learn the answer word for word?', a: 'It sounds like a script, and you lose your place if you are interrupted. Knowing the points lets you answer the same question in any form.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When they ask for three', body: [
        'Some interviewers ask for three strengths. Give them in one sentence each, then offer the story for the one that fits the job best.'
      ] },
      { title: 'Senior roles', body: [
        'At senior levels, weaknesses often sound like "I take on too much myself" or "I go too deep before aligning". The fix is about how you work with others, such as delegating or writing a short plan first.'
      ] }
    ],
    walk: [
      'A full answer to the weakness question, with what each part does:',
      { lines: { title: 'Weakness answer', lang: 'text', rows: [
        ['"I tend to underestimate work."', 'The weakness, plainly.'],
        ['"Early on I promised a feature in a week and needed three."', 'One honest example.'],
        ['"Now I write the estimate, add a line for unknowns, and check it with a teammate."', 'The habit that fixes it.'],
        ['"On my last two features I was within a day."', 'Evidence that it works.'],
        ['"I still double-check big ones."', 'Honest: it is not fully solved.']
      ] } }
    ],
    mistakes: [
      { wrong: '"I am a perfectionist."', right: 'A real, specific weakness that is not the core of the job.' },
      { wrong: 'A strength with no example.', right: 'One short story that proves it.' },
      { wrong: 'A weakness with no plan.', right: 'Say the habit you use and a recent result.' },
      { wrong: 'A five-minute confession.', right: 'Under a minute. They can ask for more.' },
      { wrong: 'A weakness in the core skill of the role.', right: 'Choose one further from what they hire you for.' }
    ],
    say: [
      'My main strength is making vague problems concrete. When our search was "bad", I talked to support, found the three queries that failed most, and turned them into fixes we could measure.',
      'A real weakness is that I used to underestimate work. I now write the estimate with a line for unknowns and check it with a teammate before I give a date.',
      'On my last two features I was within a day, and I still double-check the big ones.'
    ],
    follow: [
      ['What would your last manager say you should improve?', 'Quote real feedback and what you changed after it.'],
      ['What is a weakness you have not fixed yet?', 'Name it, and say what you are trying now and how you will know it works.'],
      ['How do others see your strength?', 'Say what they ask you for because of it.'],
      ['Is your weakness a problem for this role?', 'Explain why it is not central, and how your habit covers it.']
    ],
    quiz: [
      ['What does a strength need besides the name?', 'One story that proves it.'],
      ['Why avoid "I am a perfectionist"?', 'It sounds like a humble brag, not a real answer.'],
      ['What three things make a weakness answer work?', 'A real weakness, what you do about it, and recent evidence.'],
      ['Which weakness should you not pick?', 'One in the core skill of the job.'],
      ['How long should each answer be?', 'Under a minute.'],
      ['What do you practise: sentences or points?', 'Points, said in different words each time.']
    ],
    takeaways: [
      'Strength: a few words, then proof.',
      'Weakness: real, specific, not the core skill.',
      'Always add the habit and the evidence.',
      'Keep it under a minute.',
      'Practise points, not a script.'
    ],
    figures: [
      {
        id: 'shape', viewBox: '0 0 360 150', title: 'Two answers, same shape',
        desc: 'A strength answer is the strength and one proof story. A weakness answer is the weakness, the habit and the evidence.',
        caption: 'Both show that you see yourself clearly.',
        svg: `${B(10, 15, 110, 50, 'f-green', 'strength')}${A('M124 40 H150')}${B(154, 15, 196, 50, 'f-blue', 'one proof story')}${B(10, 85, 100, 50, 'f-yellow', 'weakness')}${A('M114 110 H128')}${B(132, 85, 100, 50, 'f-blue', 'habit')}${A('M236 110 H250')}${B(254, 85, 96, 50, 'f-green', 'evidence')}`
      }
    ],
    steppers: [
      {
        id: 'answer', viewBox: '0 0 360 120', title: 'Building the weakness answer',
        desc: 'Name the weakness, give one example, say the habit, then the evidence.',
        svg: frames([
          ['Name the weakness plainly: "I tend to underestimate work."', `${B(20, 30, 320, 60, 'f-yellow', 'weakness', 'plain and specific')}`],
          ['Give one short, honest example of when it hurt.', `${B(20, 30, 320, 60, 'f-grey', 'example', 'a week became three')}`],
          ['Say the habit you use now to manage it.', `${B(20, 30, 320, 60, 'f-blue', 'habit', 'estimate, unknowns, check with a teammate')}`],
          ['End with recent evidence that it works.', `${B(20, 30, 320, 60, 'f-green', 'evidence', 'within a day on the last two features')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['star', 'the shape of a short story'], ['beh-tell-me-about-yourself', 'the opening of the interview']],
    related: ['beh-failed-missed-deadline', 'beh-proudest-project', 'beh-questions-to-ask', 'beh-mentoring-junior'],
    staff: [
      'At senior levels, choose weaknesses about how you lead and align, not about a single skill.',
      'Ask your current manager for feedback before interview season, so your answers are fresh.',
      'Keep a short list of praise and feedback you receive, with dates.'
    ],
    sources: [
      ['Indeed: How to talk about strengths and weaknesses in an interview', 'https://www.indeed.com/career-advice/interviewing/interview-question-what-are-your-strengths-and-weaknesses'],
      ['The Muse: How to answer "What is your greatest weakness?"', 'https://www.themuse.com/advice/4-ways-to-answer-whats-your-biggest-weakness-that-actually-sound-believable']
    ],
    portal: {
      good: ['Strength: a few words that fit the job, then one short proof story.', 'Weakness: real, specific and not the core skill, followed by the habit you use and recent evidence; under a minute, practised as points.'],
      code: { lang: 'text', tags: ['behavioural'], src: 'Weakness -> example -> habit -> evidence' }
    }
  });
})();
