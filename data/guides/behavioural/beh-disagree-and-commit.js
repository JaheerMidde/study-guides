(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-disagree-and-commit', {
    schema: 3,
    id: 'beh-disagree-and-commit',
    track: 'behavioural',
    order: 6,
    level: 'Medium',
    title: 'Tell me about a time you disagreed with a decision and then committed to it',
    concepts: ['behavioural', 'leadership', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can tell how you contradicted a decision and then honestly supported it.',
    ask: ['What did you **say**, to whom, and when?', 'Why was it decided **differently**?', 'How could one see that you **really** supported it?', 'What came out, and what do you think about it **today**?', 'When would you not go along?'],
    plain: 'Your team decides something that you consider wrong. Do you go on arguing? Do you do it half-heartedly? Or is there a third way? That is what "disagree and commit" is about.',
    start: {
      know: 'You know the shape of a story, and how a team makes decisions.',
      need: 'The phrase has **two halves**, and both are tested. Those who only agree look weak. Those who only argue are tiring. The art is in doing both, one after the other.'
    },
    words: [
      ['Disagree and commit', 'First contradict clearly, then support the decision fully.'], ['Decider', 'The person who may decide in the end.'], ['Objection', 'Your contradiction, with a reason.'], ['Commitment', 'You do your part so that it succeeds.'], ['Passive resistance', 'Saying yes and not doing anything for it.'], ['Safeguard', 'A small precaution against your risk.'], ['Trigger', 'An agreed sign at which you look again.'], ['New information', 'Something that nobody knew at the time of the decision.'], ['Red line', 'What you do not go along with: law, safety, deception.']
    ],
    big: [
      { figure: 'line' },
      { ordered: ['Contradict **before** the decision, to the right person.', 'Understand why it was decided differently.', 'Say both halves aloud.', 'Show it by your actions.', 'Tell the result without "luckily".', 'Know your limits.'] }
    ],
    lesson: [
      {
        title: 'Two halves',
        body: [
          { word: ['Disagree and commit', 'Why do you need this? If a team waits until everybody agrees, it decides nothing. So: everybody is heard, one person decides, everybody pulls together.'] },
          { word: ['Decider', 'So first find out who decides. Contradicting only makes sense with that person.'] },
          'Choose a decision that really **meant** something to you. "I wanted blue, and it became green" shows nothing.',
          { demo: 0 },
          { think: { q: 'You were against it, but did not say so. Is this the right story?', a: 'No. The first half is missing. "I had a bad feeling from the beginning" only raises the question of why you kept quiet.' } }
        ]
      },
      {
        title: 'Contradict properly',
        body: [
          { word: ['Objection', 'A good objection has four parts:'] },
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['Risk', '"If we release before the sale, the checkout may break on old phones."'],
            ['How likely', '"In the last three releases this happened once."'],
            ['Proposal', '"I would wait one week."'],
            ['Price', '"Then the new filter is missing in the sale."']
          ] } },
          'The last line is the one people leave out. Anyone who names the price of their own proposal is taken seriously.',
          'And when? **Before** the decision, not in the corridor afterwards.',
          { think: { q: 'Why say how likely it is?', a: 'Almost everything can go wrong. The decider has to weigh it up, and needs an order of magnitude.' } }
        ]
      },
      {
        title: 'How strongly do you contradict?',
        body: [
          'Not every objection deserves a meeting. If you are loud about everything, nobody listens when it matters. Decide with two questions: how bad would it be, and how sure am I?',
          { table: { title: 'How loud?', head: ['', 'I am quite sure', 'I am not sure'], rows: [
            ['hard to undo', 'clearly, in writing, to the decider, with a proposal', 'ask for a day to find out'],
            ['easy to undo', 'one sentence, then go along', 'say nothing, or ask a question']
          ] } },
          { play: { id: 'loud', title: 'Try it: weigh it', task: 'Put in three disagreements from your last months.', js: "const cases = [\n  { about: 'colour of the button', damage: 1, undo: 'easy', sure: 0.9 },\n  { about: 'new database for everything', damage: 9, undo: 'hard', sure: 0.7 },\n  { about: 'release before the sale', damage: 8, undo: 'hard', sure: 0.3 },\n  { about: 'another library for dates', damage: 3, undo: 'easy', sure: 0.8 },\n];\nfor (const c of cases) {\n  const heavy = c.damage >= 5 && c.undo === 'hard';\n  console.log(c.about.padEnd(28), heavy ? (c.sure >= 0.6 ? 'contradict clearly, in writing' : 'ask for a day to find out') : (c.sure >= 0.6 ? 'one sentence, then go along' : 'let it go'));\n}" } },
          'The top right field is the interesting one. You have a bad feeling, but no proof. Do not swallow it, and do not inflate it either. Say exactly that: "I have a bad feeling, and cannot prove it. May I look at it until tomorrow at noon?" Nobody refuses this.',
          'In the interview, tell also how often you contradict. "About twice a year I do it really clearly" says more about you than any story.',
          { think: { q: 'You have let something go, and it became a problem after all. What now?', a: 'Help to repair it, and say in the review: "I had doubts and did not mention them. Next time I will say one sentence."' } }
        ]
      },
      {
        title: 'Understand the other reason',
        body: [
          'It was decided differently. Now ask: "What was decisive for you?" In the interview you must be able to explain it so that it makes **sense**:',
          { table: { title: 'Why did it turn out differently?', head: ['Weak', 'Strong'], rows: [['"It was a political decision."', '"The filter brought in more orders in the test, and the sale is the most important week of the year."'], ['"My boss did not listen to me."', '"My risk was known. For Meena it was smaller than the loss without the filter."']] } },
          { think: { q: 'You still do not find the reason convincing. May you say so?', a: 'Yes. "I would still weigh it up differently" is honest. But you should be able to explain the other weighing-up.' } }
        ]
      },
      {
        title: 'Say it aloud, and ask for something small',
        body: [
          'Silence is easily understood as sulking. So say both halves in one sentence: "I still see the risk, **and** I want this to work. I will take over the checkout."',
          { word: ['Safeguard', 'Often one may ask for a **small** precaution that covers your risk: "May I test on three old phones for two days?" Small means days, not weeks. Otherwise it is your old plan in disguise.'] },
          { word: ['Trigger', 'And a sign at which you look again: "If more than 2 percent of the payments fail, we switch it off."'] },
          { stepper: 'both' },
          { think: { q: 'Why is the trigger useful for you as well?', a: 'You do not have to keep asking or worrying. As long as the sign does not appear, the question is settled.' } }
        ]
      },
      {
        title: 'Words for the difficult moments',
        body: [
          'What do you say when it becomes concrete? These sentences hold both halves. Change them until they sound like you:',
          { table: { title: 'Five moments', head: ['Moment', 'Sentence'], rows: [
            ['in the meeting, just after the decision', '"I would have decided differently, and I understand why. I am in. What do you need first?"'],
            ['your team asks: "Do we really have to?"', '"Yes. I was sceptical too. This is the reason that convinced the others: …"'],
            ['a colleague grumbles', '"I said it to Meena directly. If you have something new, come along, then we will tell her."'],
            ['you find a real new fact', '"We decided this on Monday without knowing X. Does X change anything for you?"'],
            ['the thing goes wrong', '"The sign has come that we agreed on. I will switch it off now."']
          ] } },
          'Look at the fourth sentence. It is the only allowed way of opening a decision again: a **fact** that nobody knew. "I have thought about it again" is not one.',
          'And at the last: no "as I said". The agreed sign speaks for itself. Anyone who has helped to define it beforehand never needs to be right afterwards.',
          { think: { q: 'How do you show in the interview that your support was real?', a: 'With an action that cost you something: you took on the risky part, or explained the reason to others who were also against it.' } }
        ]
      },
      {
        title: 'Show it',
        body: [
          { word: ['Commitment', 'One recognises it by actions, not by words:'] },
          { list: ['You take over an important part, best the risky one.', 'You explain the reason to others, without rolling your eyes.', 'You do not bring it up again every week.'] },
          { word: ['Passive resistance', 'The opposite is dangerous because it is invisible: "I did what I was told." Half-heartedly, slowly, with a sigh. If it then goes wrong, nobody knows whether the plan or the support was missing.'] },
          { word: ['New information', 'Only one thing justifies opening the question again: something that nobody knew at the time. Your old arguments, said louder, are not it.'] },
          { think: { q: 'A colleague says to you: "You think it is nonsense too, don\'t you?" What do you answer?', a: '"I would have decided differently. But this is the reason, and I find it understandable. Now I want it to work."' } }
        ]
      },
      {
        title: 'The end, and your limit',
        body: [
          'Whether it went well or badly: tell it without a wink.',
          { table: { title: 'The end', head: ['Rather not', 'Better'], rows: [['"Luckily it went well."', '"It went well: 0.4 percent failed. The filter brought more than I had thought."'], ['"I had told them so."', '"It broke, the sign came after two hours, and we switched it off. Afterwards we changed the release plan together."']] } },
          { word: ['Red line', 'And one honest addition: there are things where you do **not** go along. When it is against the law, endangers people, or deceives customers. Then you say so openly and go further up. "I support every decision" is not a strength.'] },
          { demo: 1 },
          { think: { q: 'Is "the code will become ugly" a red line?', a: 'No. That is a matter of weighing up. If everything is a red line, nobody believes you when it really is one.' } }
        ]
      }
    ],
    deeper: [
      { title: 'You only heard about it afterwards', body: [
        'First ask about the reason. Then: "There is one point I would have brought in. Is that still possible?" If not, support it, and ask how you can be there earlier next time.'
      ] },
      { title: 'When you decide yourself', body: [
        'Then make it easy for others to contradict: "What speaks against it?", and wait. Afterwards thank those who did it, also if you decided differently.'
      ] },
      { title: 'It can be undone', body: [
        'If a decision is easy to undo, a short objection is enough. Keep the half page for the things that are hard to undo.'
      ] },
      { title: 'As the manager of a team', body: [
        'Never say to your team: "I do not like it either, but those up there want it." Then nobody works for it.'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "SITUATION  \"One week before our big sale, a new filter was finished.\n           The question was: release it before the sale, or after?\n\nDISAGREE   I was against releasing before. I wrote to Meena, who had to\n           decide, half a page: the checkout could break on old phones,\n           this had happened in one of the last three releases.\n           I proposed to wait a week. The price: no filter in the sale.\n\nDECIDED    Meena decided to release it. In the test the filter had\n           brought 6 percent more orders, and this week is the most\n           important one of the year. My risk was accepted knowingly.\n\nCOMMIT     I said: I still see the risk, and I want this to work.\n           I asked for one thing: two days for three old phones, and a\n           sign at which we switch off, 2 percent failed payments.\n           I got both. I took over the checkout tests myself,\n           and explained the reason to the team.\n\nRESULT     On the second day I found an error on one phone and repaired\n           it. In the sale 0.4 percent failed, as usual.\n           The filter brought 5 percent more.\n\nTODAY      I had looked at the risk, and hardly at what waiting would\n           have cost. Today I calculate both before I contradict.\n\nLIMIT      If it had been about unsafe payments, I would not have gone\n           along, and would have gone further up.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['The price: no filter in the sale', 'Your own proposal has a disadvantage as well.'],
        ['the risk was accepted knowingly', 'The decision makes sense, although it was not yours.'],
        ['I took over the checkout tests', 'Support that you can see.'],
        ['I hardly looked at what waiting would have cost', 'You learned something, although you were not simply wrong.']
      ] } },
      { code: { label: 'a message with both halves', lang: 'text', src: "You have decided to release before the sale. I would have waited, because of the\nold phones. I understand the reason, and I want it to work.\n\nI will take over the checkout. Two things would help me:\n1. two days with three old phones, today and tomorrow\n2. we switch off if more than 2 percent of the payments fail\n\nIs that all right?" } }
    ],
    mistakes: [
      { wrong: '"So I did what I was told."', right: 'Show what you did so that it worked.' },
      { wrong: '"I had a bad feeling from the beginning."', right: 'What you said, to whom, and when.' },
      { wrong: '"It was a political decision."', right: 'Give the reason so that it makes sense.' },
      { wrong: 'A "safeguard" that takes five weeks.', right: 'Something small: days, not weeks.' },
      { wrong: '"I support every decision."', right: 'Name your limit: law, safety, deception.' }
    ],
    say: [
      'I contradicted before it was decided, to the person who decides, with half a page: risk, how likely, proposal and its price.',
      'It was decided differently, for a reason that I can explain. I said: I still see the risk, and I want this to work. I asked for two days of testing and a sign for switching off, and took over the most important part.',
      'It went well. Today I also calculate beforehand what my own proposal costs. I would not go along with something illegal, unsafe or deceptive.'
    ],
    follow: [
      ['And if it had gone wrong?', '"Then we would have switched off at the sign and talked about how we decide on releases. Not about who was right."'],
      ['Have you ever decided something against the advice of others?', 'Tell what the best counter-argument was, and what you did with it. If they were right: "You had warned me. Next time I will ask earlier."'],
      ['How do you deal with someone who does not commit?', 'Alone, and listening first: "You are still not happy with it. What is it exactly?" Perhaps there is a point nobody has heard.'],
      ['Have you given up a conviction too easily?', 'If it happened, say it. What matters is whether you had said it once clearly.'],
      ['How do you decide when to contradict?', 'Two questions: how bad is it if it goes wrong and can it be undone, and how sure am I? If it is grave and I am unsure, I ask for a day to find out.']
    ],
    quiz: [
      ['What are the two halves?', 'Contradict clearly, and then support fully.'],
      ['When and to whom do you contradict?', 'Before the decision, to the person who decides.'],
      ['Which four parts does a good objection have?', 'Risk, how likely, proposal, price.'],
      ['How large is a safeguard?', 'Small: days, not weeks.'],
      ['When may you open the question again?', 'With new information, or at the agreed sign.'],
      ['Name a red line.', 'Law, safety or deceiving people.'],
      ['Which is the only good reason to open a decision again?', 'New information that the decider did not have.']
    ],
    takeaways: [
      'Contradict early and in the right place.',
      'Be able to explain the other reason.',
      'Say both halves aloud.',
      'Support that you can see.',
      'No "luckily", and a clear limit.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 130', title: 'Before and after the decision',
        desc: 'Before: contradict. The decision. After: support. Afterwards only new information opens the question again.',
        caption: 'Contradiction belongs to the left, support to the right.',
        svg: `${B(6, 26, 130, 56, 'f-yellow', 'Contradict', 'to the decider')}${A('M136 54 H158')}${B(162, 20, 34, 68, 'f-red', '!')}${A('M196 54 H218')}${B(222, 26, 132, 56, 'f-green', 'Support', 'you can see it')}${T(179, 112, 'decision', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'both', viewBox: '0 0 360 150', title: 'Three short sentences',
        desc: 'I still see the risk. And I want it to work. I ask for one small thing.',
        svg: frames([[1, 'Honest: you do not pretend to have changed your mind.'], [2, 'Clear: everybody can rely on you.'], [3, 'Useful: your risk has not disappeared, it is being watched.']].map(([n, t]) => [t, `${[['I still see the risk', 'f-yellow'], ['and I want it to work', 'f-green'], ['two days for old phones?', 'f-blue']].slice(0, n).map(([x, c], i) => B(50, 6 + i * 48, 260, 38, c, x)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'What does it sound like?',
        intro: 'Which behaviour is this?',
        markup: `<div class="demo-stage"><b class="wl-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Only agreed</button><button type="button" data-a="1">Only argued</button><button type="button" data-a="2">Both halves</button><button type="button" class="wl-n">Next</button></div><p class="demo-readout wl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['only agreed', 'only argued', 'both halves']; const Q = [['"I had doubts, but I did not want to cause trouble."', 0, 'Nobody knew the risk.'], ['"I brought it up again in every meeting."', 1, 'The decision never came to an end.'], ['"I wrote down my risk, it was decided differently, and I took over the tests."', 2, 'Clearly contradicted, visibly supported.'], ['"I did it, but I told everybody that it was nonsense."', 1, 'That is resistance after the decision.'], ['"I asked for two days of testing and then led the release."', 2, 'A small safeguard and real support.']]; let at = 0;
          function draw() { G.put($('.wl-q'), Q[at][0]); G.put($('.wl-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wl-r'), (+b.dataset.a === a ? 'Right. ' : 'I would say: ' + N[a] + '. ') + w); });
          $('.wl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Your own story must contain both.'
      },
      {
        title: 'Go along or not?',
        intro: 'You consider the decision wrong. What do you do?',
        markup: `<div class="demo-controls"><label>Decision <select class="ga-s"><option value="0">a framework that you do not like</option><option value="1">release before the sale, with a risk</option><option value="2">store passwords as plain text</option><option value="3">hide the button for cancelling from customers</option><option value="4">a design that you find ugly</option></select></label></div><div class="demo-stage"><b class="ga-o"></b></div><p class="demo-readout ga-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['Say it once, then support it', 'A matter of weighing up. Others have reasons too.'], ['Say it in writing, ask for a safeguard, support it', 'Hard to undo, so be clearer.'], ['Do not go along', 'People are harmed by it. Say so openly, and go further up.'], ['Do not go along', 'It deceives customers, and in many countries it is illegal.'], ['Support it', 'Taste is no reason for a dispute.']];
          function draw() { const [o, r] = D[+$('.ga-s').value]; G.put($('.ga-o'), o); G.put($('.ga-r'), r); }
          $('.ga-s').addEventListener('change', draw); draw();
        },
        read: 'Red lines are rare. That is exactly why they are taken seriously.'
      }
    ],
    prereqs: [['star', 'the shape of a story'], ['beh-conflict-peer-senior', 'the dispute itself, and how to get out of it'], ['staff-rfc-design-doc', 'how decisions are prepared']],
    related: ['beh-conflict-peer-senior', 'staff-rfc-design-doc', 'star', 'beh-push-back-scope', 'staff-influence-without-authority'],
    staff: [
      'Ask for objections before you say your opinion.',
      'Pass on decisions with their reason, and without hiding.',
      'Keep your strength for the two large ones a year.',
      'If you are always overruled, talk about the reason for that.'
    ],
    sources: [
      ['Amazon: Leadership principles', 'https://aboutamazon.com/about-us/leadership-principles'],
      ['Amazon: 2016 letter to shareholders', 'https://www.aboutamazon.com/company-news/2016-letter-to-shareholders'],
      ['Wikipedia: Disagree and commit', 'https://en.wikipedia.org/wiki/Disagree_and_commit'],
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Harvard Program on Negotiation: Six guidelines for getting to yes', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/six-guidelines-for-getting-to-yes/']
    ],
    portal: { good: ['Disagree BEFORE the decision, to the decider, half a page: risk, likelihood, proposal, price, "what would change my mind". Tell their reason so that it makes sense. One sentence with both halves: "I still see the risk, and I want this to work."', 'Commitment must be visible: explain the reason to others without a "but", take over the critical part, ask for one small safeguard and a trigger. Reopen only at the trigger or with new information. No "luckily". Red lines: law, safety, deception, harm to people.'], code: { lang: 'text', tags: ['behavioural', 'leadership', 'communication'], src: 'THE STORY (2 to 3 minutes, both halves equally long)\nHEADLINE    I argued against it, lost, and then helped to make it work\nDECISION    what it was about, what I wanted, what was decided\nDISAGREED   what I said, to whom, when; their reason, told fairly\nCOMMITTED   my sentence + safeguard + what you could SEE me do\nRESULT      numbers, no "luckily"\nTODAY       what I had underestimated, what I ask first now\n\nTHE OBJECTION (before)\nI would advise against ..., because ...\nHow likely: ...     What then: ...\nMy proposal: ...    What it costs: ...\nWhat would change my mind: ...\nYou decide, and I will support it.\n\nTHE SENTENCE (at the door)\n"I still see the risk with ... I have been heard, and now I want this to work.\n One request: if <sign>, we talk about it again."\n\nNOT WITH ME: against the law, danger to people, deceiving users, saying what is not true' } },
  });
})();
