(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the day, what happens, and what each person thinks of the plan.
  const WHO = ['Piet, tablets', 'Amara, shop', 'Ines, invoices', 'Lorcan, decides'];
  const fr = (day, doc, moods, note) => `${T(12, 22, day, 'd-warn')}${B(12, 34, 696, 40, bl, doc)}${WHO.map((w, i) => B(12 + i * 176, 88, 166, 56, [gr, bad, ye, ok][moods[i][0]], [w, 'd-small d-bold'], [moods[i][1], S])).join('')}${T(12, 172, note)}`;

  registerGuide('staff-rfc-design-doc', {
    schema: 2,
    id: 'staff-rfc-design-doc', track: 'staff', order: 1, level: 'Medium',
    title: 'Write an RFC or design doc that gets approved',
    concepts: ['staff', 'communication', 'architecture'],
    verified: '2026-12-25',
    goal: 'The salt works "White Acre" calculate the price of a pallet in three programs, and the three do not agree. Dagny knows how to repair it, but four people have to say yes, and each of them has another worry. Dagny writes two pages. By the end of this guide you will be able to decide whether a change needs a design doc at all, write one that busy people read to the end, talk to the doubters before the meeting, and leave a decision that still can be understood in a year. All people and numbers here are invented.',
    question: ['How do you write a design doc or RFC that gets approved, and not forgotten?'],
    ask: [
      '**When** do you write one, and when not?',
      'Which parts does it need, and which one do people **forget**?',
      'How do you compare **options** in a fair way?',
      'What do you do **before** the meeting?',
      'What happens when somebody **disagrees** to the end?'
    ],
    plain: 'Two pages, read in a few minutes, save weeks of work in the wrong direction. And a year later, nobody has to ask "why on earth did they do it like that?"',
    expects: [
      'That you see the doc as a tool for a **decision**, and not as a report.',
      'That you begin with the problem and a **number**, and not with the solution.',
      'That you name what you will **not** do.',
      'That "do nothing" is one of the options, and that your own favourite has disadvantages too.',
      'That you say how it goes **back** if it was wrong.',
      'That it is clear **who** decides, and **when**.'
    ],
    words: [
      ['Design doc', 'A short text about a larger change, before it is built.'],
      ['RFC', '"Request for comments". The same thing with a public round of comments.'],
      ['Context', 'What is the case today, and why now.'],
      ['Goal', 'What will be true afterwards. You can check it.'],
      ['Non-goal', 'Something that would be reasonable too, and that you leave out on purpose.'],
      ['Option', 'One possible way, with its price.'],
      ['Trade-off', 'You get one thing and pay with another.'],
      ['Two-way door', 'A decision that you can take back cheaply.'],
      ['One-way door', 'A decision that is very hard to take back.'],
      ['Rollout', 'How the new thing comes to the users, step by step.'],
      ['Rollback', 'How it goes back.'],
      ['Reviewer', 'Somebody who is asked by name to read it.'],
      ['Decider', 'The one person who says yes or no at the end.'],
      ['ADR', 'Architecture decision record: one page about what was decided and why.']
    ],
    prereqs: [
      ['staff-influence-without-authority', 'winning people who do not report to you'],
      ['client-feature-flags-no-flicker', 'switches, so that a plan can go back'],
      ['beh-disagree-and-commit', 'supporting a decision that you did not want']
    ],
    analogy: {
      title: 'moving the family into another house',
      paras: [
        'Somebody in a family wants to move. If this person comes home with a signed contract, there is a storm, even if the house is good. If the person says "we should do something about living", nobody knows what to say. What works is **one sheet** on the kitchen table. Why now: the third child sleeps in the corridor. What we need: one more room, and at most half an hour to school. What we are **not** looking for: a garden. Three houses, each with a price and a flaw. One of them is "stay here and buy a bunk bed".',
        'And before everybody sits down, the person has talked to the one who will surely be against it, **alone**, over a cup of tea. This person says: "The bus does not go there after eight." That is a real flaw. It gets a line on the sheet. In the evening, it is no longer an attack, but a point that all of them know.'
      ]
    },
    figures: [
      {
        id: 'cost', viewBox: '0 0 720 196', title: 'When does a mistake cost the least?',
        desc: 'Three stations. In the doc: delete one line, a few minutes. In the code: write it anew, days. After the release: move data, change three programs, weeks. The comment of Piet about the missing signal came at the first station.',
        caption: 'The sentence "the sheds have no signal" is the same at each station. Only its **price** changes.',
        svg: `${[['in the doc', 'change one line', 'minutes', ok, 26], ['in the code', 'write it again', 'days', ye, 60], ['after the release', 'move data, three programs', 'weeks', bad, 104]].map(([a, b, c, f, h], i) => { const x = 12 + i * 236; return `${B(x, 130 - h, 224, h, f, [c, 'd-bold'])}${T(x + 112, 152, a, 'd-mid')}${T(x + 112, 174, b, S + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'page', viewBox: '0 0 720 300', title: 'What stands where, and who reads how far?',
        desc: 'A page with its parts from top to bottom: head with author, decider and date; in short; why now with numbers; goals and not goals; options with do nothing; proposal; risks, in and back; open questions. On the right: Lorcan reads the first two and the options, all others read all two pages, only the two builders read the appendix.',
        caption: 'Many stop after the first part. So it must contain the **request**, and not the introduction.',
        svg: `${[['head: author, who decides, until when', gr], ['in short: problem, proposal, cost', bl], ['why now, with a number', bl], ['goals, and what is NOT a goal', ye], ['the proposal', bl], ['options, with "do nothing"', ye], ['risks, in and back again', ye], ['open questions, each with a name', gr], ['appendix: fields, drawings', no]].map(([s, f], i) => B(12, 12 + i * 31, 372, 26, f, [s, 'd-small'])).join('')}
          <path class="d-line" d="M400 14 V68"/>${T(412, 46, 'everybody reads this,', 'd-bold')}${T(412, 66, 'and many read nothing else', S)}<path class="d-line" d="M400 78 V252"/>${T(412, 150, 'two pages, for those', 'd-text')}${T(412, 172, 'who are asked by name', 'd-text')}<path class="d-line" d="M400 262 V288"/>${T(412, 280, 'only those who build it', S)}`
      },
      {
        id: 'options', viewBox: '0 0 720 216', title: 'Three options, each with a flaw',
        desc: 'A table. Do nothing: work none, 6 hours of corrections a month, works without signal, new discount three times. Shared package: 3 weeks, corrections for days after each change, works without signal, one time but released three times. Server calculates: 4 weeks, nearly none, without signal not final, one time.',
        caption: 'If your favourite has only green fields, you have not looked, or you have chosen the **rows** to fit.',
        svg: `${['', 'do nothing', 'shared package', 'the server'].map((s, i) => i ? T(258 + (i - 1) * 180, 26, s, 'd-bold d-mid') : '').join('')}${[['work for two', ['none', ok], ['3 weeks', ye], ['4 weeks', ye]], ['corrections', ['6 hours a month', bad], ['after each change', ye], ['nearly none', ok]], ['without signal', ['works', ok], ['works', ok], ['"not final"', ye]], ['a new discount', ['three times', bad], ['once, 3 releases', ye], ['once', ok]]].map(([n, ...c], r) => `${T(12, 64 + r * 44, n, 'd-small')}${c.map(([s, f], i) => B(172 + i * 180, 42 + r * 44, 172, 36, f, [s, 'd-small'])).join('')}`).join('')}`
      },
      {
        id: 'doors', viewBox: '0 0 720 186', title: 'Which door is it?',
        desc: 'Left, a two-way door: colour of a button, a library in one place, a switch. Little writing, decide today. Right, a one-way door: a public interface that customers use, moving data, a contract. Two pages, all who are touched, sleep on it.',
        caption: 'And a good plan often makes a one-way door into a two-way one: with a **switch**, and with the old code still there.',
        svg: `${B(12, 12, 340, 160, ok)}${T(182, 38, 'you can come back', 'd-bold d-mid')}${['a library in one place', 'a new screen behind a switch', 'the name of a function'].map((s, i) => T(182, 68 + i * 24, s, 'd-small d-mid')).join('')}${T(182, 156, 'decide today, write a few lines', 'd-mid d-dim')}
          ${B(368, 12, 340, 160, bad)}${T(538, 38, 'you can hardly come back', 'd-bold d-mid')}${['an interface that customers use', 'data that is moved or deleted', 'a contract for three years'].map((s, i) => T(538, 68 + i * 24, s, 'd-small d-mid')).join('')}${T(538, 156, 'write it down, ask all, sleep on it', 'd-mid d-dim')}`
      },
      {
        id: 'talk', viewBox: '0 0 720 190', title: 'Where the doubts come out',
        desc: 'Above: the doc is sent to all, and in the meeting Piet says in front of eight people that it does not work; the meeting ends without a decision. Below: Dagny talks with Piet alone first, the plan is changed, comments in writing, and the meeting of 20 minutes speaks only about the one open point.',
        caption: 'The same doubt, once as an **ambush** and once as a gift.',
        svg: `${T(12, 24, 'sent to all at once', 'd-bold')}${B(12, 36, 130, 40, gr, ['doc', 'd-small'])}${A('M150 56 H226')}${B(234, 36, 250, 40, bad, ['meeting: "This does not work!"', 'd-small'])}${A('M492 56 H548')}${B(556, 36, 152, 40, no, ['no decision', S])}
          <path class="d-line" d="M12 96 H708"/>${T(12, 122, 'first alone, then all', 'd-bold')}${B(12, 134, 130, 40, gr, ['draft', 'd-small'])}${A('M148 154 H172')}${B(180, 134, 150, 40, ye, ['tea with Piet', 'd-small'])}${A('M336 154 H360')}${B(368, 134, 150, 40, bl, ['comments, in writing', 'd-small'])}${A('M524 154 H548')}${B(556, 134, 152, 40, ok, ['decided', 'd-bold'])}`
      }
    ],
    steppers: [{
      id: 'weeks', viewBox: '0 0 720 184', title: 'Two weeks in the life of a design doc',
      desc: 'Seven frames. Each shows the day, the state of the doc, and what the four people think. It begins with a half page, Piet is against it, the plan is changed after a talk, comments are open, Ines gets an open question, Lorcan decides, and in March they look at the numbers again.',
      svg: `<g class="step-frame" data-caption="Step 1: Dagny writes only half a page, the problem and the numbers. Does anybody else have this problem at all?">${fr('Thursday, 26 November', 'half a page: 19 of 412 invoices were wrong', [[0, 'has not seen it'], [0, 'has not seen it'], [3, '"Yes, please!"'], [0, 'has not seen it']], 'If nobody nods here, the rest does not need to be written.')}</g>
        <g class="step-frame" data-caption="Step 2: Dagny goes to the person who will most likely be against it, before anybody else sees the plan.">${fr('Monday, 30 November', 'a draft with three options, shown to Piet alone', [[1, '"No signal there!"'], [0, 'has not seen it'], [3, 'for it'], [0, 'has not seen it']], 'This is the best comment of the two weeks.')}</g>
        <g class="step-frame" data-caption="Step 3: the plan is changed. The tablet shows the last known price with the words not final.">${fr('Tuesday, 1 December', 'the proposal has a new paragraph about the sheds', [[2, 'will ask drivers'], [0, 'has not seen it'], [3, 'for it'], [0, 'has not seen it']], 'Now the plan is better, and Piet has a part in it.')}</g>
        <g class="step-frame" data-caption="Step 4: now all of them get the doc. Each is asked by name, for one thing, until a day.">${fr('Wednesday, 2 December', 'open for comments until Tuesday, 5 pm', [[2, 'drivers: "fine"'], [2, 'wants the package'], [2, 'has a question'], [0, 'reads the first part']], '"Amara, please look at the shop part" works better than "comments welcome".')}</g>
        <g class="step-frame" data-caption="Step 5: Dagny answers each comment: changed, not changed because, or open with a name. The answers stand in the doc.">${fr('Tuesday, 8 December', '11 comments, 11 answers, one point is left', [[3, 'for it'], [2, 'still the package'], [3, 'has decided it'], [2, 'knows the point']], 'The one point: the package or the server?')}</g>
        <g class="step-frame" data-caption="Step 6: twenty minutes for one question. Lorcan hears both reasons and decides. Amara is not convinced, and helps.">${fr('Thursday, 10 December', 'decided: the server. Written down on the same day.', [[3, 'for it'], [2, 'other view, helps'], [3, 'for it'], [3, 'has decided']], 'Not all agree. But all know what was decided, and why.')}</g>
        <g class="step-frame" data-caption="Step 7: in March they look whether it was right. This was already promised in the record.">${fr('Monday, 15 March', 'corrections because of prices in February: 1', [[3, 'content'], [3, '"It works."'], [3, 'saves 6 hours'], [3, 'trusts the next doc']], 'This last step is the reason why the next doc is approved more quickly.')}</g>`
    }],
    bigPicture: [
      'A design doc has one job: some people should **decide** something, with little time and before it becomes expensive. All else follows from this. It is not a proof of how much you know. It is not the manual for the thing. And it is not a form with twelve parts that must be filled in.',
      { figure: 'cost' },
      'It has a second effect that you notice only when you write. In your head, a plan sounds complete. On paper, you suddenly see that you do not know what the tablets do without a signal. So the writing is worth it even if nobody reads it.',
      'The names differ. "RFC" often means a public round, as in the Rust project, where everybody can comment. "Design doc" is more often a text inside of a company. In an interview, treat them as the same, and say what your company does.'
    ],
    stepsIntro: [
      'We go with Dagny through the two weeks: first the question whether to write at all, then the page itself, then the people.'
    ],
    steps: [
      {
        title: 'ask whether it needs a doc at all',
        body: [
          'Ask four questions. How hard is it to **take back**? How many **teams** does it touch? How **long** is the work? And is the way really **not clear**? If you can answer all four with "little", write three sentences into the pull request and begin.',
          { figure: 'doors' },
          'The picture of the doors comes from the letters of Amazon to its shareholders. Decisions that you can take back should be made quickly, and with about 70 percent of the information that you wish to have. A doc of two pages for a two-way door is not careful, it is slow.',
          'There is another sign against it. If your text only says how you will build it, and has no alternatives, then there is nothing to decide. An article about design docs at Google says it like this: such a thing is a manual, and it would have been better to write the program at once.'
        ]
      },
      {
        title: 'begin with the problem, and with a number',
        body: [
          'Compare two first sentences. "The current pricing logic is messy and does not follow modern practices." And: "In October, 19 of 412 invoices were corrected by hand." With the first, the reader has to believe you. With the second, Lorcan can calculate what it costs.',
          'Then: why **now**? A problem that is three years old can wait another year. In our example, a new discount comes in February, and it would have to be built three times. This is the sentence that gets the time for it.',
          'If you have no number, get one before you write. One hour with the list of corrections is enough. And if the number is small, you have saved two weeks.'
        ]
      },
      {
        title: 'write what you do not do',
        body: [
          'Goals are sentences that you can **check** afterwards: "at most 2 corrections a month", and not "better prices".',
          'Non-goals are the part that is missing most often. They are not the opposite of the goals. "It should not crash" is no non-goal. They are things that would be **reasonable** too, and that somebody will surely ask for: new discounts, another way to keep the price list. If you do not write them down, each of them comes as a comment, and your plan grows until nobody can approve it any more.',
          { figure: 'page' }
        ]
      },
      {
        title: 'show real options, with the flaw of your favourite',
        body: [
          { figure: 'options' },
          'Two or three are enough. One of them is always "**do nothing**", because this is what happens if the doc is not approved. The template of the Rust project asks directly: what is the impact of not doing this?',
          'Be fair. Each option gets the reason that its best **defender** would give. A straw man is noticed, and then nobody believes the rest. And write the flaw of your own proposal yourself: "without a signal, the price is not final". If the reader finds it, it is an objection. If you write it, it is a price that you know.',
          'Then say which one you propose. A doc that ends with "we could do A or B" gives the work back to the reader.'
        ]
      },
      {
        title: 'say how it comes in, and how it goes back',
        body: [
          'This is what somebody with experience reads first. How do you see that it works? In our example, the server calculates silently for two weeks, and the differences are written down. Who gets it first? How do you go back, how long does this take, and what is lost?',
          '"Switching back takes a minute and loses nothing" makes a yes easy. It turns a one-way door into a two-way one. If there is a point from which you cannot go back, name it: "from here on, the old table is deleted".',
          'Name also what you do **not know**. An open question with a name and a date is a sign of care. An open question without them is a hole.'
        ]
      },
      {
        title: 'talk to people one by one, before all of them',
        body: [
          { figure: 'talk' },
          'Who can stop this? Who has to do work for it? Who will have to live with it at night? Go to these two or three people with the **draft**, and ask: "What is wrong with it?" Not: "Do you like it?"',
          'This is no trick behind the scenes. The aim is not to collect votes, but to find the flaws early, and to change the plan. If a talk changes nothing, you have only announced something.',
          'Then send it to everybody who is touched. Ask by **name** and for one part each, and say until when. And say what happens if nobody answers: "Without comments until Tuesday at 5 pm, I take it that the shop part is all right."'
        ]
      },
      {
        title: 'come to an end, and write it down',
        body: [
          { stepper: 'weeks' },
          'Each comment gets one of three answers: **changed**, **not changed, because…**, or **open, with a name**. If a discussion in the margin goes back and forth three times, talk for ten minutes and write down the result.',
          'The meeting is short and has one question. If nothing is open, you do not need it. Not everybody must agree. But it must be clear who decides, and the person decides after hearing the best reason against it.',
          'The result goes on one page, a decision record: what was the case, what was decided, what was not chosen, what follows. If you change your mind later, do not rewrite it. Write a **new** one that replaces it. So the old reasons stay readable.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Why docs get stuck' },
      { table: { title: 'What you see, and what helps', head: ['What you see', 'What is behind it', 'What helps'], rows: [['nobody comments', 'too long, or nobody was asked', 'one page, two names, one date'], ['fifty comments about details', 'the doc shows details', 'move them to the appendix'], ['"Let us talk about it once more"', 'nobody knows who decides', 'write the decider into the head'], ['the same objection in each meeting', 'it was never answered in writing', 'put it into the options, with its reason'], ['it grows with each round', 'no non-goals', 'write them, and say "later" kindly'], ['approved, and nothing happens', 'no one has the first step', 'a name and a day for week 1']] } },
      { callout: { kind: 'staff', paras: ['Approval is not the goal. A doc that ends with "no, we do not do this" after three days was a **good** doc. It has saved four weeks. Say this in an interview, best with an example of your own.'] } }
    ],
    staffIntro: 'At staff level, the question is less how you write a doc, and more what kind of decisions your group makes with docs.',
    staffPoints: [
      { title: 'Design the decision, not only the system', body: [
        'Before you write, find out who can say yes. If there are three who can each say no, and nobody who can say yes, then the best doc does not help. Clear this up first with your manager: "Can Lorcan decide this, if Piet and Amara were heard?" In many companies this is the real reason why things take months.'
      ] },
      { title: 'Protect the doubt', body: [
        'The higher your title, the less people contradict you. Then an approval says little. So invite the objection: give one person the task of making the case for the other option. Ask those with the least experience first, before the loud ones have spoken. And thank somebody in public for a comment that has changed the plan. Others see this.'
      ] },
      { title: 'Keep the paper small', body: [
        'Each company adds parts to its template and never removes any. After two years, there are parts for privacy, cost, accessibility and support, all of them filled with "not applicable". Then nobody writes docs any more, and decisions are made in chats. Make two forms: one page for most things, the long one only for one-way doors. And look once a year at which parts have ever changed a decision.'
      ] },
      { title: 'Go back and look', body: [
        'Few do this, and it is worth the most. Three months later: did the goal come true, and which risk did we not see? Write two lines under the record. So the group learns how well it guesses, and you find old decisions whose reasons are gone. "We chose this because the tablets are updated once a week" is worth a new look when they are updated each day.'
      ] }
    ],
    walks: [
      { label: 'before.txt: the first try (invented)', lang: 'text',
        code: `PRICING SERVICE ARCHITECTURE V2 (DRAFT)

The current pricing logic has grown over the years and is quite
messy. There is a lot of duplicated code, and it does not follow
modern best practices. In this document I describe a new pricing
service, which will be written in TypeScript with a clean layered
architecture. It will have a repository layer, a rules engine and a
cache. The rules engine is based on a tree of conditions, as shown
in the class diagram on page 4. All clients should migrate to the
new service as soon as possible. Alternatives such as a shared
library were considered, but they are not scalable.`,
        notes: [
          'It begins with the solution. How many invoices were wrong, and what this costs, stands nowhere.',
          '"Messy", "modern", "scalable": three words that nobody can check.',
          '"As soon as possible" for "all clients": Piet hears that somebody else plans the work of Piet’s team.'
        ] },
      { label: 'doc.txt: the whole design doc (invented)', lang: 'text',
        code: `ONE PLACE FOR PRICES
Author: Dagny     Decides: Lorcan, on Thursday 10 December
Status: open for comments until Tuesday 8 December, 5 pm
Asked by name: Piet (tablets), Amara (shop), Ines (invoices)

IN SHORT
We calculate the price of a pallet in three programs. They do not
agree. I propose that only the server calculates it, and that shop,
order form and tablets ask for it. It takes two people four weeks.

WHY NOW
In October, 19 of 412 invoices were corrected by hand, because the
price on the order was another one than on the invoice. Each took
Ines about 20 minutes. On 1 February a new discount for road salt
comes. We would have to build it three times.

GOALS
1. For the same order, all programs show the same price.
2. Corrections because of prices: from 19 to at most 2 a month.
3. A new discount needs one change in one place.

NOT GOALS
- New discounts. They come later, and will then be easier.
- Another way to keep the price list. It stays a spreadsheet.
- Prices in other currencies.

PROPOSAL
The server gets one new question: "What does this order cost?" The
answer has the price, the discount and the time until it is valid.
Shop and order form ask at each change of the order. The tablets in
the sheds often have no signal. They show the last known price with
the words "not final", and the server calculates it when the order
arrives. (Fields and examples: appendix A.)

OPTIONS
0. Do nothing. No work now. About 6 hours of corrections a month,
   and the new discount three times.
1. A shared package in all three programs. Works without a signal.
   But the tablets are updated only once a week, so for days there
   would be two prices again.
2. The server calculates (proposed). One place, at once. But
   without a signal there is only a price that is not final.

RISKS
- The server is down: the shop can take no orders. Today it can not
  take any without it either.
- The drivers do not trust "not final". Piet asks three of them
  before we build it.

HOW IT COMES IN, AND HOW IT GOES BACK
Week 1-2: the server calculates too, nobody sees it, and we write
down each difference. Week 3: shop. Week 4: order form and tablets.
Each has a switch. Switching back takes a minute and loses nothing,
because the old code stays until the end of February.

OPEN QUESTIONS
- May an order go out if the final price is higher than the one
  shown? Ines, by 7 December.`,
        notes: [
          '443 words, about two pages. Fields and examples are in an appendix that only the builders read.',
          'The head says who decides and when. This is the line that is missing in most docs.',
          'Look at the risks: the first one is honest and small, the second has a name and a step.'
        ] },
      { label: 'comments.txt: how objections are answered (invented)', lang: 'text',
        code: `PIET    The sheds have no signal for half of the day. This does not
        work for us.
DAGNY   You are right, I had missed it. Changed: the tablet shows
        the last known price with "not final". Is that enough for
        the drivers?
PIET    I will ask three of them by Friday.

AMARA   Why not GraphQL for the new question?
DAGNY   It is one question with one answer. Both ways work, and we
        can change it later in a day. I stay with what the server
        has today.

INES    What if the final price is higher than the one shown?
DAGNY   Good question, and not mine to answer. It is now an open
        question with your name and 7 December. Is that all right?

LORCAN  Could we do the shop first and look?
DAGNY   Yes. That is now the plan for week 3.

AMARA   I would still prefer the shared package.
DAGNY   I have added your reason, "works without a signal", to
        option 1. Lorcan decides on Thursday between the two.`,
        notes: [
          'The first lines come from the talk with Piet. Dagny wrote them into the doc, so that all can see why the plan was changed.',
          'The question about GraphQL gets a short answer. It is a two-way door, so it is not worth a debate here.',
          'Amara’s reason stands in the doc now. So it does not have to be repeated in the meeting.'
        ] },
      { label: 'record.txt: the page that remains (invented)', lang: 'text',
        code: `DECISION 14: ONE PLACE FOR PRICES
Status: accepted on 10 December 2026 by Lorcan

Context
The price of a pallet was calculated in three programs that did not
agree. In October, 19 of 412 invoices were corrected by hand.

Decision
Only the server calculates prices. Shop, order form and tablets ask.
Tablets without a signal show the last price with "not final".

Not chosen
A shared package. It works without a signal, but the tablets are
updated only once a week. Amara preferred it, and supports the plan.

What follows
+ A new discount is one change.
- Orders from the sheds have a final price only later.
- The old code must be removed by the end of February (Dagny).
We look at it again on 15 March: were there at most 2 corrections?`,
        notes: [
          'It follows the form of Michael Nygard, with title, status, context, decision and consequences. "Not chosen" is our addition.',
          'The disadvantages stand there too, each with a minus.',
          'Keep it next to the code, so that it is found by the person who asks "why?" in a year.'
        ] }
    ],
    demos: [
      {
        title: 'How much paper does this change need?',
        intro: 'Answer the four questions for a change that you have in mind.',
        markup: `<div class="demo-controls"><label>To take it back needs <select class="rf-back"><option value="0">minutes</option><option value="1">days</option><option value="3">months, or it is impossible</option></select></label><label>It touches <select class="rf-who"><option value="0">only my team</option><option value="1" selected>one other team</option><option value="2">several teams or customers</option></select></label><label>The work takes <select class="rf-long"><option value="0">some days</option><option value="1" selected>some weeks</option><option value="2">months</option></select></label><label>The way is <select class="rf-clear"><option value="0">clear to all</option><option value="1" selected>not clear</option></select></label></div>
          <div class="demo-stage"><p class="rf-out"></p><ul class="rf-list"></ul></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-out{margin:0 0 8px;font-weight:700;border-left:4px solid #60a5fa;padding-left:10px}.rf-list{margin:0;padding-left:20px}:root[data-theme="light"] .rf-out{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => +$(s).value;
          const LEVELS = [['Just do it.', ['three sentences in the pull request: what, why, how to go back'], 'Nobody has to wait for this.'], ['One page, and two people who are asked by name.', ['problem with a number', 'two options and "do nothing"', 'how it goes back', 'an answer within three days'], 'Send it today. A meeting is most likely not needed.'], ['A design doc of about two pages, with a date for the decision.', ['all of the parts, with non-goals', 'talks with the doubters first', 'comments for about a week', 'one person who decides', 'a record afterwards'], 'Plan about two weeks from the first draft to the decision.']];
          function draw() {
            const back = v('.rf-back'), points = back + v('.rf-who') + v('.rf-long') + v('.rf-clear');
            let level = points <= 1 ? 0 : points <= 3 ? 1 : 2; if (back === 3) level = 2; if (!v('.rf-clear') && back < 3) level = Math.min(level, 1);
            G.put($('.rf-out'), LEVELS[level][0]); G.put($('.rf-list'), ...LEVELS[level][1].map(t => G.el('li', {}, t)));
            G.put($('.rf-read'), LEVELS[level][2] + (back === 3 ? ' First ask: can a switch or a copy make it possible to go back?' : !v('.rf-clear') && points > 3 ? ' If the way is clear to all, inform them, and do not ask for a decision that is already there.' : ''));
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); draw();
        },
        read: 'The first question weighs the most. The borders between the three levels are a rule of thumb of this guide, and not a standard.'
      },
      {
        title: 'Check your first page',
        intro: 'Paste your own text, or load one of the two examples. Nothing is stored or sent.',
        markup: `<div class="demo-controls"><button type="button" class="rc-bad">Load the weak example</button><button type="button" class="rc-good">Load the good example</button></div>
          <div class="demo-stage"><label class="rc-label">Your text <textarea class="rc-text" rows="8"></textarea></label><ul class="rc-list"></ul></div><p class="demo-readout rc-read" aria-live="polite"></p>`,
        css: '.rc-label{display:block}.rc-text{display:block;width:100%;box-sizing:border-box;margin-top:4px}.rc-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px}.rc-list li{border-left:4px solid #f87171;padding-left:10px}.rc-list li.rc-ok{border-color:#34d399}:root[data-theme="light"] .rc-list li{border-color:#b91c1c}:root[data-theme="light"] .rc-list li.rc-ok{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), BAD = 'The current pricing logic is quite messy and does not follow modern best practices. In this document I describe a new pricing service with a clean, scalable architecture. All clients should migrate as soon as possible.', GOOD = 'We calculate the price of a pallet in three programs, and they do not agree. In October, 19 of 412 invoices were corrected by hand. I propose that only the server calculates it.\nNot goals: new discounts, other currencies.\nOptions: do nothing, a shared package, the server.\nSwitching back takes a minute and loses nothing.\nLorcan decides on 10 December.';
          const CHECKS = [['a number in the first 60 words', t => /\d/.test(t.split(/\s+/).slice(0, 60).join(' '))], ['what is not a goal', t => /\b(not goals?|non-?goals?|not a goal|out of scope)\b/i.test(t)], ['the option to do nothing', t => /\b(do|doing) nothing\b|\bleave it as it is\b/i.test(t)], ['a way back', t => /\b(roll(ing)? ?back|switch(ing)? back|go(es|ing)? back|revert)\b/i.test(t)], ['who decides', t => /\b(decides?|decider|approver)\b/i.test(t)], ['a day', t => /\b(\d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*|(mon|tues|wednes|thurs|fri)day|\d{4}-\d\d-\d\d)\b/i.test(t)], ['no words that nobody can check', t => !/\b(messy|clean|modern|scalable|best practices?|robust|as soon as possible)\b/i.test(t)]];
          function check() {
            const text = $('.rc-text').value.trim(), n = text ? text.split(/\s+/).length : 0; if (!n) { G.put($('.rc-list')); G.put($('.rc-read'), 'No text yet.'); return; }
            const done = CHECKS.map(([name, f]) => [name, f(text)]); G.put($('.rc-list'), ...done.map(([name, good]) => G.el('li', { class: good ? 'rc-ok' : '' }, (good ? 'found: ' : 'missing: ') + name)));
            G.put($('.rc-read'), n + ' words, ' + (n < 200 ? 'less than a minute' : 'about ' + Math.max(1, Math.round(n / 200)) + ' min') + ' to read. ' + done.filter(d => d[1]).length + ' of ' + CHECKS.length + ' found.');
          }
          $('.rc-text').addEventListener('input', check); $('.rc-bad').addEventListener('click', () => { $('.rc-text').value = BAD; check(); }); $('.rc-good').addEventListener('click', () => { $('.rc-text').value = GOOD; check(); }); check();
        },
        read: 'The check only looks for words. It cannot know whether your number is right or your options are fair. A person can.'
      }
    ],
    mistakes: [
      { wrong: 'Begin with the solution: "I describe a new service…"', right: 'Begin with the problem, a number, and why now.' },
      { wrong: 'Twelve pages, to be on the safe side.', right: 'Two pages for the decision, and an appendix for the builders.' },
      { wrong: 'Leave out the non-goals.', right: 'Write down the reasonable things that you do not do.' },
      { wrong: 'The other options are obviously silly.', right: 'Give each the reason of its best defender, and "do nothing" too.' },
      { wrong: 'Send it to forty people with "comments welcome".', right: 'Ask three people by name, for one part each, until a day.' },
      { wrong: 'Wait until all agree.', right: 'Hear the best reason against it, and let one person decide.' },
      { wrong: 'After the approval, the doc is forgotten.', right: 'Write one page with the decision, and look at the number again in three months.' }
    ],
    say: [
      'A design doc is there for a decision. I write one when the change is hard to take back, touches several teams, or when the way is not clear. Otherwise I just do it.',
      'I start with the problem and a number, then goals and non-goals, two or three real options with "do nothing", my proposal with its flaw, and how it goes back.',
      'Before the review, I talk to the people who will most likely be against it, one by one, and I change the plan. In the meeting, there should be no surprise.',
      'One person decides on a fixed day. Then I write a short record, and after some months I look whether it was right.'
    ],
    follow: [
      ['Tell me about a doc of yours that was not approved.', 'Take a real one. Say what you proposed, which reason stopped it, and that the reason was good. For example: the cost was larger than the problem, and a comment showed it. Then what you did with it: you used the smaller option, or you closed the doc with one line about why. The interviewers want to hear that you can let go of an idea, and that the doc has done its work with a no as well.'],
      ['Somebody very senior is against it and gives no reason. What do you do?', 'I ask alone, and not in the group: "What would have to be true so that you could live with it?" Often there is an old experience behind it, for example an incident from three years ago. That is a risk that belongs into the doc. If there is still no reason, I write down the objection as I have understood it and ask whether this is right. Then the decider has it before them. I do not need everybody’s yes, but I need everybody’s reason.'],
      ['How do you keep a doc from becoming a design by committee?', 'With non-goals, and with one author. I take every comment seriously, but I do not build every wish in. For each I ask: does this change the decision? If not, it goes to "later". And I keep one voice in the text. If five people write in it, it becomes a list of compromises, and nobody stands behind it.'],
      ['Do you still write docs when an AI tool can write them in a minute?', 'It can write the text, but the work is in knowing the number, in the talk with Piet and in the choice. A long and smooth text without these is worse than half a page, because others must read it. I use such a tool for shortening, for the question "which objection is missing?", and for the record at the end. What stands in it, I must be able to defend myself.'],
      ['What if you are in a hurry, and the change is hard to take back?', 'Then I make the doc shorter, but not the thinking. Half an hour with the two people who know most, one page during the talk: problem, choice, way back. And I look for the part that can wait. Often only a small piece of the change is a one-way door, and the rest can start today. After an incident, I write the page the next day.']
    ],
    quiz: [
      ['A change takes three days, touches only your team, and goes back with a switch. Do you write a doc?', 'No. A few sentences in the pull request are enough.'],
      ['What is wrong with the non-goal "it should not be slow"?', 'It is the opposite of a goal. A non-goal is something reasonable that you leave out on purpose.'],
      ['Which option belongs in every doc?', '"Do nothing", because this is what happens without a yes.'],
      ['Why do you write down the flaw of your own proposal?', 'So that it is a known price, and not a discovery of the reader.'],
      ['What do you ask a doubter before the meeting?', '"What is wrong with it?", with a draft that can still be changed.'],
      ['Which three answers can a comment get?', 'Changed. Not changed, because. Or open, with a name.'],
      ['A decision from last year is changed. What happens with the old record?', 'It stays, and is marked as replaced by the new one.']
    ],
    takeaways: [
      'A doc is there for a decision.',
      'Problem and number first, solution later.',
      'Non-goals keep it small.',
      '"Do nothing" is an option.',
      'Name your own flaw.',
      'Say how it goes back.',
      'Talk to the doubters first, and alone.',
      'One person, one day, one page that remains.'
    ],
    related: ['staff-influence-without-authority', 'beh-disagree-and-commit', 'migration', 'staff-tech-debt-business', 'staff-estimating-roadmapping'],
    staff: [
      'Find out who can say yes before you write.',
      'Give one person the task of defending the other option.',
      'Keep two forms: one page, and the long one for one-way doors.',
      'Write two lines under each record after three months.'
    ],
    sources: [
      ['Malte Ubl: Design Docs at Google', 'https://www.industrialempathy.com/posts/design-docs-at-google/'],
      ['Michael Nygard: Documenting Architecture Decisions', 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions'],
      ['Martin Fowler: Architecture Decision Record', 'https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html'],
      ['Rust: RFC template', 'https://github.com/rust-lang/rfcs/blob/master/0000-template.md'],
      ['Rust: RFC process', 'https://rust-lang.github.io/rfcs/0002-rfc-process.html'],
      ['Amazon: 2016 letter to shareholders', 'https://www.aboutamazon.com/company-news/2016-letter-to-shareholders'],
      ['Microsoft: Design decision log', 'https://playbook.microsoft.com/code-with-engineering/design/design-reviews/decision-log/']
    ],
    portal: {
      good: [
        'Write one only for a real decision: hard to undo, several teams, or unclear. Head: author, decider, date. Then problem with a number and why now, checkable goals, **non-goals**, 2 to 3 options incl. "do nothing", proposal with its own flaw, rollout and way back, open questions with names.',
        'Show the draft 1:1 to the likely doubters and change it; ask reviewers by name, per part, with a deadline; every comment gets "changed", "not changed because" or "open, owner". One person decides; keep a one-page record, supersede it instead of editing, check the number after 3 months.'
      ],
      code: { lang: 'text', tags: ['staff', 'communication'], src: "TITLE\nAuthor:            Decides: <one name>, on <day>\nAsked by name: <who, for which part>   Comments until: <day, time>\n\nIN SHORT        problem, proposal, cost (4 lines)\nWHY NOW         one number, and what happens if we wait\nGOALS           1 to 3 sentences that can be checked afterwards\nNOT GOALS       reasonable things that we leave out on purpose\nPROPOSAL        half a page, details in the appendix\nOPTIONS         0. do nothing   1. ...   2. ... (each: best reason, price)\nRISKS           what could go wrong, and how we would see it\nIN, AND BACK    steps, who gets it first, how to undo it, what is lost\nOPEN QUESTIONS  question, name, day\n\nAFTERWARDS: record = status, context, decision, not chosen, what follows (+ and -), day of the second look" }
    }
  });
})();
