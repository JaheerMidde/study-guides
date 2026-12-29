(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('staff-mentoring-code-review', {
    schema: 3,
    id: 'staff-mentoring-code-review',
    track: 'staff',
    order: 3,
    level: 'Medium',
    title: 'Mentoring, code review and behavioural interview stories',
    concepts: ['staff', 'communication', 'mentoring', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can write reviews that help, support a colleague so that they manage without you, and tell it in an interview.',
    ask: ['What do you look at in a review, and what do you leave to **tools**?', 'How does the other person know what is a **must** and what is a wish?', 'When do you give the **answer**, and when a question?', 'How do you help somebody who is **stuck**?', 'How do you tell it in an **interview**?'],
    plain: 'A colleague asks you to look at their code. You find eleven things. What do you write, in which tone, and what do you leave out?',
    start: {
      know: 'You have made a pull request and received comments on it.',
      need: 'A review has two aims: the code should become better, **and** the person should learn something. If you only think of the first, people soon no longer like to show you anything.'
    },
    words: [
      ['Pull request', 'A proposed change that others look at before it is taken over. Short: PR.'], ['Code review', 'Reading and commenting on such a change.'], ['Blocking', 'This must be changed before the change is taken over.'], ['Nitpick', 'A small thing, a matter of taste. The author may ignore it.'], ['Linter, formatter', 'Tools that check rules and form automatically.'], ['Rubber stamp', 'Approving without having read.'], ['Pairing', 'Two people work on the same code at the same time.'], ['Mentoring', 'Helping somebody to get further on their own way.'], ['Stretch', 'A task that is a little too difficult, with support.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['Leave to the machine what the machine can do.', 'Say what is a must.', 'Write so that somebody likes to read it.', 'Answer quickly.', 'Ask, tell or do: choose consciously.', 'Help less and less.'] }
    ],
    lesson: [
      {
        title: 'What do you look at?',
        body: [
          { word: ['Pull request', 'Read the description first: what is supposed to change, and why?'] },
          { word: ['Code review', 'Then from the most important to the least important:'] },
          { ordered: ['Is it the **right thing**, in the right place?', 'What happens at the **edges**: empty, very many, pressed twice, no network, only keyboard?', 'Will **others** understand it in half a year?', 'Is there a test that would notice if it broke?'] },
          { word: ['Linter, formatter', 'Spaces, quotation marks, unused variables: that is done by tools such as ESLint and Prettier. If you write such comments by hand, a tool is missing.'] },
          { think: { q: 'You find a spelling mistake in a variable name, and that the list is wrong when it is empty. What do you write first?', a: 'The empty list. If there are ten comments about names above it, the important one is easily overlooked.' } }
        ]
      },
      {
        title: 'In which order do you read?',
        body: [
          '40 changed lines in six files. Most people begin with the first file and read to the end. Then they find commas and overlook the large thing. Better in three passes:',
          { ordered: ['**Why?** Read only the description. What should be different for the user afterwards? If this is not clear, ask first, before you read one line.', '**Where?** Look only at the names of the files and at the tests. Does it fit the task? Why is a file from the payment part among them?', '**How?** Now the lines. Begin with the file in which the decision lies, not with the first in the alphabet.'] },
          'In the third pass, do not only read what stands there. Look for what is **missing**. A machine does not notice this, and neither does a tired eye:',
          { table: { title: 'What is missing?', head: ['There is …', 'Then ask about …'], rows: [
            ['a request', 'loading, error, answer after leaving the page'],
            ['a list', 'empty, a thousand entries, the `key`'],
            ['an input', 'empty, very long, pasted, with a space at the end'],
            ['a `useEffect`', 'cleaning up, and the second run'],
            ['a new button', 'keyboard, a name for the screen reader, double-click'],
            ['a deleted line', 'why was it there? `git blame` tells you']
          ] } },
          'And open it. Five minutes in the preview find more than half an hour of reading. There you do what a user does, and not what the author had in mind.',
          'How much can one check at a time? After about 400 lines attention falls noticeably. If a PR is larger, ask for it to be divided, or take a break in between.',
          { think: { q: 'The description says "Small refactoring", and there are 600 lines in 30 files. What do you do?', a: 'Ask before reading: does the behaviour change anywhere? If not, the author can say how one sees that, for example by unchanged tests. Mechanical changes and real ones belong in two PRs.' } }
        ]
      },
      {
        title: 'Say what is a must',
        body: [
          { word: ['Blocking', 'Put a word in front of each comment. Then nobody has to guess:'] },
          { word: ['Nitpick', 'A "nitpick" is only taste. The author decides.'] },
          { table: { title: 'Words in front', head: ['Word', 'Meaning', 'Example'], rows: [['`praise`', 'this is good', '"The name says exactly what it does."'], ['`question (blocking)`', 'must be clarified', '"What do we see if the list is empty?"'], ['`suggestion`', 'would be better', '"An early return would save one level."'], ['`nitpick`', 'as you like', '"I would call it `isOpen`."']] } },
          'Keep the blocking ones few. **Approve when the change makes the code better**, not only when it is as you would have written it.',
          { demo: 0 },
          { think: { q: 'You would have built it completely differently, but it works and is understandable. Do you block?', a: 'No. You may describe your idea as a suggestion. Another way is not a wrong way.' } }
        ]
      },
      {
        title: 'The tone',
        body: [
          'A written comment always sounds harder than you mean it. Three simple rules:',
          { ordered: ['Speak about the **code**, not about the person.', 'Give a **case** instead of a judgement.', 'Say at the end how it stands **overall**.'] },
          { table: { title: 'The same, twice', head: ['Rather not', 'Better'], rows: [['"You forgot the empty list."', '"What does this show when the list is empty? I see a blank page there."'], ['"Why do you do it so complicated?"', '"I had to read it twice. Would `filter` be possible here?"'], ['"Wrong."', '"With 0 pieces, -20 comes out here."']] } },
          'And praise something that is really good, precisely. "Nice!" says little, "The test with two clicks is a good idea" says a lot.',
          { think: { q: 'Somebody takes every comment as an attack. What do you do?', a: 'First look at your own comments. Then talk alone: "I have the impression that my reviews annoy you. How do they come across?" And agree to look at the plan together earlier.' } }
        ]
      },
      {
        title: 'When you do not agree',
        body: [
          'You write "I would do it differently", the author answers "I would not". What now? First find out **what kind** of disagreement it is:',
          { table: { title: 'Four kinds', head: ['About what?', 'Who decides'], rows: [
            ['a fact ("this crashes with an empty list")', 'nobody. Try it out.'],
            ['an agreed rule', 'the rule. If it is bad, change the rule, but not in this PR.'],
            ['taste', 'the author'],
            ['the direction ("this belongs in another module")', 'talk, at most ten minutes. Then the owner of the module.']
          ] } },
          'The first line saves most of the time. Do not write "I believe this crashes". Write a test, or the input with which it happens. Then there is nothing to argue about any more.',
          'And sometimes you notice during the discussion that the author was right. Then write it down where everybody sees it: "You have convinced me, please leave it." For a younger colleague this is one of the strongest things that they can learn from you.',
          { think: { q: 'You have commented on the same thing in three PRs. What should you do?', a: "Turn it into a rule that a machine checks, or into one sentence in the team's document. A comment that comes three times is no longer a comment, it is a missing rule." } }
        ]
      },
      {
        title: 'Quick, and small',
        body: [
          'A PR that lies there for three days costs more than most mistakes. The author begins something new and has to find the way back later.',
          { stepper: 'wait' },
          'So answer within **one working day**, better within hours. If you have no time, say it at once: "Tomorrow morning, or ask Ravi."',
          { word: ['Rubber stamp', '800 lines cannot be reviewed properly. One skims and approves. So ask for small changes: 200 lines are read, 800 are nodded through.'] },
          { think: { q: 'It is urgent, and you have only understood half. What do you write?', a: 'The truth: "I have checked these two files, not the third. For that I need ten minutes with you."' } }
        ]
      },
      {
        title: 'Ask, tell, or do it',
        body: [
          { word: ['Mentoring', 'The aim is that somebody can do it **without you** in the end. So first ask: "What do you want to be able to do in half a year?"'] },
          { table: { title: 'When what?', head: ['', 'When', 'Example'], rows: [['**Ask**', 'they can find it themselves', '"Where would you look first?"'], ['**Tell**', 'a fact is missing', '"The test server is restarted every night."'], ['**Do it**', 'only if it is burning', '"I will switch it off now, and explain it afterwards."']] } },
          { word: ['Pairing', 'Sitting together at the code is worth it with something new. The person who learns has the keyboard.'] },
          { word: ['Stretch', 'And give tasks that are a little too large, with a net: "You lead this. We look at it together every two days."'] },
          { think: { q: 'Is a question always better than an answer?', a: 'No. If somebody lacks a fact, your question is only a quiz. Then simply say it.' } }
        ]
      },
      {
        title: 'When somebody is stuck',
        body: [
          'Do not say "try harder". Find out **why**. "Show me the last two days. Where did the time go?"',
          { demo: 1 },
          'And in the interview? Tell about **one** person and **one** obstacle:',
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['What was in the way', '"Tom was new and only asked after two days."'],
            ['How I found out', '"We looked at the week together. Three times it was the same thing."'],
            ['What I did', '"We agreed on a rule: ask after 30 minutes. And I first asked what had been tried."'],
            ['What is possible today', '"After four months Tom explained the setup to the next new colleague."']
          ] } },
          { think: { q: 'Why is the last sentence the most important?', a: 'It shows that the help worked: Tom manages without you, and even passes it on.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When you are the author', body: [
        'Read your own PR first as if it came from somebody else. Write what, why and how to test it. Point to the place where you are unsure: "Please look at the calculation in particular."'
      ] },
      { title: 'A discussion without an end', body: [
        'After three replies back and forth: talk to each other for ten minutes, and write the result into the PR so that others can follow it.'
      ] },
      { title: 'AI in the review', body: [
        'It is good at finding forgotten cases. But whether it is the right thing, and whether somebody learns something from it, only people can judge. Whoever approves is responsible.'
      ] },
      { title: 'Sponsoring', body: [
        'Mentoring means advising. Sponsoring means: mentioning somebody by name when they are not in the room. "Meena should lead this project."'
      ] }
    ],
    walk: [
      'A whole review of a small change. First the code:',
      { code: { label: 'the change', lang: 'jsx', src: "function CartTotal({ items }) {\n  const total = items.map(i => i.price * i.count).reduce((a, b) => a + b);\n  return <p>Total: {total} INR</p>;\n}" } },
      'What happens with an empty cart? Try it:',
      { play: { id: 'reduce', title: 'The case for the comment', js: "const total = items => items.map(i => i.price * i.count).reduce((a, b) => a + b);\n\nconsole.log(total([{ price: 20, count: 3 }]));\ntry { console.log(total([])); }\ncatch (error) { console.log(error.message); }", task: 'Repair it with one small addition. Which one would you suggest in the review?' } },
      { code: { label: 'the review', lang: 'text', src: "Thank you! One question must be clarified, the rest is up to you.\n\npraise: Price and count stay as numbers, and only the display adds INR.\n        That makes it easy to test.\n\nquestion (blocking): What comes out with an empty cart? I get\n        \"Reduce of empty array with no initial value\". A start value of 0\n        would help: reduce((a, b) => a + b, 0). A test for it would be good.\n\nsuggestion: Intl.NumberFormat would write 150000 as 1,50,000.\n        This can also be a PR of its own.\n\nnitpick: I would call i item. As you like." } },
      { lines: { title: 'Why does this work?', lang: 'text', rows: [
        ['The first sentence', 'The author knows at once how it stands.'],
        ['praise', 'Exact, and honestly meant.'],
        ['question (blocking)', 'A case that can be tried out, and a way to solve it.'],
        ['nitpick', 'Clearly marked as taste.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Thirty comments, all of which sound equally important.', right: 'A word in front of each, and one or two that block.' },
      { wrong: 'Correcting spaces by hand.', right: 'Set up a formatter.' },
      { wrong: '"You forgot …"', right: '"What happens when …?"' },
      { wrong: 'Quickly repairing it on somebody else\'s branch.', right: 'Give the case and wait. Only if it is burning do it yourself.' },
      { wrong: 'In the interview: "I have mentored many juniors."', right: 'One person, one obstacle, and what they can do today.' }
    ],
    say: [
      'Tools check form, types and tests. I look whether it is the right thing, what happens at the edges, and whether others will understand it.',
      'I put a word in front of every comment, so that it is clear what blocks. That is little. I approve when the change makes the code better. And I answer within one working day.',
      'With people I first ask what they want and why they are stuck. I ask questions if they can find it themselves, and simply tell them if a fact is missing. The result is what they can do without me.'
    ],
    follow: [
      ['An experienced colleague sends 1,500 lines: "Just approve it." What do you do?', 'Say honestly what you can stand for, and offer to go through it together. If it happens often, talk in the team about size.'],
      ['How do you know that your mentoring works?', 'The questions change: from "How does this work?" to "I would do it like this. Do you see a problem?"'],
      ['How much time does it take?', 'An hour a week with one person plus reviews. More important than the length is that it does not get cancelled.'],
      ['Do juniors also review seniors?', 'Yes. They ask questions that others no longer ask, and learn the code. If something is not understandable to them, that is a useful comment.'],
      ['How do you read a pull request?', 'Three passes: first why, then which files and tests, then the lines, beginning with the decision. I look above all for what is missing, and open the preview.'],
      ['Author and reviewer do not agree. What now?', 'Facts are tried out, rules are followed, taste belongs to the author. For the direction we talk for ten minutes, and the owner of the module decides.']
    ],
    quiz: [
      ['Who checks spaces and quotation marks?', 'A tool.'],
      ['What does "blocking" mean?', 'It must be changed before the change is taken over.'],
      ['When do you approve?', 'When it makes the code better.'],
      ['How quickly do you answer?', 'Within one working day.'],
      ['When do you ask instead of telling?', 'When they can find it themselves.'],
      ['How do you end the story in the interview?', 'With what the person can do alone today.'],
      ['What do you look for that is not in the changed lines?', 'What is missing: the empty list, the error, cleaning up, the keyboard.']
    ],
    takeaways: [
      'Machines check form, people check meaning.',
      'Mark what is a must.',
      'A case instead of a judgement.',
      'Quick answers, small changes.',
      'The aim: they manage without you.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 170', title: 'Who checks what?',
        desc: 'Tools check form, types, tests. The reviewer checks: the right thing, the edges, understandable.',
        caption: 'The more the tools do, the more time there is for the right-hand side.',
        svg: `${B(8, 10, 160, 150, 'f-grey', '')}${T(88, 34, 'Tools', 'd-bold d-mid')}${['form', 'types', 'tests run'].map((n, i) => B(22, 46 + i * 36, 132, 30, 'f-blue', n)).join('')}${B(192, 10, 160, 150, 'f-grey', '')}${T(272, 34, 'You', 'd-bold d-mid')}${['the right thing?', 'the edges?', 'clear for others?'].map((n, i) => B(200, 46 + i * 36, 144, 30, 'f-green', n)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'wait', viewBox: '0 0 360 130', title: 'Where does the time go?',
        desc: 'Half a day of writing, two days of waiting, one hour of changing, another day of waiting.',
        svg: frames([[[['work', 60, 'f-green']], 'Half a day of work, then the PR is finished.'], [[['work', 60, 'f-green'], ['waiting', 170, 'f-red']], 'Then it lies there for two days. The author has long begun something else.'], [[['work', 60, 'f-green'], ['waiting', 170, 'f-red'], ['', 14, 'f-green'], ['waiting', 90, 'f-red']], 'One hour for the change, and another day of waiting. Most of the time was waiting.']].map(([l, t]) => { let x = 6; return [t, `${l.map(([n, w, c]) => { const s = B(x, 34, w, 50, c, n); x += w + 4; return s; }).join('')}${T(180, 116, 'time', 'd-dim d-small d-mid')}`]; }))
      }
    ],
    demos: [
      {
        title: 'Which word in front?',
        intro: 'Choose the word that fits the comment.',
        markup: `<div class="demo-stage"><b class="wf-q"></b></div><div class="demo-controls"><button type="button" data-a="0">praise</button><button type="button" data-a="1">blocking</button><button type="button" data-a="2">suggestion</button><button type="button" data-a="3">nitpick</button><button type="button" class="wf-n">Next</button></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['praise', 'blocking', 'suggestion', 'nitpick']; const Q = [['"With two quick clicks two orders are created."', 1, 'Real damage for customers.'], ['"I would call the variable list."', 3, 'Pure taste.'], ['"The error message says exactly what one can do. Very helpful."', 0, 'Exact and honest.'], ['"With a Map this would be shorter and quicker to look up."', 2, 'Better, but it also works like this.'], ['"The button cannot be reached with the keyboard."', 1, 'Some people cannot use the page.']]; let at = 0;
          function draw() { G.put($('.wf-q'), Q[at][0]); G.put($('.wf-r'), 'Comment ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wf-r'), (+b.dataset.a === a ? 'Right. ' : 'I would take "' + N[a] + '". ') + w); });
          $('.wf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask yourself: what happens if it stays as it is? If nothing bad, do not block.'
      },
      {
        title: 'Why is somebody stuck?',
        intro: 'Choose what you find out in the conversation.',
        markup: `<div class="demo-controls"><label>Cause <select class="ws-s"><option value="0">the task was unclear</option><option value="1">did not know whom to ask</option><option value="2">was afraid to ask</option><option value="3">lacks practice with it</option></select></label></div><div class="demo-stage"><b class="ws-o"></b></div><p class="demo-readout ws-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['Write down together what "finished" means.', 'Then it is not the person, but the task. Improve the next one, too.'], ['Name the people: "For the server ask Ravi."', 'A small list helps the next new colleague as well.'], ['Agree on a rule: "After 30 minutes you ask."', 'With a rule nobody has to decide whether the question is allowed. And ask questions yourself in front of others.'], ['Practise on a real, small task, side by side.', 'Then the next one alone, with you nearby.']];
          function draw() { const [o, r] = D[+$('.ws-s').value]; G.put($('.ws-o'), o); G.put($('.ws-r'), r); }
          $('.ws-s').addEventListener('change', draw); draw();
        },
        read: 'Four causes, four different answers. "Try harder" is none of them.'
      }
    ],
    prereqs: [['git-basics', 'branches and commits'], ['star', 'the shape of a story in an interview'], ['frontend-testing-strategy', 'what a test can find, so that people do not have to']],
    related: ['beh-mentoring-junior', 'staff-influence-without-authority', 'star', 'beh-conflict-peer-senior', 'staff-incident-blameless-postmortem'],
    staff: [
      'Count how much goes through you, and give a third of it away.',
      'Turn comments that come back into rules.',
      'Write down who gets the interesting tasks.',
      'Whoever sends code must be able to explain each line.'
    ],
    sources: [
      ['Google: The standard of code review', 'https://google.github.io/eng-practices/review/reviewer/standard.html'],
      ['Google: Speed of code reviews', 'https://google.github.io/eng-practices/review/reviewer/speed.html'],
      ['Google: What to look for in a code review', 'https://google.github.io/eng-practices/review/reviewer/looking-for'],
      ['Conventional Comments', 'https://conventionalcomments.org/'],
      ['Bacchelli and Bird: Expectations, outcomes, and challenges of modern code review', 'https://microsoft.com/en-us/research/?p=164195'],
      ['Software Engineering at Google: Code review', 'https://abseil.io/resources/swe-book/html/ch09.html']
    ],
    portal: { good: ['Tools check format, types, tests; people check: right thing? edges (empty, many, twice, offline, keyboard)? understandable? Label every comment (`praise`, `nitpick`, `suggestion`, `question (blocking)`), keep blockers few, approve when it is better, not perfect. First answer within a working day; small changes.', 'Comment on code, give an example instead of a verdict. Ask when they can find it, tell when a fact is missing, do it only when it burns. Mentoring: their goal, find out why they are stuck (unclear, unknown, afraid to ask, skill), stretch with a net, help less and less. Interview: end with what they can do alone.'], code: { lang: 'text', tags: ['staff', 'communication', 'mentoring'], src: 'A REVIEW\nabout all      thank you + overall result: "one thing must be repaired, the rest is up to you"\npraise:        something real and exact\nquestion (blocking): "What comes out for <example that breaks it>?"\nsuggestion:    "<change> would help, because <reason>."\nnitpick:       "As you like: ..."\nat the end     approved | approved, two suggestions are up to you | please look at the one question again\n\nREAD FROM THE TOP\n1 the right thing, the right place   2 edges: empty, very many, twice, no network, keyboard only\n3 will others understand it          4 format, types, unused things: not me, the tool\n\nSOMEBODY IS STUCK\n"Show me the last two days. Where did the time go?"\nunclear task -> write down what done means   | not known -> name who knows it\nafraid to ask -> "after 30 minutes you ask"  | skill -> practise together on a real thing\n\nTHE STORY  what was in the way / how I found out / what I did and left alone / what they do alone now' } },
  });
})();
