(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: fourteen weeks as boxes, how far we are, what happens, and what follows from it.
  const fr = (now, end, what, line, c = 'f-blue', k = 'd-dim') => `${Array.from({ length: 17 }, (_, i) => `<rect class="${i < now ? 'f-green' : i < end ? c === 'f-red' ? 'f-orange' : 'f-yellow' : 'f-none d-dash'}" x="${14 + i * 40.9}" y="24" width="36" height="28" rx="4"/>${(i + 1) % 2 ? '' : T(32 + i * 40.9, 68, i + 1, S + ' d-mid')}`).join('')}<line class="d-line" x1="${14 + 14 * 40.9 - 2.5}" y1="14" x2="${14 + 14 * 40.9 - 2.5}" y2="74"/>${T(14 + 14 * 40.9 + 2, 16, '17 April', S)}${B(14, 84, 692, 44, c, [what, R])}${T(360, 158, line, k + ' d-small d-mid')}`;

  registerGuide('staff-estimating-roadmapping', {
    schema: 2,
    id: 'staff-estimating-roadmapping', track: 'staff', order: 5, level: 'Hard',
    title: 'Estimating, scoping and roadmapping ambiguous frontend projects',
    concepts: ['staff', 'planning', 'prioritization', 'communication'],
    verified: '2026-12-26',
    goal: 'The Winterbourne theatre wants people to be able to choose their seats online. Rafferty, who runs the house, meets Osbert in the corridor: "How long will that take?" Osbert thinks of the seating plan, the basket, the payment, and says: "Five, six weeks." Rafferty tells the board. From this moment on it is a promise, although it was only a thought. It became fourteen weeks. Nobody had been lazy. By the end of this guide you will be able to give an answer that others can plan with, to find the forgotten half beforehand, and to say early and calmly when it is not going to work.',
    question: ['You are asked for a date for a large project of which nobody knows exactly what is in it. How do you arrive at an answer, how do you plan the way there, and what do you do if it goes wrong?'],
    ask: [
      'What do you say in the **corridor**, if you do not know it yet?',
      'You add up the likely values of all parts. Why is the sum nearly **always too small**?',
      'What does nearly every plan for a web page **forget**?',
      'Halfway through you notice that the date will not hold. What do you say, and **when**?'
    ],
    plain: 'Somebody wants to know when something will be finished that has never been done before. How do you give an honest answer that is still useful?',
    expects: [
      'That you ask what the date is **for** before you name one.',
      'That you give a **range** with a probability, not a number.',
      'That you list the **hidden work**: errors, keyboard, telephone, rollout.',
      'That you try out the **most dangerous** part first.',
      'That bad news comes **early**, and with a choice.'
    ],
    words: [
      ['Estimate', 'What you believe. It changes when you know more.'],
      ['Promise', 'What others rely on. Also called commitment.'],
      ['Goal', 'What somebody wishes for. Says nothing about how long it takes.'],
      ['Range', 'Two numbers instead of one: "12 to 14 weeks".'],
      ['Assumption', 'What has to be true so that the estimate holds.'],
      ['Trial', 'Two days in which one looks at the most dangerous part. Also called spike.'],
      ['Thin slice', 'A small piece that goes through everything: page, server, payment, mail.'],
      ['Skeleton', 'The very first slice. Can do hardly anything, but is really on the server.'],
      ['Scope', 'What is in it and what is not.'],
      ['Pace', 'How much was really finished per week in the past.'],
      ['Planning fallacy', 'We think that we will be quicker than we were every time before.']
    ],
    prereqs: [['staff-rfc-design-doc', 'writing down a proposal before one builds'], ['beh-push-back-scope', 'how to say no to a part of it'], ['star', 'how to tell this as a story in an interview']],
    analogy: {
      title: 'the way to the station',
      paras: [
        'How long do you need to the station? "Twenty minutes." That is true on a good day, with green lights and the key in your pocket. If you have to catch the last train, do you leave twenty minutes before? No. You take thirty-five, because you know what can happen: the lift, the rain, the queue. You have never written this down, and yet you calculate with it.',
        'With software we say "twenty minutes" and tell somebody else, who then leaves twenty minutes before the train. The way out is not to always say "an hour", since nobody believes that for long. The way out is to say: "Mostly twenty, thirty-five to be on the safe side. What is it for?"'
      ]
    },
    figures: [
      {
        id: 'hills', viewBox: '0 0 720 230', title: 'Four parts, played through 20,000 times',
        desc: 'The distribution of the total for the four visible parts. The likely values add up to 27 days. Only 9 of 100 plays are finished by then. Half are finished after 32 days, 85 of 100 after 37.',
        caption: 'If a part goes well, it saves two days. If it goes badly, it costs ten. So the middle lies to the right of the sum.',
        svg: `${[['20', .1], ['22', 1.1], ['24', 4], ['26', 9.2], ['28', 14.2], ['30', 17.5], ['32', 17], ['34', 14.8], ['36', 10.3], ['38', 6.6], ['40', 3.3], ['42', 1.3], ['44', .5]].map(([n, v], i) => `<rect class="${+n < 26 ? 'f-green' : +n < 36 ? 'f-blue' : 'f-orange'}" x="${40 + i * 50}" y="${184 - v * 8}" width="46" height="${Math.max(1, v * 8)}"/>${T(63 + i * 50, 202, n, S + ' d-mid')}`).join('')}<line class="d-line d-dash" x1="217" y1="20" x2="217" y2="184"/>${T(211, 32, 'sum of the likely ones: 27', 'd-bad d-small d-end')}<line class="d-line d-dash" x1="465" y1="20" x2="465" y2="184"/>${T(473, 32, '85 of 100: 37', 'd-good d-small')}${T(360, 224, 'days', S + ' d-mid')}`
      },
      {
        id: 'forgotten', viewBox: '0 0 720 214', title: 'What the first plan left out',
        desc: 'Seen: seating plan 10, basket 6, payment 8, confirmation 3, together 27 days. Forgotten: loading, empty, error, sold out 5. Keyboard and screen reader 5. Telephone and Safari 4. Measuring, switches, rollout 4. Old bookings 3. Something from outside 5, in three of ten cases. Together 26 days.',
        caption: 'The likely values. The forgotten half is as large as the one everybody had thought of.',
        svg: `${T(14, 24, 'seen: 27 days', 'd-bold d-small')}${(() => { let x = 14; return [['Seating plan', 10], ['Basket', 6], ['Payment', 8], ['Mail', 3]].map(([n, d]) => { const w = d * 25.4; const r = B(x, 34, w - 4, 44, 'f-blue', [n, R], [d, S]); x += w; return r; }).join(''); })()}${T(14, 114, 'forgotten: 26 days', 'd-bold d-small')}${(() => { let x = 14; return [['errors,', 'sold out', 5], ['keyboard,', 'reader', 5], ['phone,', 'Safari', 4], ['rollout,', 'measuring', 4], ['old', 'bookings', 3], ['from', 'outside', 5]].map(([a, b, d]) => { const w = d * 26.6; const r = B(x, 124, w - 4, 62, 'f-orange', [a, R], [b, R], [d, S]); x += w; return r; }).join(''); })()}`
      },
      {
        id: 'narrow', viewBox: '0 0 720 178', title: 'What two days of trying out bring',
        desc: 'Before the trial: 53 to 67 days. After two days of trying out the seating plan and the payment: 51 to 62 days, including the two days.',
        caption: 'The range in which 70 of 100 plays lie. Two days are spent, and the safe number falls by five.',
        svg: `${[['before', 53.2, 66.8, 'f-yellow', '53', '67'], ['after the trial', 51.2, 61.9, 'f-green', '51', '62']].map(([n, a, b, c, ta, tb], i) => { const x = v => 150 + (v - 45) * 21; return `${T(14, 48 + i * 58, n, R)}<rect class="${c}" x="${x(a)}" y="${28 + i * 58}" width="${x(b) - x(a)}" height="32" rx="4"/>${T(x(a) - 8, 50 + i * 58, ta, 'd-bold d-small d-end')}${T(x(b) + 8, 50 + i * 58, tb, 'd-bold d-small')}`; }).join('')}<line class="d-line" x1="150" y1="140" x2="696" y2="140"/>${[45, 50, 55, 60, 65, 70].map(v => T(150 + (v - 45) * 21, 160, v, S + ' d-mid')).join('')}`
      },
      {
        id: 'slices', viewBox: '0 0 720 200', title: 'Layers or slices',
        desc: 'Left, in layers: first all pages, then all of the server, then the payment. In week 10 nothing works yet, and everything is put together at the end. Right, in slices: week 2, one seat can be bought. Week 5, all seats. Week 9, errors and telephone. Each time something is finished that can be used.',
        caption: 'If time runs out on the left, there is nothing. On the right, there is less than planned, but it works.',
        svg: `${T(14, 24, 'in layers', R)}${[['all pages', 'f-red'], ['all of the server', 'f-red'], ['payment', 'f-red']].map(([t, c], i) => B(14, 34 + i * 46, 320, 40, c, [t, R])).join('')}${T(174, 190, 'only works when everything is there', 'd-bad d-small d-mid')}${T(386, 24, 'in slices', R)}${[['one', 'seat'], ['all', 'seats'], ['errors,', 'phone'], ['old', 'ones']].map(([a, b], i) => B(386 + i * 81, 34, 76, 132, i < 2 ? 'f-green' : 'f-blue', [a, R], [b, R])).join('')}${T(546, 190, 'each one can be used', 'd-good d-small d-mid')}`
      },
      {
        id: 'all', viewBox: '0 0 720 176', title: 'Three teams, each of them fairly safe',
        desc: 'Page: 80 of 100. Payment: 80 of 100. Hall data: 80 of 100. All three on time: 51 of 100.',
        caption: '0.8 times 0.8 times 0.8. Each one says "very likely", and the whole is a coin toss.',
        svg: `${['the page', 'the payment', 'the hall data'].map((t, i) => `${B(14, 14 + i * 50, 200, 42, 'f-green', [t, R], ['80 of 100', S])}${A(`M214 ${35 + i * 50} L330 85`)}`).join('')}${B(334, 50, 372, 70, 'f-red', ['all three on time', 'd-bold d-small'], ['51 of 100', R])}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 172', title: 'The theatre, week by week',
      desc: 'Seven frames over 17 weeks, with a line at 17 April after week 14. Green is over, yellow is planned. 1: the answer. 2: trial. 3: skeleton. 4: trouble in week 5. 5: the choice. 6: open to a few. 7: finished.',
      svg: `<g class="step-frame" data-caption="Step 1, 9 January: Osbert takes two days for the answer. Not one number but a range, with what it rests on. The sale for the summer begins on 17 April.">${fr(0, 14, '12 to 14 weeks. 17 April is likely, not safe.', 'and now Rafferty knows what the 17 April depends on')}</g>
        <g class="step-frame" data-caption="Step 2, 13 January: two days of trying out the two parts that could go worst. The hall can be drawn. But the balcony has curved rows, and nobody had a plan of it.">${fr(1, 13, 'Trial: the hall and the payment', 'the plan of the balcony is ordered today, and not in week 6')}</g>
        <g class="step-frame" data-caption="Step 3, week 2: the skeleton. One single seat, a grey button, a real payment of one pound, a real mail. It is on the server, visible only to four people. All connections have been tried once.">${fr(2, 13, 'Buy one seat, from the page to the mail', 'ugly, and the most important day of the project', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4, 13 February: the hall took 20 days instead of 10. On top of that, the payment provider changes its interface. Osbert plays it through again: 17 April stands at 3 out of 100.">${fr(5, 17, 'Assumption 2 has fallen. 17 April: 3 out of 100.', 'nine weeks before the date, not one', 'f-red', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5, the same day: Rafferty gets one page with two ways and a recommendation. The provider's own payment page instead of ours. Plain, but finished in time. Rafferty decides, and it takes ten minutes.">${fr(5, 14, 'A: ready-made payment page, 97 out of 100. B: 8 May.', 'a decision instead of an excuse', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6, week 12: open to the friends of the theatre, 200 people. On the first evening two of them buy the same seat. That is what this week was for.">${fr(12, 14, '200 friends of the theatre, two in the same seat', 'found now, not on the first day of the sale', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 7, 17 April: the sale begins. Vouchers and season tickets are still on the list, as announced. Then they sit down for an hour and compare: what did we believe, what was it? The next answer gets better from this.">${fr(14, 14, 'On sale. The list of what is still to come is known.', 'believed: hall 10 days. It was 20. Written down.', 'f-green', 'd-good')}</g>`
    }],
    bigPicture: [
      'There are three things that sound the same. "The summer sale begins on 17 April" is a **goal**. "I believe it takes twelve to fourteen weeks" is an **estimate**. "It will be ready on 17 April" is a **promise**. In the corridor, Rafferty asked for an estimate, Osbert said a thought out loud, and the board heard a promise. Most quarrels about dates begin there.',
      { stepper: 'way' },
      'A good estimate is not one that comes true to the day. Nobody can do that. It is one with which somebody can make a good **decision**: begin or not, announce or wait, leave something out or move the date. For that, people need to know how safe the number is and what it rests on.'
    ],
    stepsIntro: ['The theatre and its people are invented, and so are the days per part. What is calculated is really calculated: the small program in this guide plays a project through 20,000 times, and has seven tests. It shows what follows from the numbers that you put in. It does not know whether these are right.'],
    steps: [
      {
        title: 'ask what the date is for',
        body: [
          'In the corridor there is one good answer: "I do not know yet. You will hear from me on Thursday. What is it for?" The last question is the most valuable one. "The sale for the summer begins on 17 April" is a fixed date, since after that nobody buys summer tickets. "It would be nice in spring" is not one.',
          'Then ask: "What has to work on that day, so that it was worth it?" The answer is nearly always smaller than the list. People must be able to buy a seat. Vouchers can come later.',
          'If a date is fixed, turn the question round. Not "how long does this take?" but "what can we do in 14 weeks?" At Basecamp this is called an appetite: it begins with a number and ends with a design, and an estimate does the opposite.'
        ]
      },
      {
        title: 'find the forgotten half',
        body: [
          { figure: 'forgotten' },
          'Everybody sees the seating plan, because one can imagine it. Nobody imagines what happens if two people click on the last seat. But this is work too, and it is always the same work. So do not think anew each time. Use a list.',
          'Loading, empty, error, sold out. Keyboard and screen reader. Telephone and Safari. Other languages, long words. Measuring and error reports. Switches and a gradual rollout. Old data that must go on working. Texts and pictures from others. Security and data protection. A week at the end in which nothing new is built.',
          'Go through it aloud, with somebody who has built such a thing before. "Not needed" is a perfectly good answer. "Not thought of" is not.'
        ]
      },
      {
        title: 'give three numbers per part, and add them up properly',
        body: [
          { figure: 'hills' },
          'For each part write down: if everything goes well, most likely, if it goes badly. For the seating plan 6, 10, 20. The third number is the important one. Do not ask "what is the worst that can happen?" but "what went wrong the last time?"',
          'And now do not simply add up the middle ones. That gives 27 days, and this is enough in only 9 of 100 cases. Good luck saves two days, bad luck costs ten. `play` rolls the dice for each part, 20,000 times, and counts. Half of all cases are finished after 32 days, 85 of 100 after 37.',
          'With the forgotten half, the likely values add up to 53, and 85 of 100 are finished after 67. That is the difference between "five, six weeks" and "fourteen". There was no stupidity in between, only two mistakes that everybody makes.'
        ]
      },
      {
        title: 'try out the most dangerous part first',
        body: [
          { figure: 'narrow' },
          'Look for the part with the greatest distance between good and bad. There lies your ignorance. Give it two days, no more, with one question: "Can a hall with curved rows be drawn and used by keyboard?" The code is thrown away afterwards. The answer stays.',
          'For the theatre this narrowed the range from 53 to 67 days down to 51 to 62. And it brought to light that nobody had a plan of the balcony. In week 1 that is a phone call. In week 6 it would have been a delay.',
          'People like to begin with the easy parts, since it feels good. Then the plan is green for eight weeks and red in the ninth.'
        ]
      },
      {
        title: 'plan in slices that work',
        body: [
          { figure: 'slices' },
          'The first slice goes through everything and can do nearly nothing: one seat, a real payment, a real mail, on the real server. If something does not fit together, you find out in week 2. Afterwards each slice adds something that a person can use.',
          'Give each one an end that can be checked: "200 friends of the theatre have bought, and no seat was sold twice." Not "payment 80 per cent finished". Nobody knows what 80 per cent is.',
          'And watch out for others. If the page, the payment and the hall data each become finished on time in 80 of 100 cases, then all three do so only in 51.',
          { figure: 'all' },
          'So have as few fixed points as possible at which several must be finished at the same time. And ask each one yourself, instead of reading it from a chart.'
        ]
      },
      {
        title: 'compare with what really happens',
        body: [
          'After four weeks you have something better than any estimate: what was finished. `weeksLeft` no longer asks how long something takes. It takes the finished tasks per week, such as 3, 5, 0, 4, 6, and rolls the dice for the remaining weeks from these.',
          'With 38 open tasks and an average of 3.3 per week, one would say 11.5 weeks. Played through: 12 in half of the cases, 14 in 85 of 100. The zero is in there, too. There is always such a week.',
          'This only works if the tasks are of roughly similar size, and if you count the ones that are added. In most projects the list grows while it is being worked off. So draw both lines, the finished ones and all of them.'
        ]
      },
      {
        title: 'say it early, and with a choice',
        body: [
          'On 13 February an assumption fell. The same day Osbert played it through again and wrote to Rafferty. Nine weeks before the date there were two good ways. One week before, there would have been none.',
          'Such a message has five parts: the colour, why, two or three ways with their consequences, your recommendation, and by when you need an answer. No excuse, and no "we are working hard on it". Of course you are.',
          { callout: { kind: 'warn', paras: ['More people in the last third hardly ever help. They have to learn, and they learn from those who should be building. Brooks wrote this down in 1975: people added to a late project make it later. Leaving something out works at once.'] } },
          'What may one leave out, and what not? Leave out things that come on top. Never leave out what people notice only when it is missing: that a payment is not taken twice, that one can use it by keyboard, that one can go back. This is not a "nice extra", even if it was in the forgotten half.',
          { table: { title: 'Who needs which number', head: ['Who asks', 'What for', 'What you give'], rows: [
            ['Rafferty, in the corridor', 'curiosity', '"Thursday. What is it for?"'],
            ['The board', 'whether to begin', 'A rough range: 10 to 18 weeks'],
            ['The sales department', 'printing posters', 'The number for 85 of 100, or later'],
            ['The team', 'the next two weeks', 'Slices with an end that can be checked'],
            ['Yourself', 'learning', 'What you believed, and what it was']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview you often get a task like "How long do you need for this?" Do not name a number first. Ask what the date is for, name three things that others forget, and then give a range with two assumptions. The number is not checked. The way there is.',
      'If you tell a story of your own, take one in which you were wrong. "I said six weeks, it became fourteen, and this is what I have done since" convinces more than a project that went smoothly.'
    ],
    staffIntro: 'A staff-level answer adds four things: what a number does to people, plans over a year, when one should not estimate at all, and how a team gets better at it.',
    staffPoints: [
      { title: 'What happens to a number', body: [
        'It loses its range on the way up. You say "12 to 14 weeks, if the interface stays", your manager says "about 13", the slide says "13", and the board hears "beginning of April". You cannot prevent this, but you can allow for it. Give it to people in writing, in one sentence that can be copied: "17 April is likely, not safe, and hangs on the payment provider." And if you see your number on a slide without its range, say so the same day, and in a friendly way.',
        { callout: { kind: 'staff', paras: ['Never let anybody push you into another **estimate**. "Can you not do it in ten?" is a question about scope and not about your skill. The answer: "In ten weeks you get the list instead of the drawn hall. Would that be enough?" The estimate stays, and what is in it changes. Whoever lowers the number and keeps the contents has only moved the quarrel.'] } }
      ] },
      { title: 'A plan for the year', body: [
        'The further away something is, the coarser it may be. A good plan has three columns: now, next, later. In "now" there are slices with weeks. In "next" there are aims with a size: small, medium, large. In "later" there are only questions. Dates in the third column are invented, everybody knows it, and still they are copied down. Leave a fifth of the time free, for faults, holidays and things that nobody could know. And for each thing that comes in, ask what goes out for it, with both names in one sentence.'
      ] },
      { title: 'When not to estimate', body: [
        'If the answer changes nothing, spare yourself the effort. A repair for the law has to be done, no matter how long it takes. If nobody knows whether something is possible at all, any number is made up, and "two days of trying it out, then we talk" is more honest. And for small tasks, counting is enough: 38 tasks, about 3 a week. Whole afternoons in which a team argues about whether something is a three or a five have rarely changed a decision. What is useful about them is the talk: one person says 2, the other 13, and it turns out that they are thinking of different things.'
      ] },
      { title: 'Getting better', body: [
        'In an often-quoted study, 37 students estimated how long they would need for their thesis: 34 days on average, and 49 if everything went badly. It took them more than 55. Knowing about this fallacy hardly helps. What helps is looking at last time. So keep a small table: what, believed, was, why. After ten projects you have a factor for your team, and it is remarkably stable. Never use this table against anybody. The day somebody is blamed for a number, all numbers become twice as large and worth nothing.'
      ] }
    ],
    walks: [
      { label: 'plan.js: what goes in (invented)', lang: 'js',
        code: `// The new booking page of the invented theatre. Days of work for two people together.
export const seen = [                                  // what everybody thought of
  { name: 'Seating plan', range: [6, 10, 20] },
  { name: 'Basket', range: [4, 6, 11] },
  { name: 'Payment', range: [5, 8, 18] },
  { name: 'Confirmation', range: [2, 3, 5] }
];
export const hidden = [                                // what the first plan left out
  { name: 'Loading, empty, error, sold out', range: [3, 5, 9] },
  { name: 'Keyboard and screen reader', range: [3, 5, 10] },
  { name: 'Telephone, Safari', range: [2, 4, 8] },
  { name: 'Measuring, switches, rollout', range: [3, 4, 6] },
  { name: 'Old bookings must still open', range: [1, 3, 9] },
  { name: 'Payment provider changes something', range: [3, 5, 15], chance: 0.3 }
];`,
        notes: [
          'A day here is an ordinary day, with meetings and mails, and not a quiet one.',
          '`chance` is for things that may not happen at all. Without it, they are either forgotten or always counted in full.'
        ] },
      { label: 'forecast.js: playing it through', lang: 'js',
        code: `// Plays the project through a few thousand times. Each part: [best, likely, worst] in days.
function draw([best, likely, worst], random) {               // a triangle: likely values come more often
  if (worst === best) return best;
  const u = random(), turn = (likely - best) / (worst - best);
  return u < turn
    ? best + Math.sqrt(u * (worst - best) * (likely - best))
    : worst - Math.sqrt((1 - u) * (worst - best) * (worst - likely));
}

export function play(parts, { runs = 10_000, random = Math.random } = {}) {
  const totals = [];
  for (let i = 0; i < runs; i++) {
    let days = 0;
    for (const { range, chance = 1 } of parts) if (chance === 1 || random() < chance) days += draw(range, random);
    totals.push(days);
  }
  return totals.sort((a, b) => a - b);
}

// "In how many of 100 plays were we finished by then?"
export const chanceOf = (totals, limit) => totals.filter(t => t <= limit).length / totals.length;
// "Which number holds in 85 of 100 plays?"
export const holdsIn = (totals, share) => totals[Math.min(totals.length - 1, Math.ceil(share * totals.length) - 1)];`,
        notes: [
          '`random` can be handed in, so that a test gets the same result each time.',
          'It assumes that the parts have nothing to do with each other. If one bad day brings the next, the true range is wider.'
        ] },
      { label: 'pace.js: from the past weeks', lang: 'js',
        code: `// Does not ask how long something takes. Looks at how much was finished in past weeks.
export function weeksLeft(finishedPerWeek, left, { runs = 10_000, random = Math.random, limit = 200 } = {}) {
  if (!finishedPerWeek.some(n => n > 0)) throw new Error('Nothing has been finished yet, so there is no pace.');
  const weeks = [];
  for (let i = 0; i < runs; i++) {
    let open = left, w = 0;
    while (open > 0 && w < limit) {
      open -= finishedPerWeek[Math.floor(random() * finishedPerWeek.length)];   // some past week again
      w++;
    }
    weeks.push(w);
  }
  return weeks.sort((a, b) => a - b);
}`,
        notes: [
          'Six to ten weeks of history are enough. Older ones often come from another team.',
          'Without a single finished week it refuses. "We have no pace yet" is an honest answer.'
        ] },
      { label: 'answer.txt and slip.txt: two messages (invented)', lang: 'text',
        code: `Seat booking for the Winterbourne theatre          Osbert, 9 January

SHORT     12 to 14 weeks. In half of all cases it is finished after
          12, in 85 of 100 after 14. The sale for the summer begins
          on 17 April. That is 14 weeks from now: likely, not safe.

RESTS ON  1. Tabitha and I do nothing else, apart from the usual.
          2. The payment provider keeps its interface.
          3. The hall plan is delivered by 23 January.
          If one of these falls, I will tell you within a day what
          it means.

IN IT     sold out, errors, keyboard, screen reader, telephone,
          old bookings, a careful rollout
NOT IN IT vouchers, season tickets, a second language. They stand
          on the list, in this order.

NEXT      Two days of trying out the hall plan and the payment.
          On 13 January you will get a narrower range.


TOO LATE, 10 April
"Unfortunately we will not make it by the 17th. We are working hard
on it and hope for two weeks later."

IN TIME, 13 February
Colour    red. The 17 April stands at 3 out of 100.
Why       The hall plan took 20 days instead of 10, and the payment
          provider has changed its interface (assumption 2).
Choose    A  17 April, with the provider's ready-made payment page.
             It looks plain. 97 out of 100.
          B  8 May, with everything. 94 out of 100. The sale for
             the summer begins three weeks later.
I would   take A. The page can be replaced in May, the summer sale
          cannot.
I need    your answer by Tuesday. Until then we build what both
          need.`,
        notes: [
          'In the first one, "rests on" is the important paragraph. In the second one, it is "choose".',
          'The recommendation belongs in it. Whoever only lists the ways leaves the work to the other person.'
        ] }
    ],
    demos: [
      {
        title: 'When is it finished?',
        intro: 'The plan of the theatre, played through 10,000 times with each change. Add the forgotten parts, one after the other.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="pl-h" value="0"> errors, sold out</label><label><input type="checkbox" class="pl-h" value="1"> keyboard, reader</label><label><input type="checkbox" class="pl-h" value="2"> telephone</label><label><input type="checkbox" class="pl-h" value="3"> rollout</label><label><input type="checkbox" class="pl-h" value="4"> old bookings</label><label><input type="checkbox" class="pl-h" value="5"> something from outside</label><label>Days until the date <input type="range" class="pl-d" min="15" max="80" value="27"></label></div>
          <div class="demo-stage"><p class="pl-out"></p></div><p class="demo-readout pl-read" aria-live="polite"></p>`,
        css: '.pl-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), seen = [[6, 10, 20], [4, 6, 11], [5, 8, 18], [2, 3, 5]], more = [[3, 5, 9], [3, 5, 10], [2, 4, 8], [3, 4, 6], [1, 3, 9], [3, 5, 15, .3]];
          function show() { let s = 7; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32, parts = [...seen, ...[...root.querySelectorAll('.pl-h')].filter(b => b.checked).map(b => more[+b.value])], all = []; for (let i = 0; i < 10000; i++) { let d = 0; for (const [a, m, b, c = 1] of parts) { if (c < 1 && r() >= c) continue; const u = r(), t = (m - a) / (b - a); d += u < t ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); } all.push(d); } all.sort((x, y) => x - y); const at = q => Math.round(all[Math.ceil(q * 10000) - 1]), limit = +$('.pl-d').value, ok = Math.round(all.filter(d => d <= limit).length / 100); G.put($('.pl-out'), `sum of the likely values  ${parts.reduce((n, p) => n + p[1], 0)} days\n50 of 100 finished after   ${at(.5)} days\n85 of 100 finished after   ${at(.85)} days`); G.put($('.pl-read'), `${limit} days: finished in ${ok} of 100 cases. ${ok >= 85 ? 'One can plan with that.' : ok >= 50 ? 'Likely, but not safe.' : ok >= 10 ? 'More hope than plan.' : 'Say no now, and offer something.'}`); }
          root.querySelectorAll('.pl-h').forEach(b => b.addEventListener('change', show)); $('.pl-d').addEventListener('input', show); show();
        },
        read: 'The 27 days are the sum of the likely values, and they are not enough. Add everything, and look for the number at which one can plan.'
      },
      {
        title: 'Everybody is on time, nearly',
        intro: 'Several teams have to be finished on the same day. Each one says how safe it is.',
        markup: `<div class="demo-controls"><label>Teams <input type="range" class="al-n" min="1" max="8" value="3"></label><label>Each one on time, in per cent <input type="range" class="al-p" min="50" max="99" value="80"></label></div>
          <div class="demo-stage"><p class="al-out"></p></div><p class="demo-readout al-read" aria-live="polite"></p>`,
        css: '.al-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const n = +$('.al-n').value, p = +$('.al-p').value, all = Math.round((p / 100) ** n * 100), bar = x => '■'.repeat(Math.round(x / 3)); G.put($('.al-out'), `each one  ${bar(p)} ${p} of 100\nall       ${bar(all)} ${all} of 100`); G.put($('.al-read'), n === 1 ? 'Only one team: nothing is lost.' : `All ${n} on time in ${all} of 100 cases. For 85 of 100, each one would have to be at ${(0.85 ** (1 / n) * 100).toFixed(0)}.`); }
          for (const s of ['.al-n', '.al-p']) $(s).addEventListener('input', show); show();
        },
        read: 'Go to six teams with 80 per cent. Then think of how many teams are named in your own plan.'
      }
    ],
    mistakes: [
      { wrong: 'A number in the corridor.', right: '"Thursday. What is the date for?"' },
      { wrong: 'Adding up the likely values.', right: 'Bad luck costs more than good luck saves. Play it through, or take a range.' },
      { wrong: 'Estimating what one can see on the design.', right: 'Go through the list of the forgotten things, each time.' },
      { wrong: 'Doing the easy parts first.', right: 'Two days for the most dangerous part, in week 1.' },
      { wrong: '"Payment is 80 per cent finished."', right: 'A slice works or it does not.' },
      { wrong: 'Hoping until the last week.', right: 'On the day an assumption falls: colour, reason, choice, recommendation.' },
      { wrong: 'More people at the end.', right: 'Leave something out. That works at once.' }
    ],
    say: [
      'First I ask what the date is for, and what has to work on that day. A fixed date and a wish are treated differently. If it is fixed, I ask what fits into the time.',
      'Then I collect the parts, including those that nobody sees: errors, keyboard, telephone, rollout, old data. For each one I give a good, a likely and a bad number, and I do not add up the likely ones, because bad luck costs more than good luck saves. The answer is a range with a probability, and with the assumptions on which it rests.',
      'I try out the most dangerous part for two days before I name a narrower range. We build in slices that go through everything, so that something works after two weeks.',
      'If an assumption falls, I say so on the same day: what it means, two or three ways, and which one I would take. I would rather leave something out than add people. And afterwards I compare what I believed with what it was.'
    ],
    follow: [
      ['What if your manager insists on one single number?', 'Then give the one for 85 of 100, and say that it is this one: "14 weeks. In half of the cases it will be 12." That is a number, and it is honest. Do not give the middle one, since that is wrong in half of all cases, and people remember those. And do not secretly add half to it. If it comes out, nobody believes your next one, and if it does not come out, the time is used up all the same. A buffer belongs in the open: "One week at the end in which nothing new is built."'],
      ['How do you estimate something that you have never done before?', 'Through comparison and through trying it out. Somebody has done something similar, in your company or elsewhere. Ask them what took longer than expected, not how long it took. Then two or three days for the part of which you know least. After that you know at least the order of magnitude: weeks or months. If even that is not possible, estimate only the next step. "In three weeks I can tell you whether it works. This costs so much. Then we decide." For a new thing that is a good offer.'],
      ['Are story points and velocity any good?', 'As a conversation, yes: whoever gives very different numbers has understood different things. As a calculation they add little. Whoever counts finished tasks per week gets about the same forecast, without the meetings. They become harmful when somebody compares teams with them or demands more points per month. Then the points grow, and the work does not. If your company uses them, take them for the talk and calculate with the tasks.'],
      ['How do you separate "must" from "nice to have", if everything is important?', 'Not by asking "is this important?", since the answer is always yes. Ask: "If this is missing on 17 April, do we postpone the sale?" With "no", it belongs on the list for later. A second way: lay all the parts in a row, and draw a line where the time ends. Then nobody has to call anything unimportant. One only has to say what comes before what. Do this with the person who has to answer for it, not for them.'],
      ['The date was wrong from the start, and everybody knew it. What now?', 'Say it once, clearly, in writing and with numbers: "With this scope, it is 3 out of 100. These are the two ways that exist." Give it to the person who can decide, and do not say it in front of twenty others. If the answer is "do it all the same", then you build in slices, with the most important first, so that on the date there is something that works. And you keep showing the number each week, calmly. What you should not do: work at night to save the wrong date. Then it was right, as far as anybody can see, and the next one will be the same.']
    ],
    quiz: [
      ['What is the difference between an estimate and a promise?', 'An estimate says what you believe, and changes. On a promise others rely.'],
      ['Why is the sum of the likely values too small?', 'Good luck saves little, bad luck costs much. In the example it was enough in only 9 of 100 cases.'],
      ['Name four things that a first plan often forgets.', 'Errors and sold out, keyboard and screen reader, telephone, rollout and measuring, old data.'],
      ['Which part do you try out first?', 'The one with the greatest distance between good and bad. There you know least.'],
      ['Three teams, each on time in 80 of 100 cases. And all of them?', 'In 51 of 100.'],
      ['An assumption falls nine weeks before the date. When do you say so?', 'On the same day, with two or three ways and a recommendation.'],
      ['"Can you not do it in ten weeks?" What do you say?', 'What fits into ten weeks. The estimate stays, the contents change.']
    ],
    takeaways: [
      'Goal, estimate and promise are three things.',
      'Ask what the date is for.',
      'A range, a probability, the assumptions.',
      'A list for the forgotten half.',
      'The most dangerous part first, for two days.',
      'Slices that work, not layers.',
      'Bad news on the same day, with a choice.',
      'Leave something out rather than add people.'
    ],
    related: ['staff-rfc-design-doc', 'beh-push-back-scope', 'beh-failed-missed-deadline', 'staff-tech-debt-business', 'migration'],
    staff: [
      'A number loses its range on the way up. Give a sentence that can be copied.',
      'The estimate stays, the scope moves.',
      'Do not estimate if the answer changes nothing.',
      'Keep a table: believed, was, why. Never use it against anybody.'
    ],
    sources: [
      ['Basecamp: Shape Up, set boundaries', 'https://basecamp.com/shapeup/1.2-chapter-03'],
      ['Wikipedia: Planning fallacy', 'https://en.wikipedia.org/wiki/Planning_fallacy'],
      ['Wikipedia: Reference class forecasting', 'https://en.wikipedia.org/wiki/Reference_class_forecasting'],
      ['PMI: From Nobel Prize to project management', 'https://www.pmi.org/learning/library/nobel-project-management-reference-class-forecasting-8068'],
      ['Wikipedia: Brooks\'s law', 'https://en.wikipedia.org/wiki/Brooks%27s_law'],
      ['Steve McConnell: Software Estimation', 'https://www.construx.com/books/software-estimation/'],
      ['Basecamp: Shape Up, the whole book', 'https://basecamp.com/shapeup']
    ],
    portal: {
      good: [
        'Goal, estimate and promise are three things. Ask what the date is **for**, list the **forgotten half** (errors, keyboard, phone, rollout, old data), give good/likely/bad per part. The sum of the likely values holds in only about 1 of 10 plays, because bad luck costs more than good luck saves: answer with a **range, a probability and the assumptions**.',
        'Two days for the **most dangerous** part first. Build **slices** that go through everything, the first in week 2. Later forecast from tasks finished per week. When an assumption falls, say so the **same day**: colour, reason, two or three ways, your recommendation. The estimate stays, the scope moves; people added late make it later.'
      ],
      code: { lang: 'js', tags: ['staff', 'estimation', 'monte-carlo', 'planning'], src: "// Each part: [good, likely, bad] in days, and how likely it is that it happens at all.\nconst parts = [\n  { range: [6, 10, 20] },                 // seating plan\n  { range: [5, 8, 18] },                  // payment\n  { range: [3, 5, 9] },                   // errors, sold out: usually forgotten\n  { range: [3, 5, 15], chance: 0.3 }      // something from outside\n];\nfunction draw([a, m, b]) {                // a triangle\n  const u = Math.random(), turn = (m - a) / (b - a);\n  return u < turn ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m));\n}\nconst totals = Array.from({ length: 10_000 }, () =>\n  parts.reduce((d, { range, chance = 1 }) => d + (Math.random() < chance ? draw(range) : 0), 0)\n).sort((x, y) => x - y);\n\nconst holdsIn = share => totals[Math.ceil(share * totals.length) - 1];\nconsole.log('half of all cases:', holdsIn(0.5).toFixed(0), 'days');\nconsole.log('85 of 100:', holdsIn(0.85).toFixed(0), 'days   <- plan with this one');" }
    }
  });
})();
