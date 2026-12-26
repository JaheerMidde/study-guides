(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the date, what Jorun knows, what Oksana knows, how many ways are still open.
  const fr = (day, me, you, ways, note) => `${T(12, 22, day, 'd-warn')}${B(12, 34, 340, 52, bl, ['Jorun knows', S], [me, 'd-small'])}${B(368, 34, 340, 52, you === me ? ok : gr, ['Oksana knows', S], [you, 'd-small'])}${T(12, 116, 'ways that are still open', S)}${[0, 1, 2, 3, 4, 5].map(i => `<circle class="${i < ways ? 'f-green' : 'f-none d-dash'}" cx="${200 + i * 34}" cy="112" r="11"/>`).join('')}${T(12, 154, note)}`;

  registerGuide('beh-failed-missed-deadline', {
    schema: 2,
    id: 'beh-failed-missed-deadline', track: 'behavioural', order: 4, level: 'Medium',
    title: 'Tell me about a time you failed or missed a deadline',
    concepts: ['behavioural', 'communication', 'leadership'],
    verified: '2026-12-25',
    goal: 'It is the question that nobody likes. You are supposed to make a good impression, and then somebody asks what you have ruined. By the end of this guide you will be able to choose a failure that is real and still bearable, tell it calmly in two minutes, without excuses and without tearing yourself down, and show what you have done differently ever since. The example belongs to Jorun, an invented developer. Jorun promised a booking page for walks on a glacier by 1 April, and it was not ready.',
    question: ['Tell me about a time you failed, made a big mistake, or missed a deadline.'],
    ask: [
      'What was **your** part in it?',
      'When did you **notice**, and when did you **say** it?',
      'What did you do **then**?',
      'What has **changed** in the way you work, and does it hold?'
    ],
    plain: 'You can tell somebody about a mistake without your voice shaking. The other person thinks: "I would like to work with somebody who says such things so early and so clearly."',
    expects: [
      'A **real** failure, with a cost. Not "I am too thorough".',
      'One sentence with "that was my mistake", and no "but" after it.',
      'That you say how long you **waited**. This is where the lesson often lies.',
      'That you helped the people who were hit by it.',
      'A change that one can **see**: a habit, a check, a rule.',
      'A proof: the next time, it worked.'
    ],
    words: [
      ['Failure', 'Something had a goal, you did not reach it, and you had a part in it.'],
      ['Ownership', 'To say what was yours, without being asked.'],
      ['Humble brag', 'Boasting that is dressed up as a weakness.'],
      ['Mitigation', 'What you do at once so that the damage stays small.'],
      ['Stakeholder', 'Somebody who counts on the result.'],
      ['Estimate', 'What you think it will take. Not a promise, until somebody plans with it.'],
      ['Planning fallacy', 'The habit of all people to plan too little time.'],
      ['Buffer', 'Time that is left free on purpose.'],
      ['Early signal', 'The first sign that it will be tight.'],
      ['Spike', 'A short attempt, in order to learn something and not to keep it.'],
      ['Scope', 'What belongs to it. Often one can take something away.'],
      ['Root cause', 'The reason behind the reason.'],
      ['Guardrail', 'Something that catches the same mistake the next time.'],
      ['Proof', 'The later case in which the new habit helped.']
    ],
    prereqs: [
      ['star', 'the shape of a two-minute story'],
      ['staff-incident-blameless-postmortem', 'looking for causes without blaming anybody'],
      ['staff-estimating-roadmapping', 'giving a date with a range']
    ],
    analogy: {
      title: 'the borrowed bicycle',
      paras: [
        'You borrow a friend’s bicycle, and the front wheel gets bent. There are four ways to give it back. You put it in the cellar and say **nothing**. You say: "The road was really bad." You say: "I am such an idiot, I always break everything", until the friend has to comfort **you**. Or you ring the bell on the same evening and say: "I rode into a hole, I was looking at my phone. The wheel is bent. Tomorrow at nine it will be in the workshop, and until then you can have mine."',
        'With the fourth friend, one is hardly angry at all. One would even lend out the bicycle again. It is the same wheel in all four cases. What makes the difference is how **early** you came, whether you named your part, and whether you had thought about the next morning. And when you tell a year later that the phone now stays in your bag while you ride, everybody believes you.'
      ]
    },
    figures: [
      {
        id: 'choose', viewBox: '0 0 720 226', title: 'Which failure do you take?',
        desc: 'A scale with three zones. Left, too small: a typing error, too thorough, one hour late. Middle, right: a missed date, a mistake that users saw, a project estimated wrongly, a colleague not informed. Right, too large or not suitable: something dishonest, harassment, a secret of the company, something that still hurts you.',
        caption: 'The middle is broad enough. If you are unsure, ask: would I tell it to a new colleague over **lunch**?',
        svg: `${[['too small', gr, ['a typing error', '"too much of a perfectionist"', 'one hour late'], 'sounds like an evasion'], ['right', ok, ['a missed date', 'a mistake that users saw', 'told somebody too late'], 'real, cost something, is over'], ['not here', bad, ['something dishonest', 'a secret of the company', 'what still hurts you'], 'closes the door, or harms you']].map(([t, f, l, u], i) => { const x = 12 + i * 236; return `${B(x, 12, 224, 160, f)}${T(x + 112, 42, t, 'd-bold d-mid')}${l.map((s, k) => T(x + 112, 80 + k * 28, s, 'd-small d-mid')).join('')}${T(x + 112, 198, u, S + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'late', viewBox: '0 0 720 210', title: 'What the nine days have cost',
        desc: 'A time line from 18 February to 1 April. On 3 March Jorun notices that it is getting tight, on 12 March Jorun says it. In between are nine silent days. On 3 March there were still six ways, on 12 March only two.',
        caption: 'The wrong estimate was the first mistake. The **silence** was the more expensive one.',
        svg: `<path class="d-line" d="M12 90 H708"/>${[[40, '18 Feb', 'start'], [350, '3 March', 'notices it'], [470, '12 March', 'says it'], [690, '1 April', 'season']].map(([x, d, t]) => `<circle class="f-blue" cx="${x}" cy="90" r="8"/>${T(x, 72, d, 'd-small d-bold d-mid')}${T(x, 122, t, S + ' d-mid')}`).join('')}${B(360, 80, 100, 20, bad)}${T(410, 44, 'nine silent days', 'd-warn d-mid')}
          ${T(350, 156, 'six ways', 'd-bold d-mid')}${T(350, 178, 'get help, cut, move, ask', S + ' d-mid')}${T(530, 156, 'two ways', 'd-warn d-mid')}${T(530, 178, 'cut or move', S + ' d-mid')}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'How much time for what?',
        desc: 'A bar divided by the words of the example: the failure 21, what was at stake 39, my mistake 73, what I did then 62, what it cost 24, since then 71. Together 290 words, about two minutes.',
        caption: 'Mistake, repair and change are about **equally** long. Whoever talks for 90 seconds about the circumstances sounds like an excuse.',
        svg: `${[['the failure', 21, bad], ['at stake', 39, gr], ['my mistake', 73, bad], ['what I did then', 62, ye], ['cost', 24, gr], ['since then', 71, ok]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.35; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid'), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '290 words, about two minutes at a calm pace', 'd-dim')}`
      },
      {
        id: 'why', viewBox: '0 0 720 224', title: 'Dig until you find a habit',
        desc: 'A chain of questions going down. The date was missed. Why? The connection took 13 days and not 3. Why? I had never tried it, only read about it. Why did nobody react in time? I waited nine days. Why? I hoped to catch up and was ashamed. From the last two come two habits: try the unknown first, and tell on the same day.',
        caption: '"I have to communicate better" stands at the top. The habit stands at the **bottom**.',
        svg: `${[['We missed the date.', gr], ['The connection took 13 days, and not 3.', gr], ['I had only read about it, and never tried it.', bad], ['And I hoped to catch up, and was silent for nine days.', bad]].map(([s, f], i) => `${B(12, 12 + i * 54, 400, 40, f, [s, 'd-small'])}${i < 2 ? T(424, 60 + i * 54, 'why?', S) : ''}`).join('')}${A('M420 140 H470')}${B(478, 120, 230, 40, ok, ['the unknown part first', 'd-small'])}${A('M420 194 H470')}${B(478, 174, 230, 40, ok, ['tell it on the same day', 'd-small'])}`
      },
      {
        id: 'tone', viewBox: '0 0 720 190', title: 'Three voices, and only one of them helps',
        desc: 'Three boxes with the same event. Defending: to be fair, the documentation was old. Tearing down: it was a catastrophe, I was so stupid. Calm: I had never tried it out. That was my mistake. Under each what the listener thinks.',
        caption: 'The calm voice is the **shortest**. It says it once, and then goes on.',
        svg: `${[['defending', '"To be fair, the', 'documentation was old."', 'So it was the others.', bad], ['tearing down', '"A catastrophe. I was', 'so stupid."', 'Now I have to comfort.', ye], ['calm', '"I had never tried it.', 'That was my mistake."', 'I can work with that.', ok]].map(([t, a, b, c, f], i) => { const x = 12 + i * 236; return `${B(x, 12, 224, 110, f)}${T(x + 112, 40, t, 'd-bold d-mid')}${T(x + 112, 74, a, 'd-small d-mid')}${T(x + 112, 96, b, 'd-small d-mid')}${T(x + 112, 150, 'the listener thinks:', S + ' d-mid')}${T(x + 112, 172, c, 'd-small d-mid')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'days', viewBox: '0 0 720 170', title: 'What really happened, from February to the next spring',
      desc: 'Seven frames. Each shows what Jorun knows, what Oksana knows and how many ways are still open, as six dots. The dots become fewer while Jorun is silent. After the talk both know the same. The last frame shows the new habit a year later, with all six ways open.',
      svg: `<g class="step-frame" data-caption="Step 1: the estimate. Three days for a system that Jorun has only read about. All of the others plan with it.">${fr('18 February', 'six weeks, and 3 days for the avalanche check', 'six weeks', 6, 'An estimate has become a promise, without anybody noticing.')}</g>
        <g class="step-frame" data-caption="Step 2: the first attempt. The answers of the system look quite different from the documentation.">${fr('3 March', '"This takes 13 days, not 3."', 'six weeks', 6, 'Now there are still six ways. This would have been the moment.')}</g>
        <g class="step-frame" data-caption="Step 3: Jorun works in the evenings, and tells nobody. This is the part that is hard to tell, and that makes the story good.">${fr('8 March', '"Perhaps I can catch up."', 'six weeks', 4, 'The silence takes ways away from Oksana, too.')}</g>
        <g class="step-frame" data-caption="Step 4: Jorun goes to Oksana, with the mistake and with two ways.">${fr('12 March', 'late by about two weeks', 'late by about two weeks', 2, 'It was unpleasant for ten minutes. After that, two people were thinking.')}</g>
        <g class="step-frame" data-caption="Step 5: the season begins on time, without the automatic check. Jorun has called the guides in person.">${fr('1 April', 'the check is missing', 'the check is missing', 1, 'The guides telephone, about nine times a day. Nobody is surprised.')}</g>
        <g class="step-frame" data-caption="Step 6: finished, sixteen days late. Jorun and Oksana talk about what they will do differently.">${fr('17 April', 'done. Two new habits', 'done. Two new habits', 1, '"Tell me earlier the next time." This is all that Oksana said.')}</g>
        <g class="step-frame" data-caption="Step 7: the proof. A payment provider, tried out on the first two days, and told on the second.">${fr('a year later, day 2', 'three weeks, not one', 'three weeks, not one', 6, 'The date was moved before anybody had promised it. No drama at all.')}</g>`
    }],
    bigPicture: [
      'Why do they ask this? Not to catch you. Everybody who does something makes mistakes. They want to know three things. Do you **see** your own part? Do you **say** it in time, or do others have to find out? And does something **change** afterwards?',
      'So the failure is only the stage. The story is about what you did in the hours after it, and in the year after it. A person who can tell this calmly has more to offer than one to whom nothing has ever happened.',
      { figure: 'choose' },
      'With missed dates there is a comforting piece of research. In a study from 1994, 37 students were asked how long they would need for their final thesis. On average, they said 34 days. If everything went badly: 49. In fact it took 56 days. So even the pessimistic guess was too short. It happens to all of us, and this is why it needs a **habit** and not a good intention.'
    ],
    stepsIntro: [
      'First find the right story, then dig for its core, and only then work on the sentences.'
    ],
    steps: [
      {
        title: 'take a real one, of the right size',
        body: [
          'It must have cost something, and you must have had a part in it. "I am too much of a perfectionist" has been heard so often that it closes the ears. Career advisers at universities warn about it by name.',
          'It should be **over**. If your voice still shakes, take another one. This is an interview and not a therapy, and you do not owe anybody your deepest wound.',
          'Three kinds do not belong here: something dishonest, something that violates the secrets of your company, and a mistake in exactly the thing that this position is about, if it was last month. Everything else is possible. Prepare **two**: one about a date, and one about a mistake that users saw.'
        ]
      },
      {
        title: 'put the failure into the first sentence',
        body: [
          '"I once promised a date that I could not keep. We missed it by sixteen days, and it was my estimate." With that it is out. The listener relaxes, because they do not have to wait for it any more. And you do too.',
          'If you begin with the circumstances instead, each sentence sounds like preparation for an excuse. "So, it was a difficult time, there had been a reorganisation…"',
          { figure: 'arc' }
        ]
      },
      {
        title: 'name your part, without a "but"',
        body: [
          { figure: 'tone' },
          'Often others had a share in it. The documentation of the avalanche service was old. That is true, and Jorun still says nothing about it, because Jorun could have found out in one hour. If somebody **asks** about it, there is one calm sentence.',
          'Listen for the small words: "to be fair", "actually", "unfortunately", "we". "Mistakes were made" has nobody in it. Say "I estimated it without having tried it".',
          'And do not go to the other side. "I was so stupid" makes the listener feel uncomfortable. They have to console you, and there is no time for that. Say it once, in a normal voice.'
        ]
      },
      {
        title: 'dig until you reach a habit',
        body: [
          { figure: 'why' },
          'The first answer to "why?" is mostly too general: "bad communication", "too little time". Ask further. In our case, two causes lie at the bottom, and they are different. One is about work: an estimate without a try. The other one is about courage: nine days of silence.',
          'Tell the second one. Hardly anybody does this, and it is the most believable sentence in the whole story. "I saw it, and I thought I could catch up. I told nobody for nine days."',
          { figure: 'late' }
        ]
      },
      {
        title: 'show what you did on that day',
        body: [
          'Three things count. You told it **yourself**, before others found it. You brought **ways out**, and not only the bad news. And you helped the people who had to bear it: Jorun called the guides in person.',
          'The message below shows how short it can be. What is wrong, that it was my fault, what works, what is missing, two ways, my recommendation, and until when I need an answer. No sentence about how bad I feel.',
          'If your story is about a mistake in a running system, it is the same: first stop the damage, then tell people, and only then look for the cause.'
        ]
      },
      {
        title: 'say what it cost',
        body: [
          'Many people leave it out, or say "but in the end everything was fine". Then it was no failure. Give one number: sixteen days, 140 phone calls. It is short, and it shows that you looked at it afterwards.',
          'The cost for **people** is stronger than the cost in money. The guides had to do for two weeks what Jorun had promised to spare them. Who has seen this will remember it at the next estimate.'
        ]
      },
      {
        title: 'end with a proof, and not with a resolution',
        body: [
          { stepper: 'days' },
          '"I have learnt that communication is important" is a resolution. Nobody can check it. A habit has a **when** and a **what**: "I try out the part that I know least in the first two days, before I name a date." "If I lose more than two days, I say so on the same day."',
          'Then the proof: a later case in which it helped. "A year later, with a payment provider, I found on the second day that it would take three weeks and not one." This turns a sad story into a good one, without your having to say so.',
          'There has not been a later case yet? Then say what you have changed, and since when. Do not invent one.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The same question in other clothes' },
      { table: { title: 'What they ask, and what you stress', head: ['The question', 'What it is about', 'Your weight'], rows: [['"Tell me about a missed deadline."', 'when did you say it?', 'the first sign, and the talk'], ['"A mistake that users saw?"', 'how quickly was it repaired?', 'stopping it, then the check that catches it'], ['"Feedback that hurt?"', 'can you hear something?', 'what you thought at first, and what later'], ['"A project that failed?"', 'when does one stop?', 'the sign that you overlooked'], ['"What is your weakness?"', 'do you know yourself?', 'one real one, and what you do about it'], ['"What would your last boss say?"', 'is it honest?', 'what the boss really said']] } },
      { callout: { kind: 'staff', paras: ['Some people prepare a failure that is really the fault of another team, wrapped in "I should have asked earlier". Interviewers hear this at once. Test: take away all other people from your story. Is there still a mistake left? If not, look for another one.'] } }
    ],
    staffIntro: 'The more responsibility you have, the less it is about your own slip, and the more about what you had arranged so that such things come to light.',
    staffPoints: [
      { title: 'Tell a failure of judgement', body: [
        'At the beginning, "I overlooked something" is a good story. Later on, people want to hear about a **decision** that was wrong: the wrong thing built for half a year, the wrong person put on it, a warning not taken seriously. Say what you knew then, what you could have known, and why you decided like that anyway. "With the same information I would decide in the same way today" is also possible, if you can explain it. Then it was bad luck, and you say so.'
      ] },
      { title: 'Make it easy for others to tell you', body: [
        'If somebody in your group is silent for nine days, it is seldom only their mistake. How did you react the last time somebody brought bad news? A good story at this level is: "Someone was silent, and I found out that it was because of me. Since then I ask in each talk: what are you worried about? And when somebody names something, I say thank you first." This is a system, and not a character trait.'
      ] },
      { title: 'Give a range, and say what it depends on', body: [
        'The students in the study became better when they looked at how long earlier work had **really** taken. The same works for teams. Take the last five similar things, and write down the estimate and the real time. If it was always half as much again, plan with that. And name dates with their condition: "Mid April, if the avalanche service answers as described. I will know on Tuesday." So a change is no broken promise.'
      ] },
      { title: 'Protect the team in your story', body: [
        'If you led it, you say "I" for the mistake and "we" for the repair. Name nobody who can be recognised. And do not tell anything that the public does not know, for example a security hole or the loss of a customer. "There was an incident, I may not say which, but I can tell you about my part in it" is acceptable everywhere. Whoever tells on others here will do it again at the next place.'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[THE FAILURE, FIRST]
"I once promised a date that I could not keep. We missed it by
sixteen days, and it was my estimate."

[WHAT WAS AT STAKE]
"I worked for a company that runs guided walks on a glacier. The new
booking page had to be ready on 1 April, when the season begins. I
had estimated six weeks for it, and everybody planned with that."

[WHAT I DID WRONG]
"The page had to ask the system of the avalanche service whether a
walk may start. I had never tried that system. I had only read
its documentation, and I wrote down three days. That was the first
mistake. The second one was worse. On 3 March I saw that the
answers looked quite different from what I had read. I thought I
could catch up, and I told nobody for nine days."

[WHAT I DID THEN]
"On 12 March I went to Oksana, who led the season. I said: we will
not make it, this is my mistake, and here are two ways. Either
everything comes two weeks later, or we start on time without the
avalanche check, and the guides do it by phone as before. Oksana took
the second one. I called the four guides myself."

[WHAT IT COST]
"The avalanche check came sixteen days late. In this time the guides
made about 140 phone calls that I had promised to spare them."

[WHAT IS DIFFERENT SINCE THEN]
"Two things. I try out the part that I know least in the first two
days, before I name a date. And I have a rule: if I lose more than
two days, I say so on the same day. A year later, with a payment
provider, I found on the second day that it would take three weeks
and not one. We moved the date before anybody had promised it."`,
        notes: [
          '290 words, about two minutes at 140 words a minute. The headings are not spoken.',
          'Count the excuses: there are none. The old documentation does not occur.',
          'The strongest sentence: "I told nobody for nine days."'
        ] },
      { label: 'weak.txt: how it often sounds (invented)', lang: 'text',
        code: `"My biggest failure? Probably that I am too much of a
perfectionist. Once we missed a deadline, but to be fair, the
requirements were not clear and the backend team delivered late.
I had actually warned them. In the end we worked a few weekends and
everything was fine. So I learnt that communication is important."`,
        notes: [
          'A strength that is dressed up as a weakness, and two others who are to blame.',
          '"Everything was fine" and "communication is important": no cost, and no change.'
        ] },
      { label: 'message.txt: what Jorun wrote on 12 March (invented)', lang: 'text',
        code: `To: Oksana     12 March, 9:10

The booking page will not be complete on 1 April. That is my
mistake: I estimated the connection to the avalanche service without
having tried it. I have known for nine days that it is tight, and I
should have told you then.

What works      booking, payment, vouchers, the mails
What is missing the automatic avalanche check, 10 to 15 more days

Two ways
A  everything on 15 April. We lose two weeks of online booking.
B  start on 1 April without the check. The guides go on
   checking by phone, about 9 calls a day, until mid April.

I would take B. I need your answer by tomorrow noon, then I will
call the guides myself. Do you have ten minutes today at 11?`,
        notes: [
          'Such a message also helps you in real life, not only in the interview.',
          'The apology is one sentence. All the rest helps Oksana to decide.'
        ] },
      { label: 'card.txt: for practising (invented)', lang: 'text',
        code: `FAILURE     my estimate, 16 days late
STAKES      start of the season, 1 April, all planned with it
MISTAKES    1 never tried the avalanche system  2 silent for 9 days
THEN        12 March, Oksana, two ways, called the guides myself
COST        140 phone calls
SINCE THEN  unknown part first, two days / more than 2 days lost:
            say so the same day / proof: payment provider

IF ASKED
Why did you wait nine days?    I was ashamed, and I hoped.
What did Oksana say?           "Tell me earlier the next time."
Who else had a share in it?    The documentation was old. But I
                               could have found out in one hour.
Did it happen again?           Once I was late by four days. All
                               knew it on the first of them.`,
        notes: [
          'The lower half is more important than the upper one. These questions come.',
          '"I was ashamed, and I hoped." An honest reason needs no decoration.'
        ] }
    ],
    demos: [
      {
        title: 'Is there an excuse in it?',
        intro: 'Paste your story, or load one of the two examples. The demo looks for words that often weaken it. Nothing is stored or sent.',
        markup: `<div class="demo-controls"><button type="button" class="ex-bad">Load the weak one</button><button type="button" class="ex-good">Load the good one</button></div>
          <div class="demo-stage"><label class="ex-label">Your story <textarea class="ex-text" rows="7"></textarea></label><ul class="ex-list"></ul></div><p class="demo-readout ex-read" aria-live="polite"></p>`,
        css: '.ex-label{display:block}.ex-text{display:block;width:100%;box-sizing:border-box;margin-top:4px}.ex-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px}.ex-list li{border-left:4px solid #fbbf24;padding-left:10px}.ex-list li.ex-ok{border-color:#34d399}:root[data-theme="light"] .ex-list li{border-color:#b45309}:root[data-theme="light"] .ex-list li.ex-ok{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), BAD = 'My biggest failure? Probably that I am too much of a perfectionist. Once we missed a deadline, but to be fair, the requirements were not clear and the backend team delivered late. In the end everything was fine. So I learnt that communication is important.', GOOD = 'I once promised a date that I could not keep. We missed it by sixteen days, and it was my estimate. I saw it early in March, and I told nobody for nine days. That was my mistake. Then I went to Oksana with two ways. It cost the guides 140 phone calls. Since then I try out the unknown part in the first two days, before I name a date. A year later this helped with a payment provider.';
          const LOOK = [[/\b(to be fair|actually|unfortunately|in my defen[cs]e|not really my)\b/gi, 'sounds like defending'], [/\b(perfectionist|work too hard|care too much|too thorough)\b/gi, 'a strength in disguise'], [/\b(other|backend|design|qa|product) team\b|\bthey (delivered|did not|didn.t|failed)\b|\bmy (boss|manager) (did|should)/gi, 'points at others'], [/\bmistakes were made\b|\bit (was|got) (missed|overlooked|forgotten)\b/gi, 'nobody did it'], [/\beverything (was|turned out|went) (fine|well|ok|okay)\b|\bno harm\b/gi, 'then what did it cost?'], [/\b(stupid|idiot|terrible|catastrophe|awful|ashamed of myself)\b/gi, 'tears yourself down'], [/\bcommunication is (important|key)\b|\bI (have )?(learnt|learned) (to|that) (communicate|plan) better\b/gi, 'a resolution, not a habit']];
          const HAVE = [['your own part', /\b(my (mistake|estimate|fault|decision|call)|I (promised|estimated|assumed|forgot|overlooked|told nobody|had not|did not))\b/i], ['a number', /\b(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|sixteen|twenty) (days?|weeks?|hours?|calls?|people|users|phone calls?|customers|orders|minutes)\b/i], ['a habit since then', /\b(since then|today I|now I|from then on|ever since)\b/i], ['a later proof', /\b(later|the next time|months after|since then it has)\b/i]];
          function check() {
            const t = $('.ex-text').value.trim(); if (!t) { G.put($('.ex-list')); G.put($('.ex-read'), 'No text yet.'); return; }
            const found = LOOK.flatMap(([re, why]) => [...new Set((t.match(re) || []).map(s => s.toLowerCase()))].map(s => [s, why])), have = HAVE.filter(([, re]) => re.test(t)), n = t.split(/\s+/).length;
            G.put($('.ex-list'), ...found.map(([s, why]) => G.el('li', {}, '"' + s + '": ' + why)), ...HAVE.map(([name, re]) => G.el('li', { class: re.test(t) ? 'ex-ok' : '' }, (re.test(t) ? 'found: ' : 'not found: ') + name)));
            G.put($('.ex-read'), n + ' words, about ' + Math.round(n / 140 * 60) + ' seconds. ' + (found.length ? found.length + (found.length === 1 ? ' place' : ' places') + ' to look at again. ' : 'No typical excuse found. ') + have.length + ' of ' + HAVE.length + ' important parts found.');
          }
          $('.ex-text').addEventListener('input', check); $('.ex-bad').addEventListener('click', () => { $('.ex-text').value = BAD; check(); }); $('.ex-good').addEventListener('click', () => { $('.ex-text').value = GOOD; check(); }); check();
        },
        read: 'It only searches for words. "Actually" can be quite harmless. Read your story aloud to somebody: this person hears the excuse at once.'
      },
      {
        title: 'What does each silent day cost?',
        intro: 'You notice that you will need more time. Choose when you say it, and see what is still possible.',
        markup: `<div class="demo-controls"><label>Days until the date, when you notice it <input type="range" class="si-left" min="5" max="40" value="29"></label><label>Days that are missing <input type="range" class="si-gap" min="2" max="20" value="10"></label><label>Silent days <input type="range" class="si-wait" min="0" max="30" value="9"></label></div>
          <div class="demo-stage"><ul class="si-ways"></ul></div><p class="demo-readout si-read" aria-live="polite"></p>`,
        css: '.si-ways{list-style:none;margin:0;padding:0;display:grid;gap:6px}.si-ways li{border:1px solid #34d399;border-radius:8px;padding:6px 10px}.si-ways li.si-gone{border:1px dashed #8791a7;text-decoration:line-through;opacity:.7}:root[data-theme="light"] .si-ways li{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => +$(s).value, WAYS = [['Move the date, before others plan with it', 21], ['Get a second person who still has to learn it', 15], ['Leave something out, chosen in peace', 10], ['Ask somebody who has done it before', 5], ['Leave something out, in a hurry', 2], ['Say that it will be late', 0]];
          function draw() {
            const left = v('.si-left'), gap = v('.si-gap'), wait = Math.min(v('.si-wait'), left), rest = left - wait; const open = WAYS.filter(w => rest >= w[1]).length, first = WAYS.filter(w => left >= w[1]).length;
            G.put($('.si-ways'), ...WAYS.map(([t, d]) => G.el('li', { class: rest >= d ? '' : 'si-gone' }, t + (d ? ' (needs about ' + d + ' days)' : ''))));
            G.put($('.si-read'), 'You say it ' + (wait ? 'after ' + wait + (wait === 1 ? ' day' : ' days') : 'on the same day') + ', ' + rest + ' days before the date, with ' + gap + ' days missing. ' + open + ' of ' + first + ' ways are left. ' + (wait === 0 ? 'This is the cheapest moment.' : rest === 0 ? 'Now it is no longer news, it is a surprise.' : open < first ? 'The silence has cost ' + (first - open) + '.' : 'Nothing is lost yet. Say it today.'));
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('input', draw)); draw();
        },
        read: 'The numbers of days are only a rough picture. But the direction is always the same: ways disappear, and none comes back.'
      }
    ],
    mistakes: [
      { wrong: '"My failure is that I am a perfectionist."', right: 'A real failure, with a cost.' },
      { wrong: 'One minute about the circumstances.', right: 'The failure in the first sentence.' },
      { wrong: '"To be fair, the other team…"', right: 'Your own part. The others only if somebody asks.' },
      { wrong: '"In the end, everything was fine."', right: 'Say what it cost, with a number.' },
      { wrong: '"I was so stupid."', right: 'Say it once, calmly, and go on to what you did.' },
      { wrong: '"I learnt that communication is important."', right: 'A habit with a when and a what, and the case in which it helped.' },
      { wrong: 'Leave out that you were silent for a long time.', right: 'Tell it. It is the most believable sentence.' }
    ],
    say: [
      'I say the failure in the first sentence, and that my estimate was the reason for it.',
      'Then my part: I had not tried out the most uncertain piece, and when I noticed it, I was silent for nine days.',
      'I went there myself, with two ways and a recommendation, and I called the people who had to bear it.',
      'Since then I try the unknown part first, and I tell it on the same day when I lose more than two days. A year later, this worked.'
    ],
    follow: [
      ['What if my failure was much more serious, for example lost data?', 'It can be told if you have learnt from it and it is over. Say plainly how large it was, and do not make it smaller: "For six hours, 300 people had no access to their bookings." Then the order: what you did first, whom you informed, what you could save. Most of the time should go to what now prevents it: a backup that is really tried out each month, a second person for dangerous commands. Do not name customers. If it is in the news or before a court, take something else.'],
      ['The interviewer digs: "But was it not really the fault of the others?" What do I say?', 'Sometimes this is a trap, sometimes honest. Name the facts in one sentence, and then come back: "The documentation was old, that is true. But I could have found out in an hour, and I did not try." You may be fair to yourself. You do not have to take on what was not yours. What is watched for is whether you become louder or bitter when you talk about others.'],
      ['I honestly cannot think of a failure. What now?', 'Look in three places. In your messages: when did you write "sorry"? In your calendar: which date was moved? And with a colleague: "What did I make harder for you last year?" If you have only just started, take something from your studies or a club: the group work in which you took on too much, the event to which only five people came. "I have never failed" means for the listener: does not notice it, or does not say it.'],
      ['How do I talk about a missed date if the date was unrealistic from the start?', 'Then your part is mostly the yes. "I had doubts on the first day, and I said them only to a colleague, and not to the person who had set the date." This is a good story, because it is so common. Say what you do today: you say the doubt on the same day, with a range and with what could be left out. The guide on pushing back deals with this. "The date was nonsense" alone is a complaint and not a story.'],
      ['Should I say that I was unwell or that there were private reasons?', 'You do not have to, and nobody may demand it. "I was working with less strength than usual at that time, and I should have said so earlier" is enough, if you want to mention it at all. Then the story is about saying something in time, and not about your health. If the private part is the real core, take another story. You decide how much of yourself you show.']
    ],
    quiz: [
      ['What belongs into the first sentence?', 'The failure itself, and that it was yours.'],
      ['Which failure is better: too thorough, or an estimate that was sixteen days off?', 'The estimate. It is real, it cost something, and it is over.'],
      ['The documentation was really old. Do you mention it?', 'Only when somebody asks, in one sentence.'],
      ['What was the more expensive mistake of Jorun?', 'The nine silent days. The number of ways fell from six to two.'],
      ['What belongs into the message to Oksana, besides the bad news?', 'What works, two ways, a recommendation, and until when an answer is needed.'],
      ['Turn "I will communicate better" into a habit.', 'For example: "If I lose more than two days, I say so on the same day."'],
      ['How do you prove that you have really learnt it?', 'With a later case in which the new habit helped.']
    ],
    takeaways: [
      'Real, of the right size, and over.',
      'The failure comes first.',
      'Your part, without a "but".',
      'Say how long you were silent.',
      'Ways out, not only bad news.',
      'What did it cost, and whom?',
      'A habit, not a resolution.',
      'The proof is the end.'
    ],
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
    portal: {
      good: [
        'Real, cost something, over; not a disguised strength, nothing dishonest or confidential. Failure and "my mistake" in sentence one, no "but". About equal time for the mistake, the repair and the change. Say how long you stayed silent.',
        'On the day: tell it yourself, bring two ways and a recommendation, look after those who bear it. Name the cost with a number. End with a habit (when + what) and a later case in which it worked. Know your answer to "why did you wait?" and "whose fault was it really?".'
      ],
      code: { lang: 'text', tags: ['behavioural', 'communication'], src: "THE STORY (2 minutes, about 280 words)\nFIRST SENTENCE  what failed, by how much, \"and it was my ...\"\nAT STAKE        who counted on it\nMY PART         what I did or did not do; how long I said nothing\nTHEN            told whom, which ways, who was helped\nCOST            one number, for people\nSINCE THEN      \"I do <what>, <when>.\"  + the later case\n\nTHE MESSAGE WHEN IT HAPPENS (send it on the same day)\n<X> will not be ready on <date>. That is my mistake: <one reason>.\nWorks: ...    Missing: ..., <range> more days\nA) ... costs ...     B) ... costs ...\nI would take <A/B>. I need your answer by <day, hour>.\n\nWORDS TO CROSS OUT\nto be fair, actually, unfortunately, mistakes were made, everything was fine, perfectionist, so stupid" }
    }
  });
})();
