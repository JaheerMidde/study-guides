(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('beh-tell-me-about-yourself', {
    schema: 3,
    id: 'beh-tell-me-about-yourself',
    track: 'behavioural',
    order: 1,
    level: 'Easy',
    title: 'Tell me about yourself, why you are leaving, and why this company',
    concepts: ['communication', 'career', 'behavioural'],
    verified: '2026-12-29',
    goal: 'After this guide you have an answer of one minute to the first question of nearly every interview, and you know how to speak about leaving.',
    ask: ['How do you answer **"Tell me about yourself"** in about a minute?', 'How do you explain **why you are leaving**, truthfully and without blaming anybody?', 'How do you find a reason for **this company** that is really about it?', 'What should you **leave out**?'],
    plain: 'The interview begins: "Tell me something about yourself." What do you say, and what not?',
    start: {
      know: 'You know what you have worked on. More is not necessary.',
      need: 'The interviewer has your CV. They do not want to hear it again. They want to know in one minute: **who are you as a developer, and why do you fit here?**'
    },
    words: [
      ['Opener', 'Your first answer. It gives the direction for the rest.'], ['Job advert', 'The text in which the company says what it is looking for.'], ['Evidence', 'A concrete fact that supports what you say.'], ['Hook', 'A half sentence that invites a question.'], ['Handover', 'The last sentence, with which you give the word back.'], ['Notice period', 'The time between giving notice and leaving.'], ['Career gap', 'A time without a job in the CV.'],
      ['Questions to ask back', 'What you ask the interviewer at the end. It shows what matters to you.']
    ],
    big: [
      { figure: 'three' },
      'Learn this form: **now, before, next**. And then stop talking.',
      { table: { title: 'One minute', head: ['Part', 'Seconds', 'Content'], rows: [['**Now**', '25', 'Your role, and one thing you are proud of'], ['**Before**', '15', 'What led you there, only what matters here'], ['**Next**', '15', 'Why this job'], ['**Handover**', '5', '"I can say more about …"']] } }
    ],
    lesson: [
      {
        title: 'What the question is for',
        body: [
          { word: ['Opener', 'It is easy on purpose, so that you can warm up. But it also decides what they ask next.'] },
          'The interviewer listens for three things:',
          { list: ['Can you explain something briefly and clearly?', 'Does your experience fit this job?', 'What could I ask about next?'] },
          'They do **not** want: where you were born, which school you went to, all your hobbies, and every job since 2015.',
          { think: { q: 'You talk for four minutes. What happens in the head of the interviewer?', a: 'They stop listening after about one and a half. And they think: "Will it be like this in every meeting?"' } }
        ]
      },
      {
        title: 'Now: your role and one fact',
        body: [
          'Begin with the role, in words that anybody understands:',
          { lines: { title: 'Two versions of the same person', lang: 'text', rows: [
            ['"I work a lot with React, Redux, TypeScript, Jest …"', 'A list. It does not say what you do.'],
            ['"I am a frontend developer. I build the pages on which customers pay."', 'A picture. Everybody understands it.']
          ] } },
          { word: ['Evidence', 'Then one fact from the last months: "Last spring I made the payment page faster, from five seconds to two."'] },
          'Use only a number that you can explain. If somebody asks "How did you measure that?", you need an answer. If you have no number, take something visible: "Now the form keeps the input after an error."',
          { think: { q: 'You are not sure whether it was 40 or 60 percent. What do you say?', a: 'Neither. "Clearly faster, on a slow phone from about five to about two seconds." Or you look it up before the interview.' } }
        ]
      },
      {
        title: 'Before: only what matters here',
        body: [
          { word: ['Job advert', 'Read it with a pen. Underline the three things that are repeated or stand at the top.'] },
          'Then choose from your past **what fits these three**. For another company it can be something else. The facts stay the same, only the choice changes.',
          { figure: 'fit' },
          { table: { title: 'Same person, two companies', head: ['The advert says …', 'You mention …'], rows: [['"Accessible for everybody"', 'The form you made usable by keyboard'], ['"You work with data"', 'The dashboard with 10,000 rows']] } },
          { demo: 0 },
          { think: { q: 'You used to work in sales and changed to programming. Say it or leave it out?', a: 'Say it, in one sentence with its use: "From my time in sales, I know how to ask customers before I build something."' } }
        ]
      },
      {
        title: 'Cut it down',
        body: [
          "Your first version is too long. Everybody's is. How do you get from three minutes to one? Not by speaking faster. Delete in this order:",
          { ordered: ['Everything that is **already in your CV**: years, all employers, degrees.', 'Every list with more than three things. "React, Redux, TypeScript, Jest, Webpack" becomes "React and TypeScript".', 'Every word that praises yourself: "passionate", "team player", "fast learner". Nobody can check it.', 'Every sentence after which the interviewer would ask "And?".'] },
          { play: { id: 'clock', title: 'Try it: how long is it?', task: 'Paste your own answer. At a calm pace one says about 130 words per minute.', js: "const answer = `I am a frontend developer in a team of five. We build the pages on which customers pay.\nRecently I made the form keep its entries when the network fails, and the complaints about it stopped.\nBefore that I worked in customer support for two years. That is why I like to listen to what users say.\nNow I am looking for a product that people use on weak phones, and your app is exactly that.\nI can say more about the form or about the support time.`;\nconst words = answer.split(/\\s+/).length;\nconst seconds = Math.round(words / 130 * 60);\nconsole.log(words, 'words, about', seconds, 'seconds:', seconds < 35 ? 'a little short' : seconds <= 75 ? 'good' : 'too long, delete something');\nconst sentences = answer.split(/(?<=\\.)\\s+/).map(s => s.split(/\\s+/).length);\nconsole.log('words per sentence:', sentences.join(', '), Math.max(...sentences) > 25 ? '-> one is too long to say in one breath' : '-> easy to say');" } },
          'Then say it **aloud**, three times, with a clock. What reads well is often too long to speak. If you run out of breath, divide the sentence.',
          'And do not learn it by heart word for word. Learn the first sentence and the four stations. In between it may be different each time. This sounds alive, and you cannot lose the thread.',
          { think: { q: 'You have deleted something that you are proud of. Is it lost?', a: 'No. That is what the handover is for: "I can say more about …". Then the interviewer asks for it, and it gets much more time.' } }
        ]
      },
      {
        title: 'Next: why this company?',
        body: [
          'The test for a good reason: **would the sentence also fit another company?** If yes, it is too weak.',
          { table: { title: 'Weak and strong', head: ['Weak', 'Strong'], rows: [['"You have a great culture"', '"In your blog you described how you moved to Server Components. I would like to work on things like that."'], ['"I love innovation"', '"Your app is used in villages with a weak network. That is exactly the kind of problem I like."'], ['"The pay is good"', 'Do not say it here. Pay has its own conversation.']] } },
          'Where do you find it? In the advert, in the product itself (use it for ten minutes), and in the technical blog.',
          { think: { q: 'You find nothing special about the company. What do you do?', a: 'Take the task: "In this job I would build the whole search. So far I have only worked on parts of it." That is honest and concrete.' } }
        ]
      },
      {
        title: 'Why are you leaving?',
        body: [
          'The rule: **one fact, one direction, no blame.**',
          { lines: { title: 'The pattern', lang: 'text', rows: [
            ['Fact', '"I have worked on the same product for three years and learned a lot."'],
            ['Direction', '"Now I would like to work on something with many users."'],
            ['Stop.', 'No "but my boss …".']
          ] } },
          { word: ['Notice period', 'Know yours. The question comes: "When could you start?"'] },
          'What if you were laid off? Say it in one sentence: "My team was closed in March." That is no shame, and nothing to explain at length.',
          { demo: 1 },
          { think: { q: 'Your boss really was unfair. Why not say it?', a: 'The interviewer cannot check it. They only hear that you speak badly about a former boss, and think that you will do the same about them.' } }
        ]
      },
      {
        title: 'Private things, and the end',
        body: [
          'Family, religion, health, age, plans for children: this does not belong in the answer, and you do not have to say it.',
          { word: ['Career gap', 'You decide how much you say: "I took a year for my family. Since May I have been working on projects of my own again."'] },
          'If somebody asks about something private, stay friendly and lead back: "I prefer to keep that private. But I can assure you that I can start in June."',
          { word: ['Hook', 'Mention something that you like to talk about, without explaining it completely: "… and there we had an interesting problem with the cache."'] },
          { word: ['Handover', '"I can say more about the payment page or about the time before. Whichever is more useful." Then be silent.'] },
          { think: { q: 'After your answer there is silence for three seconds. What do you do?', a: 'Nothing. Wait. They are writing something down or thinking about the next question. Whoever goes on talking now usually spoils the good ending.' } }
        ]
      },
      {
        title: '"Do you have any questions for us?"',
        body: [
          'This question comes at the end of nearly every conversation. "No, everything is clear" is the weakest answer. It sounds as if you did not care where you work.',
          { word: ['Questions to ask back', 'Two or three questions that you have prepared. They help you to decide, and they show what matters to you.'] },
          'Good questions have two properties: one cannot find the answer on the website, and the answer would **change** something for you.',
          { table: { title: 'Whom do you ask what?', head: ['Person', 'Question', 'What do you learn?'], rows: [
            ['developer', '"How does a change get from your computer to the customers?"', 'whether there are tests, and how often they release'],
            ['developer', '"What annoys you most in the code?"', 'whether they are honest, and what awaits you'],
            ['future boss', '"How would you notice after six months that I was the right choice?"', 'what is really expected'],
            ['future boss', '"What is the next large thing for the team?"', 'whether there is a plan'],
            ['HR', '"How does it go on from here, and by when may I expect an answer?"', 'the next step']
          ] } },
          'Listen, and ask **one** more question about the answer. This is what makes a list into a conversation.',
          'What do you rather not ask here? What the company does (you should know that), and pay and holidays with a developer. For that there is a conversation with HR.',
          { think: { q: 'All your questions were answered during the conversation. What do you say?', a: 'Say exactly that, with proof: "I wanted to ask about releases, and you have explained that. One thing is still open for me: what do you like most here yourself?"' } }
        ]
      }
    ],
    deeper: [
      { title: 'On video', body: [
        'Look into the camera and not at the picture. Speak a little more slowly. A small note with four words beside the camera is allowed, a text to read out is not: people hear it.'
      ] },
      { title: 'In a second language', body: [
        'Short sentences are better, also for native speakers. Learn the first sentence by heart. After that it goes by itself.'
      ] },
      { title: 'First job', body: [
        'Then **now** is what you are learning or building: "I finished my studies in May. Since then I have built an app with which our club plans its matches. It is used by 30 people."'
      ] },
      { title: 'Different interviewers', body: [
        'With HR, more about your way and your reasons. With developers, one technical detail more. With the boss, what it brought to the users.'
      ] }
    ],
    walk: [
      'A complete answer, about 60 seconds. It is invented. Read it aloud with a clock:',
      { code: { label: 'the whole answer', lang: 'text', src: "NOW       \"I am a frontend developer in a team of five. We build the pages\n           on which customers order and pay. Last spring I made the payment\n           page faster: on a slow phone from about five seconds to two.\n\nBEFORE     Before that I worked in a small agency for two years. There I\n           had to talk to customers a lot, and I learned to ask first\n           and build afterwards.\n\nNEXT       In your advert you write that your forms should be usable by\n           everybody, also by keyboard. That is the part of my work that\n           I enjoy most, and I would like to do more of it.\n\nHANDOVER   I can say more about the payment page or about the agency,\n           whichever is more useful for you.\"", notes: [
        '**No list of technologies.** They stand in the CV.',
        '**One number**, and the person can explain how it was measured.',
        '**The reason** picks up a sentence from the advert.',
        '**The last sentence** offers two topics for which the person is prepared.'
      ] } },
      'And now yours. Write only one line for each part, not a whole text:',
      { code: { label: 'your template', lang: 'text', src: "NOW       I am … and I build …\n          Recently I … (I know it because …)\nBEFORE    Before that I …, and there I learned …\nNEXT      In your advert it says …, and I …\nHANDOVER  I can say more about … or …" } }
    ],
    mistakes: [
      { wrong: 'Telling the CV from the beginning.', right: 'Begin today. Go back only as far as it matters.' },
      { wrong: 'Listing all technologies.', right: 'Name one thing that you built with them.' },
      { wrong: '"I love your culture."', right: 'Something that fits only this company.' },
      { wrong: 'Speaking badly about the old boss.', right: 'One fact, one direction.' },
      { wrong: 'Learning the text by heart.', right: 'Learn the order and the first sentence. Speak the rest freely.' },
      { wrong: '"No, I have no questions."', right: 'Have three ready. One of them always fits, for example "What annoys you most in the code?"' }
    ],
    say: [
      'I am a frontend developer and build the pages on which customers order and pay. Last spring I made the payment page clearly faster, on a slow phone from about five seconds to two.',
      'Before that I worked in a small agency, where I learned to ask customers before I build something. In your advert it says that your forms should be usable by everybody. That is exactly the work I like.',
      'I can say more about the payment page or about the agency, whichever is more useful.'
    ],
    follow: [
      ['How do you know that the page became faster?', '"I measured it in the browser with a slowed-down network, before and after, five times each." A prepared sentence is enough.'],
      ['Where else are you interviewing?', 'You need not name any companies. "I am speaking with a few teams. Yours is interesting for me because …"'],
      ['What would your boss say about you?', 'One strength with an example, and one thing you are working on. Only what they would really say.'],
      ['Why are you leaving after only one year?', '"The job changed: I was hired for the frontend and now do mostly support. I would like to go back to building."'],
      ['Which questions do you ask at the end?', 'Two or three that the website does not answer: how a change reaches the customers, how my boss would notice that I was the right choice, and how it goes on.']
    ],
    quiz: [
      ['Which three parts does the answer have?', 'Now, before, next. Then the handover.'],
      ['How long should it be?', 'About one minute.'],
      ['How do you test a reason for the company?', 'Would it also fit another company? Then it is too weak.'],
      ['How do you explain leaving?', 'One fact and one direction, without blame.'],
      ['What do you do with a number that you cannot explain?', 'Leave it out.'],
      ['What do you do after the last sentence?', 'Be silent and wait.'],
      ['What makes a good question to ask back?', 'The answer is not on the website, and it would change something for you.']
    ],
    takeaways: [
      'Now, before, next, handover. About one minute.',
      'One true fact that you can explain.',
      'Choose your past to fit the job advert.',
      'A reason that fits only this company.',
      'Leaving: a fact and a direction, no blame.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 120', title: 'Now, before, next',
        desc: 'Four boxes in a row: now 25 seconds, before 15, next 15, handover 5.',
        caption: 'The width shows how much time each part gets.',
        svg: `${B(6, 24, 122, 62, 'f-green', 'now', '25 s')}${B(134, 24, 76, 62, 'f-blue', 'before', '15 s')}${B(216, 24, 76, 62, 'f-yellow', 'next', '15 s')}${B(298, 24, 56, 62, 'f-grey', 'end', '5 s')}`
      },
      {
        id: 'fit', viewBox: '0 0 360 160', title: 'What belongs in the answer?',
        desc: 'Two overlapping circles: what you have done, and what the job needs. The answer is where they overlap.',
        caption: 'Only the middle belongs in this minute.',
        svg: `<circle class="f-blue" cx="130" cy="80" r="72"/><circle class="f-yellow" cx="230" cy="80" r="72" opacity=".75"/>${T(98, 76, 'what you', 'd-small d-mid')}${T(98, 94, 'have done', 'd-small d-mid')}${T(262, 76, 'what the', 'd-small d-mid')}${T(262, 94, 'job needs', 'd-small d-mid')}${T(180, 85, 'say', 'd-bold d-mid')}`
      }
    ],
    demos: [
      {
        title: 'How long do you speak?',
        intro: 'Write your answer. We count the words and estimate the time.',
        markup: `<div class="demo-controls"><label>Your answer<br><textarea class="ty-t" rows="5" style="width:100%">I am a frontend developer and build the pages on which customers pay.</textarea></label></div><div class="demo-stage"><p>Words: <b class="ty-w"></b>, about <b class="ty-s"></b> seconds</p></div><p class="demo-readout ty-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = $('.ty-t').value.trim().split(/\s+/).filter(Boolean).length, s = Math.round(w / 140 * 60); G.put($('.ty-w'), w); G.put($('.ty-s'), s); G.put($('.ty-r'), s < 35 ? 'Still short. Is a fact missing, or the reason for this company?' : s <= 90 ? 'Good length.' : 'Too long. What does nobody need?'); }
          $('.ty-t').addEventListener('input', draw); draw();
        },
        read: 'We assume 140 words per minute. Measure yourself with a clock, because everybody speaks differently. Nothing that you type here is saved.'
      },
      {
        title: 'Say it or not?',
        intro: 'Somebody asks why you are leaving. Which sentences would you say?',
        markup: `<div class="demo-stage"><b class="sl-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Say it</button><button type="button" data-a="0">Leave it out</button><button type="button" class="sl-n">Next</button></div><p class="demo-readout sl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['"I would like to work on a product with more users."', 1, 'A direction. Good.'], ['"My boss does not understand technology."', 0, 'Blame. It falls back on you.'], ['"Our team was closed in March."', 1, 'A fact, short and without a story.'], ['"I earn too little."', 0, 'True perhaps, but not here. Speak about the direction.'], ['"After three years on the same product I am looking for something new."', 1, 'A fact and a direction.'], ['"To be honest, it was chaos from the first day."', 0, 'This leads to questions that help nobody.']];
          let at = 0;
          function draw() { G.put($('.sl-q'), Q[at][0]); G.put($('.sl-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sl-r'), (+b.dataset.a === a ? 'I agree. ' : 'I would decide differently. ') + w); });
          $('.sl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Leaving something out is not lying. But what you do say must be true.'
      }
    ],
    prereqs: [['star', 'how to tell one story from your work']],
    related: ['star', 'beh-proudest-project', 'beh-failed-missed-deadline', 'beh-conflict-peer-senior', 'design-method'],
    staff: [
      'With long experience, cut hard: scope, one result, one decision.',
      'Keep facts fixed and move the emphasis for the listener.',
      'Protect private and confidential information.'
    ],
    sources: [
      ['National Careers Service: How to answer common interview questions', 'https://nationalcareers.service.gov.uk/careers-advice/top-10-interview-questions'],
      ['National Careers Service: Interview advice', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice'],
      ['National Careers Service: Video interview tips', 'https://nationalcareers.service.gov.uk/careers-advice/how-to-do-well-in-video-interviews/'],
      ['GOV.UK: Employers, preventing discrimination in recruitment', 'https://www.gov.uk/employer-preventing-discrimination/recruitment'],
      ['Acas: Following discrimination law in recruitment', 'https://www.acas.org.uk/recruitment/follow-discrimination-law'],
      ['Acas: Redundancy', 'https://www.acas.org.uk/redundancy'],
      ['GOV.UK: Checking a job applicant\'s right to work', 'https://www.gov.uk/check-job-applicant-right-to-work']
    ],
    portal: { good: ['Present, past, future in 60 to 90 seconds: role first, one true fact, a detail from the advert, then hand back.', 'Leave with a fact and a direction, never blame. Keep private matters private.'], code: { lang: 'text', tags: ['communication', 'career'], src: 'ROLE     I am a ... who ...\nFACT     Recently I ... (and how I know)\nPAST     Before that ..., which taught me ...\nFUTURE   Your advert asks ..., so ...\nHANDOVER I can say more about ... or ...' } },
  });
})();
