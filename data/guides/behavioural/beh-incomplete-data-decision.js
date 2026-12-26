(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: part of the answer, its share of the time, what the listener learns.
  const PARTS = ['stakes', 'knew', 'waiting', 'mistakes', 'net', 'people', 'looking back'];
  const fr = (n, said, heard, k = 'd-good') => `${PARTS.map((p, i) => `<rect class="${i < n ? 'f-green' : i === n ? 'f-blue' : 'f-none'}" x="${14 + i * 99.5}" y="14" width="94" height="28" rx="4"/>${T(61 + i * 99.5, 33, p, S + ' d-mid')}`).join('')}${B(14, 60, 692, 44, 'f-blue', [said, R])}${T(360, 136, heard, k + ' d-small d-mid')}`;

  registerGuide('beh-incomplete-data-decision', {
    schema: 2,
    id: 'beh-incomplete-data-decision', track: 'behavioural', order: 12, level: 'Hard',
    title: 'Tell me about a decision you made with incomplete data',
    concepts: ['decision making', 'risk', 'leadership'],
    verified: '2026-12-26',
    goal: 'Sunday, four in the afternoon. Tomorrow at eight, 3,000 families want to register for holiday camps, all at the same minute. Three of forty test families write that the new form cannot be sent. Nobody knows why, and nobody knows how many it will hit tomorrow. By eight in the evening Xanthe has to decide. By the end of this guide you will be able to tell a story like this in two minutes, so that the listener does not hear "it went well" but **how you think** when you do not know enough. And you will have a simple calculation with which you can decide even without knowing the chance.',
    question: ['Tell me about a decision that you had to make without having all the information.'],
    ask: [
      'What did you **know**, and what did you only suppose?',
      'Why did you not wait?',
      'How would you have **noticed** that you were wrong?',
      'Would you decide the same way today?'
    ],
    plain: 'You had to choose between two ways, and something important was unknown. How did you still choose sensibly instead of tossing a coin?',
    expects: [
      'That you keep apart what you knew and what you **supposed**.',
      'That you compare the two possible **mistakes** and not only the two ways.',
      'That waiting was a choice with a price too.',
      'That you had written down beforehand what would show you that you were wrong.',
      'That you judge the decision by what you knew then, and not by how it turned out.'
    ],
    words: [
      ['Incomplete data', 'Something that matters is missing, and you cannot get hold of it in time.'],
      ['Supposition', 'Something you think is true but have not checked.'],
      ['Stakes', 'What can be lost or won.'],
      ['One-way door', 'A decision that cannot be reversed, or only at a high price.'],
      ['Two-way door', 'A decision from which you can go back easily.'],
      ['Tipping point', 'The chance from which on the other way becomes the better one.'],
      ['Tripwire', 'A sign fixed beforehand. If it appears, you do something else.'],
      ['Precaution', 'Something that always costs a little and prevents great damage.'],
      ['Resulting', 'Judging a decision by its outcome. A mistake that almost everybody makes.'],
      ['Hindsight', 'Looking back with the knowledge of today.'],
      ['STAR', 'Situation, task, action, result. A frame for telling stories.']
    ],
    prereqs: [['star', 'the frame for every story in an interview'], ['beh-ambiguous-problem', 'when even the question is unclear'], ['staff-estimating-roadmapping', 'why a range is more honest than a number']],
    analogy: {
      title: 'umbrella or not?',
      paras: [
        'You are leaving the house, and the sky is grey. You do not know whether it will rain. Nobody then says: "I will decide when I have complete data." You think differently: the umbrella is a little annoying, always. Getting wet in a suit before an interview is bad, but only if it rains. So you take it along, even if rain is not very likely.',
        'You have just compared two mistakes. Carrying an umbrella for nothing: small. Standing in the rain without one: large. That is why you do not need to know exactly how likely rain is. You only need to know whether it is likely **enough**. And if in the evening it has stayed dry, the umbrella was not a mistake.'
      ]
    },
    figures: [
      {
        id: 'mistakes', viewBox: '0 0 720 208', title: 'Not two ways, but four outcomes',
        desc: 'New form and the worry is wrong: costs nothing. New form and the worry is right: about 30 days, places gone. Old form and the worry is wrong: 4 days for nothing. Old form and the worry is right: 4 days, well spent.',
        caption: 'Look at the two outcomes in which you were wrong: 4 against 30. This comparison is the heart of the story.',
        svg: `${T(300, 24, 'the worry is wrong', S + ' d-mid')}${T(570, 24, 'the worry is right', S + ' d-mid')}${T(14, 74, 'new form', R)}${T(14, 154, 'old form', R)}${B(170, 38, 260, 62, 'f-green', ['nothing', 'd-bold d-small'], ['everything fine', S])}${B(440, 38, 260, 62, 'f-red', ['about 30 days', 'd-bold d-small'], ['places gone, not reversible', S])}${B(170, 118, 260, 62, 'f-yellow', ['4 days', 'd-bold d-small'], ['for nothing', S])}${B(440, 118, 260, 62, 'f-green', ['4 days', 'd-bold d-small'], ['well spent', S])}`
      },
      {
        id: 'tip', viewBox: '0 0 720 230', title: 'The tipping point: from one in eight on',
        desc: 'Axis: chance that the worry is right, 0 to 100 per cent. Flat line at 4 days for the old form. Rising line for the new form, up to 30 days. They cross at 13 per cent. Three of forty in the test and the same tablet: somewhere between 20 and 70.',
        caption: 'Xanthe did not know the chance. But everything that seemed plausible was to the right of the crossing. So the missing number was not needed.',
        svg: `<line class="d-line" x1="60" y1="180" x2="700" y2="180"/><line class="d-line" x1="60" y1="20" x2="60" y2="180"/><rect class="f-blue" x="188" y="24" width="320" height="156" opacity=".5"/><path class="d-arrow-bad" style="marker-end:none" d="M60 180 L700 30"/><path class="d-arrow-good" style="marker-end:none" d="M60 160 H700"/><line class="d-line d-dash" x1="145" y1="30" x2="145" y2="180"/>${T(145, 24, '13 %', 'd-bold d-small d-mid')}${T(690, 152, 'old form: 4 days', 'd-good d-small d-end')}${T(600, 40, 'new form', 'd-bad d-small d-end')}${T(348, 44, 'here, somewhere', S + ' d-mid')}${T(60, 200, '0', S + ' d-mid')}${T(700, 200, '100 %', S + ' d-end')}${T(380, 220, 'chance that many families are affected', S + ' d-mid')}`
      },
      {
        id: 'know', viewBox: '0 0 720 186', title: 'Known, supposed, unknown',
        desc: 'Known: 3 of 40 could not send; the same tablet; the old form worked for two years. Supposed: it is because of the tablet. Unknown: how many of the 3,000 have it.',
        caption: 'In an interview you say it in exactly this order. Two facts, one supposition, one gap. More would be a list.',
        svg: `${B(14, 20, 224, 130, 'f-green', ['known', 'd-bold d-small'], ['3 of 40 cannot send it', S], ['all have the same tablet', S], ['the old form has worked', S], ['for two years', S])}${B(248, 20, 224, 130, 'f-yellow', ['supposed', 'd-bold d-small'], ['it is because of the', S], ['tablet', S])}${B(482, 20, 224, 130, 'f-none d-dash', ['unknown', 'd-bold d-small'], ['how many of the 3,000', S], ['families have it', S])}`
      },
      {
        id: 'wait', viewBox: '0 0 720 200', title: 'Waiting is a decision too',
        desc: 'Timeline Sunday 16:00 to Monday 8:00. Until 20:00 one can go back and test. After that the door closes: only the new form remains. On Friday one would know everything, but then the places have been given out.',
        caption: 'Whoever waits until everything is known has decided as well. Here for the new form.',
        svg: `<line class="d-line" x1="20" y1="90" x2="700" y2="90"/>${[[50, '16:00', '3 letters'], [190, '17:10', 'decided'], [340, '20:00', 'last chance'], [520, 'Mon 8:00', '3,000 families'], [655, 'Friday', 'all is known']].map(([x, a, b], i) => `<circle class="${i === 2 ? 'f-red' : i === 4 ? 'f-grey' : 'f-blue'}" cx="${x}" cy="90" r="7"/>${T(x, 70, a, 'd-bold d-small d-mid')}${T(x, 116, b, S + ' d-mid')}`).join('')}<rect class="f-green" x="40" y="136" width="300" height="32" rx="4"/>${T(190, 157, 'going back is possible', S + ' d-mid')}<rect class="f-red" x="346" y="136" width="330" height="32" rx="4"/>${T(511, 157, 'whoever waits has chosen the new form', S + ' d-mid')}`
      },
      {
        id: 'judge', viewBox: '0 0 720 190', title: 'Good decision, good outcome: two different things',
        desc: 'Good decision and good outcome: deserved. Good decision and bad outcome: bad luck. Bad decision and good outcome: luck, the most dangerous one. Bad decision and bad outcome: that serves one right.',
        caption: 'Interviewers know the box at the bottom left well. Many stories are in it without the person noticing.',
        svg: `${T(285, 24, 'it went well', S + ' d-mid')}${T(570, 24, 'it went badly', S + ' d-mid')}${T(14, 66, 'thought through', R)}${T(14, 136, 'tossed a coin', R)}${B(150, 36, 270, 52, 'f-green', ['deserved', R])}${B(435, 36, 270, 52, 'f-blue', ['bad luck: decide the same again', R])}${B(150, 106, 270, 52, 'f-red', ['luck: learns the wrong thing', R])}${B(435, 106, 270, 52, 'f-grey', ['to be expected', R])}`
      }
    ],
    steppers: [{
      id: 'talk', viewBox: '0 0 720 150', title: 'The answer in two minutes, part by part',
      desc: 'Seven frames, one for each part of the answer: stakes, facts, waiting, mistakes, safety net, people, looking back. Each time one sentence and what the listener learns from it.',
      svg: `<g class="step-frame" data-caption="Part 1, 15 seconds: what is at stake and until when? Without this the listener does not know why it was difficult. No technology here.">${fr(0, '"On Monday at eight, 3,000 families want places at the same time."', 'the listener understands: this matters')}</g>
        <g class="step-frame" data-caption="Part 2, 20 seconds: two facts and one gap, clearly separated. That is what the question asks about, and most people skip it.">${fr(1, '"Three of forty failed. What I did not know: how many have that tablet."', 'keeps knowing and supposing apart')}</g>
        <g class="step-frame" data-caption="Part 3, 10 seconds: why not simply wait? One reason with a time. Otherwise it sounds like impatience.">${fr(2, '"After eight in the evening nobody could have tested the old form."', 'waiting had a price, and it was seen')}</g>
        <g class="step-frame" data-caption="Part 4, 30 seconds: the heart. Not: I had a good feeling. But: if I am wrong in this way it costs 4 days, in the other way 30.">${fr(3, '"Going back was right from a chance of about one in eight."', 'thinks in mistakes, not in hopes')}</g>
        <g class="step-frame" data-caption="Part 5, 10 seconds: what would have shown that it was wrong, and what then? Fixed beforehand, not found afterwards.">${fr(4, '"Five letters before 8:20, and we open the telephone line."', 'had a plan for being wrong')}</g>
        <g class="step-frame" data-caption="Part 6, 15 seconds: somebody was against it. What did you do with that? Take the objection seriously and say what you agreed on.">${fr(5, '"I asked what would change Wilfred&#39;s mind."', 'decides with people and not over their heads')}</g>
        <g class="step-frame" data-caption="Part 7, 20 seconds: how it turned out, what you learnt later, and whether you would do the same again. Honestly, even if it makes you look smaller.">${fr(6, '"I had put the damage too high. I would still go back."', 'judges by what was known then')}</g>`
    }],
    bigPicture: [
      'At first sight this question asks for courage. In truth it asks how you think when something is missing. A person who says "I trusted my gut feeling, and it went well" has told of luck. A person who says "I did not know the chance, but I knew from which chance on it would be right" has shown a method that will also work next time.',
      { figure: 'mistakes' },
      'So the secret is a small turn. Do not ask: "What is going to happen?" You cannot know that. Ask: "If I am wrong, which mistake would I rather have made?" For that you often know enough.'
    ],
    stepsIntro: ['Xanthe, Swanmere and the numbers are invented, as an example of how such a story is built. Tell a **true** story of your own. The calculation behind it is real: two small programs with seven tests.'],
    steps: [
      {
        title: 'find a story that fits',
        body: [
          { stepper: 'talk' },
          'A good one has four marks. Something important was really missing. There was a day by which it had to be decided. **You** decided, or at least your proposal was accepted. And you know today how it turned out.',
          'It does not have to be large. "We did not know whether customers still use the old print function, and wanted to remove it" is a good story. Not a good one is a decision that took three months. Then the data was not incomplete, there was a project. And not a good one either: a choice between two libraries in which nothing would have been bad.'
        ]
      },
      {
        title: 'separate what you knew from what you supposed',
        body: [
          { figure: 'know' },
          'Say it in one breath: "I knew that three of forty had failed and that all three had the same tablet. I did not know how many families have it." This is the actual answer to the question. Many people only say: "We did not have all the information."',
          'Watch out for suppositions that look like facts. "It is because of the tablet" was a supposition at that time. Xanthe said so, and so nobody spent the evening repairing the wrong thing.',
          'Get hold of what is **cheap** first. One look at last year’s statistics, one call. If after ten minutes you would have known more, "I did not have the data" is an excuse, and the interviewer will ask.'
        ]
      },
      {
        title: 'say what waiting would have cost',
        body: [
          { figure: 'wait' },
          'Sentences such as "It had to be quick" do not help. A time helps, and a reason: at eight in the evening the last person went home who could test the old form. After that, there was only one way.',
          'The opposite is just as strong. If it could easily have been reversed, say so: "It was a switch that I could turn back in a minute, so I did not need more data." Amazon calls these two-way doors, and Jeff Bezos wrote in 2016 that most decisions should probably be made with around 70 per cent of the information one wishes one had. That applies to doors through which one can go back. With the others, more time is allowed.'
        ]
      },
      {
        title: 'compare the mistakes',
        body: [
          { figure: 'tip' },
          'Now the calculation. Going back costs 4 days, always. Carrying on costs nothing, or 30 days if the worry is right. `tipping` divides: 4 by 30 is 0.13. So if the chance is greater than about one in eight, going back is right.',
          'Look at what has happened. The question "How likely is it?" could not be answered. The question "Is it more likely than one in eight?" could. After three out of forty with the same tablet, nobody in the team would have bet on less.',
          'The 4 and the 30 are estimates. That is all right as long as you say so and check how sensitive the result is: if the damage were only 15 days, the point would be at 27 per cent. In an interview, one sentence on this is enough. You do not have to draw a graph.',
          { callout: { kind: 'warn', paras: ['Do not invent a calculation afterwards that you did not do. "We compared roughly: a few days of work against families without a place" is honest and strong enough. A made-up number falls apart at the first question.'] } }
        ]
      },
      {
        title: 'know when one more check is worth it',
        body: [
          'Between deciding and waiting there is a third way: checking something quickly. `checkFirst` works out whether it pays off. That Sunday, a trial with borrowed tablets would have cost about half a day of work and would have found the fault in 8 of 10 cases. Result: 4.1 days instead of 4. Not worth it.',
          'The reason is instructive. A check is only worth something if it can **change** your decision. If going back is that cheap, you will go back anyway, almost whatever comes out. If going back had cost 12 days, the same check would have been very worthwhile: 6.6 instead of 12.',
          'That is a good sentence for an interview: "I asked myself which answer would change my mind. There was none that we could have got by eight."'
        ]
      },
      {
        title: 'write down beforehand when you are wrong',
        body: [
          'Xanthe wrote ten lines on Sunday at 17:10. In them is a **tripwire**: if five letters about the old form come in before 8:20, Zebedee opens the telephone line. With a number, a time and an act.',
          'Why beforehand? On Monday at 8:10, with three letters in front of you, everybody finds a reason to wait a little longer. The person of Sunday was calmer.',
          'The note also has a second use. Half a year later somebody asks: "Why on earth did you go back?" Then there is what was known at that time, including the objection by Wilfred. Without this, memory tells the story as if everything had been clear.'
        ]
      },
      {
        title: 'judge it honestly',
        body: [
          { figure: 'judge' },
          'On Friday the numbers came: only two in a hundred families had this tablet. About 60, not hundreds. Xanthe had put the damage too high. This is the most valuable part of the answer, and many leave it out, since it does not shine.',
          'Annie Duke, who played poker for a living, calls it "resulting" when one judges a decision by how it turned out. A good hand can lose. So the last sentence has two parts: "With what I knew, I would do it again. **And** this is what I have changed, so that next time I know more."',
          { table: { title: 'What you say, and what is heard', head: ['You say', 'What is heard'], rows: [
            ['"I had a good feeling."', 'Luck. And next time?'],
            ['"We had no data."', 'Did you look for any?'],
            ['"It had to be quick."', 'Who said so, and why?'],
            ['"It went well."', 'Would it have been right if it had gone badly?'],
            ['"From one in eight on, going back was right."', 'Somebody who can think'],
            ['"I had put the damage too high."', 'Somebody I can believe']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'Tell your story aloud and stop the time. Two minutes are about 280 words. If it is longer, take out technology first, never the comparison of the mistakes.',
      'Leave something for the questions. Mostly the first one is: "Why not wait?" or: "What if you had been wrong?" If you have both ready, the conversation becomes easier than the answer.'
    ],
    staffIntro: 'For a staff-level role the story should be larger in four ways: you decided for others too, you made the way of deciding visible, you know when to go slowly, and you improve what will be known next time.',
    staffPoints: [
      { title: 'Help a group to decide', body: [
        'At staff level you often do not decide alone. Tell how you got six people with four opinions to a result. What helps: first everybody writes down **on their own** how likely they think it is, then all show it at the same time. If the numbers are between 20 and 70 per cent and the tipping point is at 13, the argument is over although nobody agrees about the number. If they lie on both sides of it, you know precisely what you still have to talk about.',
        { callout: { kind: 'staff', paras: ['Ask the person who is against it: "What would you have to see to change your mind?" If there is an answer, get hold of exactly that. If there is none, it is not about the data. Then it is about something else, for example about three months of work that nobody has thanked Wilfred for.'] } }
      ] },
      { title: 'One-way doors go slowly', body: [
        'Have a second, short story ready in which you waited **on purpose**. Deleting customer data, changing a public interface, choosing a payment provider for five years: here one more week is cheap. A good way to it is making the door smaller. Not "switch over all customers", but two hundred of them. Then the one-way door has become a two-way door, and you do not need to know so much. Whoever only tells stories about speed appears to have only one gear.'
      ] },
      { title: 'Look for the reason why it can go wrong', body: [
        'Gary Klein describes a simple exercise, the premortem: "It is Friday, and it went terribly. What happened?" Each person writes down two reasons for themselves. People find other things in this way than if one asks "Do you see any risks?", since nobody has to be against anything. At Swanmere it took ten minutes, and Zebedee wrote: "The old form does not know the two new camps." It was true. They were added by hand at half past six.'
      ] },
      { title: 'Make sure that you know more next time', body: [
        'The best decision with incomplete data is the one that does not come up a second time. After that weekend the test families give their device when they sign up, the test is two weeks before, and going back takes ten minutes instead of two hours. The third point is the strongest: if going back costs almost nothing, you may be wrong more often. Collect your decisions in one place and read them once a year. Not to count hits, but to see whether you always err in the same direction. Xanthe tended to estimate damage too high. It is good to know that.'
      ] }
    ],
    walks: [
      { label: 'answer.txt: the answer in two minutes (invented)', lang: 'text',
        code: `"In spring I looked after the registration for holiday camps in
Swanmere. On Monday at eight, three thousand families want places
at the same time. On Sunday at four I found three letters from our
test families: the new form could not be sent.

I knew two things. Three of forty had failed, and all three had the
same kind of tablet. What I did not know: how many families own
that tablet, and whether the tablet was the reason at all. I had
until eight in the evening. After that nobody could have tested
the old form any more.

So I compared the mistakes instead of guessing. Going back to the
old form costs us four days of work by hand, always. If we carried
on and I was right to worry, hundreds of families would go away
empty, and places that are gone cannot be given out again. I put
that at thirty days. So going back was right from a chance of about
one in eight. I did not know the chance, but it was above that.

Wilfred had built the new form for three months and wanted to keep
it. I asked what would change Wilfred's mind. We agreed on the one
in eight. Then I wrote down the decision and what would show that
I was wrong, and at seven we had switched and tested.

Monday went smoothly. Later the numbers showed that only two in a
hundred families had that tablet. So I had put the damage too high.
I would still go back, with what I knew. What I do differently: our
test families tell us their device now, and we test two weeks
before, not on the last weekend."`,
        notes: [
          'Count the technical terms: there is none. Whoever interviews you can ask about it.',
          'The strongest sentence is in the last paragraph: "So I had put the damage too high."'
        ] },
      { label: 'note.txt: written on Sunday, not afterwards', lang: 'text',
        code: `DECISION: old form on Monday                 Sunday, 17:10, Xanthe

We know          3 of 40 test families cannot send the new form.
                 All three have the same kind of tablet.
We do not know   How many of the 3,000 have this tablet.
                 Whether it is the tablet at all.
Until when       20:00. After that nobody can test the old form.

Ways             New form   costs 0, or about 30 days if I am right
                 Old form   costs 4 days, always (waiting list by hand)
                 Monday off 3,000 families have taken the morning off
Tipping point    4 / 30, so about 1 in 8. We are above that.

Against it       Wilfred: "Three letters are few." Correct.
                 Agreed on the 1 in 8 nevertheless.
I am wrong if    5 letters about the OLD form come in before 8:20.
                 Then we open the telephone line. Zebedee is ready.
Look again       Friday, with the numbers.`,
        notes: [
          'Objections are in it with a name, and correctly reproduced. Wilfred had read it before.',
          '"I am wrong if" is the line which is most often missing.'
        ] },
      { label: 'decide.js: the calculation', lang: 'js',
        code: `// Two ways. Being careful costs a little, always.
// Carrying on costs a lot, but only if the worry is right.
// From which chance on is it better to be careful?
export const tipping = ({ careful, damage }) => careful / damage;

export function decide({ careful, damage, chance }) {
  const carryOn = chance * damage;           // on average, over many such evenings
  return { careful, carryOn, better: carryOn > careful ? 'be careful' : 'carry on' };
}

// Is it worth finding out more first? \`finds\`: how often the check
// finds the fault, if there is one. \`price\`: what the check costs.
export function checkFirst({ careful, damage, chance, finds, price }) {
  const now = Math.min(careful, chance * damage);
  const found = chance * finds;              // then we are careful
  const missed = chance * (1 - finds);       // nothing found, but it is there
  const nothing = 1 - found;
  const after = price + found * careful
    + Math.min(nothing * careful, missed * damage);
  return { now, after, better: after < now ? 'check first' : 'decide now' };
}`,
        notes: [
          'It works with averages. If a damage would ruin you, be careful even below the tipping point.',
          '`checkFirst` shows: a check that cannot change your mind is never worth its price.'
        ] },
      { label: 'tripwire.js: the sign fixed beforehand', lang: 'js',
        code: `// Written down BEFORE it begins: what would show that I was wrong,
// until when, and what do we do then?
export function tripwire({ limit, until, then }) {
  let seen = 0, state = 'watching';
  return function letter(minute) {
    if (state !== 'watching') return state;
    if (minute > until) return (state = 'over, it held');
    seen += 1;
    if (seen >= limit) state = then;
    return state;
  };
}`,
        notes: [
          'Three things: how much, until when, and what then. If one is missing, it is only a worry.',
          'Once it has gone off, it stays off. On Monday morning nobody discusses again.'
        ] }
    ],
    demos: [
      {
        title: 'From which chance on?',
        intro: 'What does being careful cost, always? What does the damage cost, if it comes? And what do you think, from where to where?',
        markup: `<div class="demo-controls"><label>Being careful, days <input type="range" class="tp-c" min="1" max="30" value="4"></label><label>Damage, days <input type="range" class="tp-d" min="5" max="60" value="30"></label><label>At least, per cent <input type="range" class="tp-a" min="0" max="100" value="20"></label><label>At most, per cent <input type="range" class="tp-b" min="0" max="100" value="70"></label></div>
          <div class="demo-stage"><p class="tp-out"></p></div><p class="demo-readout tp-read" aria-live="polite"></p>`,
        css: '.tp-out{margin:0;font:14px ui-monospace,monospace;white-space:pre;overflow-x:auto}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const c = +$('.tp-c').value, d = +$('.tp-d').value, a = Math.min(+$('.tp-a').value, +$('.tp-b').value), b = Math.max(+$('.tp-a').value, +$('.tp-b').value), t = c / d * 100, cell = i => Math.abs(i * 2.5 - t) < 1.25 ? '|' : i * 2.5 >= a && i * 2.5 <= b ? '█' : '·'; G.put($('.tp-out'), `0 % ${Array.from({ length: 41 }, (_, i) => cell(i)).join('')} 100 %`); G.put($('.tp-read'), `Careful costs ${c}, damage ${d}, you think ${a} to ${b} per cent. ${c >= d ? 'Being careful costs as much as the damage itself. Carry on.' : `The tipping point is at ${Math.round(t)} per cent. ${a > t ? 'Everything you think possible is above it: be careful. You do not need a more exact number.' : b < t ? 'Everything you think possible is below it: carry on.' : 'It lies in the middle of what you think possible. Here one more check is worth it.'}`}`); }
          for (const s of ['.tp-c', '.tp-d', '.tp-a', '.tp-b']) $(s).addEventListener('input', show); show();
        },
        read: 'Make being careful dearer until the point moves into your range. Only now does the missing number matter.'
      },
      {
        title: 'Judge a decision, without the outcome',
        intro: 'Same decision, many Mondays. Each time chance decides whether the worry was right.',
        markup: `<div class="demo-controls"><label>Chance that the worry is right, in per cent <input type="range" class="ju-p" min="0" max="100" value="40"></label><button type="button" class="ju-1">One Monday</button><button type="button" class="ju-m">200 Mondays</button></div>
          <div class="demo-stage"><p class="ju-out"></p></div><p class="demo-readout ju-read" aria-live="polite"></p>`,
        css: '.ju-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0, hit = 0, last = null, seed = 11;
          const roll = () => { seed = seed * 48271 % 2147483647; return seed / 2147483647; };
          function show() { G.put($('.ju-out'), n ? `Mondays so far     ${n}\nold form, always   ${(4 * n / n).toFixed(1)} days on average\nnew form, always   ${(30 * hit / n).toFixed(1)} days on average` : 'Nothing has happened yet.'); G.put($('.ju-read'), !n ? 'Old form: 4 days, always. New form: 0 or 30.' : n === 1 ? (last ? 'The worry was right. It looks like a clever decision.' : 'The worry was wrong. Now it looks like four days for nothing. The decision was the same.') : `On average ${30 * hit / n > 4 ? 'the old form is better, although the worry was wrong in ' + (n - hit) + ' cases.' : 'the new form is better here.'}`); }
          const run = k => { for (let i = 0; i < k; i++) { last = roll() * 100 < +$('.ju-p').value; hit += last; n++; } show(); };
          $('.ju-1').addEventListener('click', () => { n = hit = 0; run(1); }); $('.ju-m').addEventListener('click', () => { n = hit = 0; run(200); }); $('.ju-p').addEventListener('input', () => { n = hit = 0; show(); }); show();
        },
        read: 'Press "One Monday" several times. The same decision looks clever one time and silly the next. Then press "200 Mondays".'
      }
    ],
    mistakes: [
      { wrong: '"I trusted my gut feeling."', right: 'Say which two mistakes you compared.' },
      { wrong: '"We had no data."', right: 'Two facts, one supposition, one gap.' },
      { wrong: 'Leaving out why you did not wait.', right: 'One reason with a time.' },
      { wrong: 'A story in which nothing could go wrong.', right: 'Something with something at stake, even if it is small.' },
      { wrong: 'Working out the numbers afterwards.', right: 'What you really compared, roughly if need be.' },
      { wrong: '"It went well, so it was right."', right: 'Right with what you knew. Then the outcome.' },
      { wrong: 'Keeping quiet about what you misjudged.', right: 'Say it in one sentence, and what you do differently today.' }
    ],
    say: [
      'I looked after a registration in which 3,000 families want places at the same minute. The afternoon before, three of forty test families wrote that the new form could not be sent. I knew that all three had the same tablet. I did not know how many families have it.',
      'I had until eight in the evening, since after that nobody could have tested the old form. So I compared the mistakes. Going back costs four days of work, always. Carrying on would cost about thirty if I was right to worry, and the places would be gone. So going back was right from a chance of about one in eight, and we all thought it was above that.',
      'A colleague was against it, with good reasons. We agreed on the tipping point, not on the number. I wrote the decision down, with what would show that I was wrong, and what we would do then.',
      'It went smoothly. Later I saw that I had put the damage too high. With what I knew then I would do the same again. But today we know the devices beforehand and test two weeks earlier.'
    ],
    follow: [
      ['What would you have done if you had been wrong?', 'It depends in which direction. If the old form had failed, I would have noticed it by 8:20 with five letters, and the telephone line was ready. If going back had been unnecessary, it cost four days of work by hand. It did almost turn out like that, and I had accepted this beforehand. What is important to me is the order: I had thought about both cases on Sunday, not on Monday.'],
      ['Why did you not simply ask your manager?', 'I informed my manager, with the finished proposal: "I will go back at seven unless you object." This is different from asking what I should do. The decision was in my area, and I knew most about it. If the damage had been greater, for example with money or with the law, I would have asked for a decision, but there too with a proposal and with the tipping point. A manager who is called on Sunday evening should be able to answer with one word.'],
      ['How sure were you about the 30 days?', 'Not very. I had thought: several hundred families, each of them writes, places have to be given out again, plus the anger. It might just as well have been 15. So I checked whether it changes anything: at 15 days the tipping point is at 27 per cent, and we still thought it was above that. At 5 days it would have tipped. In the end it was rather about 6, so I was too careful. That is why I now write down where a number comes from, in order to be able to learn from it.'],
      ['Tell me about a decision that turned out badly although it was right.', 'Have a real one of your own ready for this. The structure: what you knew, which mistake you preferred, that it happened anyway, and what you did in the first hour. Say that you would do it the same way again, and why. But be careful: if you say this about **every** bad outcome, nobody believes you. So have a second one ready in which the decision itself was bad, for example because you did not ask somebody who knew it. The difference between the two shows that you really distinguish.'],
      ['When do you collect more data instead of deciding?', 'When three things come together. The answer can change my mind. It arrives in time. And it costs less than the mistake. If the door can be reversed, I mostly just try it out, since trying it out **is** the quickest way to data. If it cannot be reversed, I take more time, and look for a way to make the step smaller. What I avoid is collecting data in order not to have to decide. You recognise it when nobody can say which number would lead to which decision.']
    ],
    quiz: [
      ['Being careful costs 4, damage 30. From which chance on is being careful right?', 'From 4 / 30, so about 13 per cent, or one in eight.'],
      ['You do not know the chance exactly. Why can you decide nevertheless?', 'You only have to know on which side of the tipping point it lies.'],
      ['When is a further check worthless?', 'When no possible result would change your decision.'],
      ['What are the three parts of a tripwire?', 'A number, a time, and what happens then.'],
      ['What is "resulting"?', 'Judging a decision by its outcome instead of by what was known.'],
      ['How do you answer "Would you do it again?"', 'By what you knew then, and with one thing that you do differently today.'],
      ['Which part of the answer is most often missing?', 'What exactly you knew and what you only supposed.']
    ],
    takeaways: [
      'What is at stake, and until when?',
      'Two facts, one supposition, one gap.',
      'Waiting has a price. Say which one.',
      'Compare the mistakes and not the hopes.',
      'You often need only the side, not the number.',
      'Fix beforehand what would show that you are wrong.',
      'Good decision and good outcome are two things.',
      'Say what you misjudged.'
    ],
    related: ['beh-ambiguous-problem', 'beh-production-incident', 'beh-quality-vs-speed', 'staff-estimating-roadmapping', 'star'],
    staff: [
      'Let everybody write down their number alone first, then show them together.',
      'Have a second story ready in which you waited on purpose.',
      'Make one-way doors smaller until they are two-way doors.',
      'Read your old decisions once a year: in which direction do you err?'
    ],
    sources: [
      ['Amazon: 2015 letter to shareholders (one-way and two-way doors)', 'https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm'],
      ['Amazon: 2016 letter to shareholders (around 70 per cent)', 'https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders'],
      ['Nautilus: Annie Duke on the resulting fallacy', 'https://nautil.us/the-resulting-fallacy-is-ruining-your-decisions-236901'],
      ['Psychology Today: Gary Klein on the pre-mortem method', 'https://www.psychologytoday.com/ie/blog/seeing-what-others-dont/202101/the-pre-mortem-method'],
      ['Amazon Leadership Principles (Bias for Action)', 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles'],
      ['Amazon: a recruiting manager on interview answers', 'https://www.aboutamazon.com/news/workplace/amazon-interview-best-tips'],
      ['Google SRE Book: Managing incidents', 'https://sre.google/sre-book/managing-incidents/']
    ],
    portal: {
      good: [
        'Not "I had a good feeling" but **how you thought**: what was at stake and until when; two facts, one supposition, one gap; what **waiting** would have cost. Then compare the **mistakes**: being careful costs 4 days, always; carrying on costs 30 if the worry is right. Tipping point 4/30, about one in eight. You need to know only on which side the chance lies, not the exact number.',
        'Fix a **tripwire** beforehand (how much, until when, what then) and write down the objection with a name. At the end judge by what you **knew then**, not by the outcome: "I would do it again, I had put the damage too high, and this is what we do differently." A further check is only worth it if its result could change your mind.'
      ],
      code: { lang: 'text', tags: ['behavioural', 'decision', 'risk', 'star'], src: 'TWO MINUTES\n  0:00  What is at stake, and until when?\n  0:15  I knew: ... and ...   I did not know: ...\n  0:35  Waiting would have meant ...\n  0:45  If I am wrong this way it costs ..., the other way ...\n        So ... was right from a chance of about ...\n  1:15  I would have noticed it by ..., and then ...\n  1:25  ... was against it. We agreed on ...\n  1:40  It turned out ... I had misjudged ...\n        With what I knew: again. Today I also ...\n\nTIPPING POINT = what being careful always costs / what the damage costs\n  4 days / 30 days = 13 per cent, about 1 in 8' }
    }
  });
})();
