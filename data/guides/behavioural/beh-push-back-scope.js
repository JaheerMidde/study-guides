(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the six things as boxes (0 open, 1 in, 2 out), who says what, the chance.
  const NAMES = ['price list', 'whole box', 'card', 'own mix', 'wished day', 'monthly box'];
  const fr = (when, state, who, says, chance, note) => `${T(12, 22, when, 'd-warn')}${NAMES.map((n, i) => B(12 + i * 117, 36, 110, 36, [gr, ok, no][state[i]], [n, 'd-small'])).join('')}${T(12, 108, who, S)}${B(80, 88, 628, 32, bl, [says, 'd-small'])}${T(12, 148, 'in time', S)}${chance === null ? T(80, 148, 'nobody knows', 'd-small') : B(80, 132, Math.max(44, chance * 6.28), 24, chance > 80 ? ok : chance > 40 ? ye : bad, [chance + ' %', 'd-small'])}${T(12, 184, note)}`;

  registerGuide('beh-push-back-scope', {
    schema: 2,
    id: 'beh-push-back-scope', track: 'behavioural', order: 9, level: 'Medium',
    title: 'Push back on scope or an unrealistic deadline',
    concepts: ['communication', 'planning', 'stakeholders'],
    verified: '2026-12-26',
    goal: 'In the middle of January, Paloma, who runs a chocolate shop, comes with a list: six new things for the website, all of them by Valentine’s Day. Idris, an invented developer, has twenty working days and a bad feeling. By the end of this guide you will be able to turn such a feeling into a sheet with two ways, say no so that it sounds like help, stay calm when the other person insists, and tell all of it in an interview in about two minutes. And you will have a small program that says how certain a date really is.',
    question: ['Tell me about a time you pushed back on scope or on an unrealistic deadline.'],
    ask: [
      'How did you know that it was **too much**?',
      'How did you explain it to somebody who does not write **code**?',
      'Which **choice** did you offer?',
      'What happened when they still **disagreed**?'
    ],
    plain: 'The most important thing is finished on the day on which it is needed. Nobody has worked through the nights, and nobody is surprised.',
    expects: [
      'That you asked first what the date is **for**.',
      'That you had numbers, with a range, and not only a feeling.',
      'That you offered **two ways**, and said which one you would take.',
      'That you said it **early**, and not a week before.',
      'That the other person does not look foolish in your story.',
      'That you kept to what you had promised.'
    ],
    words: [
      ['Scope', 'All that belongs to it. What one can add and take away.'],
      ['Push back', 'To contradict in a friendly way, with a reason and a proposal.'],
      ['Stakeholder', 'Somebody for whom something depends on the result.'],
      ['Estimate', 'A guess with a reason. Not a promise.'],
      ['Commitment', 'What you promise. It may be smaller than what is possible.'],
      ['Range', 'Two numbers in place of one: from, to.'],
      ['Best, usual, worst', 'Three guesses for each part. They show where it is uncertain.'],
      ['Confidence', 'How sure you are, for example 9 of 10.'],
      ['Must, should, could', 'What is needed, what helps, what would be nice.'],
      ['Core', 'What the day is not worth anything without.'],
      ['Fixed date', 'A day that cannot be moved, such as Valentine’s Day.'],
      ['Wished date', 'A day that somebody named because one has to name one.'],
      ['Scope creep', 'It becomes a little more each week, and nobody decides it.'],
      ['Swap', 'Something comes in, something else goes out.']
    ],
    prereqs: [
      ['star', 'the shape of a story'],
      ['staff-estimating-roadmapping', 'how one estimates at all'],
      ['beh-failed-missed-deadline', 'what happens when one says yes too quickly']
    ],
    analogy: {
      title: 'the suitcase',
      paras: [
        'Somebody is standing in front of an open suitcase, with two piles next to it that would never fit in. One helper says: "That will not work", and goes away. Another one sits on the lid until the zip breaks, somewhere at the airport. The third one asks: "Where are you going, and **what for**?" To a wedding, for two days. Then it is suddenly simple. The dress, the shoes, the present. The diving mask can come along next time.',
        'And if the traveller says "But I want the diving mask!", then the third helper does not say no. The helper holds up the mask and the shoes, and asks: "This one, or these?" The suitcase has the size that it has. **What** goes into it is decided by the person who is travelling.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 214', title: 'Adding up the best cases',
        desc: 'Six bars from the best to the worst case, with a mark for the usual one. Price list 2, 3, 6. Whole box 3, 5, 10. Card 2, 4, 9. Own mix 4, 7, 15. Wished day 4, 8, 20. Monthly box 5, 8, 18. Best cases together 20 days, usual ones 35.',
        caption: 'The best cases add up to exactly **20** days. This is how such dates come into being: everybody thinks of a good week.',
        svg: `${[['price list', 2, 3, 6], ['whole box', 3, 5, 10], ['greeting card', 2, 4, 9], ['own mix', 4, 7, 15], ['wished day', 4, 8, 20], ['monthly box', 5, 8, 18]].map(([n, a, b, c], i) => `${T(12, 32 + i * 27, n, 'd-small')}<rect class="${i < 3 ? ok : ye}" x="${130 + a * 26}" y="${18 + i * 27}" width="${(c - a) * 26}" height="18" rx="6"/><path class="d-line" d="M${130 + b * 26} ${14 + i * 27} v26"/>${T(130 + c * 26 + 8, 32 + i * 27, `${a} · ${b} · ${c}`, S)}`).join('')}${T(12, 204, 'best 20 days, usual 35 days, free 20 days', 'd-warn')}`
      },
      {
        id: 'chance', viewBox: '0 0 720 212', title: 'How likely is it by the date?',
        desc: 'Five bars. Three parts: 99 percent. Price list, box and own mix: 72 percent. Four parts: 15 percent. All six with two people: 6 percent. All six alone: 0 percent.',
        caption: 'Calculated with 20,000 rounds for each line. **One** more part, and it falls from 99 to 15.',
        svg: `${[['three parts', 99, ok], ['own mix instead of the card', 72, ye], ['four parts', 15, bad], ['all six, two people', 6, bad], ['all six, alone', 0, bad]].map(([n, p, f], i) => `${T(12, 34 + i * 40, n, 'd-small')}${B(230, 14 + i * 40, Math.max(8, p * 4), 30, f)}${T(230 + Math.max(8, p * 4) + 10, 34 + i * 40, p + ' %', 'd-small d-bold')}`).join('')}`
      },
      {
        id: 'sheet', viewBox: '0 0 720 230', title: 'Two ways on one sheet',
        desc: 'Two columns. Way A: ready on 12 February, price list, whole box, greeting card; 99 of 100. Way B: end of March, all six, nothing new for the 14th; 9 of 10. An arrow says: I would take A.',
        caption: 'Not "no", but "**which one**?" And a recommendation, so that the other person is not alone with it.',
        svg: `${B(12, 12, 336, 170, ok)}${T(180, 38, 'way A: 12 February', 'd-bold d-mid')}${['price list, whole box, greeting card', 'the other three later', 'sure: 99 of 100'].map((s, i) => T(180, 76 + i * 32, s, 'd-small d-mid')).join('')}${B(372, 12, 336, 170, gr)}${T(540, 38, 'way B: end of March', 'd-bold d-mid')}${['all six', 'nothing new for the 14th', 'sure: 9 of 10'].map((s, i) => T(540, 76 + i * 32, s, 'd-small d-mid')).join('')}${T(12, 214, '"I would take A. It holds what the day is for."', 'd-warn')}`
      },
      {
        id: 'levers', viewBox: '0 0 720 200', title: 'What can be turned at all?',
        desc: 'Four levers. What is in it: turns easily. The date: sometimes, ask what it is for. More people: seldom helps in the last weeks. Less care: turns seemingly easily, and strikes back.',
        caption: 'The fourth lever is always offered by **silence**: whoever says nothing pays with nights and with mistakes.',
        svg: `${[['what is in it', 'turns easily', ok], ['the date', 'ask what it is for', ye], ['more people', 'seldom helps late', ye], ['less care', 'strikes back', bad]].map(([a, b, f], i) => `${B(12 + i * 176, 60, 166, 70, f, [a, 'd-bold'], [b, 'd-small'])}<path class="d-line" d="M${95 + i * 176} 60 L${95 + i * 176 + [36, 20, 12, 36][i]} 26"/><circle class="${f}" cx="${95 + i * 176 + [36, 20, 12, 36][i]}" cy="26" r="8"/>`).join('')}${T(12, 172, 'Begin at the left. Most talks jump to the third one, and end with the fourth.', 'd-dim')}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'The no is a quarter of the story',
        desc: 'A bar divided by the words of the example: headline 30, situation 38, what I asked first 54, how I said no 74, where we disagreed 53, result 38, today 13. Together 300 words, about two minutes and ten seconds.',
        caption: 'The **question** before the no is nearly as long as the no. This is what makes the difference.',
        svg: `${[['headline', 30, gr], ['situation', 38, gr], ['asked first', 54, ok], ['the no', 74, bl], ['disagreed', 53, ye], ['result', 38, ok], ['', 13, gr]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.27; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + (t ? T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid') : ''), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '300 words, about two minutes and ten seconds', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'days', viewBox: '0 0 720 198', title: 'From the list to the 14th',
      desc: 'Seven frames. Six boxes for the six things, open, in or out, a sentence, and a bar for the chance of being in time. It begins with six open boxes and an unknown chance, then the calculation says 0 percent, three stay in with 99, a fourth would make it 15, and the end shows what came of the rest.',
      svg: `<g class="step-frame" data-caption="Step 1: the list, and a bad feeling. Idris does not say yes, and does not say no.">${fr('Thursday, 14 January', [0, 0, 0, 0, 0, 0], 'Paloma', '"All of it by Valentine’s Day!"', null, '"May I have one day to calculate it?" This is always allowed.')}</g>
        <g class="step-frame" data-caption="Step 2: the first question is not about the list, but about the day.">${fr('two minutes later', [0, 0, 0, 0, 0, 0], 'Idris', '"What happens on that day?"', null, 'Finished boxes, a few words, there in time. Suddenly there is a core.')}</g>
        <g class="step-frame" data-caption="Step 3: three numbers for each part, and a calculation. Not a single round of 20,000 made it.">${fr('Friday', [0, 0, 0, 0, 0, 0], 'Idris', '"As usual, it would be 35 days. We have 20."', 0, 'Now it is no longer a feeling. And it is not about hard work.')}</g>
        <g class="step-frame" data-caption="Step 4: one sheet with two ways, and a recommendation.">${fr('Friday afternoon', [1, 1, 1, 2, 2, 2], 'Idris', '"These three for certain, or all of them in March. I would take the three."', 99, 'What is missing has not vanished. It has a place and a time.')}</g>
        <g class="step-frame" data-caption="Step 5: Paloma insists on the own mix. Idris calculates it, and does not argue.">${fr('the same talk', [1, 1, 1, 0, 2, 2], 'Paloma', '"But the competition has the own mix!"', 15, 'As a fourth thing: 1 in 7. In place of the card: 7 in 10. Paloma decides.')}</g>
        <g class="step-frame" data-caption="Step 6: ready on the 9th. The three days are for trying it out, and not for another wish.">${fr('Tuesday, 9 February', [1, 1, 1, 2, 2, 2], 'Paloma', '"Then we could quickly add…"', 99, 'A friendly no again: "After the 14th, gladly."')}</g>
        <g class="step-frame" data-caption="Step 7: the promise about later is kept. And one wish has died a natural death.">${fr('March', [1, 1, 1, 1, 0, 2], 'Idris', '"The own mix is there. And the monthly box?" "Which one?"', 100, 'Without the talk, eight days would have gone into it.')}</g>`
    }],
    bigPicture: [
      'Somebody comes with too many wishes and too little time. This happens everywhere, and mostly there is no ill will behind it. The other person does not know how long things take. How should they? So the question in the interview is not "can you say no?", but "can you **help** somebody to choose?"',
      { figure: 'levers' },
      'There are two ways to fail at it. The one says yes, works at the weekends, delivers something half-finished, and is bitter. The other says "impossible", and is not asked the next time. In between lies a sheet of paper with two columns.',
      'The most important thing about it is the **when**. In the first week, a no is planning. In the last one, it is a breach of trust, even if it is the same sentence.'
    ],
    stepsIntro: [
      'First ask, then calculate, then lay two ways on the table. And then keep it up, when the wishes come back.'
    ],
    steps: [
      {
        title: 'ask what the date is for',
        body: [
          'There are **fixed** dates, which nobody can move: Valentine’s Day, a trade fair, a new law. And there are **wished** ones: "end of the quarter", because one has to write something. You find out which one it is with one question: "What happens on that day?" And with a second one: "What happens if we come a week later?"',
          'With a fixed date, you also hear what is **really** needed on it. In the example: a finished box, a few words, there in time. With this, the list of six has a core and an edge, without your having said a single no.',
          'With a wished date, the talk is often over after two minutes. "Then the week after is fine too."'
        ]
      },
      {
        title: 'turn the feeling into numbers',
        body: [
          { figure: 'three' },
          'Do not answer at once. "I will tell you tomorrow at ten" is a good sentence, and hardly anybody refuses it. Then cut the list into parts, and write **three** numbers for each: if all goes well, as usual, if it goes badly. The third one is unpleasant, and it is the most valuable. Where it is far away from the second, there is something that you do not know yet.',
          'Nobody expects exactness. "Twenty if everything goes well, thirty-five as usual" says enough. If you want to know it more exactly, let the program below play it through 20,000 times. It turns three numbers into a chance.',
          'And ask somebody else. Two people see more than one, and a number from two people sounds less like an excuse.'
        ]
      },
      {
        title: 'offer two ways, and recommend one',
        body: [
          { figure: 'sheet' },
          'A no without a way is a wall. Two ways are a door. Way A keeps the date and takes something out. Way B keeps everything and moves the date. For each: what is in it, what is **not** in it, and how sure you are.',
          'Then say which one you would take, and why, in the words of the other person. Not "because the architecture then stays clean", but "because it holds what the day is for".',
          'Two are enough. With five ways, nobody decides any more. And do not put a silly one next to the good one, just so that the good one shines. It will be noticed.'
        ]
      },
      {
        title: 'say it in words that everybody understands',
        body: [
          'Paloma knows about chocolate, and not about payment interfaces. So speak of what one can see: "People can order a finished box and write something with it. They can not put together their own yet." No percentages of test coverage, no names of libraries.',
          'A comparison from **their** world helps: "If somebody orders 400 pralines from you for tomorrow, you also ask which sorts they really need." But be careful that it does not sound like a lecture.',
          'And speak in "we". It is not your time against their wishes. There are twenty days, and both of you are looking at them from the same side.'
        ]
      },
      {
        title: 'stay calm when they insist',
        body: [
          { figure: 'chance' },
          'Paloma said: "But the competition has the own mix!" Three sentences help here. **Take it seriously**: "I understand that." **Calculate it**: "As a fourth thing, it falls to one in seven." **Offer the swap**: "In place of the card, it is seven in ten. Which one is more important to you?"',
          'With this, the decision is where it belongs. If Paloma had chosen the swap, that would have been all right too. You are responsible for the numbers being true, and they are responsible for what is more important.',
          'What if somebody says: "It must be possible, no matter how"? Then you say what "no matter how" costs, and to whom. "Then we leave out the trying, and I would not like to be the one who finds a mistake on the 13th." And if they still decide it like that, write it down in a friendly way, and do your best. The guide on disagreeing and committing goes on from there.'
        ]
      },
      {
        title: 'hold the line afterwards',
        body: [
          'After the yes, it goes on. "Could we just quickly…?" Each of these wishes is small, and together they are the seventh thing. So have one sentence ready: "Gladly. What do we take out for it?" Or: "After the 14th, gladly." Friendly, always the same, without a sigh.',
          'Write down all of the wishes, visible for everybody. A wish that is on a list does not have to be repeated. And some die there by themselves, like the monthly box.',
          'Then keep your own word. If way A was "for certain", it has to be there on the day. The next time you say no, people will believe you, because your **yes** was true.'
        ]
      },
      {
        title: 'tell it so that nobody loses face',
        body: [
          { figure: 'arc' },
          'Paloma is not foolish in this story. Paloma has a shop, knows that every third box is sold in this week, and wants to use it. If you tell it like that, the listener notices that you respect the people who give you work.',
          'The word "unrealistic" belongs to the question of the interviewer, and not into your answer. Say "six things in twenty days".',
          { stepper: 'days' },
          'And say what became of the part that was left out. "The own mix came in March, and nobody ever talked about the monthly box again." This is the strongest argument for smaller lists, without your having to make it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What they say, and what helps' },
      { table: { title: 'Six sentences that come nearly always', head: ['They say', 'You answer'], rows: [['"It is only a small button."', '"The button takes an hour. What should happen when somebody presses it?"'], ['"Take one more person."', '"Until that person knows their way around, we are on the 10th. It would help for March."'], ['"The others can do it too."', '"What exactly do they have? Perhaps we only need the part that people use."'], ['"Just give me a number."', '"Between 25 and 45 days. On Tuesday, I will be able to say it more exactly."'], ['"We have already promised it."', '"What exactly was promised, and to whom? Perhaps the core is enough for that."'], ['"Then work a little longer."', '"For three days, that is possible, if it is worth it. For four weeks, mistakes come out of it."']] } },
      { callout: { kind: 'staff', paras: ['Do not hide a reserve in your numbers in order to "win" afterwards. Whoever doubles each estimate is halved each time, and soon nobody knows what is true. Say the honest range, and say aloud how much air you need: "Three days for trying it out are in it, and I will not give them away."'] } }
    ],
    staffIntro: 'With more experience, you do not only fend off lists. You see to it that they come differently.',
    staffPoints: [
      { title: 'Be there before the list exists', body: [
        'If Paloma comes with six finished points, five talks have already taken place without you. Offer to be there earlier: "Tell me in the autumn what is important in February." Then you hear the problem, and not the solution. Often it turns out that there is a much simpler way. The best stories at this level have no quarrel in them, because it never got that far. Tell what you have arranged so that it does not come to it any more.'
      ] },
      { title: 'Speak for the people who have to do it', body: [
        'If you say yes to a date in a meeting, others pay for it. Before you promise something for a team, ask the team, even if it is embarrassing to say "I will let you know tomorrow". And if the pressure comes from above, do not simply pass it on. Your task is to turn "all of it, at once" into something with which people can begin in the morning. They notice very exactly whether you do that.'
      ] },
      { title: 'Say what a yes costs elsewhere', body: [
        'At this level, one is seldom asked about one list. There are three, from three departments, and each is reasonable. Lay them next to each other, with the same people behind them: "If we do this one by February, that one begins in April. Do you both know this?" Often you are the only person who sees both. To make the collision visible is not an attack. It is the work that nobody else does.'
      ] },
      { title: 'Fix the time, and let the content move', body: [
        'Some teams turn the question round. They do not ask how long something takes, but how much time it is **worth**. At Basecamp this is called "appetite": six weeks, and what does not fit in is cut out. And if it is not ready by then, it is stopped rather than extended, unless somebody decides otherwise on purpose. You do not have to take over all of this. But the question "how much is this worth to you?" often leads further than "how long does it take?"'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"A chocolate shop wanted six new things on its website by Valentine's
Day. We built three, on time, and one of the other three nobody has
ever asked for again."

[THE SITUATION]
"I was the only one for the website. In the middle of January, Paloma,
who runs the shop, came with a list: six things, twenty working days.
I had a bad feeling. But a feeling is no answer."

[WHAT I ASKED FIRST]
"So first I asked: 'What happens on that day?' Every third box of the
year is sold in the week before the 14th. People want to order a
finished box, write a few words with it, and it should arrive in
time. That was the core. Choosing your own mix would have been nice."

[HOW I SAID NO]
"I asked for one day. I wrote down three numbers for each part: if
all goes well, as usual, if it goes badly. Even if everything had gone
well, it would have been twenty days. As usual, thirty-five. I
showed Paloma both ways on one sheet: three things on the 12th of
February for certain, or all six at the end of March. I said that I
would take the first one, and why."

[WHERE WE DISAGREED]
"Paloma still wanted the own mix, because the competition has it. I
understood that, and calculated it again. As a fourth thing, the
chance falls from nearly certain to about one in seven. In place of
the card, it is about seven in ten. Paloma thought about it
overnight, and left it out."

[RESULT]
"We were ready on the 9th. In that week 640 boxes were ordered on the
website, more than half of them with a card. The own mix came in
March. Nobody ever talked about the monthly box again."

[WHAT I DO TODAY]
"I ask what a date is for before I look at the list."`,
        notes: [
          '300 words, about two minutes and ten seconds at 140 words a minute.',
          'The no is not in it as a word. There are two ways, and a decision by Paloma.',
          '"But a feeling is no answer" shows the turning point in one sentence.'
        ] },
      { label: 'weak.txt: the same January, told with bitterness (invented)', lang: 'text',
        code: `"The boss of the shop came with completely unrealistic demands, as
always. I said that it was impossible in that time. There was a long
discussion. In the end I worked at the weekends, and we got most of
it done somehow, but the quality suffered, exactly as I had said. The
lesson is that non-technical people have no idea of what we do."`,
        notes: [
          '"As always", "completely unrealistic", "have no idea": three times about people, and not once about the matter.',
          'What was the date for? The story does not know it.'
        ] },
      { label: 'sheet.txt: what lay on the table (invented)', lang: 'text',
        code: `WHAT THE DATE IS FOR
People order a finished box with a few words, and it arrives by
the 14th. Every third box of the year.

WAY A                               WAY B
ready on 12 February                ready at the end of March
+ price list                        + all six
+ order a whole box
+ greeting card
- own mix: March                    - nothing new for the 14th
- delivery on a wished day: later
- monthly box: we talk about it
  in April

how sure: 99 of 100                 how sure: about 9 of 10

I would take A. The day of delivery is not needed for the 14th: we
write "ordered by the 10th, there on the 13th".

IF THE OWN MIX HAS TO BE IN
as a fourth thing: about 1 in 7      instead of the card: about 7 in 10

Decision by tomorrow evening, please: Paloma.`,
        notes: [
          'One page, no technical word.',
          'The minus lines are as important as the plus lines. Otherwise somebody says on the 12th: "I thought that…"'
        ] },
      { label: 'forecast.mjs: from three numbers to a chance', lang: 'js',
        code: `// "Can we do it by 14 February?" An answer with a chance, and not with a feeling.
// Each part has three numbers of days: if all goes well, as usual, if it goes badly.
const PARTS = {
  'price list':            [2, 3, 6],
  'order for a whole box': [3, 5, 10],
  'greeting card':         [2, 4, 9],
  'choose your own mix':   [4, 7, 15],
  'delivery on a wished day': [4, 8, 20],
  'monthly box':           [5, 8, 18],
};
let seed = 11; const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647;     // the same "random" in each run

function days([best, usual, worst]) {                                                      // a triangle between best and worst
  const p = chance(), cut = (usual - best) / (worst - best);
  return p < cut ? best + Math.sqrt(p * (worst - best) * (usual - best)) : worst - Math.sqrt((1 - p) * (worst - best) * (worst - usual));
}

export function chanceFor(names, free, people = 1, rounds = 20_000) {                       // people: each more helps only to 80 percent
  const speed = 1 + (people - 1) * 0.8, ends = [];
  for (let i = 0; i < rounds; i++) ends.push(names.reduce((sum, name) => sum + days(PARTS[name]), 0) / speed);
  ends.sort((a, b) => a - b);
  return { 'in time': Math.round(ends.filter(d => d <= free).length / rounds * 100) + ' %', 'half of the cases': Math.ceil(ends[rounds / 2]), '9 of 10 cases': Math.ceil(ends[rounds * 0.9]) };
}

if (import.meta.main) {
  const all = Object.keys(PARTS), FREE = 20;                                                 // working days until the date
  console.table({
    'all six, one person': chanceFor(all, FREE), 'all six, two people': chanceFor(all, FREE, 2),
    'three parts, one person': chanceFor(all.slice(0, 3), FREE), 'four parts, one person': chanceFor(all.slice(0, 4), FREE),
  });
  console.log('sum of the best cases:', all.reduce((s, n) => s + PARTS[n][0], 0), 'days, sum of the usual ones:', all.reduce((s, n) => s + PARTS[n][1], 0));
}`,
        notes: [
          'Output with Node 24: all six alone 0 %, two people 6 %, three parts 99 %, four parts 15 %.',
          'It assumes that the parts have nothing to do with each other. In reality, a bad week often hits several of them, so the real chance is less good.'
        ] },
      { label: 'forecast.test.js: does it hold what the story says?', lang: 'js',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import { chanceFor } from './forecast.mjs';

const share = r => parseInt(r['in time'], 10);
const three = ['price list', 'order for a whole box', 'greeting card'], all = [...three, 'choose your own mix', 'delivery on a wished day', 'monthly box'];

test('three parts are nearly certain, six are nearly impossible', () => {
  expect(share(chanceFor(three, 20))).toBeGreaterThan(97); expect(share(chanceFor(all, 20))).toBeLessThan(2);
});
test('one more part turns certain into unlikely', () => expect(share(chanceFor(all.slice(0, 4), 20))).toBeLessThan(20));
test('a second person helps, but does not halve it', () => {
  const alone = chanceFor(all, 20)['half of the cases'], two = chanceFor(all, 20, 2)['half of the cases']; expect(two).toBeLessThan(alone); expect(two).toBeGreaterThan(alone / 2);
});`,
        notes: [
          'All 3 tests passed with Vitest 5.1.2 on Node 24.',
          'That a second person brings only 80 percent is an assumption. Late in a project, it is often less.'
        ] }
    ],
    demos: [
      {
        title: 'What goes into the suitcase?',
        intro: 'You have twenty working days. Tick what should be ready by Valentine’s Day.',
        markup: `<div class="demo-stage"><div class="sc-list"></div><div class="sc-bar" aria-hidden="true"><i></i></div></div><p class="demo-readout sc-read" aria-live="polite"></p>`,
        css: '.sc-list{display:grid;gap:5px}.sc-list label{display:grid;grid-template-columns:24px 1fr auto;gap:8px;align-items:center;border:1px solid #8791a7;border-radius:8px;padding:5px 10px}.sc-bar{height:16px;border:1px solid #8791a7;border-radius:8px;margin-top:10px;overflow:hidden}.sc-bar i{display:block;height:100%;background:#f87171}.sc-bar i.sc-mid{background:#fbbf24}.sc-bar i.sc-ok{background:#34d399}:root[data-theme="light"] .sc-bar i{background:#b91c1c}:root[data-theme="light"] .sc-bar i.sc-mid{background:#b45309}:root[data-theme="light"] .sc-bar i.sc-ok{background:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), P = [['Price list', 2, 3, 6, 1], ['Order a whole box', 3, 5, 10, 1], ['Greeting card', 2, 4, 9, 1], ['Choose your own mix', 4, 7, 15, 0], ['Delivery on a wished day', 4, 8, 20, 0], ['Monthly box', 5, 8, 18, 0]], on = new Set([0, 1, 2, 3, 4, 5]);
          function draw() {
            let seed = 11; const chance = () => (seed = seed * 48271 % 2147483647) / 2147483647, list = [...on].sort().map(i => P[i]), R = 3000; let good = 0;
            for (let r = 0; r < R; r++) { let sum = 0; for (const [, a, b, c] of list) { const p = chance(), cut = (b - a) / (c - a); sum += p < cut ? a + Math.sqrt(p * (c - a) * (b - a)) : c - Math.sqrt((1 - p) * (c - a) * (c - b)); } if (sum <= 20) good++; }
            const pct = Math.round(good / R * 100), bar = $('.sc-bar i'), core = P.every((p, i) => !p[4] || on.has(i)), sum = k => list.reduce((n, p) => n + p[k], 0);
            bar.style.width = pct + '%'; bar.className = pct >= 85 ? 'sc-ok' : pct >= 50 ? 'sc-mid' : '';
            G.put($('.sc-read'), !list.length ? 'An empty suitcase is light, but nobody travels with it.' : 'Best case ' + sum(1) + ' days, usual ' + sum(2) + ', worst ' + sum(3) + '. In time in about ' + pct + ' of 100 cases. ' + (core ? 'The core for the 14th is in it.' : 'But the core is missing: price list, whole box, greeting card.') + (pct >= 85 && core ? ' This is a sheet that you can put on the table.' : ''));
          }
          G.put($('.sc-list'), ...P.map(([n, a, b, c], i) => { const x = G.el('input', { type: 'checkbox' }); x.checked = true; x.addEventListener('change', () => { x.checked ? on.add(i) : on.delete(i); draw(); }); return G.el('label', {}, x, G.el('span', {}, n), G.el('small', {}, a + ' to ' + c + ' days')); })); draw();
        },
        read: 'Take away one after the other. The chance does not fall evenly, it tips over. This is why "only this one little thing" is so dangerous.'
      },
      {
        title: 'Build your sentence',
        intro: 'Fill in five fields. The demo makes something out of it that you can say or send.',
        markup: `<div class="demo-controls"><label>The day is for <input type="text" class="bs-for" value="finished boxes with a few words, there by the 14th" size="34"></label><label>Way A holds <input type="text" class="bs-in" value="price list, whole box, greeting card" size="34"></label><label>Not in it <input type="text" class="bs-out" value="own mix, wished day, monthly box" size="34"></label><label>All of it would be ready <input type="text" class="bs-late" value="at the end of March" size="20"></label><label>You need an answer by <input type="text" class="bs-by" value="tomorrow evening" size="20"></label></div>
          <div class="demo-stage"><blockquote class="bs-text"></blockquote></div><p class="demo-readout bs-read" aria-live="polite"></p>`,
        css: '.bs-text{margin:0;border-left:4px solid #60a5fa;padding:4px 0 4px 12px;display:grid;gap:6px}.bs-text p{margin:0}:root[data-theme="light"] .bs-text{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => $(s).value.trim();
          function draw() {
            const f = v('.bs-for'), a = v('.bs-in'), o = v('.bs-out'), l = v('.bs-late'), by = v('.bs-by'), missing = [[f, 'what the day is for'], [a, 'what is in it'], [o, 'what is not in it'], [l, 'when all of it would be ready'], [by, 'until when you need an answer']].filter(x => !x[0]).map(x => x[1]);
            G.put($('.bs-text'), G.el('p', {}, 'As I understand it, the day is for this: ' + (f || '…') + '.'), G.el('p', {}, 'Way A: ready on the day, with ' + (a || '…') + '. Not in it: ' + (o || '…') + '.'), G.el('p', {}, 'Way B: all of it, ready ' + (l || '…') + '.'), G.el('p', {}, 'I would take A, because it holds what the day is for. Which one shall we take? I need your answer by ' + (by || '…') + '.'));
            const text = f + a + o; G.put($('.bs-read'), missing.length ? 'Still missing: ' + missing.join(', ') + '.' : /\b(api|refactor|backend|frontend|deploy|sprint|schema|endpoint|component|migration)\w*\b/i.test(text) ? 'There is a technical word in it. Would Paloma understand it?' : 'Complete. Read it aloud once: does it sound like help?');
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('input', draw)); draw();
        },
        read: 'Leave "not in it" empty for once. This is the field that is forgotten most often, and that causes the most trouble later.'
      }
    ],
    mistakes: [
      { wrong: 'Say "impossible", and wait for what comes.', right: '"I will tell you tomorrow which two ways there are."' },
      { wrong: 'Say yes, and hope for a good week.', right: 'Best, usual, worst. And then say aloud which one you expect.' },
      { wrong: 'Speak about technology.', right: 'Speak about what people can do on that day.' },
      { wrong: 'Raise it a week before the date.', right: 'In the first days. Then it is still planning.' },
      { wrong: '"Non-technical people have no idea."', right: 'Say what the wish was good for. It mostly was.' },
      { wrong: 'After the agreement, slip in small wishes.', right: '"Gladly. What do we take out for it?"' },
      { wrong: 'Forget the part that was put off.', right: 'Keep the promise about later, and say what became of it.' }
    ],
    say: [
      'I first ask what happens on that day. With this I know what the core is, and whether the date is fixed.',
      'Then I give each part three numbers, and turn my feeling into something that one can show.',
      'I lay two ways next to each other, say what is not in them, and which one I would take.',
      'If somebody insists, I calculate the swap and leave the decision to them. And then I keep what I have promised.'
    ],
    follow: [
      ['What if your boss had simply said: "All six, that is an order"?', 'I would say once more, calmly, what I expect: "Then I expect that we will have three or four on the 12th, and nobody can choose which ones. May I at least decide the order?" The order is the most important thing. If I do the core first, the shop has what it needs on the 14th, whatever becomes of the rest. I would write a short message about it, so that nobody is surprised. And I would do it, because it is not dangerous, only unwise.'],
      ['How do you deal with somebody who halves every estimate?', 'I give no single numbers any more, but show the parts. "Which of these would you do in half of the time?" Then we talk about a thing and not about my courage. I also show how earlier estimates compare with the real days, with my own mistakes in it. If it was mostly right, the discussion soon stops. If I was really too careful, I learn something. What I do not do is double everything beforehand. Then the halving would be justified.'],
      ['Have you ever said no and been wrong?', 'Take a real case. For example: "I thought that a payment service would take three weeks, and advised against it. A colleague tried it out in two days. I had thought of the old way of doing it. Since then, before a large no, I try out the most uncertain part for half a day." This shows that you do not say no out of habit. An interviewer who asks this wants to know whether you can tell caution from convenience.'],
      ['And when the date is imposed by law or a contract?', 'Then the date is fixed, and the talk is only about the content. I ask exactly what is demanded, best in the original text, together with somebody who understands it. There is often less in it than people believe. Then the core comes first, long before the date, and somebody from the legal side looks at it early. And I do not say "it will be fine" if I see that it does not. With such dates, the bad news has to be at the top within a day.'],
      ['How would you act if the wish came from a customer, and not from inside the house?', 'In the same way, but with one difference: before I say anything about dates to the outside, I agree on it inside. The customer should hear one voice. Then I ask the customer the same question: "What do you have planned for that day?" Often they show me something that we already have. And I do not promise a customer something for later in order to make the no easier, unless it has really been decided.']
    ],
    quiz: [
      ['What is your first question when somebody brings a list with a date?', '"What happens on that day?"'],
      ['Which three numbers do you write for each part?', 'If all goes well, as usual, if it goes badly.'],
      ['The best cases add up to exactly the days that you have. What does this mean?', 'It would only work if nothing at all went wrong. As usual, it takes much longer.'],
      ['What belongs on the sheet that is easily forgotten?', 'What is not in it.'],
      ['Somebody insists on a fourth thing. What do you offer?', 'The swap, with the chance for both cases. The other person decides.'],
      ['Which sentence helps against small wishes in between?', '"Gladly. What do we take out for it?"'],
      ['Why should one keep the promise about later?', 'Because otherwise the next smaller list will not be believed any more.']
    ],
    takeaways: [
      'What is the day for?',
      'A feeling is no answer, three numbers are.',
      'Two ways, one recommendation.',
      'Say what is not in it.',
      'Calculate the swap, do not argue.',
      'Early it is planning, late it is a breach.',
      'Your yes makes your no believable.',
      'Nobody has to look foolish.'
    ],
    related: ['beh-failed-missed-deadline', 'staff-estimating-roadmapping', 'beh-disagree-and-commit', 'beh-quality-vs-speed', 'staff-tech-debt-business'],
    staff: [
      'Be there before the list exists.',
      'Ask the team before you promise something for it.',
      'Show two departments that their wishes collide.',
      'Ask how much it is worth, and not only how long it takes.'
    ],
    sources: [
      ['Basecamp: Shape Up, chapter 1', 'https://basecamp.com/shapeup/0.3-chapter-01'],
      ['Basecamp: Shape Up, glossary', 'https://basecamp.com/shapeup/4.5-appendix-06'],
      ['ClickUp: Three-point estimating', 'https://clickup.com/learn/topic/project-management/terms/three-point-estimating/'],
      ['The Digital Project Manager: Unrealistic deadlines', 'https://thedigitalprojectmanager.com/project-management/unrealistic-deadlines-project-completion/'],
      ['Wikipedia: Planning fallacy', 'https://en.wikipedia.org/wiki/Planning_fallacy'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method']
    ],
    portal: {
      good: [
        'Ask "what happens on that day?" first: it shows the core and whether the date is fixed. Ask for a day, cut the list, give best/usual/worst for each part, then lay out two ways (A: the date with less, B: everything later), each with what is NOT in it and how sure, plus a recommendation.',
        'If they insist, calculate the swap ("as a fourth 1 in 7, instead of the card 7 in 10") and let them decide. Afterwards: "Gladly, what do we take out for it?" Say it in week one, in their words, without making anyone look foolish, and tell what became of the part left out.'
      ],
      code: { lang: 'text', tags: ['communication', 'planning', 'behavioural'], src: "ON THE SPOT\n\"What happens on that day?\"   \"And if we came a week later?\"   \"I will tell you tomorrow at ten.\"\n\nPER PART           best | usual | worst   (days)\n\nTHE SHEET (one page, no technical words)\nWhat the day is for: ...\nWAY A  ready on <date>    + ...   - not in it: ...    sure: .. of 100\nWAY B  ready on <later>   + all of it                 sure: .. of 10\nI would take .., because it holds what the day is for.\nIf <X> has to be in: as an extra .. / instead of <Y> ..\nDecision by <when>: <name>\n\nAFTERWARDS\n\"Gladly. What do we take out for it?\"      \"After the <date>, gladly.\"\n\nTHE STORY  headline / list and days / what I asked first / two ways / where we disagreed / result + what became of the rest / today" }
    }
  });
})();
