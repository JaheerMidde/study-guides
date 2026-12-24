(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the story so far, one row for each part.
  const fr = (title, rows, foot) => `${T(20, 24, title, 'd-title')}${['headline', 'situation', 'task', 'action', 'result', 'learning'].map((n, i) => { const v = rows[i], k = ['f-grey', 'f-blue', 'f-cyan', 'f-green', 'f-yellow', 'f-purple'][i]; return `${T(20, 62 + i * 36, n, 'd-bold')}${B(130, 42 + i * 36, 574, 30, v ? k : 'f-none d-dash', [v || 'empty', v ? s0 : S])}`; }).join('')}${T(360, 276, foot, S + ' d-mid')}`;
  const STORY = ['I stopped the form losing bookings', 'lake ferry, weak signal on the pier, 31 messages in June', 'find the cause, stop it before July; form mine, server not', 'reproduced, weighed 3 fixes, id per booking, asked Marco', '4 messages in July against 31, a busier month', 'record failed requests from the start'];
  const upto = n => STORY.map((s, i) => i < n ? s : '');

  registerGuide('star', {
    schema: 2,
    id: 'star', track: 'behavioural', order: 2, level: 'Easy',
    title: 'How do you answer “tell me about a time…”?',
    concepts: ['communication', 'behavioural', 'leadership'],
    verified: '2026-12-25',
    goal: 'When an interviewer says "tell me about a time when…", they want one real event and what you did in it. By the end of this guide you will have a shape for a two-minute story, a small bank of your own stories that covers the usual questions, and a way to survive the questions that come after. The stories here belong to an invented developer called Tamsin, so that you see the whole shape without borrowing a life.',
    question: ['How do you answer “tell me about a time…”?'],
    ask: [
      'What does the question **test**, and what do Situation, Task, Action, Result and Learning each need?',
      'How do you keep a story to **about two minutes**?',
      'How do you build a **bank of stories** that covers the usual questions?',
      'What do you do with **follow-up**, **hypothetical** and **no story** moments?'
    ],
    plain: 'Tell us about something that really happened, what you did yourself, how it ended, and what you took from it. Briefly.',
    expects: [
      'That you choose **one real event**, not how you usually behave.',
      'That the **action** gets most of the time and contains your choices.',
      'That **"I"** shows your part and **"we"** gives others their share honestly.',
      'That the **result** is true, with a number or an honest reason why there is none.',
      'That you can **answer deeper questions** without changing the story.'
    ],
    words: [
      ['Behavioural question', 'A question about what you did before, often starting "tell me about a time".'],
      ['Hypothetical question', 'A question about what you would do, such as "what would you do if…".'],
      ['STAR', 'Situation, Task, Action, Result: a shape for telling an event.'],
      ['Situation', 'Where and when it happened, and what was at stake.'],
      ['Task', 'What you were responsible for.'],
      ['Action', 'What you did, including the choices you weighed.'],
      ['Result', 'What changed afterwards.'],
      ['Learning', 'What you now do differently.'],
      ['Headline', 'One first sentence that says what the story is about.'],
      ['Story bank', 'A short list of your own true stories, prepared before interviews.'],
      ['Trade-off', 'A choice where one good thing costs another.'],
      ['Follow-up question', 'A question that goes deeper into something you said.'],
      ['Competency', 'A skill or behaviour that the job needs.'],
      ['Idempotent', 'Safe to repeat: doing it twice has the same effect as once.']
    ],
    prereqs: [['beh-tell-me-about-yourself', 'the first answer of the interview'], ['beh-proudest-project', 'choosing your best story'], ['beh-failed-missed-deadline', 'telling a story that went badly']],
    analogy: {
      title: 'the report after the voyage',
      paras: [
        'A ferry captain who reports on a rough crossing does not start with the history of the boat. The report says where and when, what the captain had to do, what was done and why, how it ended, and what will be checked next time. A reader can follow it, question it and trust it.',
        'Your story is such a report. The listener was not there and has two minutes. Give just enough of the scene, then spend the time on your choices, because that is the part that nobody else could have told.'
      ]
    },
    figures: [
      {
        id: 'time', viewBox: '0 0 720 210', title: 'Two minutes, to scale',
        desc: 'A bar for 120 seconds drawn to scale with a suggested split: situation 20 seconds including the headline, task 10, action 60, result 20 and learning 10.',
        caption: 'Drawn to scale. **Half of the time goes to the action.**',
        svg: `${T(20, 28, 'a suggested split of 120 seconds', 'd-title')}${[['situation', 20, 'f-blue'], ['task', 10, 'f-cyan'], ['action', 60, 'f-green'], ['result', 20, 'f-yellow'], ['learning', 10, 'f-purple']].map(([n, t, k], i, a) => { const x = 20 + a.slice(0, i).reduce((s, v) => s + v[1], 0) * 5.6, w = t * 5.6; return `${R(x, 60, w - 2, 60, k)}${T(x + w / 2, 86, n, 'd-bold d-small d-mid')}${T(x + w / 2, 106, t + ' s', s0 + ' d-mid')}`; }).join('')}
          ${L('M20 140 H692')}${[0, 30, 60, 90, 120].map(t => T(20 + t * 5.6, 160, t + ' s', S + ' d-mid')).join('')}${T(360, 196, 'one second is 5.6 units wide', S + ' d-mid')}`
      },
      {
        id: 'action', viewBox: '0 0 720 270', title: 'The choice inside the action',
        desc: 'Three options for the lost bookings: retry automatically, quick but it could create two bookings. An offline queue, thorough but too large for three weeks. An id for each booking that the server ignores when repeated, safe to repeat and small enough. The third was chosen.',
        caption: 'Name the options, the **price** of each and the one you chose.',
        svg: `${B(230, 14, 260, 46, 'f-grey', ['lost bookings', 'd-bold'])}${[['automatic retry', 'quick to write', 'two bookings possible', 'f-red', 16], ['offline queue', 'very thorough', 'too large: 3 weeks', 'f-red', 252], ['id per booking', 'safe to repeat', 'needs a server check', 'f-green', 488]].map(([n, a, b, k, x]) => `${A(`M360 60 L${x + 108} 96`)}${B(x, 98, 216, 40, 'f-blue', [n, 'd-bold'])}${B(x, 144, 216, 40, 'f-none d-dash', ['good: ' + a, s0])}${B(x, 190, 216, 40, k, ['cost: ' + b, s0])}`).join('')}${T(596, 256, 'chosen', 'd-good d-mid')}`
      },
      {
        id: 'cut', viewBox: '0 0 720 186', title: 'The situation, before and after cutting',
        desc: 'Two bars drawn to scale. The long version of the situation is 120 words, about 51 seconds at 140 words a minute. The short version is 38 words, about 16 seconds.',
        caption: 'Drawn to scale: **120 words down to 38**, and nothing the listener needs is gone.',
        svg: `${T(20, 40, 'long', 'd-bold')}${R(100, 24, 480, 28, 'f-red')}${T(590, 43, '120 words, 51 s', s0)}${T(20, 100, 'short', 'd-bold')}${R(100, 84, 152, 28, 'f-green')}${T(262, 103, '38 words, 16 s', s0)}
          ${L('M100 130 H580')}${[0, 30, 60, 90, 120].map(n => T(100 + n * 4, 150, String(n), S + ' d-mid')).join('')}${T(360, 176, 'words. Times are at 140 words a minute.', S + ' d-mid')}`
      },
      {
        id: 'depth', viewBox: '0 0 720 250', title: 'Follow-up questions go deeper',
        desc: 'Three levels of questions about the chosen fix. Level one: why an id for each booking? Level two: how does the server know it is the same booking? Level three: what if the same id arrives with different details?',
        caption: 'Only a story that **really happened** holds up at the third level.',
        svg: `${[['1', 'Why an id for each booking?', 'so a repeat is not a second booking', 'f-blue'], ['2', 'How does the server know?', 'it keeps the id and returns the first answer', 'f-purple'], ['3', 'Same id, other details?', 'refuse it, and tell the visitor', 'f-orange']].map(([n, q, a, k], i) => { const x = 16 + i * 60; return `${B(x, 16 + i * 76, 270, 56, k, ['level ' + n, S], [q, 'd-bold d-small'])}${A(`M${x + 270} ${44 + i * 76} H${x + 300}`, '-good')}${B(x + 300, 16 + i * 76, 270, 56, 'f-none d-dash', [a, s0])}`; }).join('')}`
      },
      {
        id: 'bank', viewBox: '0 0 720 320', title: 'A few stories, many questions',
        desc: 'Seven of Tamsin\'s stories on the left, lines lead to the questions on the right that each story can answer: conflict, failure, deadline, disagreement, leading without a title, unclear task, feedback and being wrong.',
        caption: 'One good story can answer **more than one** question. Practise choosing.',
        svg: `${['lost bookings', 'broken printed ticket', 'map cut for the season', 'offline queue debate', 'keyboard checks', 'huge pull request', 'slow page was a font'].map((n, i) => B(16, 12 + i * 43, 220, 34, 'f-blue', [n, s0])).join('')}${['conflict', 'failure', 'deadline', 'disagreement', 'leading without title', 'unclear task', 'feedback', 'being wrong'].map((n, i) => B(486, 12 + i * 38, 218, 30, 'f-green', [n, s0])).join('')}
          ${[[0, 5], [1, 1], [1, 7], [2, 2], [3, 0], [3, 3], [4, 4], [5, 6], [6, 7]].map(([a, b]) => L(`M236 ${29 + a * 43} L486 ${27 + b * 38}`)).join('')}`
      }
    ],
    steppers: [{
      id: 'story', viewBox: '0 0 720 290', title: 'Building the lost-bookings story',
      desc: 'Seven frames that fill the parts of the story one at a time: headline, situation, task, action, result and learning, and a final check of length. All of it is invented.',
      svg: `<g class="step-frame" data-caption="Step 1: write the headline first. It tells the listener what kind of story is coming.">${fr('the headline first', upto(1), 'invented example, Tamsin')}</g>
        <g class="step-frame" data-caption="Step 2: the situation. Only what the listener needs: a small ferry company, weak signal, 31 messages in June.">${fr('situation', upto(2), '38 words')}</g>
        <g class="step-frame" data-caption="Step 3: the task says what Tamsin owned, and what Tamsin did not own.">${fr('task', upto(3), 'whose job was it?')}</g>
        <g class="step-frame" data-caption="Step 4: the action is the longest part: reproduce, compare three fixes, choose one, ask for help with the server.">${fr('action', upto(4), '136 words, half of the story')}</g>
        <g class="step-frame" data-caption="Step 5: the result, with the count and its limits: 4 messages in July against 31 in June, in a busier month.">${fr('result', upto(5), 'what changed, and what you cannot prove')}</g>
        <g class="step-frame" data-caption="Step 6: the learning, one sentence about what Tamsin does differently now.">${fr('learning', upto(6), 'a new habit')}</g>
        <g class="step-frame" data-caption="Step 7: speak it. 277 words take about 119 seconds at 140 words a minute.">${fr('check the length', ['12 words, 5 s', '38 words, 16 s', '25 words, 11 s', '136 words, 58 s', '42 words, 18 s', '24 words, 10 s'], 'total 277 words, about 119 s')}</g>`
    }],
    bigPicture: [
      'An interviewer cannot watch you at work, so they ask for a recording from memory. The idea is that how you behaved before says something about how you might behave again. That is why "I usually talk it through" is not an answer: it is an intention, not an event.',
      { figure: 'time' },
      'The shape that many careers services teach is **STAR**: Situation, Task, Action, Result. DDI, a consultancy, says that it invented the STAR method. In this guide a fifth part, **Learning**, is added. The National Careers Service in the UK puts learning inside the result, so add it in whichever way feels natural.',
      'The times are a starting point. MIT\'s careers office suggests about 20% for the situation, 10% for the task, 60% for the action and 10% for the result. The split above moves some action time to the result and learning.'
    ],
    stepsIntro: [
      'Tamsin is **invented**: one of four developers at a small company that runs ferries on a lake. A ticket form on the pier lost bookings when the network dropped. Use the shape of this story with your own true events.'
    ],
    steps: [
      {
        title: 'know what the question tests',
        body: [
          'The question names a skill: conflict, deadline, leading. The interviewer listens for **evidence** of that skill: what you noticed, what you chose, how you treated people, and what happened.',
          'So before you speak, decide which skill is asked. A story about a fine piece of code does not answer a question about disagreement. If you are not sure, ask: "Do you mean a disagreement about design, or a conflict between people?"',
          'Some employers publish how they score. One public example is guidance for UK Civil Service recruitment: panel members score each question on their own, using a 7-point scale for behaviours, and the scores are then averaged. Other employers use other methods, so ask the recruiter what to expect.',
          'Whatever the scale, the listener can only score what they heard. A choice that you made silently is a choice that does not count.',
          { table: { title: 'What different questions listen for', head: ['Question about', 'The listener wants to hear'], rows: [['A conflict', 'that you heard the other view and dealt with the person fairly'], ['A failure', 'your share, the repair and the change afterwards'], ['A deadline', 'what you cut, who you told and when'], ['Leading without a title', 'how others came to join in'], ['An unclear task', 'the questions you asked before building'], ['Feedback', 'what was said, what you did with it, and no sulking']], note: 'These are reasonable things to listen for, not a secret list from any employer.' } }
        ]
      },
      {
        title: 'give the headline, then the scene and the task',
        body: [
          'Start with one sentence that names the story: "I will tell you how I stopped our ticket form losing bookings." The listener now knows where the story goes and can stop you if they wanted another one.',
          '**Situation** answers where, when and what was at stake. Tamsin: a small ferry company, passengers booking on the pier with weak signal, and 31 messages in June about vanished bookings. Leave out the company history, the framework and the redesign.',
          { figure: 'cut' },
          '**Task** says what was yours: "My manager asked me to find out why and to stop it before July. The form was mine to change, and the server was not." A task that is really the team\'s must be said that way, or you will be caught at the first follow-up.',
          'Keep the task to one or two sentences. If the listener cannot tell what would have happened had you done nothing, add the stake: here, more lost bookings in the busiest month.',
          'Dates and sizes make a scene real without making it long: "in June", "a team of four", "31 messages". One of each is enough.',
          'The stepper builds the whole story, part by part.',
          { stepper: 'story' }
        ]
      },
      {
        title: 'make the action about your choices',
        body: [
          'The action is a sequence of verbs that start with you: reproduced, considered, chose, asked, changed, tested. Then add **why** at each turn.',
          { figure: 'action' },
          'A trade-off is the richest part of a story. Name what you rejected and why. "Retrying automatically was quick, but it could create two bookings" shows judgement that "I added a retry" does not.',
          'A useful pattern for each step is **what, why, what next**: "I slowed the network in the browser tools, because the complaints came from the pier, and saw a spinner that never ended." Skip steps that any developer would take, such as opening the editor.',
          'People belong in the action too. Who did you ask, what worried them, and what did you change because of it? In Tamsin\'s story the server was Marco\'s, so the note with a drawing is part of the work.',
          'An **idempotent** request is one that is safe to send twice. Tamsin\'s browser created an id for each booking, the server recorded it, and a repeat received the first answer instead of making a second booking.',
          { h3: '"I" and "we", honestly' },
          'Use **"I"** for what you did and **"we"** for what the group did. Tamsin says "I considered three fixes" and "Marco built the server check". That is exact. Saying "I built it" would take Marco\'s work. Saying "we fixed it" would hide Tamsin\'s part.',
          'MIT\'s careers office advises "I" statements for your own part, because "we" makes it hard to see your skills. The University of Glasgow gives the same warning.'
        ]
      },
      {
        title: 'give a result you can defend, and one lesson',
        body: [
          'Say what changed and how you know. Tamsin: "In July the inbox received 4 messages of that kind, against 31 in June, although July was our busiest month." Then the honest limit: "I cannot prove that every one of the 27 fewer was due to the change."',
          { table: { title: 'When you have no number', head: ['Instead of a number', 'Example (invented)'], rows: [['Something you can see', '"The form now keeps what you typed after a failure."'], ['Somebody\'s reaction', '"The pier staff stopped writing tickets by hand."'], ['A decision that followed', '"The team used the same id for payments later."'], ['An honest gap', '"We did not measure it, and that is what I would change."']], note: 'Never make up a figure or a reaction.' } },
          '**Learning** is one habit, not a speech: "I learned to record failed requests from the start. We had only the complaints." A learning that says "I should work harder" is empty. A learning that changes what you do on Monday is not.',
          { h3: 'When it went badly' },
          'A story that ends badly can be a strong one. Say what happened, your share, what you did to limit the damage, and what you changed. Tamsin has one: a style change removed the pier name from printed tickets for a weekend. The walk below tells it.',
          'Choose a failure that was real and yours, with limited harm and a clear repair. A story about a fault that was really somebody else\'s sounds like blame. A story that could not have gone better sounds like a disguised success.'
        ]
      },
      {
        title: 'build a bank of six to eight stories',
        body: [
          'Do not learn an answer for every question. Collect six to eight **true** events from the last few years, at work, study or volunteering, and write five lines for each. Then map them to questions.',
          { figure: 'bank' },
          { table: { title: 'Which of Tamsin\'s stories answers which question (invented)', head: ['Question', 'First choice', 'Spare'], rows: [['Conflict', 'offline queue debate', 'huge pull request'], ['Failure', 'broken printed ticket', 'slow page was a font'], ['Deadline', 'map cut for the season', 'lost bookings'], ['Disagreement', 'offline queue debate', 'map cut for the season'], ['Leading without a title', 'keyboard checks', 'lost bookings'], ['Unclear task', 'lost bookings', 'keyboard checks'], ['Feedback', 'huge pull request', 'offline queue debate'], ['Being wrong', 'slow page was a font', 'broken printed ticket']], note: 'A spare matters: interviewers may ask for a second example.' } },
          'To find stories, look through your tickets, pull requests, messages of thanks, and the weeks that felt hard. Include one that went badly and one where you needed others.',
          'Here are the other six in one line each, all invented: a printed ticket lost the pier name; a route map was cut so that the season launch kept its date; Tamsin and Marco disagreed about an offline queue; Tamsin began checking pages with a keyboard although nobody had asked; a reviewer said a pull request was too large to check; and a slow page that Tamsin blamed on pictures turned out to wait for a font.',
          'The feedback story in five sentences: "I sent a pull request with 40 changed files. The reviewer said it was too large to check. I was annoyed for an evening, and then saw the point. I split it into four parts, and each was reviewed within a day. I now agree the parts before I start." It is short, shows a real reaction and ends in a habit.',
          'Do not tell the same story twice in one interview if you can avoid it.',
          'Read your cards again the evening before. Match them to the job advert: if it asks for work with users, put the story with users first. Stories older than a few years can stay, but be ready to say what you would do differently today.',
          'If you are new to paid work, the same method holds. A course project, a club, a shop job or volunteering gives real events. The National Careers Service says that examples from home or volunteering can be used.'
        ]
      },
      {
        title: 'handle follow-ups, hypotheticals and empty memory',
        body: [
          'Expect questions that go three levels deep. For each decision prepare: why, who disagreed, what you would do now.',
          'An invented exchange: "Why did you not use an offline queue?" "It needed much more code and testing than three weeks allowed." "Who decided that?" "I proposed it, and my manager agreed." "What would make you build it now?" "If the log showed that many people lose the signal for minutes and give up." Each answer is short and adds one fact.',
          { figure: 'depth' },
          'If you do not remember a detail, say so: "I do not remember the exact number, it was a few dozen." Inventing one is far worse than a gap.',
          '**"What would you do if…?"** is a different kind of question. Answer with your steps: what you would ask, what you would check first, what you would choose and why. Then, if you can, connect it: "I did something like this with the booking form."',
          'For example, "What would you do if a release broke payments on a Friday?" Tamsin could say: "First I would find out how many people are affected. Then I would go back to the last good version, tell support what to say, and only then look for the cause. I once rolled back a printing fault on a Saturday, for the same reason."',
          '**When no story fits,** say so and offer the nearest one: "I have not led a team. The closest is the week I organised our keyboard checks." Or say what you would do, and say clearly that it is a plan and not an experience.',
          '**Confidential facts** stay private. Change names, replace exact figures with ratios, and say that you are doing it: "I cannot give the revenue, but the failures fell to a small fraction."'
        ]
      },
      {
        title: 'practise, especially on video and in a second language',
        body: [
          'Say each story aloud with a timer. Record one and listen: is the scene longer than the choice? Do you say "we" where you mean "I"? Practise the order of the parts, not a text, or the first interruption will break it.',
          '**Remote interview.** Test sound and camera, keep your five-line notes beside the camera and glance, do not read. The National Careers Service suggests practice recordings, speaking clearly and not too fast.',
          '**With a friend.** Ask them to pick a question you did not choose, and to ask "why?" twice. Afterwards ask what they remember. If they remember the company and not your choice, move time from the scene to the action.',
          '**Second language.** Use short sentences in the past tense. Learn the few verbs of your stories: noticed, compared, chose, asked, tested. Signposts help both of you: "First the situation. Then what I did."',
          'It is fine to say "Give me a moment to choose a good example." A calm five seconds is better than a wrong story.',
          'After the interview, write down the questions you were asked while you remember them. Add a card for any question that found you without a story.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'One minute, if asked' },
      'If the interviewer says "briefly", give the headline, one sentence of situation, your two main choices and the result. Offer the rest: "I can go into the server side if you like."'
    ],
    staffIntro: 'A senior answer uses the same shape and shows wider judgement: who else was affected, what was not done, and what changed for the team afterwards.',
    staffPoints: [
      { title: 'Show the decision, not only the work', body: [
        'Say what you decided not to do and who agreed. "We left the offline queue for after the season" shows priority. Then say how you would know when to revisit it.'
      ] },
      { title: 'Tell the influence honestly', body: [
        'Leading without a title means getting a change to happen through others. Name what made them willing: a small note with a drawing, a short demonstration, or a question about their worry. Do not claim that people agreed if they only stopped arguing.'
      ] },
      { title: 'Scale the lesson', body: [
        'One person learns a habit. A senior answer says what changed for the system: a check in the release list, a log, a rule for payments. That shows the mistake is less likely to return.',
        { callout: { kind: 'warn', paras: ['Never make a story bigger to sound senior. A clear account of a small problem you owned beats a vague one about a great system.'] } }
      ] },
      { title: 'Watch the listener', body: [
        'If they write, pause. If they look for a detail, give it. A story is a conversation with a plan, not a performance.'
      ] }
    ],
    walks: [
      { label: 'story.txt: the lost bookings, spoken in full (invented)', lang: 'text',
        code: `HEADLINE  "I will tell you how I stopped our ticket form losing
          bookings."

SITUATION "I was one of four developers at a small lake ferry
          company. Passengers often book on the pier, where the
          signal is weak. In June, 31 messages in our support
          inbox said a booking vanished after pressing Pay."

TASK      "My manager asked me to find out why and to stop it
          before July. The form was mine to change, and the
          server was not."

ACTION    "First I reproduced it. I slowed and cut the network
          in the browser tools, and saw that the form showed a
          spinner forever and never tried again. I considered
          three fixes. Retrying automatically was quick, but it
          could create two bookings. An offline queue was
          thorough, but too large for three weeks. I chose a
          third: the browser creates an id for each booking, and
          the server ignores a repeat of the same id. I wrote a
          one-page note with a drawing, and asked Marco, who
          looks after the server, if the server could
          check this. Marco agreed and built it. I changed the form so
          that it says clearly that the booking was not sent,
          keeps what you typed, and offers a retry button. I
          tested it with the network switched off at each step."

RESULT    "We released at the end of June. In July the inbox
          received 4 messages of that kind, against 31 in June,
          although July was our busiest month. I cannot prove
          that every one of the 27 fewer was due to the change."

LEARNING  "I learned to record failed requests from the start.
          We had only the complaints, so I did not know how
          often it really happened."`,
        notes: [
          '277 words, about 119 seconds at 140 words a minute. At 150 it is about 111 seconds.',
          'By part: 12, 38, 25, 136, 42 and 24 words. The action is 49% of the whole.',
          'Count the "I" in the action: it marks the choices. "Marco agreed and built it" gives Marco a share of the credit.'
        ] },
      { label: 'cut.txt: the situation before and after (invented)', lang: 'text',
        code: `BEFORE (120 words)
"So, the company was founded quite a while ago and runs boats
on the lake, and I joined about two years back. We have four
developers, and our website is built with a framework that was
chosen before I came, and there was a redesign last winter,
which took longer than planned. Anyway, in the summer lots of
people come, and many of them buy tickets while they are
standing on the pier, where phones often have a poor signal
because of the hills. People started to write to us, and in
June we counted 31 messages about bookings that had
disappeared after they pressed Pay, and at first nobody was
sure whether it was the payment company or us."

AFTER (38 words)
"I was one of four developers at a small lake ferry company.
Passengers often book on the pier, where the signal is weak.
In June, 31 messages in our support inbox said a booking
vanished after pressing Pay."`,
        notes: [
          'The history, the framework and the redesign are gone: none of them changes the story.',
          'The three facts that matter remain: the place, the weak signal, the 31 messages.',
          'If somebody wants to know about the framework, they will ask.'
        ] },
      { label: 'failure.txt: a story that went badly (invented)', lang: 'text',
        code: `"I will tell you about a release of mine that broke the
printed tickets. In May I changed the styles of our ticket
page. On the next weekend the pier name was missing from every
printed ticket. The page was mine, so the fault was mine to
fix. I told my team at once, rolled back the change on
Saturday morning, and wrote to the pier staff what to check by
hand. On Monday I found that I had only looked at the screen,
never at the print view. I fixed the style and added a print
check to our release list. About 40 passengers had a ticket
without the pier name, and the staff let all of them board. No
money was lost, but the staff had a hard morning. I now test
every output that people use, including paper."`,
        notes: [
          'About 140 words, one minute. It fits "a time you failed" and "a time you were wrong".',
          'It states the fault as "mine" once, with no long apology.',
          'It ends with a check that exists, not a promise to be careful.'
        ] },
      { label: 'bank.txt: one card for each story', lang: 'text',
        code: `TITLE      lost bookings on the pier
ASKS       unclear task, ownership, problem solving
SITUATION  weak signal, 31 messages in June
TASK       find why, stop it before July
ACTION     reproduce, 3 options, id per booking, Marco, retry
RESULT     4 in July vs 31 (busier month, not proven)
LEARNING   log failed requests from day one
IF ASKED   why not offline queue? too big for 3 weeks`,
        notes: [
          'Eight short lines fit on a card. Cards are for practice, not for reading aloud.',
          'The "IF ASKED" line holds the hardest follow-up you can think of.',
          'Make one card for each of your six to eight stories.'
        ] }
    ],
    demos: [
      {
        title: 'Split your time',
        intro: 'Choose the length of your answer. The demo draws each part to scale and shows about how many words fit at 140 words a minute.',
        markup: `<div class="demo-controls"><label>Length <select class="sp-len"><option value="60">1 minute</option><option value="90">90 seconds</option><option value="120" selected>2 minutes</option><option value="180">3 minutes</option></select></label></div><div class="demo-stage sp-bar" role="img" aria-label="Time bar"></div><ul class="sp-list"></ul><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-bar{display:flex;gap:2px}.sp-bar span{display:block;height:28px;border-radius:3px}.sp-c0{background:#3b82f6}.sp-c1{background:#06b6d4}.sp-c2{background:#22c55e}.sp-c3{background:#eab308}.sp-c4{background:#a855f7}.sp-list li span{display:inline-block;width:12px;height:12px;border-radius:2px;margin-right:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const parts = [['situation and headline', 2], ['task', 1], ['action', 6], ['result', 2], ['learning', 1]];
          function show() {
            const len = Number($('.sp-len').value);
            const secs = parts.map(p => len * p[1] / 12);
            G.put($('.sp-bar'), secs.map((s, i) => G.el('span', { class: 'sp-c' + i, style: 'flex:' + s + ' 1 0' })));
            G.put($('.sp-list'), secs.map((s, i) => G.el('li', {}, G.el('span', { class: 'sp-c' + i }), parts[i][0] + ': ' + Math.round(s) + ' s, about ' + Math.round(s * 140 / 60) + ' words')));
            $('.sp-bar').setAttribute('aria-label', parts.map((p, i) => p[0] + ' ' + Math.round(secs[i]) + ' seconds').join(', '));
            G.put($('.sp-read'), 'Total ' + len + ' seconds, about ' + Math.round(len * 140 / 60) + ' words. The action gets half: ' + Math.round(secs[2]) + ' seconds.');
          }
          $('.sp-len').addEventListener('change', show);
          show();
        },
        read: 'The parts keep the same shares: situation and task a quarter, action half, result and learning a quarter. Change the length and the seconds and words change with it. Rounded numbers may differ from the total by one.'
      },
      {
        title: 'Check your draft',
        intro: 'Write or paste your own story in the five boxes. The demo counts words and "I" and "we". Nothing is stored or sent.',
        markup: `<div class="dc-box"><label>Situation<textarea class="dc-s" rows="2">We had a form that lost bookings.</textarea></label><label>Task<textarea class="dc-t" rows="2">I was asked to find out why.</textarea></label><label>Action<textarea class="dc-a" rows="3">I reproduced it and we agreed a fix.</textarea></label><label>Result<textarea class="dc-r" rows="2">Messages fell.</textarea></label><label>Learning<textarea class="dc-l" rows="2">I log failures now.</textarea></label></div><p class="demo-readout dc-read" aria-live="polite"></p>`,
        css: '.dc-box{display:grid;gap:8px}.dc-box label{display:grid;gap:4px;font-weight:600}.dc-box textarea{width:100%;box-sizing:border-box;font:inherit;padding:6px 8px;background:transparent;color:inherit;border:1px solid #64748b;border-radius:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const words = s => s.trim().match(/\S+/g) || [];
          const bare = w => w.replace(/[^A-Za-z'\u2019]/g, '').replace(/\u2019/g, "'");
          function show() {
            const boxes = ['.dc-s', '.dc-t', '.dc-a', '.dc-r', '.dc-l'].map(s => words($(s).value));
            const n = boxes.map(b => b.length), total = n.reduce((a, b) => a + b, 0);
            const all = boxes.flat().map(bare);
            const i = all.filter(w => /^I($|')/.test(w)).length, we = all.filter(w => /^we($|')/i.test(w)).length;
            const share = total ? Math.round(n[2] / total * 100) : 0;
            const hints = [];
            if (!total) hints.push('Nothing to check yet.');
            else {
              if (share < 40) hints.push('The action is small: add your choices.');
              if (we > i) hints.push('More "we" than "I": say which part was yours.');
              if (!n[3]) hints.push('There is no result yet.');
            }
            G.put($('.dc-read'), 'Situation ' + n[0] + ', task ' + n[1] + ', action ' + n[2] + ', result ' + n[3] + ', learning ' + n[4] + ' words. Total ' + total + ', about ' + Math.round(total / 140 * 60) + ' seconds. Action share ' + share + '%. "I": ' + i + ', "we": ' + we + '. ' + hints.join(' '));
          }
          root.querySelectorAll('textarea').forEach(x => x.addEventListener('input', show));
          show();
        },
        read: 'It counts words between spaces, and "I" or "we" including forms such as "I\'ve". It cannot judge whether a story is true or good. A small action share is a hint to look again, not a mark.'
      }
    ],
    mistakes: [
      { wrong: '"I usually try to talk things through."', right: 'Give one event with a time and place. The question asks what you did.' },
      { wrong: 'I explain the whole company before the story starts.', right: 'Two or three sentences of situation, then what was yours.' },
      { wrong: '"We did this, we did that."', right: 'Say what you did with "I", and give others their share by name or role.' },
      { wrong: 'A story must end in success.', right: 'An honest failure with a changed habit is a fine answer.' },
      { wrong: 'A number sounds better, so I estimate high.', right: 'Give only what you can explain. Say what you cannot prove.' },
      { wrong: 'I tell a longer story to fill the time.', right: 'Stop after the learning. Let them ask.' },
      { wrong: 'I invent a story when none fits.', right: 'Offer the nearest real one, or say clearly what you would do.' }
    ],
    say: [
      'Invented example. I will tell you how I stopped our ticket form losing bookings. I was one of four developers at a small lake ferry company, and in June we had 31 messages about bookings that vanished on the pier, where the signal is weak.',
      'My task was the form. I reproduced the failure, compared three fixes and chose an id for each booking, so that a repeat is not a second booking. A colleague added the server check. I changed the form to say what happened and offer a retry.',
      'In July there were 4 such messages against 31, though I cannot prove the change caused all of it. Now I record failed requests from the start.'
    ],
    follow: [
      ['Why not simply retry automatically?', 'Tamsin: "If the server had received the first request and only the reply was lost, a retry would book twice. The id makes a repeat safe."'],
      ['What would you do differently?', 'Tamsin: "I would add logging for failed requests before changing anything, so that I could compare properly."'],
      ['Did anyone disagree with you?', 'Say who and what they worried about, and how it was settled. If nobody did, say that too.'],
      ['Can you give another example of that?', 'Use your spare story. "Another one is smaller: the keyboard checks I started."'],
      ['What was your own part in the server change?', '"I wrote the note and the test. Marco designed and wrote the server code."']
    ],
    quiz: [
      ['What are the five parts in this guide, with the suggested seconds?', 'Situation 20, task 10, action 60, result 20, learning 10: two minutes.'],
      ['Why is "I usually…" a weak answer?', 'It describes an intention, and the question asks for a real event.'],
      ['Tamsin says Marco built the server check. Why not "I built it"?', 'It would claim another person\'s work, and follow-ups would show it.'],
      ['4 messages in July against 31 in June. What should Tamsin not claim?', 'That all 27 fewer were caused by the fix.'],
      ['How many stories in a bank, and what for?', 'Six to eight true ones, each mapped to several kinds of question.'],
      ['You are asked "what would you do if…". How do you answer?', 'With your steps and reasons, then a related real example if you have one.'],
      ['No story fits the question. What do you say?', 'Say so, offer the nearest one, or give a plan and call it a plan.']
    ],
    takeaways: [
      'One real event, not a general habit.',
      'Headline, situation, task, action, result, learning.',
      'About half the time on the action and its trade-offs.',
      '"I" for your part, "we" for the group, names for others.',
      'A result you can defend, with its limits.',
      'Six to eight stories, mapped to questions.',
      'Prepare three levels of follow-up.',
      'Never invent a story or a number.'
    ],
    related: ['beh-tell-me-about-yourself', 'beh-proudest-project', 'beh-failed-missed-deadline', 'beh-conflict-peer-senior', 'beh-disagree-and-commit'],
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
    portal: {
      good: [
        'One real event: headline, situation, task, action, result, learning, about two minutes, half on your choices.',
        'Keep six to eight true stories, say "I" and "we" honestly, and prepare three levels of follow-up.'
      ],
      code: { lang: 'text', tags: ['communication', 'behavioural'], src: 'headline   one sentence\nsituation  20 s\ntask       10 s\naction     60 s\nresult     20 s\nlearning   10 s' }
    }
  });
})();
