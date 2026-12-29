(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-push-back-scope', {
    schema: 3,
    id: 'beh-push-back-scope',
    track: 'behavioural',
    order: 9,
    level: 'Medium',
    title: 'Push back on scope or an unrealistic deadline',
    concepts: ['communication', 'planning', 'stakeholders'],
    verified: '2026-12-29',
    goal: 'After this guide you can say that a plan is too large without simply saying "no", and tell about it in an interview.',
    ask: ['How did you know that it was **too much**?', 'How did you explain it to somebody who does not write **code**?', 'Which **choice** did you offer?', 'What happened when they still **disagreed**?'],
    plain: '"We need all six features by the 14th." You know: that does not work. If you say no, you look difficult. If you say yes, it will go wrong. What do you say instead?',
    start: {
      know: 'You have estimated how long a task takes, and have probably been wrong.',
      need: 'There are not only yes and no. The third answer is: "**This** works by the 14th, and **that** a week later. Which would you like?" Then somebody decides who knows what matters.'
    },
    words: [
      ['Scope', 'Everything that is to be finished by the date.'], ['Push back', 'Contradicting politely and clearly.'], ['Stakeholder', 'Somebody who depends on the result, for example the sales department.'], ['Range', 'Three numbers instead of one: best, usual, worst.'], ['Core', 'The smallest part that already serves the purpose.'], ['Must, should, could', 'Dividing wishes by importance.'], ['Fixed date', 'A day that nobody can move, for example a trade fair.'], ['Wished date', 'A day that somebody once named.'], ['Scope creep', 'More and more small wishes are added.'], ['Swap', 'Something new comes in, something else goes out.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['Ask what the date is for.', 'Turn your feeling into numbers.', 'Offer two ways.', 'Speak without technical words.', 'Stay calm if somebody insists.', 'Keep the agreement.'] }
    ],
    lesson: [
      {
        title: 'What is the date for?',
        body: [
          'Before you calculate, ask: "**What happens on the 14th?**" The answer changes everything.',
          { word: ['Fixed date', '"The trade fair opens." Then the day stands, and one can only change what is finished by then.'] },
          { word: ['Wished date', '"I thought that would be nice." Then one can also move the day.'] },
          { word: ['Core', 'And with the reason you find the core: "At the fair we want to show how one orders." So one needs ordering, not the export of invoices.'] },
          { think: { q: 'Is it not rude to ask for the reason?', a: 'Not if you say why: "If I know what it is for, I can plan so that this part is certainly finished."' } }
        ]
      },
      {
        title: 'From the feeling to numbers',
        body: [
          { word: ['Scope', '"That is too much" is only a feeling. Divide it into parts and estimate each.'] },
          { word: ['Range', 'Give three numbers for each part: best case, usual, worst. And then count together what is **usual**:'] },
          { play: { id: 'range', title: 'Try it: does it fit?', js: "const parts = [\n  { name: 'order form', days: [3, 4, 7] },\n  { name: 'payment',    days: [3, 5, 10] },\n  { name: 'filter',     days: [1, 2, 4] },\n  { name: 'invoices',   days: [2, 4, 8] },\n  { name: 'ratings',    days: [2, 3, 5] },\n  { name: 'languages',  days: [2, 4, 9] },\n];\nconst available = 12;                                  // working days until the 14th\n\nconst sum = i => parts.reduce((total, part) => total + part.days[i], 0);\nconsole.log('best', sum(0), '| usual', sum(1), '| worst', sum(2), '| available', available);\n\nconst core = parts.filter(p => ['order form', 'payment'].includes(p.name));\nconsole.log('only the core, usual:', core.reduce((t, p) => t + p.days[1], 0));", task: 'Even in the best case it does not fit. Which parts still fit beside the core?' } },
          'Now you can show something: "In the best case 13 days, usually 22. We have 12." That is no longer an opinion.',
          { think: { q: 'Somebody only wants **one** number. Which one do you give?', a: 'The usual one, and say so: "About 22 days. If everything goes well 13, if not, more." Never only the best case.' } }
        ]
      },
      {
        title: 'What belongs to the core?',
        body: [
          '"Everything is important." How do you find the core in spite of this? Turn the question round. Do not ask "What do you need?", because the answer is "everything". Ask: "**Can the event on the 14th take place without it?**"',
          { table: { title: 'Ask about each part', head: ['Part', 'Without it on the 14th?', 'So'], rows: [
            ['ordering', 'no, then we have nothing to show', 'core'],
            ['paying', 'no, then nobody can order', 'core'],
            ['filter', 'yes, with 12 products one can look through them', 'later'],
            ['invoice as PDF', 'yes, the office can send it by hand for a week', 'later, with a detour'],
            ['four languages', 'yes, all visitors of the fair read English', 'later']
          ] } },
          'The column in the middle needs a **reason** each time. "Yes, because at the fair there are only 12 products" convinces. A plain "later" sounds like laziness.',
          'And look for detours. Between "finished" and "missing" there is nearly always something in between: somebody does it by hand for two weeks. Many features can be started like this, and sometimes one then sees that nobody needs them.',
          { play: { id: 'core', title: 'Try it: what fits in?', task: 'You have 12 days. Which part would you take in next, and why?', js: "const parts = [\n  { name: 'ordering', days: 5, needed: true }, { name: 'paying', days: 5, needed: true },\n  { name: 'filter', days: 3, value: 3 }, { name: 'invoice', days: 4, value: 5, detour: 'by hand' },\n  { name: 'ratings', days: 3, value: 1 }, { name: 'languages', days: 2, value: 4 },\n];\nlet left = 12;\nfor (const p of parts.filter(p => p.needed)) { left -= p.days; console.log('core:     ', p.name); }\nfor (const p of parts.filter(p => !p.needed).toSorted((a, b) => b.value / b.days - a.value / a.days)) {\n  if (p.days <= left) { left -= p.days; console.log('fits too: ', p.name); }\n  else console.log('later:    ', p.name, p.detour ? `(until then ${p.detour})` : '');\n}\nconsole.log('days left:', left, '(no buffer! so better promise only the core)');" } },
          'Look at the last line. The calculation comes out exactly, and that is dangerous. There is no room for one bad day. So **promise** the core, and call the languages "if everything goes well". Then you can only surprise people pleasantly.',
          { think: { q: 'Two people each say that their part belongs to the core. How do you decide?', a: 'I do not. I show both the 12 days and ask them to decide together, or their common boss does. Only the order matters: what would you leave out first if we lose two days?' } }
        ]
      },
      {
        title: 'Two ways instead of a no',
        body: [
          { word: ['Push back', 'Never come only with the problem. Come with a choice, and with a recommendation:'] },
          { word: ['Must, should, could', 'First sort the wishes: without what is the date pointless? What would be good? What would be nice?'] },
          { table: { title: 'The choice (invented)', head: ['', 'By the 14th', 'Not included'], rows: [['**A**', 'ordering and paying, well tested', 'filter, invoices, ratings, languages come by the 30th'], ['**B**', 'all six by the 30th', 'nothing at the fair']] } },
          '"I would take A, because at the fair one wants to show ordering."',
          { demo: 0 },
          { think: { q: 'Why say explicitly what is **not** included?', a: 'Otherwise everybody imagines their own favourite wish being included, and is disappointed on the 14th.' } }
        ]
      },
      {
        title: 'Without technical words',
        body: [
          { word: ['Stakeholder', 'The person opposite does not decide about code, but about customers. So translate:'] },
          { table: { title: 'Translated', head: ['Rather not', 'Better'], rows: [['"The payment API needs idempotency."', '"Without this day of work, a customer may pay twice."'], ['"We would build up technical debt."', '"We would be faster now and pay with two weeks in May."'], ['"The tests are missing."', '"We would only notice at the fair whether it works."']] } },
          { think: { q: 'How do you know whether you were understood?', a: 'Ask the person to say in their own words what will be there on the 14th. If it is not the same, you explain it once more.' } }
        ]
      },
      {
        title: 'When somebody insists',
        body: [
          'Often comes: "It simply has to work." Do not argue louder, and do not give in out of tiredness.',
          { word: ['Swap', 'Calculate openly: "The filter fits in if we leave out paying by card. Shall we?" You do not say no, you name the **price**.'] },
          { stepper: 'insist' },
          { think: { q: 'Your boss says: "All six, that is an order." What now?', a: 'Say calmly what you expect: "Then I expect three or four to be finished, and nobody can choose which. May I at least decide the order?" Then do the core first, and put it in writing.' } }
        ]
      },
      {
        title: 'A whole conversation',
        body: [
          'What does it sound like when somebody really insists? An example (invented) with remarks:',
          { lines: { title: 'Under pressure', lang: 'text', rows: [
            ['"The customer was promised all six. It has to work."', 'No argument, but pressure. Do not take it personally.'],
            ['"I understand that this is unpleasant for you. What exactly was promised, and to whom?"', 'First the feeling, then a question about facts.'],
            ['"That on the 14th they can show it at the fair."', 'Aha: nobody promised six features. They promised **something to show**.'],
            ['"Then ordering and paying are the most important things. Those will be ready and tested."', 'Take their goal and tie your proposal to it.'],
            ['"And the filter? The boss loves the filter."', 'The last attachment. It is allowed to exist.'],
            ['"If we take it in, the test of the payment drops out. Would you rather risk that at the fair?"', 'An honest price instead of a no.'],
            ['"No. All right, filter by the 30th."', 'They have decided. You have only shown the choice.'],
            ['"I will write it to you in three lines, then you can pass it on to the customer."', 'Help them with **their** next difficult conversation.']
          ] } },
          'The last sentence is the one that turns an opponent into a partner. The other person has a conversation ahead of them that is more unpleasant than yours. If you make it easy for them, they come to you earlier next time.',
          { think: { q: 'What do you never say in such a conversation?', a: '"That is impossible", because then somebody proves the opposite. And "I will try", because the other person hears "yes".' } }
        ]
      },
      {
        title: 'Hold the line afterwards',
        body: [
          { word: ['Scope creep', 'After the agreement the small wishes come: "Only one more button." Each one is harmless, together they are a week.'] },
          'The friendly answer: "**Gladly. What do we take out for it?**"',
          'And keep your side: if you said "by the 30th", then it is finished on the 30th, or you report early. Otherwise nobody will trust your next proposal.',
          { demo: 1 },
          'In the interview tell it so that **nobody loses face**: the wish was sensible, there was only too little time for it.',
          { think: { q: 'What do you do with the parts that were put off?', a: 'Give them a date and come back to it unasked. "Later" without a date means "never", and people know that.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Halved estimates', body: [
        'If somebody halves every estimate, show the parts: "Which of these can we do in half the time?" And compare earlier estimates with the real days, including your own mistakes.'
      ] },
      { title: 'More people?', body: [
        '"Take two more people for it." Two weeks before the date this rarely helps: somebody has to train them, and that is mostly you.'
      ] },
      { title: 'Working longer', body: [
        'A few evenings for something really important are possible, if everybody agrees. As a plan for weeks it leads to mistakes, which then cost the time again.'
      ] },
      { title: 'When you were wrong', body: [
        'Have an example: "I said it was impossible, and a colleague found a finished component. Since then I ask around for a day before I say no."'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "SITUATION  \"Our sales department wanted six features by the 14th. We were\n           three people and had twelve working days.\n\nASKED      I first asked Tom from sales what happens on the 14th.\n           A trade fair opened there. The day was fixed. And Tom wanted\n           to show how one orders and pays.\n\nNUMBERS    In the evening the three of us divided it into parts and\n           estimated each. In the best case 13 days, usually 22.\n\nCHOICE     The next day I showed Tom two ways. A: ordering and paying by\n           the 14th, well tested, the other four by the 30th.\n           B: all six by the 30th, and nothing at the fair.\n           I recommended A.\n\nINSISTED   Tom said that the filter absolutely had to be included.\n           I did not say no, but calculated: the filter costs two days,\n           then paying by card is missing. Tom called two customers,\n           and nobody had asked about the filter. We left it out.\n\nHELD       In the second week three small wishes came. Each time I asked:\n           gladly, what do we take out? One came in, two did not.\n\nRESULT     At the fair ordering and paying worked. The other four came\n           on the 28th. For the filter Tom had a better idea by then.\n\nTODAY      In the first conversation I had said 'that never works'.\n           That was wrong. Today I say: tomorrow I will tell you which\n           two ways there are.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['what happens on the 14th', 'First understood, then calculated.'],
        ['best case 13, usually 22', 'A number, not a feeling.'],
        ['Tom called two customers', 'The other person decided, with better knowledge.'],
        ['\'that never works\' … was wrong', 'You admit your part.']
      ] } },
      { code: { label: 'the message', lang: 'text', src: "All six do not fit by the 14th: usually 22 days, we have 12.\n\nA)  By the 14th: ordering and paying, tested.\n    By the 30th: filter, invoices, ratings, languages.\nB)  All six by the 30th. Nothing for the fair.\n\nI would take A, because you want to show ordering at the fair.\nI need your answer by tomorrow noon, then we start in the afternoon." } }
    ],
    mistakes: [
      { wrong: '"That is impossible."', right: '"Tomorrow I will tell you which two ways there are."' },
      { wrong: 'Saying yes and hoping.', right: 'Best, usual, worst, and say aloud what you expect.' },
      { wrong: 'Explaining it technically.', right: 'Say what people can do on that day.' },
      { wrong: 'Reporting it a week before the date.', right: 'In the first days. Then it is still planning.' },
      { wrong: '"People from sales have no idea."', right: 'Say what the wish was good for.' }
    ],
    say: [
      'I first ask what happens on that day. Then I know what the core is, and whether the date is fixed.',
      'Then I give each part three numbers. From the feeling "too much" comes: usually 22 days, we have 12. I show two ways, say what is not included, and which one I would take.',
      'If somebody insists, I calculate the swap and leave the decision to them. And afterwards I keep what I have promised, including the second part.'
    ],
    follow: [
      ['What if Tom had chosen the wrong way?', '"The decision was with Tom. I had said what it costs. Then I would have made sure that the core is finished first."'],
      ['Did you ask your team beforehand?', '"Yes, all three estimated. A number that only I have does not belong to the team, and nobody feels bound by it."'],
      ['When do you simply say yes?', '"When it fits, or when it is small. I do not push back against every wish, otherwise nobody listens any more."'],
      ['How do you deal with a customer who demands it?', 'In the same way, but never alone: first agree inside the company what may be promised.'],
      ['How do you find the core?', 'For each part I ask: can the event take place without it, and why? And whether somebody could do it by hand for the first weeks.']
    ],
    quiz: [
      ['What do you ask first?', 'What happens on that day.'],
      ['Which three numbers does each part get?', 'Best, usual, worst.'],
      ['What do you say instead of no?', 'Two ways, with a recommendation.'],
      ['What must be stated for each way?', 'What is not included.'],
      ['What do you say to a new wish?', '"Gladly. What do we take out for it?"'],
      ['When do you raise it?', 'In the first days.'],
      ['Why is "I will try" dangerous?', 'The other person hears a yes and plans with it. Say what will be ready for certain, and what only if everything goes well.']
    ],
    takeaways: [
      'First ask what for.',
      'Numbers instead of a feeling.',
      'A choice instead of a no.',
      'Say what is not included.',
      'New in means old out.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 190', title: 'Three answers',
        desc: 'Yes leads to: goes wrong on the 14th. No leads to: nobody talks to you. This by the 14th, that by the 30th leads to: somebody can decide.',
        caption: 'The third answer is the only one with which somebody can work.',
        svg: `${[['"Yes"', 'goes wrong later', 'f-red'], ['"No"', 'the talk is over', 'f-red'], ['"This, then that"', 'one can choose', 'f-green']].map(([a, b, c], i) => B(6, 8 + i * 60, 176, 46, 'f-yellow', a) + A('M182 ' + (31 + i * 60) + ' H202') + B(206, 8 + i * 60, 148, 46, c, b)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'insist', viewBox: '0 0 360 150', title: 'Something in, something out',
        desc: 'Twelve days: order form 4, payment 5, tests 3. The filter needs 2 and does not fit. Payment by card out, filter in.',
        svg: frames([[[['order', 108, 'f-blue'], ['pay', 135, 'f-blue'], ['tests', 81, 'f-blue']], '', 'Twelve days, all full: ordering, paying, testing.'], [[['order', 108, 'f-blue'], ['pay', 135, 'f-blue'], ['tests', 81, 'f-blue']], 'filter, 2 days', 'Now the filter is to come in. It needs two days, and there is no gap.'], [[['order', 108, 'f-blue'], ['pay', 81, 'f-yellow'], ['filter', 54, 'f-green'], ['tests', 81, 'f-blue']], 'out: pay by card', 'It works only if something goes out, here paying by card. Do we want that? This is the question, not "yes or no".']].map(([l, n, t]) => { let x = 12; return [t, `${l.map(([s, w, c]) => { const r = B(x, 24, w - 3, 50, c, s); x += w; return r; }).join('')}${T(174, 98, '12 days', 'd-dim d-small d-mid')}${n ? B(92, 108, 176, 34, n[0] === 'o' ? 'f-red' : 'f-green', n) : ''}`]; }))
      }
    ],
    demos: [
      {
        title: 'What fits by the 14th?',
        intro: 'You have 12 days. Choose the parts (usual days in brackets).',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wf" value="4" checked> order form (4)</label><label><input type="checkbox" class="wf" value="5" checked> payment (5)</label><label><input type="checkbox" class="wf" value="2" checked> filter (2)</label><label><input type="checkbox" class="wf" value="4" checked> invoices (4)</label><label><input type="checkbox" class="wf" value="3" checked> ratings (3)</label><label><input type="checkbox" class="wf" value="4" checked> languages (4)</label></div><div class="demo-stage"><b class="wf-o"></b></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.wf')];
          function draw() { const d = I.reduce((n, i) => n + (i.checked ? +i.value : 0), 0), core = I[0].checked && I[1].checked; G.put($('.wf-o'), d + ' of 12 days'); G.put($('.wf-r'), !core ? 'Without ordering and paying there is nothing to show at the fair.' : d > 12 ? 'Too much by ' + (d - 12) + ' days. What can come later?' : d > 10 ? 'It fits, but only if nothing goes wrong. Would you promise that?' : 'The core fits, with some reserve. The rest gets a second date.'); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'Leave reserve. The usual case is not the guaranteed one.'
      },
      {
        title: 'Your answer',
        intro: 'Somebody writes to you. What do you answer?',
        markup: `<div class="demo-stage"><b class="ya-q"></b></div><div class="demo-controls"><button type="button" class="ya-h">Show a proposal</button><button type="button" class="ya-n">Next</button></div><p class="demo-readout ya-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"Can you do this by Friday?"', '"I will look at it. This afternoon I will tell you what works by Friday, and what does not."'], ['"It is only a small button."', '"Gladly. What do we take out for it?"'], ['"The competition did it in a week."', '"What exactly can theirs do? Perhaps this part is enough for us, too."'], ['"Then you just have to work faster."', '"Here are the parts. Which one could be smaller?"'], ['"I have already promised it to the customer."', '"Then let us see together what we can certainly keep, and I will help you with the message."']]; let at = 0;
          function draw() { G.put($('.ya-q'), Q[at][0]); G.put($('.ya-r'), 'Message ' + (at + 1) + ' of ' + Q.length + '. Say your answer aloud first.'); }
          $('.ya-h').addEventListener('click', () => G.put($('.ya-r'), Q[at][1])); $('.ya-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'None of the answers contains the word "no", and none of them is a yes.'
      }
    ],
    prereqs: [['star', 'the shape of a story'], ['staff-estimating-roadmapping', 'how one estimates at all'], ['beh-failed-missed-deadline', 'what happens when one says yes too quickly']],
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
    portal: { good: ['Ask "what happens on that day?" first: it shows the core and whether the date is fixed. Ask for a day, cut the list, give best/usual/worst for each part, then lay out two ways (A: the date with less, B: everything later), each with what is NOT in it and how sure, plus a recommendation.', 'If they insist, calculate the swap ("as a fourth 1 in 7, instead of the card 7 in 10") and let them decide. Afterwards: "Gladly, what do we take out for it?" Say it in week one, in their words, without making anyone look foolish, and tell what became of the part left out.'], code: { lang: 'text', tags: ['communication', 'planning', 'behavioural'], src: 'ON THE SPOT\n"What happens on that day?"   "And if we came a week later?"   "I will tell you tomorrow at ten."\n\nPER PART           best | usual | worst   (days)\n\nTHE SHEET (one page, no technical words)\nWhat the day is for: ...\nWAY A  ready on <date>    + ...   - not in it: ...    sure: .. of 100\nWAY B  ready on <later>   + all of it                 sure: .. of 10\nI would take .., because it holds what the day is for.\nIf <X> has to be in: as an extra .. / instead of <Y> ..\nDecision by <when>: <name>\n\nAFTERWARDS\n"Gladly. What do we take out for it?"      "After the <date>, gladly."\n\nTHE STORY  headline / list and days / what I asked first / two ways / where we disagreed / result + what became of the rest / today' } },
  });
})();
