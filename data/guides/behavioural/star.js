(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('star', {
    schema: 3,
    id: 'star',
    track: 'behavioural',
    order: 2,
    level: 'Easy',
    title: 'How do you answer “tell me about a time…”?',
    concepts: ['communication', 'behavioural', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can turn an event from your work into a clear answer of two minutes, and prepare six stories for nearly all questions.',
    ask: ['What does the question **test**, and what do Situation, Task, Action, Result and Learning each need?', 'How do you keep a story to **about two minutes**?', 'How do you build a **bank of stories** for the usual questions?', 'What do you do with **follow-up questions**, and when you have **no story**?'],
    plain: '"Tell me about a time when you disagreed with somebody." How do you answer such questions without rambling?',
    start: {
      know: 'You have worked on something with other people: in a job, in your studies, or on a project.',
      need: 'The question asks for **one real event**, not for what you usually do. "I always listen to everybody" is not an answer. "In March, Ravi and I …" is one.'
    },
    words: [
      ['Behavioural question', 'A question about something that really happened.'], ['STAR', 'Situation, Task, Action, Result. The order for the answer.'], ['Situation', 'Where, when, and what was at stake.'], ['Task', 'What was your job in it.'], ['Action', 'What you did, and why.'], ['Result', 'What came out of it.'], ['Learning', 'What you have done differently since then.'], ['Story bank', 'Your list of prepared events.'], ['Hypothetical question', '"What would you do if …?"'],
      ['Scorecard', 'The sheet on which the interviewer notes what they heard, point by point.']
    ],
    big: [
      { figure: 'parts' },
      'The most important thing in this picture is the **width**: half of the time belongs to the action. Most people tell the situation for a minute and a half, and then there is no time left for what they did.',
      'Why do companies ask this? What somebody has done says more than what they say they would do.'
    ],
    lesson: [
      {
        title: 'What is being tested?',
        body: [
          { word: ['Behavioural question', 'You recognise it by "Tell me about a time …" or "Give me an example …".'] },
          'Each question tests a skill. Find out which one **before** you begin to tell:',
          { table: { title: 'Question and skill', head: ['Question', 'They want to hear'], rows: [['A disagreement', 'That you understand the other side'], ['A mistake', 'That you admit it and change something'], ['Under time pressure', 'How you decide what is left out'], ['Something you are proud of', 'How large your own part was']] } },
          { think: { q: 'The question is about a disagreement. You tell how you made a page fast. What is wrong?', a: 'The story may be good, but it does not answer the question. The interviewer cannot give you a point for "dealing with conflicts".' } }
        ]
      },
      {
        title: 'What happens with your answer?',
        body: [
          'You speak, and the interviewer types. What do they type? In most larger companies there is a sheet for it:',
          { word: ['Scorecard', 'A list of skills with a level for each, for example "takes responsibility: weak, enough, strong". Beside it the interviewer must write a **proof**: a sentence that you said.'] },
          'Later several people sit together and compare their sheets. Most of them have never seen you. They read only the notes. So ask yourself with each sentence: could somebody write this down?',
          { table: { title: 'What remains on the sheet?', head: ['You say', 'The note'], rows: [
            ['"We always tried to work well together."', 'nothing. It fits everybody.'],
            ['"I asked Ravi what worried him, and then changed my plan."', '"Asks about the other side, changes own plan." This is a proof.'],
            ['"It was a really difficult time."', 'nothing'],
            ['"I decided against it, because customers could have ordered twice."', '"Gives reasons, thinks of customers."']
          ] } },
          'From this follows the rule that explains nearly all the others in this guide: **only what can be written down counts**. An action, a reason, a number, a sentence that somebody said.',
          'It also explains the follow-ups. If the interviewer asks "And what did **you** do?", they are not suspicious. The field "own part" on their sheet is still empty. They are helping you to fill it.',
          { think: { q: 'The interviewer interrupts you in the middle and asks for a detail. Is this a bad sign?', a: 'No, mostly a good one. They need the detail for their sheet. Answer it in one sentence, and then go on where you stopped.' } }
        ]
      },
      {
        title: 'Situation and task: short',
        body: [
          { word: ['STAR', 'Four letters, so that you do not forget anything while you are nervous.'] },
          'Begin with one sentence that says what comes. For example: "I will tell you how we stopped losing orders." Then the interviewer knows where it is going.',
          { word: ['Situation', 'At most three sentences. Only what is needed to understand the rest.'] },
          { word: ['Task', 'One sentence. **Yours**, not the one of the team.'] },
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['Situation', '"I was in a team of four that built a shop. In June, 30 customers wrote that their order had disappeared."'],
            ['Task', '"The order form was my part. I was to find out why, and repair it before the sale in July."']
          ] } },
          { think: { q: 'Which of these do you need: the name of the company, the framework, the number of complaints, the history of the project?', a: 'Only the number of complaints. It shows that it mattered. The rest can come if somebody asks.' } }
        ]
      },
      {
        title: 'Action: your decisions',
        body: [
          { word: ['Action', 'The heart. Use verbs that begin with **I**: I checked, I compared, I chose, I asked.'] },
          'And at each point, say **why**. A list of steps is only a report. A reason shows how you think:',
          { table: { title: 'Weak and strong', head: ['Weak', 'Strong'], rows: [['"I added a retry."', '"Sending again automatically would have been quick, but the customer could have ordered twice. So I gave each order a number."'], ['"We talked about it."', '"I asked Ravi what worried him. He feared more work on the server. So I wrote the test for it."']] } },
          '**"I" and "we":** say "I" for what you did and "we" for what the group did. Give others their part by name: "Ravi built the check on the server." That is honest and sounds strong.',
          { demo: 0 },
          { think: { q: 'You say "we" all the time. What does the interviewer ask next?', a: '"And what exactly did **you** do?" It is not a trick. They cannot judge the team, only you.' } }
        ]
      },
      {
        title: 'From weak to strong, sentence by sentence',
        body: [
          'How does a weak answer become a strong one? Not with better words, but with four small operations. Here is one sentence, repaired step by step:',
          { table: { title: 'The same sentence, four times', head: ['Operation', 'Result'], rows: [
            ['start', '"There were some problems with the form, and we fixed them."'],
            ['**who?** Put a person in front', '"**I** repaired the form."'],
            ['**what exactly?** Replace the general word', '"I made the form keep its entries when sending fails."'],
            ['**why?** Add the reason', '"… because people on trains had to type everything again."'],
            ['**and then?** Add what one could see', '"… After that, the complaints about it stopped."']
          ] } },
          'Take each sentence of your action through these four questions. Two of them mostly have an answer that you simply forgot to say.',
          { play: { id: 'words', title: 'Try it: find the empty words', task: 'Paste three sentences from one of your own stories.', js: "const text = `We had various issues with the page. It was decided to improve the performance.\nI measured the page and found a picture of 4 MB. I replaced it, and the page opened in 1.5 seconds.`;\nconst empty = ['various', 'issues', 'improve', 'some', 'several', 'things', 'communicate', 'better', 'it was decided', 'we '];\nfor (const sentence of text.split(/(?<=\\.)\\s+/)) {\n  const found = empty.filter(w => sentence.toLowerCase().includes(w));\n  const number = /\\d/.test(sentence), self = /\\bI\\b/.test(sentence);\n  console.log(found.length ? 'WEAK  ' : 'strong', '|', sentence, '|', found.join(', ') || '-', self ? '' : '(who?)', number ? '' : '(no number)');\n}" } },
          'The program is simple-minded, but it finds what one overlooks oneself. Not every sentence needs a number. If **no** sentence in the whole story has one, something is missing.',
          { think: { q: 'Is "I improved the performance" wrong?', a: 'It is not wrong, but nobody can write it down. "The page opened in 1.5 seconds instead of 6" says the same and can be checked.' } }
        ]
      },
      {
        title: 'Result and learning',
        body: [
          { word: ['Result', 'What changed, and how do you know?'] },
          '"In July there were 4 complaints instead of 30. I cannot prove that everything is due to this change." The second sentence makes you more believable, not less.',
          'You have no number? Then name something that can be seen: "The form now keeps the input." Or quote somebody: "Support did not have to answer such mails any more."',
          { word: ['Learning', 'One sentence about something that you **do** differently today.'] },
          { table: { title: 'Learning', head: ['Empty', 'Concrete'], rows: [['"I learned that communication is important."', '"Since then I write down failed requests from the beginning."']] } },
          { think: { q: 'The story ended badly. Can you use it?', a: 'Yes, if you say what your part was and what you changed. For the question about a mistake, you even need such a story.' } }
        ]
      },
      {
        title: 'Six stories for everything',
        body: [
          { word: ['Story bank', 'You do not need an answer for each question. Six to eight events are enough, because one story fits several questions.'] },
          { figure: 'bank' },
          'Look for events in these places: old tickets and pull requests, thanks from others, weeks that were hard, things that broke.',
          { ordered: ['Something you are proud of', 'A mistake of your own', 'A disagreement', 'Little time, much to do', 'Somebody you helped', 'Something unclear that you had to clear up'] },
          'For each one write **five lines**: S, T, A, R, L. Not a whole text, otherwise you will recite it.',
          { think: { q: 'Two questions in the same interview fit the same story. What do you do?', a: 'Take the second-best one for one of them. That is why you prepare a few more than you need.' } }
        ]
      },
      {
        title: 'Follow-ups, and when you have nothing',
        body: [
          'After the story come questions, usually these three. Prepare them for each story:',
          { list: ['Why did you do it **like this** and not otherwise?', 'What would you do differently **today**?', 'What did the **others** say about it?'] },
          { word: ['Hypothetical question', '"What would you do if …?" Say briefly what you would do, and then add a real example if you have one.'] },
          'And if you have no fitting story? **Never invent one.** After two follow-ups it becomes noticeable. Say it honestly:',
          { code: { label: 'without a fitting story', lang: 'text', src: '"I have not had exactly that. The nearest was …"\n\nor\n\n"I have not experienced that yet. I would first …, because …"' } },
          'You may think before you begin: "Let me think for a moment." Ten seconds of silence are quite normal.',
          { demo: 1 },
          { think: { q: 'After two minutes you notice that you are only at the task. What do you do?', a: 'Jump: "I will shorten this. The decisive thing was …", and go to your decision and the result.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Shorter and longer', body: [
        'Prepare each story in two lengths: one sentence and two minutes. In the hall or on the phone, you need the short one.'
      ] },
      { title: 'What you may not tell', body: [
        'No secret numbers and no names of customers. "A large customer" and "clearly less" are enough. A company notices if you give away the secrets of another.'
      ] },
      { title: 'At higher levels', body: [
        'There, they want to hear how you convinced others, what you decided **not** to do, and what the team has done differently since then.'
      ] },
      { title: 'Practising', body: [
        'Tell the story to somebody who does not know your work, or record it. If they can say afterwards what you did, it is good.'
      ] }
    ],
    walk: [
      'The whole story. It is invented. Read it aloud, about two minutes:',
      { code: { label: 'an answer with STAR', lang: 'text', src: "HEADLINE   \"I will tell you how we stopped losing orders.\n\nSITUATION  I was in a team of four that built a shop. In June, 30 customers\n           wrote that their order had disappeared.\n\nTASK       The order form was my part. I was to find out why, and\n           repair it before the sale in July.\n\nACTION     I first read the mails. Nearly all came from people on their\n           phones. So I slowed down my network and tried it: after an\n           error, the form was simply empty.\n           I had three ideas. Sending again automatically was the quickest,\n           but then somebody might order twice. So I chose a number for\n           each order, so that the same order counts only once.\n           For that I needed Ravi, who works on the server. He was worried\n           about the extra work. I wrote the test for it, and he built it.\n           In the form I added a message and a button 'Try again'.\n\nRESULT     In July there were 4 such mails, although it was our strongest\n           month. I cannot prove that all of it is due to this change.\n\nLEARNING   Since then I write down failed requests from the beginning,\n           so that I do not have to wait for complaints.\"", notes: [
        '**The headline** gives the direction.',
        '**The action** is the longest part and contains two reasons.',
        '**Ravi** gets his part.',
        '**The result** has a number and an honest limit.'
      ] } },
      { code: { label: 'your card for one story', lang: 'text', src: "Title:\nS  (where, when, what was at stake)\nT  (my part)\nA  (3 things I did, each with a why)\nR  (what changed, how I know)\nL  (what I do differently today)\nFits: mistake / conflict / time / pride / help / unclear" } }
    ],
    mistakes: [
      { wrong: '"I usually try to …"', right: 'One event with a time: "In March …"' },
      { wrong: 'Explaining the situation for a minute and a half.', right: 'Three sentences. Half of the time is for the action.' },
      { wrong: 'Only "we".', right: '"I" for your part, others by name.' },
      { wrong: 'Inventing a story or a number.', right: 'Say that you do not have one, and what you would do.' },
      { wrong: 'Ending without a result.', right: 'What changed, and how do you know?' },
      { wrong: '"We communicated a lot and improved things."', right: 'Who, what exactly, why, and what could one see afterwards?' }
    ],
    say: [
      'I will tell you how we stopped losing orders. In June 30 customers wrote that their order had disappeared. The form was my part.',
      'I slowed down the network and saw that the input was gone after an error. I decided against sending again automatically, because of double orders, and gave each order a number. Ravi built the check on the server.',
      'In July there were 4 mails instead of 30, though I cannot prove that all of it comes from this. Since then I write down failed requests from the beginning.'
    ],
    follow: [
      ['Why not simply send again automatically?', '"If only the answer was lost, the order would arrive twice. With the number, a second one is recognised."'],
      ['What would you do differently?', '"Write down the errors first, and only then change something. Then I could compare better."'],
      ['Did anybody disagree?', 'Say who, what worried them, and how you solved it. If nobody did, say that.'],
      ['May I look at notes?', 'Yes, briefly at key words. In a video interview say: "I have made a few notes." Do not read out.'],
      ['What does the interviewer do with my answer?', 'They write proofs on a sheet, one field for each skill. Others who have never seen you decide with these notes. So say things that can be written down.']
    ],
    quiz: [
      ['What does STAR stand for?', 'Situation, Task, Action, Result.'],
      ['Which part gets half of the time?', 'Action.'],
      ['How many stories do you need?', 'Six to eight.'],
      ['When do you say "we"?', 'For what the group did.'],
      ['What do you do if no story fits?', 'Say so, and tell the nearest one or what you would do.'],
      ['What belongs in the learning?', 'One thing that you do differently today.'],
      ['Which four questions make a weak sentence strong?', 'Who? What exactly? Why? And then?']
    ],
    takeaways: [
      'One real event, not a habit.',
      'Situation short, action long, with reasons.',
      '"I" for your part, others by name.',
      'A result with an honest limit, and one learning.',
      'Six stories, five lines each. Never invent anything.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 120', title: 'Two minutes',
        desc: 'Situation 20 seconds, task 10, action 60, result 20, learning 10.',
        caption: 'S, T, A, R, L. The width is the time.',
        svg: `${B(6, 24, 58, 62, 'f-grey', 'S', '20 s')}${B(68, 24, 42, 62, 'f-grey', 'T', '10 s')}${B(114, 24, 136, 62, 'f-green', 'Action', '60 s')}${B(254, 24, 54, 62, 'f-blue', 'R', '20 s')}${B(312, 24, 42, 62, 'f-yellow', 'L', '10 s')}`
      },
      {
        id: 'bank', viewBox: '0 0 360 190', title: 'One story, several questions',
        desc: 'The story "lost orders" fits proud, time pressure and mistake. The story "large pull request" fits mistake and feedback.',
        caption: 'So you need fewer stories than questions.',
        svg: `${B(6, 24, 130, 52, 'f-green', 'lost orders')}${B(6, 112, 130, 52, 'f-blue', 'too large PR')}${['proud', 'little time', 'mistake', 'feedback'].map((t, i) => B(234, 8 + i * 44, 120, 34, 'f-grey', t)).join('')}${A('M140 42 L230 26')}${A('M140 52 L230 68')}${A('M140 62 L230 106')}${A('M140 132 L230 116')}${A('M140 144 L230 156')}`
      }
    ],
    demos: [
      {
        title: 'Which part is this?',
        intro: 'Assign each sentence to a letter.',
        markup: `<div class="demo-stage"><b class="sr-q"></b></div><div class="demo-controls"><button type="button" data-a="S">Situation</button><button type="button" data-a="T">Task</button><button type="button" data-a="A">Action</button><button type="button" data-a="R">Result</button><button type="button" data-a="L">Learning</button><button type="button" class="sr-n">Next</button></div><p class="demo-readout sr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = { S: 'situation', T: 'task', A: 'action', R: 'result', L: 'learning' };
          const Q = [['"I compared two ways and chose the slower one, because it was safer."', 'A', 'A decision with a reason.'], ['"There were four of us, and the sale was to begin in three weeks."', 'S', 'It says where and when.'], ['"Since then I test every form with the network switched off."', 'L', 'Something that is different today.'], ['"The search was my part."', 'T', 'It says what you were responsible for.'], ['"Support got 4 mails instead of 30."', 'R', 'What changed, with a number.'], ['"I asked Meena to look at my plan before I began."', 'A', 'Asking somebody is also something you did.']];
          let at = 0;
          function draw() { G.put($('.sr-q'), Q[at][0]); G.put($('.sr-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sr-r'), (b.dataset.a === a ? 'Right. ' : 'It is the ' + N[a] + '. ') + w); });
          $('.sr-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Do the same with your own stories. If there is hardly any "action", tell more about your decisions.'
      },
      {
        title: 'How do you divide the time?',
        intro: 'Set how many seconds you use for each part.',
        markup: `<div class="demo-controls"><label>S <input type="range" class="sd" min="0" max="90" value="70"></label><label>T <input type="range" class="sd" min="0" max="90" value="20"></label><label>A <input type="range" class="sd" min="0" max="90" value="30"></label><label>R <input type="range" class="sd" min="0" max="90" value="5"></label><label>L <input type="range" class="sd" min="0" max="90" value="0"></label></div><div class="demo-stage"><p>Together: <b class="sd-t"></b> s, action: <b class="sd-a"></b>%</p></div><p class="demo-readout sd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.sd')];
          function draw() { const v = I.map(i => +i.value), t = v.reduce((a, b) => a + b, 0), a = t ? Math.round(v[2] / t * 100) : 0; G.put($('.sd-t'), t); G.put($('.sd-a'), a); G.put($('.sd-r'), t > 150 ? 'Too long. Most people stop listening after two and a half minutes.' : t < 60 ? 'Very short. What did you decide, and why?' : a < 40 ? 'Too much around it, too little about what you did.' : !v[3] ? 'The result is missing.' : !v[4] ? 'Good. Add one sentence about what you learned.' : 'A good division.'); }
          for (const i of I) i.addEventListener('input', draw); draw();
        },
        read: 'The start values show how most people do it without preparation.'
      }
    ],
    prereqs: [],
    related: ['beh-tell-me-about-yourself', 'beh-proudest-project', 'beh-failed-missed-deadline', 'beh-conflict-peer-senior', 'beh-disagree-and-commit', 'mock-behavioural-round'],
    staff: [
      'Name what you decided not to do.',
      'Show how others came to agree.',
      'End on what changed for the team, not only for you.'
    ],
    sources: [
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['National Careers Service: Video interview tips', 'https://nationalcareers.service.gov.uk/careers-advice/how-to-do-well-in-video-interviews/'],
      ['MIT Career Advising: Using the STAR method', 'https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],
      ['University of Glasgow: The STAR technique', 'https://www.gla.ac.uk/myglasgow/careers/career-development/applying-for-jobs/star/'],
      ['DDI: STAR method', 'https://www.ddi.com/solutions/behavioral-interviewing/star-method'],
      ['UK Civil Service: applying Success Profile guides (PDF)', 'https://assets.publishing.service.gov.uk/media/5f746b1ae90e0740caae75a7/Guidance-Application_of_Success_Profile_Guides_during_delegated_grade__EO-Grade_6__recruitment_v0b.pdf']
    ],
    portal: { good: ['One real event: headline, situation, task, action, result, learning, about two minutes, half on your choices.', 'Keep six to eight true stories, say "I" and "we" honestly, and prepare three levels of follow-up.'], code: { lang: 'text', tags: ['communication', 'behavioural'], src: 'headline   one sentence\nsituation  20 s\ntask       10 s\naction     60 s\nresult     20 s\nlearning   10 s' } },
  });
})();
