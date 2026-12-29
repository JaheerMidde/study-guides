(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-conflict-peer-senior', {
    schema: 3,
    id: 'beh-conflict-peer-senior',
    track: 'behavioural',
    order: 5,
    level: 'Medium',
    title: 'Tell me about a conflict with a peer or a senior engineer',
    concepts: ['behavioural', 'communication', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can tell about a disagreement so that both sides look sensible, and so that one can see how you deal with it.',
    ask: ['What was it **about**, in one sentence?', 'How did the **other** person see it, and why was that sensible?', 'What did **you** do so that it got better?', 'How was it **decided**, and how do you get on today?'],
    plain: '"Tell me about a conflict with a colleague." You do not want to speak badly about anybody, but "I never have conflicts" does not sound believable either. What do you say?',
    start: {
      know: 'You know the shape of a story: situation, task, action, result, learning.',
      need: 'The interviewer does not want to know who was right. They want to know: can one work with you when you do not agree? So a good answer is mostly about **listening**.'
    },
    words: [
      ['Position', 'What somebody demands: "We use Redux."'], ['Interest', 'Why they want it: "I do not want to search for lost data again."'], ['Steelman', 'Telling the other view in its strongest form.'], ['Straw man', 'Making the other view look sillier than it is.'], ['Peer', 'A colleague on the same level.'], ['Task conflict', 'A dispute about a thing. Useful.'], ['Relationship conflict', 'A dispute about people. Harmful.'], ['Criterion', 'What you measure by, agreed beforehand.'], ['Escalate', 'Taking the question to somebody who may decide.']
    ],
    big: [
      { figure: 'under' },
      { ordered: ['Choose a dispute in which both had a point.', 'Tell the other view first.', 'Leave the written discussion and talk.', 'Listen until the other person says "exactly".', 'Agree on what you measure by.', 'Name your own part, and how you get on today.'] }
    ],
    lesson: [
      {
        title: 'Which conflict?',
        body: [
          { word: ['Task conflict', 'Take a dispute about a **thing**: which library, which order, how much testing. Such disputes are normal and useful.'] },
          { word: ['Relationship conflict', 'Not one about people: "My colleague was always unfriendly." Nobody can judge that, and it stays with you.'] },
          { word: ['Peer', 'With a colleague on the same level nobody can simply give orders. That is why this question is interesting. With somebody more senior, they want to see whether you dare to say something, and how.'] },
          { demo: 0 },
          { think: { q: 'What does "I never have conflicts" say about you?', a: 'Either you do not notice them, or you keep quiet when you disagree. Both are worse than a small, well-solved dispute.' } }
        ]
      },
      {
        title: 'The other view first',
        body: [
          { word: ['Steelman', 'Tell what the other person wanted, and their **best** reason. Test: would they nod if they were sitting here?'] },
          { word: ['Straw man', 'The opposite makes you look weak:'] },
          { table: { title: 'The same colleague', head: ['Straw man', 'Steelman'], rows: [['"Ravi always wanted to use the old technology."', '"Ravi wanted to keep Redux. Two years before, somebody had replaced it halfway, and for months nobody knew where the data was."'], ['"The senior was stubborn."', '"The senior had twice repaired this module at night, and did not want to risk it before the sale."']] } },
          'After this sentence the interviewer already knows a lot about you: you have listened.',
          { think: { q: 'You cannot name a good reason for the other view. What does that mean?', a: 'That you never asked. Then take another story, or tell honestly that this was exactly your mistake.' } }
        ]
      },
      {
        title: 'Find the real reason: an example conversation',
        body: [
          '"Ask first" is quickly said. What does it sound like? Here is a conversation about Redux (invented), with a remark on each sentence:',
          { lines: { title: 'How it goes well', lang: 'text', rows: [
            ['"I would like to understand why you want to keep Redux. What worries you about changing it?"', 'An open question. It cannot be answered with yes or no.'],
            ['"It works. Why touch it?"', 'A first answer. It is nearly never the real reason.'],
            ['"That is true, it works. What would be the worst thing that could happen?"', 'Agree with what is right, and ask **one** level deeper.'],
            ['"Last time somebody began, and then changed the team. For a year we had both."', 'There it is. It is not about Redux. It is about being left alone with half a change.'],
            ['"So you would be all right with a change if it is certain that it will be finished?"', 'Said back in your own words, as a question.'],
            ['"Yes, exactly. And if somebody can say who does it."', 'Now you know the condition. An hour ago you would have argued about bundle sizes.']
          ] } },
          'You see: the solution to the dispute ("one module, until Friday, with a name") was not in any argument of yours. It was in **their** third answer. If you explain too early, you never hear it.',
          { play: { id: 'reasons', title: 'Try it: what lies under the demand?', task: 'Write down the demand of a colleague from last month. Which row fits?', js: "const under = {\n  'It works, leave it alone': ['fear of being left with half of it', 'no time to learn something new', 'bad experience'],\n  'We must do it by Friday': ['a promise to somebody else', 'a holiday begins', 'fear that it will never be done'],\n  'That is not how one does it': ['a mistake in the past', 'an agreement that you do not know', 'being passed over'],\n};\nfor (const [demand, reasons] of Object.entries(under)) console.log(`\"${demand}\"\\n   perhaps: ${reasons.join(' / ')}`);" } },
          'The list helps you to ask better questions. But do not say it to their face: "You are only afraid." You can only **ask** about a reason. Claiming to know it is an attack.',
          { think: { q: 'The other person answers every question only briefly. What do you do?', a: 'Stop asking and offer something of your own: "I will tell you what worries me about it, perhaps then it is easier." Or put it off until tomorrow. Sometimes it is simply the wrong hour.' } }
        ]
      },
      {
        title: 'Talk instead of writing',
        body: [
          'Many disputes grow in comments on a pull request: written words sound harder, and everybody watches.',
          { ordered: ['After the **third** comment, write: "Let us talk for ten minutes. I will write the result here afterwards."', 'Ask first: "What worries you about it?"', 'Repeat it in your words: "So you are afraid that …?"', 'Only when a "Yes, exactly" comes do you tell your own view.'] },
          { stepper: 'talk' },
          { think: { q: 'Why repeat it? The other person has just said it.', a: 'To check whether you have understood it. And whoever feels understood can listen themselves.' } }
        ]
      },
      {
        title: 'From the demand to the reason',
        body: [
          { word: ['Position', 'Two demands often exclude each other: "Redux!" and "No Redux!"'] },
          { word: ['Interest', 'The reasons behind them mostly do not: one wants that the data can be found, the other that a new page is built quickly. For **both** there may be a third way.'] },
          { word: ['Criterion', 'If you still disagree: agree **beforehand** on what you want to look at. Then try it out, with a time limit.'] },
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['Criterion', '"A new page in one day, and one can see in the DevTools where each value comes from."'],
            ['Trial', '"Each of us builds the same small page. Half a day."'],
            ['Result', '"Server data went to TanStack Query, the rest stayed in Redux."']
          ] } },
          { think: { q: 'Why agree on the criterion before the trial?', a: 'Otherwise everybody afterwards finds the reasons that fit their own opinion.' } }
        ]
      },
      {
        title: 'When you do not agree',
        body: [
          'Sometimes you do not find a common way. That is no failure, but it needs an end.',
          { word: ['Escalate', 'Not secretly behind somebody\'s back, but **together**: "We see it differently. We would like to ask Meena. This is your reason, and this is mine."'] },
          'And then you support the decision, also if it is not yours.',
          { table: { title: 'With somebody more senior', head: ['Rather not', 'Better'], rows: [['keep quiet and grumble later', '"I see a risk. May I show it to you?"'], ['"You are wrong."', '"I may be missing something. With 0 items I get an error here."']] } },
          { think: { q: 'Why not go to the manager alone first?', a: 'The other person finds out and trusts you less. First talk to the person, then go together.' } }
        ]
      },
      {
        title: 'Your part, and today',
        body: [
          'In a story in which only the others made mistakes, something is missing. One sentence about yourself is enough: "I had written \'nobody does that any more\', in front of the whole team. I apologised for it."',
          'The end is not "and I was right". The end is how you work together **today**: "Since then we show each other larger changes early."',
          { demo: 1 },
          { think: { q: 'You really were right in the end. Do you say so?', a: 'Say the result, not the victory: "The trial showed that it was enough." The interviewer draws the conclusion themselves.' } }
        ]
      },
      {
        title: 'The follow-ups to this story',
        body: [
          'With hardly any other question do they dig as much as here. They want to know whether you tell the story in the same way if you are pushed. Prepare these five:',
          { table: { title: 'Five follow-ups', head: ['Question', 'They test', 'How you answer'], rows: [
            ['"What would Ravi say about it?"', 'whether you know the other view', 'in **his** words, and in such a way that he would nod'],
            ['"Were you right in the end?"', 'whether you need to win', '"In the point of size, yes. In the point of risk, he was."'],
            ['"What would you do differently?"', 'whether you see your part', 'one concrete sentence that you should not have written'],
            ['"Has it happened again?"', 'whether something has changed', '"Once. That time we talked after an hour."'],
            ['"And if you had not agreed?"', 'whether you know an end', '"Then our boss would have decided on Friday, and I would have gone along."']
          ] } },
          'The first question is the hardest, and the best preparation is simple: imagine that this colleague sits beside you and hears your story. At which sentence would they protest? Change this sentence.',
          { think: { q: 'The interviewer takes sides: "That colleague sounds really difficult." Do you agree?', a: 'No. This is often a test. "I found it strenuous at that time. But he had a reason, and without it we would have made the same mistake a second time."' } }
        ]
      }
    ],
    deeper: [
      { title: 'A conflict without a good end', body: [
        'You may tell it: "We decided it, but it was not nice. I spoke to them only after six weeks. Today I do it in the first." Working together reliably is enough; you do not have to be friends.'
      ] },
      { title: 'When somebody is rude', body: [
        'Say it alone and with an example: "When you wrote yesterday that my code is rubbish, I closed the computer. Tell me what is wrong with it, but in another tone." If it goes on, it belongs with the manager.'
      ] },
      { title: 'In other cultures', body: [
        'In some teams nobody contradicts in front of others. Then ask beforehand, alone, or in writing. The interviewer is happy if you have noticed this.'
      ] },
      { title: 'Two stories', body: [
        'Prepare one with somebody on the same level and one with somebody more senior. The second question often follows the first.'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "ABOUT     \"Ravi and I disagreed about whether we should keep Redux.\n\nTHEIR     Ravi wanted to keep it, and had a good reason. Two years before,\nVIEW      somebody had replaced it halfway. For months nobody knew where\n          the data was.\n\nMY VIEW   I wanted new pages to be built faster. For each list we wrote\n          about 80 lines, only for loading.\n\nWHAT      We argued in the comments of a pull request, in front of\nI DID     everybody. I had written: nobody does that any more.\n          Then I noticed that we were going round in circles. I went to\n          Ravi, apologised for the sentence, and asked what had\n          happened at that time. When I repeated it, Ravi said: yes,\n          exactly. Only then did I tell my worry.\n          We wrote down what we wanted to look at: a new list in one day,\n          and one must see where every value comes from. Then we built\n          the same page, half a day.\n\nDECIDED   Data from the server went to TanStack Query, the rest stayed\n          in Redux. It was neither Ravi's proposal nor mine.\n\nTODAY     My mistake was the sentence in front of everybody. Since then\n          I get up after the third comment. And Ravi and I show each\n          other larger changes before we begin.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['had a good reason', 'The other person looks sensible.'],
        ['yes, exactly', 'Proof that you listened.'],
        ['wrote down what we wanted to look at', 'No victory by loudness.'],
        ['neither Ravi\'s proposal nor mine', 'Solved, not won.']
      ] } },
      { code: { label: 'your card', lang: 'text', src: "About        one sentence, a thing, not a person\nTheir view   their best reason; would they nod?\nMy view      one sentence\nWhat I did   talked, asked, repeated; what we measured by\nDecided      how, and by whom\nMy part      one thing I did wrong\nToday        how we work together" } }
    ],
    mistakes: [
      { wrong: '"I never have conflicts."', right: 'A small dispute about a real thing, told calmly.' },
      { wrong: 'A colleague who is stupid, lazy or old-fashioned.', right: 'Their best reason, so that they would nod.' },
      { wrong: 'Arguing on in the comments.', right: 'Talk, and write down the result there.' },
      { wrong: 'Going to the manager first.', right: 'First to the person. Then, if necessary, together.' },
      { wrong: '"And in the end I was right."', right: 'How you work together today.' }
    ],
    say: [
      'Ravi and I disagreed about whether we should keep Redux. Ravi had a good reason: two years before it had been replaced halfway, and for months nobody knew where the data was.',
      'I left the comments, apologised for a sentence, and asked what had happened. When I heard "yes, exactly", I told my own worry. Then we agreed on what we would look at, and tried it for half a day.',
      'The result was a third way. My mistake was a sentence in front of everybody. Since then I get up after the third comment, and we show each other larger changes early.'
    ],
    follow: [
      ['What if the other person had not wanted to talk?', '"Then I would have said openly: I need a decision by Thursday, let us go to Meena together. And if not, I would have told Ravi beforehand what I was going to say."'],
      ['Tell me about a conflict with your manager.', 'Same shape. What matters is that you said it early, privately, and with a proposal.'],
      ['What would Ravi say about it today?', 'Only answer if you know. Otherwise: "I have not asked. I believe …" You can still ask before the interview.'],
      ['When do you give in?', '"If it can be undone and the other person has to live with it more than I do. I keep my strength for things that are hard to undo."'],
      ['How would your colleague tell the story?', 'Be able to say it in their words: "Asha wanted to throw something away that worked, and at first she had not asked why it was there. After that it went well."']
    ],
    quiz: [
      ['What kind of dispute do you choose?', 'One about a thing, in which both had a point.'],
      ['Which view do you tell first?', 'That of the other person, in its strongest form.'],
      ['What is the difference between position and interest?', 'What somebody demands, and why.'],
      ['When do you leave the comments?', 'After the third one.'],
      ['When do you agree on the criterion?', 'Before the trial.'],
      ['How does the story end?', 'With how you work together today.'],
      ['Which answer usually contains the real reason: the first or the third?', 'Mostly a later one. The first is the demand. So ask one or two levels deeper before you argue.']
    ],
    takeaways: [
      'About a thing, not a person.',
      'Their best reason first.',
      'Listen until "yes, exactly".',
      'Agree on what you measure by.',
      'One sentence about your own part.'
    ],
    figures: [
      {
        id: 'under', viewBox: '0 0 360 200', title: 'Under the demands',
        desc: 'Above: Redux and no Redux, they exclude each other. Below: find data and build quickly. Both fit into a third way.',
        caption: 'The demands exclude each other, the reasons do not.',
        svg: `${B(16, 8, 140, 44, 'f-red', '"Keep Redux!"')}${B(204, 8, 140, 44, 'f-red', '"No Redux!"')}${A('M86 52 V72')}${A('M274 52 V72')}${B(16, 76, 140, 44, 'f-blue', 'find the data')}${B(204, 76, 140, 44, 'f-blue', 'build quickly')}${A('M86 120 L140 146')}${A('M274 120 L220 146')}${B(90, 150, 180, 42, 'f-green', 'a third way')}`
      }
    ],
    steppers: [
      {
        id: 'talk', viewBox: '0 0 360 150', title: 'A conversation in four steps',
        desc: 'Ask, repeat, hear exactly, then tell your own.',
        svg: frames([['You', 'What worries you?', 'f-yellow', 'Ask, and then really wait. Do not think about your answer yet.'], ['Ravi', 'Nobody finds the data', 'f-blue', 'Now you hear the reason, not only the demand.'], ['You', 'So you fear …?', 'f-yellow', 'Repeat it in your own words.'], ['Ravi', 'Yes, exactly.', 'f-green', 'Only now is it your turn. The other person can listen now.']].map(([w, s, c, t]) => [t, `${B(16, 14, 90, 36, w === 'You' ? c : 'f-grey', 'You')}${B(254, 14, 90, 36, w === 'Ravi' ? c : 'f-grey', 'Ravi')}${A(w === 'You' ? 'M61 50 V76' : 'M299 50 V76')}${B(60, 80, 240, 48, c, s)}`]))
      }
    ],
    demos: [
      {
        title: 'Demand or reason?',
        intro: 'Which one is a demand (position), which one a reason (interest)?',
        markup: `<div class="demo-stage"><b class="dr-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Demand</button><button type="button" data-a="1">Reason</button><button type="button" class="dr-n">Next</button></div><p class="demo-readout dr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"We must write tests for everything."', 0, 'Ask: what happened that you want this?'], ['"Last time a wrong price went out, and I had to call the customers."', 1, 'With this you can look for a way together.'], ['"The release must not be on Friday."', 0, 'Behind it is perhaps: nobody is there at the weekend.'], ['"I am alone on duty at the weekend, and have two children."', 1, 'Now Thursday is easy to agree on.'], ['"Please use my component."', 0, 'Why? Perhaps only because it is accessible.'], ['"I do not want to repair the same mistake in five places."', 1, 'A good reason. There are several ways to achieve it.']]; let at = 0;
          function draw() { G.put($('.dr-q'), Q[at][0]); G.put($('.dr-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.dr-r'), (+b.dataset.a === a ? 'Right. ' : 'It is a ' + (a ? 'reason' : 'demand') + '. ') + w); });
          $('.dr-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If you hear a demand, ask about the reason. Then there are suddenly more ways.'
      },
      {
        title: 'Check your story',
        intro: 'Tick what your story contains.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="cs"> the other person\'s best reason</label><label><input type="checkbox" class="cs"> something I did, not only said</label><label><input type="checkbox" class="cs"> how it was decided</label><label><input type="checkbox" class="cs"> a mistake of my own</label><label><input type="checkbox" class="cs"> how we work together today</label></div><div class="demo-stage"><b class="cs-o"></b></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.cs')]; const H = ['the most important sentence of all: their best reason.', 'what you did. Did you go there, ask, try something out?', 'the end. Who decided, and by what?', 'your own part. Otherwise it sounds like a complaint.', 'today. Can one work with you after a dispute?'];
          function draw() { const v = I.map(i => i.checked), n = v.filter(Boolean).length; G.put($('.cs-o'), n + ' of 5'); G.put($('.cs-r'), n === 5 ? 'Ready. Now tell it aloud in two minutes.' : 'Still missing: ' + H[v.indexOf(false)]); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'Usually number one and number four are missing.'
      }
    ],
    prereqs: [['star', 'the shape of a two-minute story'], ['staff-influence-without-authority', 'winning people over without being their boss'], ['staff-mentoring-code-review', 'comments that do not hurt']],
    related: ['beh-disagree-and-commit', 'staff-influence-without-authority', 'star', 'staff-mentoring-code-review', 'beh-push-back-scope'],
    staff: [
      'Say your opinion last, and how sure you are.',
      'Let two who quarrel say back each other’s view.',
      'Look at how it went for the last one who contradicted you.',
      'Write a rule only when the same dispute comes back.'
    ],
    sources: [
      ['Harvard Program on Negotiation: Six guidelines for getting to yes', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/six-guidelines-for-getting-to-yes/'],
      ['Harvard Program on Negotiation: Focus on interests', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/principled-negotiation-focus-interests-create-value/'],
      ['De Dreu and Weingart, 2003: Task versus relationship conflict (PDF)', 'https://web.mit.edu/curhan/www/docs/Articles/15341_Readings/Group_Performance/DeDreu_%26_Weingart_2003_Task_versus_Relationship_Conflict.pdf'],
      ['DeChurch and others, 2013: Conflict in teams (PDF)', 'https://atlas.northwestern.edu/wp-content/uploads/2017/03/DeChurch-et-al.-2013.pdf'],
      ['Duke University: How would you handle a difficult coworker?', 'https://careerhub.students.duke.edu/blog/2025/02/14/how-to-answer-how-would-you-handle-a-difficult-coworker-in-an-interview/'],
      ['Utah State University: Questions on conflict resolution', 'https://www.usu.edu/hr/hiring-toolkit/question-library/core-competency/conflict-resolution']
    ],
    portal: { good: ['Two sensible sides and a real stake. Tell their view first, so well that they would nod (steelman). Position = what they demand, interest = why. Leave the comments, apologise for the sentence and not the opinion, ask "what happened before my time?", say it back until "yes, exactly", then your worry.', 'Agree on the criterion before measuring, time-box it. Good endings: third way, their way, your way by data, or together to the decider with one fair sheet. Name your own share, prove the relationship held, say your new rule. Never: villain, boss first, "I was right".'], code: { lang: 'text', tags: ['behavioural', 'communication'], src: 'THE STORY (about 2 minutes)\nHEADLINE     a dispute with <role> about <matter>, both half right\nTHE MATTER   my way + reason / their way + their BEST reason\nTHE QUARREL  short; my own share: "I had also ..."\nWHAT I DID   left the stage, asked about earlier, said it back, then my worry\nDECIDED      both needs on one sheet, measure agreed first, half a day\nAFTERWARDS   result, how we work together today, my rule since then\n\nSENTENCES FOR A REAL DISPUTE\n"My sentence from yesterday was out of place. I am sorry."\n"What do you see here that I do not see?"     "What happened here before my time?"\n"So for you it is about ... Is that right?"    (wait for: yes, exactly)\n"What worries me is ..."\n"What would we have to see so that one of us changes their mind?"\n"We do not agree. Shall we go to <decider> together, with one sheet?"' } },
  });
})();
