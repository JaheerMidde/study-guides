(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-mentoring-junior', {
    schema: 3,
    id: 'beh-mentoring-junior',
    track: 'behavioural',
    order: 8,
    level: 'Medium',
    title: 'Tell me about mentoring a struggling or junior teammate',
    concepts: ['mentoring', 'leadership', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can help a colleague who is struggling, find the real cause, and tell about it in an interview.',
    ask: ['How did you find out what the **real** problem was?', 'What did you do, and what did you **not** do?', 'How did you **notice** that it was working?', 'What if it had **not** worked?'],
    plain: 'A new colleague needs two weeks for each small task. How do you help without doing the work yourself? And how do you tell it so that it does not sound like boasting?',
    start: {
      know: 'You know the shape of a story, and have asked somebody for help yourself.',
      need: 'The most common mistake is to help **immediately**: links, a course, good advice. But for a course to help, knowledge must be the problem. Often it is something else. So first comes looking.'
    },
    words: [
      ['Mentoring', 'You support somebody with your experience.'], ['Coaching', 'You ask, so that the other person finds the way themselves.'], ['Symptom', 'What you see: "The tasks take long."'], ['Cause', 'Why it is like that.'], ['Diagnosis', 'Finding out the cause.'], ['Slice', 'A small part of a task that is finished on its own.'], ['Feedback', 'Saying what you observed, and what effect it has.'], ['Taper', 'Helping less and less.'], ['Anonymise', 'Telling it so that nobody can be recognised.']
    ],
    big: [
      { figure: 'cause' },
      { ordered: ['Choose a person whom you really supported.', 'Separate what you see from what you think.', 'Let them show you something.', 'Help exactly where it is stuck.', 'Help less and less.', 'End with what the person can do alone.'] }
    ],
    lesson: [
      {
        title: 'See, and think',
        body: [
          { word: ['Mentoring', 'It begins with an honest observation. Separate two things:'] },
          { word: ['Symptom', 'What a camera would have recorded.'] },
          { table: { title: 'Seen or thought?', head: ['Seen', 'Thought'], rows: [['"Four pull requests in six weeks, each with over 800 lines."', '"Is slow."'], ['"In the meeting on Monday nothing was said."', '"Is not interested."']] } },
          'On the left is something one can talk about. On the right is a judgement, and it is often wrong.',
          { demo: 0 },
          { think: { q: 'Why is "is not good enough" of no use, even if it were true?', a: 'It names nothing that one could practise or change. Look for something concrete.' } }
        ]
      },
      {
        title: 'Let them show you',
        body: [
          { word: ['Cause', 'The same symptom can have quite different causes:'] },
          { table: { title: '"Everything takes long." Why?', head: ['Cause', 'What helps'], rows: [['does not know how to divide a task', 'divide together'], ['does not dare to ask', 'a rule for when one asks'], ['the task is unclear', 'describe the task better'], ['does not know the tool', 'half a day of practice'], ['something private', 'time, and perhaps the manager']] } },
          { word: ['Diagnosis', 'How do you find it out? Not with "What is the problem?". Most people do not know it themselves. Say: "**Show me how you begin.**" And then watch without interrupting.'] },
          { think: { q: 'Why is watching better than asking?', a: 'You see what the other person takes for granted and would never mention, for example that they always begin with the most difficult part.' } }
        ]
      },
      {
        title: 'Watch without taking over',
        body: [
          '"Show me how you do it." You sit beside them, and after three minutes you see the mistake. Now comes the hardest thing: do not grab the keyboard. What do you do instead?',
          { table: { title: 'Instead of showing it', head: ['You see …', 'You say …'], rows: [
            ['they search in the wrong file', '"How did you get to this file?"'],
            ['they change something and hope', '"What do you expect to happen now?"'],
            ['they have been silent for two minutes', '"What are you thinking about at the moment?"'],
            ['an error message is clicked away', '"What does it say there?"'],
            ['they are nearly there', 'nothing. Really nothing.']
          ] } },
          'These questions have two effects. You learn **where** the gap is. And the person hears a question that they can ask themselves next time. "What do I expect to happen now?" is worth more than any trick you could show.',
          "How long do you wait? Count silently to ten. One's own silence feels three times as long as it is. Most people find it in this time.",
          { play: { id: 'gap', title: 'Try it: where is the time lost?', task: 'In which phase would you help first?', js: "const day = [                                                    // minutes, noted while watching\n  ['understands the task', 10], ['looks for the right file', 95], ['writes code', 40],\n  ['waits, does not dare to ask', 120], ['tests', 15], ['waits for the review', 60],\n];\nconst total = day.reduce((sum, [, m]) => sum + m, 0);\nfor (const [what, m] of day.toSorted((a, b) => b[1] - a[1])) console.log(what.padEnd(30), '#'.repeat(m / 10), Math.round(m / total * 100) + ' %');" } },
          'In this example the writing of code takes only an eighth of the day. If you had taught TypeScript, it would hardly have helped. What helps is the sentence "After 20 minutes you ask me, that is an order", and a map of the project.',
          { think: { q: 'The person says: "I would rather you just told me." What do you do?', a: 'Say it if it is a fact. If it is a skill, make a deal: "You try for ten minutes and think aloud, then I will tell you what I would have done."' } }
        ]
      },
      {
        title: 'Say what it is about',
        body: [
          { word: ['Feedback', 'Say it alone, early, and in three parts: what you saw, what effect it has, and a question.'] },
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['Seen', '"Your last pull request had 900 lines."'],
            ['Effect', '"I needed three days for it, and you had to wait."'],
            ['Question', '"How do you go about a new task? Would you show me?"']
          ] } },
          'And say why you are asking: "This is no judgement. I would like it to become easier for both of us." Without this sentence many people hear: I am not good enough.',
          { think: { q: 'What is wrong with "You must make smaller pull requests"?', a: 'It is an instruction without a way. If the person knew how, they would do it already.' } }
        ]
      },
      {
        title: 'When feedback goes wrong',
        body: [
          'You have prepared it well, and yet it goes badly. The person cries, becomes loud, or says only "Yes, yes". What then?',
          { table: { title: 'Three reactions', head: ['Reaction', 'What is behind it', 'What you do'], rows: [
            ['tears or silence', 'shame, fear for the job', 'pause. "This is not about whether you may stay." Then go on tomorrow.'],
            ['"That is not true!"', 'the example was too vague', 'show the example: "On Tuesday, this PR." If they are right, take it back.'],
            ['"Yes, yes, I know"', 'want it to end, or have heard it often', '"What of it do you see differently?" and wait']
          ] } },
          'Three things should be settled beforehand. Alone, and never in front of others. In the same week, and not in the half-yearly talk. And **one** subject at a time. Whoever hears five points remembers none.',
          'And check whether it was understood, without testing anybody: "What are you taking with you from this?" If something quite different comes, you have expressed yourself badly. It is better to find out now than in four weeks.',
          'Do not forget the opposite: good feedback needs an example as well. "Well done" is forgotten in the evening. "Because you asked on the first day, we saved a week" is remembered for years, and it is repeated.',
          { think: { q: 'You have to tell somebody that it is not enough, and they are much older than you. What changes?', a: 'Nothing in the content: an example, the effect, a question. Perhaps begin with their experience: "You know this system better than I do. That is why I want to understand why …"' } }
        ]
      },
      {
        title: 'Help at the right place',
        body: [
          { word: ['Slice', 'In our example nobody had ever shown how to divide a task. So that is exactly what is practised, ten minutes per ticket:'] },
          { stepper: 'handover' },
          { word: ['Taper', 'Agree on this **at the beginning**: "The first two we do together, then you." Otherwise your help becomes a habit.'] },
          'And say in the interview what you did **not** do. For example: "I did not rewrite any code, although it would have been quicker." That is often the most difficult part.',
          { word: ['Coaching', 'With the third ticket you only ask: "What would you begin with?"'] },
          { think: { q: 'The deadline is tomorrow. Do you still let the person do it alone?', a: 'No. If it is burning, you help quickly, and catch up on the explanation afterwards. Learning needs tasks without fire.' } }
        ]
      },
      {
        title: 'How do you notice that it works?',
        body: [
          'Look at the same thing as at the beginning. If it was about waiting, then at the waiting time:',
          { play: { id: 'median', title: 'Try it: before and after', js: "const median = numbers => {\n  const sorted = [...numbers].sort((a, b) => a - b);\n  const middle = Math.floor(sorted.length / 2);\n  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;\n};\n\nconst before = [9, 12, 11, 30];          // days until a change was finished\nconst after = [2, 3, 1, 2, 4, 2];\n\nconst average = list => list.reduce((a, b) => a + b) / list.length;\nconsole.log('average:', average(before), 'to', average(after).toFixed(1));\nconsole.log('median: ', median(before), 'to', median(after));", task: 'The 30 days were a special case. Which number is influenced by it less?' } },
          'Better than any number is something that the person does **alone**: "In the summer they divided a task for the whole team."',
          { think: { q: '"They were very grateful." Is this a good end?', a: 'It is nice, but shows only that you were friendly. What can the person do now that was not possible before?' } }
        ]
      },
      {
        title: 'If it had not worked',
        body: [
          'This question almost always comes. Have an answer:',
          { ordered: ['After four weeks look at it together: is it getting better?', 'If not: look for another cause, or let somebody else try.', 'If it still does not work: talk openly to the person, **then** to the manager.'] },
          'Not secretly to the manager, and not keep quiet for half a year.',
          { word: ['Anonymise', 'And tell it so that nobody can recognise the person: "a new colleague", no name, nothing about health or family. Imagine they are sitting beside you.'] },
          { demo: 1 },
          { think: { q: 'Your first help was wrong. Do you tell that?', a: 'Yes, gladly. "First I sent links to a course. That did not help, because I had not asked." It makes the story believable.' } }
        ]
      }
    ],
    deeper: [
      { title: 'You are a beginner yourself', body: [
        'Then you have still explained something to somebody: at university, in a club, to the next trainee. The same questions apply.'
      ] },
      { title: 'The person does not want help', body: [
        'Say once what you see, and offer it. If the answer is no, ask what else would help. Do not press. Change what is in your power, for example ask everybody for smaller changes.'
      ] },
      { title: 'How much time?', body: [
        'A fixed half hour per week and the reviews. Tell your manager, so that it counts as work and does not happen secretly in the evening.'
      ] },
      { title: 'Somebody more experienced', body: [
        'You can mentor them, too, for example in accessibility. Then it is even more important to ask first what they already know.'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "SITUATION  \"A new colleague in my team needed about eleven days for each\n           change. Every pull request had more than 800 lines, and I did\n           most of the reviews.\n\nWRONG      First I sent links and suggested a course. Nothing changed.\nSTART      I had given advice without having asked.\n\nFOUND OUT  Then I said: show me how you begin with a ticket. I only\n           watched. The knowledge was there. But everything was planned\n           as one piece, and shown only when it was perfect.\n           Nobody had ever shown how to divide a task.\n\nWHAT I     I first said what it was about: no judgement, but that we both\nDID        wait less. Then for each ticket ten minutes: the first two I\n           divided and thought aloud. The next two we did together.\n           After that I only asked: what would you begin with?\n           I did not rewrite any code in the reviews, although it would\n           sometimes have been quicker.\n\nRESULT     After two months a change took two days. Part of that also\n           came from the fact that I answered faster, because they were\n           small. In the summer the colleague divided a task\n           for three people.\n\nIF NOT     We had agreed to look at it after four weeks. Without an\n           effect I would have asked somebody else to look at it,\n           and then talked openly to our manager.\n\nTODAY      Since then I first let people show me something, before I give\n           advice.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['advice without having asked', 'You admit your own mistake.'],
        ['The knowledge was there.', 'The colleague looks good.'],
        ['I did not rewrite any code', 'You held yourself back.'],
        ['divided a task for three people', 'The help worked beyond itself.']
      ] } },
      { code: { label: 'your card', lang: 'text', src: "Seen        what a camera would have recorded\nFirst       what I tried first, and why it did not help\nFound out   \"show me …\" and what I saw\nDid         I, we, you; what I deliberately left alone\nEffect      same measure as at the beginning; what they do alone\nIf not      when we would have looked, and then\nToday       what I do differently" } }
    ],
    mistakes: [
      { wrong: 'Beginning with advice.', right: 'Begin with "Show me".' },
      { wrong: 'Naming the person, or describing them so that everybody knows.', right: '"A new colleague." They could be reading it.' },
      { wrong: '"I corrected the code in the reviews."', right: 'Say what you deliberately did not do.' },
      { wrong: 'The cause is "not good enough".', right: 'Something concrete that can be practised or changed.' },
      { wrong: 'It ends with gratitude.', right: 'It ends with what the person does without you.' }
    ],
    say: [
      'A new colleague needed eleven days for each change. First I sent links to a course. That did not help, because I had not asked.',
      'Then I said "Show me how you begin", and saw that nobody had ever shown how to divide a task. We divided together, ten minutes per ticket: first I, then both of us, then my colleague alone. I did not rewrite any code.',
      'After two months a change took two days, and in the summer my colleague divided a task for three people. Since then I first let people show me something.'
    ],
    follow: [
      ['How did the person react?', 'Honestly: "Cautiously at first. After the course my colleague thought I was dissatisfied. I should have said at the beginning what it was about."'],
      ['Was it not simply your job to do the reviews faster?', '"Partly yes. Small changes helped me as well. That is why I say that not all of the effect comes from the dividing."'],
      ['What did you learn from the person?', 'Have something real ready, for example a question that nobody had asked any more.'],
      ['How do you tell good help from too much help?', 'If the person asks less and less, it is right. If they wait for you, it is too much.'],
      ['What do you do when you see the mistake at once?', 'I ask a question instead of showing it: "What do you expect to happen now?" So I learn where the gap is, and they learn a question for next time.']
    ],
    quiz: [
      ['What is a symptom?', 'What one can see, not why it is so.'],
      ['Which sentence helps with finding out?', '"Show me how you begin."'],
      ['Which three parts does good feedback have?', 'Seen, effect, question.'],
      ['How do you help less and less?', 'I, we, you: agreed at the beginning.'],
      ['What do you say about the person in the interview?', 'Nothing by which one could recognise them.'],
      ['How does the story end?', 'With what the person does alone.'],
      ['Somebody loses most of the day because they do not dare to ask. What helps?', 'A clear rule, for example "after 20 minutes you ask". More knowledge about programming would hardly help.']
    ],
    takeaways: [
      'First look, then help.',
      'The same symptom has many causes.',
      'I, we, you.',
      'Say what you did not do.',
      'The result is somebody who no longer needs you for it.'
    ],
    figures: [
      {
        id: 'cause', viewBox: '0 0 360 190', title: 'One symptom, four causes',
        desc: 'Everything takes long. Causes: cannot divide, does not ask, unclear task, new tool.',
        caption: 'Whoever only sees the left side helps in the wrong place three times out of four.',
        svg: `${B(6, 66, 124, 56, 'f-red', 'takes long', 'what you see')}${['cannot divide', 'does not ask', 'unclear task', 'new tool'].map((n, i) => B(214, 6 + i * 46, 138, 38, 'f-blue', n) + A('M130 ' + (76 + i * 12) + ' L210 ' + (26 + i * 46))).join('')}`
      }
    ],
    steppers: [
      {
        id: 'handover', viewBox: '0 0 360 140', title: 'I, we, you',
        desc: 'First two tickets: you do it and think aloud. Next two: together. Then the colleague alone, you only ask.',
        svg: frames([[100, 'Tickets 1 and 2: you divide, and say aloud what you are thinking.'], [50, 'Tickets 3 and 4: both of you, side by side.'], [15, 'From ticket 5 on: your colleague divides. You only ask a question now and then.'], [0, 'And at some point it works without you. That was the aim.']].map(([p, t]) => { const w = Math.round(p * 2.6); return [t, `${p ? B(30, 40, Math.max(w, 40), 50, 'f-yellow', 'you') : ''}${B(30 + (p ? Math.max(w, 40) + 4 : 0), 40, 300 - (p ? Math.max(w, 40) + 4 : 0), 50, p === 100 ? 'f-grey' : 'f-green', p === 100 ? '' : 'your colleague')}${T(180, 116, 'who does the work?', 'd-dim d-small d-mid')}`]; }))
      }
    ],
    demos: [
      {
        title: 'Seen or thought?',
        intro: 'Would a camera have recorded it?',
        markup: `<div class="demo-stage"><b class="so-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Seen</button><button type="button" data-a="0">Thought</button><button type="button" class="so-n">Next</button></div><p class="demo-readout so-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"Is unmotivated."', 0, 'What did you see? Perhaps: did not say anything in two meetings.'], ['"Asked the same question three times this week."', 1, 'You can talk about this. Perhaps your answer was unclear.'], ['"Does not understand React."', 0, 'Too large. Which place in the code exactly?'], ['"The last three pull requests had no tests."', 1, 'Countable, and one can ask why.'], ['"Is too shy to ask."', 0, 'Possible, but only a guess. Ask.']]; let at = 0;
          function draw() { G.put($('.so-q'), Q[at][0]); G.put($('.so-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.so-r'), (+b.dataset.a === a ? 'Right. ' : 'It is ' + (a ? 'seen' : 'thought') + '. ') + w); });
          $('.so-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Talk about what you saw. What you think, you ask.'
      },
      {
        title: 'What do you try?',
        intro: 'You watch your colleague. Choose what you see.',
        markup: `<div class="demo-controls"><label>You see <select class="wy-s"><option value="0">begins with the most difficult part, all in one</option><option value="1">searches for two hours, does not ask</option><option value="2">reads the ticket five times, and guesses</option><option value="3">does not know the debugger, tries at random</option></select></label></div><div class="demo-stage"><b class="wy-o"></b></div><p class="demo-readout wy-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['Divide the next ticket together', 'Ten minutes. The first piece should be finished today.'], ['A rule: "After 30 minutes you ask me"', 'And be friendly about it, also the tenth time.'], ['Improve the ticket, not the person', 'Whoever wrote it adds what "finished" means.'], ['Half an hour with the debugger, on a real fault', 'Your colleague has the mouse.']];
          function draw() { const [o, r] = D[+$('.wy-s').value]; G.put($('.wy-o'), o); G.put($('.wy-r'), r); }
          $('.wy-s').addEventListener('change', draw); draw();
        },
        read: 'A course would not have been the right answer to any of the four.'
      }
    ],
    prereqs: [['staff-mentoring-code-review', 'how one reviews and mentors in daily work'], ['star', 'the shape of a story'], ['beh-proudest-project', 'numbers that one can defend']],
    related: ['staff-mentoring-code-review', 'star', 'staff-influence-without-authority', 'beh-conflict-peer-senior', 'beh-proudest-project'],
    staff: [
      'Turn the one case into a better first week for all.',
      'Accompany those who accompany others.',
      'Agree on what stays between you.',
      'Recommend people when they are not in the room.'
    ],
    sources: [
      ['Imperial College London: The GROW model', 'https://www.imperial.ac.uk/personal-tutors-guide/developing-students/coaching/the-grow-model/'],
      ['University of Calgary: The SBI model', 'https://www.ucalgary.ca/hr/training-development/connect-perform/one-one-meetings/sbi-model'],
      ['CCL: Feedback you can fathom', 'https://www.ccl.org/blog/feedback-you-can-fathom/'],
      ['University of Oxford: GROW in mentoring conversations (PDF)', 'https://www.nds.ox.ac.uk/files/intranet-files/using-grow-in-mentoring-conversations.pdf/@@download'],
      ['University of Warwick: Mentor’s toolkit (PDF)', 'https://warwick.ac.uk/services/lmd/lead-man-dev/mentoring/be-a-mentor/mentors_toolkit_v2june_2022.pdf'],
      ['Utah State University: Questions on coaching', 'https://www.usu.edu/hr/hiring-toolkit/question-library/core-competency/coaching-and-talent-development']
    ],
    portal: { good: ['Say what one could see (11 days, 700 lines), not a verdict. Admit the first wrong guess (advice before asking). Find the cause with "show me how you begin" and "what went easily last?". The same symptom can mean: cannot cut tasks, does not see the goal, fear, too much, private.', 'Help that fits the cause, less each week (I, we, you), and one sentence about what you did not do. End with something the person did without you. No name, nothing recognisable. Ready for "and if not?": a date, another cause, the person first, then the manager together.'], code: { lang: 'text', tags: ['behavioural', 'mentoring', 'communication'], src: 'THE STORY (about 2 minutes)\nHEADLINE     a colleague whose ... , and my first attempt, which was wrong\nWHAT ONE SAW two facts, no verdict; what my role was\nWRONG GUESS  what I did before I had asked\nFOUND OUT    "Show me how you begin." -> what was really missing\nWHAT I DID   fits the cause; I -> we -> you; what I did NOT do\nRESULT       one number + something the person did WITHOUT me\nTODAY        what I do first now\n\nTHE FIRST HALF HOUR (only ask)\nShow me how you began.   When would you show it to somebody?\nHow do you notice that you are on the right way?   What was the last thing that went easily?\nWhat are you working on besides this?              What would help you most, from me?\n\nCUT A TICKET: the smallest thing that somebody can try out today, and from which we learn something\nSAY SOMETHING HARD: situation, behaviour, effect. "On Tuesday ... So ..." Never "you always".' } },
  });
})();
