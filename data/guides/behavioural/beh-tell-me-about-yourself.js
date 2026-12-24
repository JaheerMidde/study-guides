(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the three beats of Dalia's answer, filled in step by step.
  const fr = (title, a, b, c, foot) => `${T(20, 26, title, 'd-title')}${[['present', a, 'f-blue', 0], ['past', b, 'f-purple', 1], ['future', c, 'f-green', 2]].map(([n, v, k, i]) => `${T(20, 70 + i * 56, n, 'd-bold')}${B(110, 46 + i * 56, 594, 42, v ? k : 'f-none d-dash', [v || 'empty', v ? s0 : S])}`).join('')}${T(360, 230, foot, S + ' d-mid')}`;

  registerGuide('beh-tell-me-about-yourself', {
    schema: 2,
    id: 'beh-tell-me-about-yourself', track: 'behavioural', order: 1, level: 'Easy',
    title: 'Tell me about yourself, why you are leaving, and why this company',
    concepts: ['communication', 'career', 'behavioural'],
    verified: '2026-12-25',
    goal: 'Most interviews open with three questions that sound like small talk and are not. By the end of this guide you will have a spoken answer of about one minute that starts with what you do, an honest and calm reason for moving on, and a reason for this company that you could not say about any other. The two people in this guide are invented, so that you can see every sentence without copying a life that is not yours.',
    question: ['Tell me about yourself, why you are leaving, and why this company.'],
    ask: [
      'How do you answer **"tell me about yourself"** in about a minute?',
      'How do you explain **why you are leaving** truthfully without blaming anyone?',
      'How do you find a reason for **this company** that is really about it?',
      'What should you **leave out**, and what if they ask about it?'
    ],
    plain: 'Who are you in this job, why are you looking, and why here? Say it short, say it true, and then let them talk.',
    expects: [
      'That you say your **role** in the first sentence, not your life story.',
      'That you choose what **fits the job advert** and leave the rest.',
      'That you give **one real fact or number**, and can say where it comes from.',
      'That you speak about your present employer **without complaint**.',
      'That your reason for this company shows you **looked**.',
      'That you **stop** and give them the next turn.'
    ],
    words: [
      ['Opener', 'The first answer of an interview, often to "tell me about yourself".'],
      ['Beat', 'One part of the answer. Here: present, past and future.'],
      ['Job advert', 'The text that describes the job and what the employer is looking for.'],
      ['Evidence', 'Something that shows what you say is true, such as a count or a finished project.'],
      ['Hook', 'One detail that is really about this company and matters to you.'],
      ['Handover', 'The last sentence, which gives the turn back to the interviewer.'],
      ['Notice period', 'The time between saying that you will leave and your last day.'],
      ['Redundancy', 'The job is no longer needed, so the employment ends.'],
      ['Dismissal', 'The employer ends the job because of something about the person or their work.'],
      ['Career gap', 'A time without paid work.'],
      ['Protected characteristic', 'A feature such as age or religion that the law protects from unfair treatment.'],
      ['Right to work', 'Permission to be employed in a country.'],
      ['Follow-up question', 'The next question, built on what you just said.'],
      ['Words per minute', 'How fast somebody speaks. This guide plans with 130 to 150.']
    ],
    prereqs: [['star', 'how to tell one story from your work'], ['beh-proudest-project', 'which story to keep ready for later'], ['beh-failed-missed-deadline', 'how to speak about something that went wrong']],
    analogy: {
      title: 'the label beside an exhibit',
      paras: [
        'A museum label is short. It names the object, says one or two things that matter for this room, and stops. The visitor who wants more reads the catalogue or asks a guide. A label that lists every owner and repair since 1850 is not read at all.',
        'Your first answer is that label. It names your role, gives the one or two facts that matter for **this** job, and leaves the rest for the questions. The person opposite chooses what to ask next, and you want to give them something worth asking about.'
      ]
    },
    figures: [
      {
        id: 'beats', viewBox: '0 0 720 210', title: 'Dalia\'s answer, to scale',
        desc: 'A bar drawn to scale for an invented example answer of 159 words at 140 words a minute. Present is 48 words or about 21 seconds, past is 46 words or about 20 seconds, and future is 65 words or about 28 seconds, 68 seconds in total.',
        caption: 'Drawn to scale: **159 words, about 68 seconds** at 140 words a minute.',
        svg: `${T(20, 26, 'the invented answer of Dalia', 'd-title')}${R(20, 50, 205, 56, 'f-blue')}${R(227, 50, 196, 56, 'f-purple')}${R(425, 50, 275, 56, 'f-green')}
          ${T(122, 74, 'present', 'd-bold d-mid')}${T(122, 94, '48 words, 21 s', s0 + ' d-mid')}${T(325, 74, 'past', 'd-bold d-mid')}${T(325, 94, '46 words, 20 s', s0 + ' d-mid')}${T(562, 74, 'future', 'd-bold d-mid')}${T(562, 94, '65 words, 28 s', s0 + ' d-mid')}
          ${L('M20 130 H700')}${[0, 20, 40, 60, 68].map(t => T(20 + t * 10, 150, String(t), S + ' d-mid')).join('')}${T(360, 180, 'seconds. One second is 10 units wide.', S + ' d-mid')}`
      },
      {
        id: 'fit', viewBox: '0 0 720 270', title: 'Choose what meets the advert',
        desc: 'Three lines from an invented job advert on the left: forms that work with a keyboard and screen reader, care for small museums as customers, and working in a small team. Each is matched by one fact from Dalia on the right. Other facts, such as school and hobbies, are left out.',
        caption: 'Every fact you keep should **answer a line** of the advert. The rest waits.',
        svg: `${T(160, 24, 'the advert asks', 'd-title d-mid')}${T(540, 24, 'Dalia says', 'd-title d-mid')}${[['forms for keyboard and screen reader', 'group booking form, 14 to 3'], ['small museums as customers', 'six years in a museum workshop'], ['work in a small team', 'two years in a team of three']].map(([a, b], i) => { const y = 42 + i * 58; return `${B(16, y, 290, 44, 'f-cyan', [a, s0])}${A(`M306 ${y + 22} H386`, '-good')}${B(394, y, 312, 44, 'f-green', [b, s0])}`; }).join('')}${B(394, 224, 312, 36, 'f-grey', ['left out: school, hobbies, age', s0])}${T(160, 246, 'not asked: not told', S + ' d-mid')}`
      },
      {
        id: 'leave', viewBox: '0 0 720 200', title: 'The shape of a reason for leaving',
        desc: 'Three boxes in a row: a plain fact, what you want next, and then stop. Beneath them a crossed-out fourth box: blame and long explanations.',
        caption: 'A fact, a direction, a full stop. **No blame.**',
        svg: `${B(16, 40, 200, 70, 'f-blue', ['1. a plain fact', 'd-bold'], ['"the office closed"', s0])}${A('M216 75 H252', '-good')}${B(260, 40, 200, 70, 'f-green', ['2. what you want', 'd-bold'], ['"accessibility first"', s0])}${A('M460 75 H496', '-good')}${B(504, 40, 200, 70, 'f-grey', ['3. stop', 'd-bold'], ['wait for them', s0])}${B(160, 140, 400, 40, 'f-red', ['not: blame, gossip, a long defence', s0])}`
      },
      {
        id: 'research', viewBox: '0 0 720 250', title: 'From four sources to one hook',
        desc: 'Four sources on the left: the job advert, the company website, the product itself and anything its people have published. They lead to one sentence on the right that names one detail, says why it matters to you, and links it to what you can do.',
        caption: 'Look at several places, keep **one** detail that you can explain.',
        svg: `${['the job advert', 'the website, "about us"', 'the product, if you can try it', 'talks and posts by staff'].map((n, i) => `${B(16, 20 + i * 54, 250, 42, 'f-blue', [n, s0])}${A(`M266 ${41 + i * 54} L404 ${125}`)}`).join('')}${B(412, 80, 292, 90, 'f-green', ['one hook', 'd-bold'], ['a detail + why me', s0], ['+ what I can do', s0])}${T(558, 200, 'no detail found? say what you know', S + ' d-mid')}`
      },
      {
        id: 'words', viewBox: '0 0 720 210', title: 'Words that fit into the time',
        desc: 'Two bars drawn to scale. In 60 seconds you speak 130 to 150 words. In 90 seconds you speak 195 to 225 words.',
        caption: 'At 130 to 150 words a minute: **130 to 225 words** for 60 to 90 seconds.',
        svg: `${T(20, 40, '60 s', 'd-bold')}${R(80, 24, 130 * 2.4, 28, 'f-blue')}${R(392, 24, 20 * 2.4, 28, 'f-yellow')}${T(236, 43, '130 words', s0 + ' d-mid')}${T(450, 43, 'up to 150', s0)}
          ${T(20, 110, '90 s', 'd-bold')}${R(80, 94, 195 * 2.4, 28, 'f-blue')}${R(548, 94, 30 * 2.4, 28, 'f-yellow')}${T(314, 113, '195 words', s0 + ' d-mid')}${T(626, 113, 'up to 225', s0)}
          ${L('M80 150 H640')}${[0, 50, 100, 150, 200].map(n => T(80 + n * 2.4, 170, String(n), S + ' d-mid')).join('')}${T(360, 196, 'words. Your own speed may differ: time yourself.', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'build', viewBox: '0 0 720 250', title: 'Building Dalia\'s answer',
      desc: 'Seven frames. The three beats start empty and are filled: the role, a number, the past that fits, the move to the job advert, the hook about the company, the handover, and a final check of length.',
      svg: `<g class="step-frame" data-caption="Step 1: start with three empty beats. Dalia, an invented candidate, writes notes and not a speech.">${fr('three beats', '', '', '', 'invented example')}</g>
        <g class="step-frame" data-caption="Step 2: the first sentence says the role. Dalia is a frontend developer who builds booking pages for small venues.">${fr('the role first', 'frontend developer, booking pages', '', '', 'what you do now')}</g>
        <g class="step-frame" data-caption="Step 3: one real number. Questions about the rebuilt form in the shared inbox went from 14 in March to 3 in May.">${fr('one number', 'frontend developer; inbox 14 to 3', '', '', 'say where the number comes from')}</g>
        <g class="step-frame" data-caption="Step 4: the past, only as far as it helps: the workshop taught a habit, the course and two years in a team did the rest.">${fr('the past that fits', 'frontend developer; inbox 14 to 3', 'museum workshop, course, team', '', 'school is left out')}</g>
        <g class="step-frame" data-caption="Step 5: the future starts from the job advert, which asks for forms that work with a keyboard and a screen reader.">${fr('the advert', 'frontend developer; inbox 14 to 3', 'museum workshop, course, team', 'forms: keyboard, screen reader', 'their words')}</g>
        <g class="step-frame" data-caption="Step 6: one hook about the company and a handover sentence that offers two threads to follow.">${fr('hook and handover', 'frontend developer; inbox 14 to 3', 'museum workshop, course, team', 'forms; small museums; "which is useful?"', 'two threads offered')}</g>
        <g class="step-frame" data-caption="Step 7: speak it aloud with a clock. 159 words take about 68 seconds at 140 words a minute.">${fr('check the time', 'present: 48 words, 21 s', 'past: 46 words, 20 s', 'future: 65 words, 28 s', 'total 159 words, about 68 s')}</g>`
    }],
    bigPicture: [
      'The interviewer is not asking for your biography. These questions are a gentle start that tells them three things: can you **choose** what matters, can you **speak** about your work clearly, and do you have a **reason** to be here.',
      { figure: 'beats' },
      'A common shape for the first question is **present, past, future**. Present says what you do now. Past says how you got there, only as far as it matters for this job. Future says what you want next and why here. Aim for 60 to 90 seconds. It is a guide, not a law: if the interviewer asks for two sentences, give two.'
    ],
    stepsIntro: [
      'Meet two **invented** candidates. **Dalia** worked in a museum workshop, took a web course and has spent two years in a team of three. **Sam** has ten years as a frontend developer and was recently made redundant. Nothing about them is your experience. Read their sentences for the shape, and put your own facts in.'
    ],
    steps: [
      {
        title: 'know what the three questions are for',
        body: [
          'The three questions look separate, but one thread runs through them. "Tell me about yourself" asks what you can do. "Why are you leaving?" asks what you want. "Why us?" asks why that want leads **here**. If the three answers point in different directions, the listener notices.',
          { table: { title: 'What each question tests', head: ['Question', 'What the listener wonders', 'What helps'], rows: [['Tell me about yourself', 'Can this person pick what matters?', 'a role, one fact, a direction'], ['Why are you leaving?', 'Is there a problem I should know about?', 'a calm, true, short reason'], ['Why this company?', 'Did you look, or did you send this to fifty places?', 'one detail that is really about them']] } },
          'Careers advice from the National Careers Service in the UK says much the same for the last one: research the company, look at its website and "about us" pages, and show what you learned.'
        ]
      },
      {
        title: 'start with the role and one number',
        body: [
          'The first sentence answers "what are you?" in plain words. "I am a frontend developer in a team of three" is enough. Do not start with your birth town or your first school.',
          { table: { title: 'First sentences for different starting points (invented)', head: ['Starting point', 'First sentence'], rows: [['In a frontend job', '"I am a frontend developer in a team of three, and I build booking pages."'], ['Changing career', '"I am a frontend developer who came from museum work, and I have spent two years building booking pages."'], ['First developer job', '"I have just finished a web course, and I built a booking form for a local club."'], ['Between jobs', '"I am a frontend developer with ten years of experience, most recently in insurance."']], note: 'None of these apologises. Each says what you can do before it says anything else.' } },
          'Then give one piece of evidence. Dalia says: "This spring I rebuilt our group booking form, and questions about it in our shared inbox went from 14 in March to 3 in May."',
          'That number is honest because it says **what was counted and where**. It does not say the form caused all of it. Perhaps fewer groups book in May. If they ask, Dalia can say so.',
          { h3: 'If you have no number' },
          'Look where counting already happens: support messages, bug reports, error logs, the list of releases, the time a build takes. Count before and after for the same length of time. If there is nothing, use a finished thing instead: "Volunteers can now correct opening times without asking me."',
          'Never invent a figure or round it upwards. "About" is fine when you say it. A number you cannot explain is worse than no number.',
          { stepper: 'build' }
        ]
      },
      {
        title: 'choose the past from the job advert',
        body: [
          'Read the advert with a pen. Mark the three or four things it asks for. Then choose the parts of your past that answer them. Everything else can wait for a question.',
          { figure: 'fit' },
          'This is why the same person has several openers. For a team that builds design systems, Sam talks about shared components. For a team that works on public services, Sam talks about accessibility. The facts are the same, the order and emphasis change.',
          'A change of field is not something to hide. Dalia says one sentence about the workshop and one thing it taught: to ask how a thing will be used before building it. That connects the old work to the new one. Do not apologise for the change.',
          'Sam\'s past beat is short although the history is long: "Before that I built the customer account pages and helped two junior developers." Two facts stand for ten years, and the interviewer can ask about any year they like. A job from long ago earns a place only if it answers the advert.',
          'If your past has no obvious link, look for a habit that carries over: listening to customers in a shop, keeping records in an office, explaining to groups as a teacher. Say the habit, then give one place where you have used it in your web work.'
        ]
      },
      {
        title: 'give a reason for this company',
        body: [
          'The future beat answers why you want **this** job. Do some research before the interview and keep one detail.',
          { figure: 'research' },
          'Read the advert again. Read the "about" page and recent news. If the product is open to the public, try it, for example by making a booking with a keyboard only. Read what people from the company have written or said, if they have.',
          'Then make one sentence with three parts: **the detail, why it matters to you, what you can do with it**. Dalia: "Harbourlight makes ticketing for small museums, and I have worked behind the scenes of one for years, so I would like to help build it."',
          'Test the sentence by changing the company name. If it still works for another company, it is too general. "You are innovative and have a great culture" works for everybody.',
          { table: { title: 'What to look for in each source', head: ['Source', 'Look for', 'Careful'], rows: [['Job advert', 'repeated words, who the users are', 'it may be a standard text'], ['Website', 'what they sell and to whom', 'slogans tell you little'], ['The product', 'a task you can try in five minutes', 'do not test what you have no right to test'], ['Staff talks or posts', 'a problem they describe', 'note the date, it may be old']], note: 'Write down where you found your detail, so that you can say it if asked.' } },
          'Sam\'s version: "Your advert says the new journey planner must work for riders who use screen readers. I made 40 screens usable by keyboard, and I would like to do that from the first design this time." It names a line they wrote, and it connects to a result.',
          'Be careful with remarks about faults you found. "I noticed the date field is hard to use with a keyboard, and I would enjoy working on that" is better than a verdict, because you do not know their reasons.',
          '**If you have no real reason,** do not act. Say what is true about the work itself: "I want to work on forms that many different people use, and this role is mostly that." If even that is false, think about whether to apply.'
        ]
      },
      {
        title: 'leave out what nobody needs to know',
        body: [
          'Keep age, marriage, children or plans for children, health, religion, politics and your family out of the opener. They do not show that you can do the job, and you do not owe them.',
          'Rules differ between countries, and this is not legal advice. In Great Britain, the government says employers must not ask candidates about protected characteristics, or whether they are married or have children or plan to. The conciliation service Acas says an employer must not ask about health or disability at any stage of recruitment unless an exception applies.',
          'If somebody asks anyway, you can answer calmly and move back to the work: "I would rather keep that private. What I can say is that I am able to start in four weeks and work these hours." You can also answer if you want to.',
          'Adjustments are different. If you need something to take part, such as more time or captions, you may ask for it, and in Great Britain employers must make reasonable adjustments for disabled applicants.'
        ]
      },
      {
        title: 'say why you are leaving, truthfully and briefly',
        body: [
          { figure: 'leave' },
          'The honest shape is a fact, then what you want next. One or two sentences. Do not tell the story of the conflict. Speak of a former employer as you would want to be spoken of.',
          { table: { title: 'Hard cases, with honest example sentences (all invented)', head: ['Situation', 'You could say'], rows: [['Redundancy', '"My role was made redundant when the company closed our office. I have used the time to read about accessibility."'], ['Dismissed', '"I was let go after six months. My testing was not careful enough. I now write a test before I say a task is done, and I can show you."'], ['Gap for care or illness', '"I took time away for family reasons. I am now free to work, and I kept my skills up with two small projects."'], ['Short stay', '"The role turned out to be mostly support, not frontend work. I want to build."'], ['Visa', '"My current permission to work depends on this employer. For the right role I would need sponsorship."'], ['Conflict', '"We saw the direction of the product differently. I learned to raise that early."']], note: 'Change every sentence to your own facts. Never say something that is not true.' } },
          'For a dismissal, the National Careers Service suggests saying why your standards dropped, what you learned and how you improved. Prepare that before the interview, so that shame does not make it long. For redundancy it suggests explaining, staying positive and saying what you did since.',
          'For a conflict, leave the other person out. "We saw the direction differently" is enough, and have a second example ready of a disagreement that ended well. For a short stay, say what you will check this time, such as how much of the week is building. It shows that you learned from the choice.',
          'For a visa, check the official rules for your country before the interview and give facts and dates. In the United Kingdom an employer has to check that the people it employs have the right to work, and GOV.UK says it must not discriminate against anyone because of where they are from.',
          'With a gap, you need not give the medical or family details. "For family reasons" is a full answer. If they ask more, "I prefer not to go into that, and it does not affect my availability" is fine, if it is true.',
          '**Salary as a reason.** Wanting fair pay is normal, but it is rarely a good first reason. Say what you want from the work, and discuss pay when the topic comes up or with the recruiter. If money really is the main reason, say it plainly and briefly, without complaint.'
        ]
      },
      {
        title: 'hand back, practise, and prepare what comes next',
        body: [
          'End on purpose. "I can say more about the form or about the move from the workshop, whichever is useful." Then stop. A silence of a few seconds is normal.',
          { figure: 'words' },
          '**Practise aloud.** Record yourself once. Listen for the long sentence, the word you always repeat and the place where you rush. Practise the **order of ideas** and not every word, so that an interruption does not break you.',
          'If you lose your place, go back to the beat: "Let me say what I want next." Nobody has your script, so nobody sees what you skipped. If the interviewer interrupts with a question, answer it and do not return to finish the speech.',
          'If the interview opens with a different sentence, such as "walk me through your CV", use the same beats and give the past a little more room.',
          '**Nerves** are normal. Have your first sentence firm, breathe out before it, and allow yourself a pause: "Let me think about that for a moment."',
          '**On a video call,** test the sound, look at the camera when you finish a sentence, and keep a note of three words near the screen. The National Careers Service also suggests practice recordings and not talking too fast.',
          '**In a second language,** use short sentences and words you say easily. Speak a little slower than you think you need. It is fine to ask "Could you repeat the question?"',
          '**Expect the next question.** Every fact you name invites one. For Dalia: how did you count the messages? What did you change in the form? Why did you leave the workshop? Why not stay in your team?'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A quick self-check' },
      { ordered: ['Does the first sentence name your role?', 'Is there one true fact with its source?', 'Does each past detail answer the advert?', 'Is the reason for leaving free of blame?', 'Would the hook fail for another company?', 'Do you stop and hand over?'] }
    ],
    staffIntro: 'With many years behind you, the hard part is leaving things out.',
    staffPoints: [
      { title: 'Lead with scope and judgement', body: [
        'Sam has ten years. A list of ten years is a long answer. A better opener names the current level of responsibility, one result, and one decision: "I lead accessibility for the claims area, about 40 screens, and I decided which to fix first from how often people use them." The decision shows how you think.'
      ] },
      { title: 'Change the answer to fit the listener', body: [
        'A recruiter wants fit and practical points such as notice. A future manager wants what you can take on. A future colleague wants to know what it is like to work beside you. Keep the same facts and move the emphasis.'
      ] },
      { title: 'Be ready for the harder version', body: [
        'Senior candidates are asked what they would change about their present company, or why they stayed so long. Answer with a fact and a lesson, not a complaint: "We were slow to test with real users, and I now ask for that in the plan."',
        { callout: { kind: 'warn', paras: ['Never share confidential facts about an employer to sound important. Numbers that are private stay private. Say "I cannot give the figure, but it was a large share of the support messages."'] } }
      ] },
      { title: 'Redundancy and the long view', body: [
        'After many years, redundancy can feel like a judgement on you. The sentence that helps states what happened to the role, not to your worth, and then moves on. If you had a good record, a former manager who agrees to be a reference may help you, so ask early.'
      ] }
    ],
    walks: [
      { label: 'plan.txt: the three beats as notes (invented example)', lang: 'text',
        code: `DALIA (invented)          job: frontend developer, Harbourlight

PRESENT   frontend developer, team of three, booking pages
          fact: inbox questions on group form 14 (Mar) to 3 (May)
PAST      6 years museum workshop: ask how it will be used
          6-month web course, 2 years in this team
FUTURE    advert: forms with keyboard + screen reader
          hook: ticketing for small museums, I worked in one
HANDOVER  "the form, or the move from the workshop?"

LEAVING   no accessibility specialist in my team; want to learn
          from people who do it every day`,
        notes: [
          'These are notes to glance at. A full script read aloud sounds read.',
          'The reason for leaving stays separate, and is used when asked.',
          'The number carries its source: the inbox and the months.'
        ] },
      { label: 'spoken.txt: the whole answer (invented, replace with yours)', lang: 'text',
        code: `"I am a frontend developer in a team of three, and I build
the booking pages that small venues use to sell tickets. This
spring I rebuilt our group booking form, and questions about
it in our shared inbox went from 14 in March to 3 in May.

Before that I spent six years in a museum workshop, making
mounts and display cases. There I learned to ask how a thing
will be used before I build it. Then I took a six-month web
course, and I joined my present team two years ago.

Your advert asks for forms that work with a keyboard and a
screen reader, and that is the work I have enjoyed most.
Harbourlight makes ticketing for small museums, and I have
worked behind the scenes of one for years, so I would like to
help build it. I can say more about the form or about the move
from the workshop, whichever is useful."`,
        notes: [
          '159 words: about 68 seconds at 140 words a minute, 73 at 130 and 64 at 150.',
          '"Before that" and "Your advert asks" are signposts that show where you are.',
          'The last sentence offers two threads, both ready.'
        ] },
      { label: 'rewrite.txt: a weak answer and a better one (invented)', lang: 'text',
        code: `WEAK (Sam)
"So, I grew up near the coast, studied computing, then did
ten years at my last place. Honestly they never listened, then
they closed the office. I know React, TypeScript, CSS, Node,
Git... I just want something new and I heard you are nice."

BETTER
"I am a frontend developer with ten years of experience, most
recently leading accessibility work at an insurer. Our team
made 40 screens of the claims area usable by keyboard, and I
wrote the checklist for new ones. My role ended when the
company closed our office. Northline's advert says the new
journey planner must work for riders who use screen readers,
and I would like to help with that."`,
        notes: [
          'The weak version starts with childhood, blames, lists tools and gives no reason for this company.',
          'The better version keeps one result, one short fact about the ending and one detail from the advert.',
          '"40 screens" is a thing Sam can show a list of, so it is safe to say.'
        ] },
      { label: 'practice-sheet.txt: fill this in for yourself', lang: 'text',
        code: `ROLE      I am a ____ who ____ for ____.
FACT      Recently I ____. I know because ____.
PAST      Before that ____, which taught me ____.
FIT       Your advert asks for ____ and I have ____.
HOOK      ____ about your company, because ____.
HANDOVER  I can say more about ____ or ____.
LEAVING   ____ (a fact). I now want ____.
NEXT QS   1. ____   2. ____   3. ____`,
        notes: [
          'If a line stays empty, that is the thing to prepare, not to invent.',
          'Fill one sheet per company. Most lines stay the same.',
          'Write the three follow-up questions that your own facts invite.'
        ] }
    ],
    demos: [
      {
        title: 'How long is your answer?',
        intro: 'Type or paste your three beats. The demo counts the words and shows the speaking time. Nothing is stored or sent.',
        markup: `<div class="ty-box"><label>Present<textarea class="ty-a" rows="3">I am a frontend developer in a team of three.</textarea></label><label>Past<textarea class="ty-b" rows="3">Before that I worked in a museum workshop.</textarea></label><label>Future<textarea class="ty-c" rows="3">I would like to build forms that everybody can use.</textarea></label></div>
          <div class="demo-controls"><label>Speaking speed <select class="ty-speed"><option value="130">130 words a minute</option><option value="140" selected>140 words a minute</option><option value="150">150 words a minute</option></select></label></div><p class="demo-readout ty-read" aria-live="polite"></p>`,
        css: '.ty-box{display:grid;gap:8px}.ty-box label{display:grid;gap:4px;font-weight:600}.ty-box textarea{width:100%;box-sizing:border-box;font:inherit;padding:6px 8px;background:transparent;color:inherit;border:1px solid #64748b;border-radius:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const count = s => (s.trim().match(/\S+/g) || []).length;
          function show() {
            const speed = Number($('.ty-speed').value);
            const n = ['.ty-a', '.ty-b', '.ty-c'].map(s => count($(s).value));
            const total = n[0] + n[1] + n[2], sec = Math.round(total / speed * 60);
            const verdict = total === 0 ? 'Nothing to measure yet.' : sec < 60 ? 'Shorter than 60 seconds: fine if it is complete.' : sec <= 90 ? 'Inside 60 to 90 seconds.' : 'Longer than 90 seconds: cut something.';
            G.put($('.ty-read'), 'Present ' + n[0] + ', past ' + n[1] + ', future ' + n[2] + ' words. Total ' + total + ' words, about ' + sec + ' seconds. ' + verdict);
          }
          root.querySelectorAll('textarea, select').forEach(x => x.addEventListener('input', show));
          $('.ty-speed').addEventListener('change', show);
          show();
        },
        read: 'A word is any group of characters between spaces, so "14" counts as one. The time is words divided by the speed you choose. It does not measure your real voice or pauses.'
      },
      {
        title: 'Which honest pattern fits my reason for leaving?',
        intro: 'Choose a situation. The demo shows a shape, an example sentence from an invented person, and what to prepare.',
        markup: `<div class="demo-controls"><label>Situation <select class="lv-sel"><option value="choice">I want something different</option><option value="redundant">Redundancy</option><option value="dismissed">I was dismissed</option><option value="gap">A gap for care or illness</option><option value="short">A short stay</option><option value="visa">A visa matter</option><option value="conflict">A conflict</option></select></label></div><div class="demo-readout lv-read" aria-live="polite"></div>`,
        css: '.lv-read p{margin:6px 0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = {
            choice: ['A fact about what you learned, then what you want next.', 'I have learned a lot here. I now want to work beside people who specialise in accessibility.', 'One thing you gained where you are now.'],
            redundant: ['Say what happened to the role, then what you did since.', 'My role was made redundant when the office closed. Since then I have rebuilt a small project to test screen readers.', 'A date, and one thing you did since.'],
            dismissed: ['Own the reason briefly, say what changed, offer proof.', 'I was let go because my testing was not careful enough. I now write the test first, and I can show you.', 'An example of the new habit.'],
            gap: ['A short reason, then your readiness. No private details.', 'I took time away for family reasons. I am now free to work and I kept my skills up.', 'What you can show from the time, if anything.'],
            short: ['Say what the job turned out to be, then what you want.', 'The role was mostly support work. I want to spend my time building.', 'How you will check the next role before you accept.'],
            visa: ['State the practical fact and what you need. Check the rules for your country.', 'My permission to work depends on my present employer. I would need sponsorship for this role.', 'Dates, and what the official guidance says.'],
            conflict: ['Name the difference of view, not the person, and what you learned.', 'We saw the product differently. I learned to raise that kind of question early.', 'An example of a disagreement you handled well.']
          };
          function show() {
            const d = data[$('.lv-sel').value];
            G.put($('.lv-read'), G.el('p', {}, G.el('b', {}, 'Shape: '), d[0]), G.el('p', {}, G.el('b', {}, 'Invented example: '), '"' + d[1] + '"'), G.el('p', {}, G.el('b', {}, 'Prepare: '), d[2]));
          }
          $('.lv-sel').addEventListener('change', show);
          show();
        },
        read: 'Each choice shows a shape, one example sentence and a thing to prepare. The sentences belong to invented people: replace them with your own true facts.'
      }
    ],
    mistakes: [
      { wrong: 'I start with where I was born and go year by year.', right: 'Start with your role today. Go back only as far as the job needs.' },
      { wrong: 'I list every tool I know.', right: 'Show one thing you built or changed with them. Tools are on your CV.' },
      { wrong: 'A bigger number sounds better, so I round up.', right: 'Give the true count and say where it is from.' },
      { wrong: 'I explain how bad my manager was so that they understand.', right: 'Give one neutral fact and what you want next.' },
      { wrong: '"I love your culture" is a safe reason.', right: 'Name one detail about their product or advert and why it matters to you.' },
      { wrong: 'I learn the text by heart.', right: 'Learn the order of the ideas and the first sentence. Speak the rest.' },
      { wrong: 'I keep talking until they interrupt.', right: 'Stop after your handover sentence.' }
    ],
    say: [
      'Invented example. I am a frontend developer in a team of three, and I build the booking pages that small venues use to sell tickets. This spring I rebuilt our group booking form, and questions about it in our shared inbox went from fourteen in March to three in May.',
      'Before that I spent six years in a museum workshop, where I learned to ask how a thing will be used before I build it.',
      'Your advert asks for forms that work with a keyboard and a screen reader, and that is the work I have enjoyed most. I can say more about either, whichever is useful.'
    ],
    follow: [
      ['How do you know the form caused the drop in messages?', 'Dalia: "I do not know for certain. I counted messages about the form in the same inbox for March and May. Fewer groups may have booked."'],
      ['Why are you leaving a team after only two years?', 'A fact and a direction: "I have learned a lot. I want to learn accessibility from people who do it every day."'],
      ['Where else are you interviewing?', 'You need not name companies. "I am talking to a few teams that work on products for the public. This one stands out because of the advert\'s line about screen readers."'],
      ['What would your manager say about you?', 'Give one strength with an example, and one thing you are working on. Only say what you believe they would say.'],
      ['What if they ask you to "tell me more" about the gap?', 'Keep it to what you choose to share, then return to the work: "I would rather not go into detail. I am ready to start."']
    ],
    quiz: [
      ['What are the three beats of the opener, and how long should it take?', 'Present, past and future, about 60 to 90 seconds.'],
      ['How many words is that at 130 to 150 words a minute?', 'About 130 to 225 words.'],
      ['Dalia\'s count was 14 in March and 3 in May. What can Dalia honestly claim?', 'That questions about the form in that inbox fell. Not that the form was certainly the cause.'],
      ['You have no numbers. What can you use?', 'A finished thing or a change that you can show, or a count you can make now from real records.'],
      ['How do you test a reason for this company?', 'Swap the company name. If the sentence still works, it is too general.'],
      ['Someone asks whether you plan to have children. What can you do?', 'Keep it private if you wish and turn back to the work. Rules differ by country.'],
      ['What is the shape of a reason for leaving?', 'A plain fact, what you want next, and stop.']
    ],
    takeaways: [
      'Say your role first, not your life story.',
      'Give one true fact and know its source.',
      'Choose the past from the job advert.',
      'Name one detail about this company that another company lacks.',
      'Reason for leaving: a fact and a direction, no blame.',
      'Private things stay private.',
      'About 130 to 225 words for 60 to 90 seconds. Time yourself.',
      'Hand back the turn and expect the next question.'
    ],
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
    portal: {
      good: [
        'Present, past, future in 60 to 90 seconds: role first, one true fact, a detail from the advert, then hand back.',
        'Leave with a fact and a direction, never blame. Keep private matters private.'
      ],
      code: { lang: 'text', tags: ['communication', 'career'], src: 'ROLE     I am a ... who ...\nFACT     Recently I ... (and how I know)\nPAST     Before that ..., which taught me ...\nFUTURE   Your advert asks ..., so ...\nHANDOVER I can say more about ... or ...' }
    }
  });
})();
