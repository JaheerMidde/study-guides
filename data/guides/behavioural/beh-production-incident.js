(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-production-incident', {
    schema: 3,
    id: 'beh-production-incident',
    track: 'behavioural',
    order: 13,
    level: 'Hard',
    title: 'Tell me about a production incident you led or handled',
    concepts: ['incidents', 'leadership', 'reliability', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can tell in two minutes about an outage in production, so that one sees how you act under pressure and what you made of it.',
    ask: ['How many people were affected, and for how long?', 'What was your own part?', 'What did you get wrong at first?', 'What is different today, and by what do you see that it helps?'],
    plain: '"Tell me about an incident in production." A candidate begins: "So we had Kubernetes, and there was a problem with the ingress, and then the pods …" After two minutes the interviewer still does not know what was broken, for whom, and what this person did. Yet it was a good story! How do you tell it so that it can be followed, and so that **you** can be seen in it?',
    start: {
      know: 'You know the shape of a story (STAR), and how one leads an incident.',
      need: 'The interviewer listens for four things: do you know **how bad** it was? Did you think of people first, and of the cause only then? Do you admit a **wrong turn**? And has something **really** changed? The technology comes only in one sentence.'
    },
    words: [
      ['Incident', 'Something in production works badly, and it cannot wait.'], ['On call', 'You are the one who is woken up.'], ['Scope', 'How many, for how long, what exactly.'], ['Mitigation', 'Stop the damage before you understand the cause.'], ['Wrong turn', 'A first idea that was not right.'], ['Root cause', 'Why it happened, technically.'], ['Follow-up', 'What was changed afterwards.'], ['Proof', 'By what one sees that the change helps.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['Choose the incident.', 'Open with size and role.', 'The first ten minutes.', 'Leave the wrong turn in.', 'The cause, for anybody.', 'End with a proof.'] }
    ],
    lesson: [
      {
        title: 'Choose the incident',
        body: [
          { word: ['Incident', 'It does not have to be a famous one. It is suitable if three things are true: people noticed it, **you** did something, and afterwards something changed.'] },
          { word: ['On call', 'You need not have led. "I found the cause" or "I wrote the messages" are good parts, too. Only say honestly which one it was.'] },
          { play: { id: 'choose', title: 'Try it: which one do you take?', js: "const incidents = [\n  { name: 'server room flooded, I was on holiday', noticed: 3, mine: 0, changed: 2 },\n  { name: 'list empty for 24 minutes, I was on duty', noticed: 2, mine: 3, changed: 3 },\n  { name: 'wrong shade of blue for a day', noticed: 0, mine: 3, changed: 0 },\n];\nconst value = i => Math.min(i.noticed, i.mine, i.changed);      // the weakest point decides\nfor (const i of incidents.toSorted((a, b) => value(b) - value(a))) console.log(value(i), i.name);", task: 'Why does the weakest point count here and not the sum?' } },
          { think: { q: 'The incident was your own mistake. May you take it?', a: 'Yes, it is often the best one. "I had released it" is a strong sentence, if it goes on calmly: what you did, and why it can no longer happen today.' } }
        ]
      },
      {
        title: 'Open with size and role',
        body: [
          { word: ['Scope', 'The first sentence contains four things: **how long, how many, what they saw, who I was**.'] },
          '(Invented) "For 24 minutes, one in twelve visitors saw an empty page instead of our product list. I was on duty and led the response with two colleagues."',
          'After this, the interviewer can classify everything. They know that it was serious but no catastrophe, and what your role was.',
          { play: { id: 'first', title: 'Try it: check your first sentence', js: "function check(s) {\n  const need = { 'how long': /\\d+ (minute|hour|second)/, 'how many': /percent|%|one in|of \\d+|\\d+ (people|visitors|customers|orders)/, 'what they saw': /saw|could not|empty|page/, 'my role': /\\bI\\b/ };\n  const missing = Object.keys(need).filter(k => !need[k].test(s));\n  return missing.length ? 'missing: ' + missing.join(', ') : 'all there';\n}\nconsole.log(check('We had a problem with the ingress controller.'));\nconsole.log(check('For 24 minutes one in twelve visitors saw an empty page. I was on duty.'));", task: 'Write the sentence about your own incident and check it.' } },
          { think: { q: 'You no longer know the numbers exactly. What do you do?', a: 'Look them up **beforehand** if you still can. Otherwise say "about", and do not exaggerate. "The whole site was down", when it was 8 percent, is noticed at the first follow-up question.' } }
        ]
      },
      {
        title: 'The first ten minutes',
        body: [
          'Now in short sentences with verbs: what did you do, in which order?',
          { word: ['Mitigation', 'Show that people came before the cause: checked it myself, declared it, stopped the damage, informed others.'] },
          { stepper: 'clock' },
          { table: { title: 'I and we', head: ['Say', 'And not'], rows: [
            ['"**I** decided to turn it back."', '"It was decided."'],
            ['"**Ravi** turned it back."', '"I turned it back" (if it was not you)'],
            ['"I asked Meena to inform support."', '"We communicated."']
          ] } },
          { play: { id: 'verbs', title: 'Try it: who does what in your text?', js: "const text = 'The alarm came. I checked it myself. It was decided to roll back. Ravi turned it back. I asked Meena to inform support. A fix was deployed.';\nfor (const s of text.split('. ')) {\n  const who = /^I\\b/.test(s) ? 'you' : /^(Ravi|Meena)/.test(s) ? 'somebody by name' : /was|were/.test(s) ? 'NOBODY?' : 'a thing';\n  console.log(who.padEnd(17), s);\n}", task: 'Rewrite the two sentences in which nobody acts.' } },
          { think: { q: 'Does it not sound like boasting to say "I" so often?', a: 'Not if you use names for the others. "I decided, Ravi did it" shows both: that you carry responsibility, and that you see the work of others.' } }
        ]
      },
      {
        title: 'Order in the head: how do you search?',
        body: [
          '"What did you do then?" Here many say: "I looked in the logs." This sounds like chance. Show that you proceeded with a method. The simplest is: halve what comes into question each time.',
          { table: { title: 'Halving', head: ['Question', 'Answer (invented)', 'What drops out'], rows: [
            ['Everybody or only some?', 'one in twelve', 'the server as a whole works'],
            ['Which ones?', 'only those who open the list', 'sign-in, payment, start page'],
            ['Since when?', 'since 11:02', 'everything that is older'],
            ['All devices?', 'yes', 'an old browser'],
            ['All languages?', 'yes', 'the texts'],
            ['What changed at 11:02?', 'no release, but new products', 'our code. It is the data!']
          ] } },
          { play: { id: 'halve', title: 'Try it: how many questions?', task: 'With 1,000 possible causes: how many questions do you need?', js: "let suspects = ['release', 'server', 'database', 'browser', 'texts', 'product data', 'network', 'third-party script'];\nconst questions = [\n  ['only the product list?', s => ['release', 'product data', 'texts', 'browser', 'third-party script'].includes(s)],\n  ['also in other browsers?', s => !['browser', 'third-party script'].includes(s)],\n  ['is there a release since 11:00? no', s => s !== 'release'],\n  ['also in English and Hindi?', s => s !== 'texts'],\n];\nfor (const [question, stays] of questions) {\n  suspects = suspects.filter(stays);\n  console.log(question.padEnd(36), suspects.length, 'left:', suspects.join(', '));\n}" } },
          'Each question costs one minute, and after four of them eight suspects have become one. In the interview two of these steps are enough: "It affected only the list, and there had been no release. So I looked at the data." One hears at once that this was no luck.',
          'Say also what you did at the **same time**. Looking for the cause and reducing the damage are two things. "While Ravi was looking, I put the old list in front, so that people could go on shopping."',
          { think: { q: 'You find nothing in five minutes. What do you say in the interview?', a: 'What you did at that time: "I asked for help. After five minutes without a lead we were three." Nobody expects a hero, but somebody who does not get stuck alone.' } }
        ]
      },
      {
        title: 'Leave the wrong turn in',
        body: [
          { word: ['Wrong turn', 'In a real incident the first idea is often wrong. If your story has none, it sounds invented.'] },
          'So tell it, with its price: "At first I took the last release for the cause and had it turned back. It did not help. That cost eight minutes, and it was **my** decision."',
          'And then how you noticed: "I had said beforehand: if the errors have not halved by 11:14, it was not that." That shows method.',
          { think: { q: 'Was turning back therefore wrong?', a: 'No. With what you knew it was the best next step. This is precisely what you may say: "I would do it again. But today I would ask at the same time what else has changed."' } }
        ]
      },
      {
        title: 'The cause, for anybody',
        body: [
          { word: ['Root cause', 'Two sentences that somebody without knowledge of computers understands. About 15 of the 120 seconds.'] },
          '"One product had been given the name \'100% cotton\'. The percent sign has a special meaning in web addresses, and this one product took the whole list with it."',
          'The details you keep ready for follow-up questions. Here they are, ready to try:',
          { play: { id: 'cause', title: 'Try it: the real cause', js: "const names = ['Pen', '100% cotton bag', 'Book'];\nconst fragile = names => names.map(n => decodeURIComponent(n));                      // one breaks all\nconst sturdy = names => names.flatMap(n => { try { return [decodeURIComponent(n)]; } catch { console.log('  left out:', n); return []; } });\ntry { fragile(names); } catch (e) { console.log('before: list empty,', e.name); }\nconsole.log('after: ', sturdy(names));", task: 'The second version is sturdier. What would be the real correction? Think of where the names are packed.' } },
          { word: ['Follow-up', 'Think of the levels: one sentence for everybody, then one level deeper, then two. The interviewer decides how far down it goes.'] },
          { think: { q: 'Why not say "the editor had typed a wrong name"?', a: 'Because the name was all right! Our page could not cope with it. Whoever puts the blame on a person here shows how they would treat colleagues.' } }
        ]
      },
      {
        title: 'The questions behind it',
        body: [
          'After an incident story, interviewers go deeper than anywhere else. These six come again and again. Write one sentence for each:',
          { table: { title: 'Six follow-ups', head: ['Question', 'They want to hear'], rows: [
            ['"Why was it not noticed in the tests?"', 'what the test data lacked, and that this is different today'],
            ['"How did you find out about it?"', 'an alarm. If a customer: that this was the second mistake'],
            ['"How sure were you when you turned it back?"', '"Not sure, perhaps 60 percent. But it cost nothing."'],
            ['"What did you tell the customers?"', 'who wrote it, what, and when'],
            ['"What would you do differently today?"', 'one action, with a time'],
            ['"Why had nobody seen this risk before?"', 'an honest answer, without a person as the cause']
          ] } },
          'The third question separates beginners from experienced people. Beginners say: "I knew it was the release." Experienced ones say how sure they were, and why they acted **although** they were not sure.',
          'Practise with a friend: tell the story, and then they ask only "Why?" and "How do you know?", five times. If you begin to swim, you have found the place that you have to look up again.',
          { think: { q: 'They ask about a technical detail that you no longer remember. What do you do?', a: 'Say so, and say what you know: "I no longer remember the exact error message. I know that it came from the list, because the product page worked."' } }
        ]
      },
      {
        title: 'End with a proof',
        body: [
          'Most stories end with "and then we were more careful". Better are three things:',
          { ordered: ['**A change that is finished**: "Since the same week, a broken product is only left out."', '**A proof**: "In March there was another strange name. Nobody saw an empty page."', '**Something about yourself**: "Since then I do not only ask for releases, but for all changes, texts included."'] },
          { word: ['Proof', 'The second point is the one that nearly everybody forgets, and the one that is remembered.'] },
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'The change was never made, since there was no time. What do you say?', a: 'The truth, and what you learned from it: "It stayed on the list. Today I take only one change out of a review, but this one with a name and a day."' } }
        ]
      }
    ],
    deeper: [
      { title: 'If you have never had an incident', body: [
        'Say it, and take the closest thing: a project on the evening before handing in, a test system, something that you observed. "I have not led one yet. But I found the cause in one, and saw this about leading …"'
      ] },
      { title: 'Secrets of the company', body: [
        'Leave out names of customers, sums and gaps in security that are still open. "One in twelve visitors" says enough. Whoever chats out secrets here will do so later as well.'
      ] },
      { title: 'Write it down on the same evening', body: [
        'Ten lines are enough: times, numbers, what you did, what was wrong. In two years, when you are looking for a job, you will not remember.'
      ] },
      { title: 'More than one version', body: [
        'Prepare 30 seconds, two minutes, and five. If they interrupt you to ask, that is a good sign: they are interested.'
      ] }
    ],
    walk: [
      'The whole answer. Everything in it is (invented):',
      { table: { title: 'Two minutes (invented)', head: ['Time', 'Sentence'], rows: [
        ['0:00', '"For 24 minutes, one in twelve visitors saw an empty page instead of our product list. I was on duty and led the response with two colleagues."'],
        ['0:15', '"The alarm came after five minutes. I opened the page myself, saw it, and declared an incident. Meena informed support."'],
        ['0:35', '"I thought it was the last release and asked Ravi to turn it back. It did not help. That cost eight minutes, and it was my decision."'],
        ['0:55', '"Then I read the error once more. It came from the names of the products. I called the person who looks after the texts, and we renamed one product. The list was there again."'],
        ['1:20', '"The cause was one character: a percent sign has a special meaning in web addresses, and this one product took the whole list with it."'],
        ['1:35', '"Since that week a broken product is only left out, and changes to texts are in the same list as releases. In March there was another strange name, and nobody noticed anything."'],
        ['1:55', '"And I myself now always ask what has changed in the **whole** company."']
      ] } },
      'A sheet on which you prepare your own:',
      { code: { label: 'incident.txt', lang: 'text', src: "FIRST SENTENCE   For ... minutes, ... of ... saw ...   I was ...\nNOTICED BY       ...                        after ... minutes\nI DID            1. ...   2. ...   3. ...\nOTHERS DID       (name) ...   (name) ...\nWRONG TURN       At first I thought ...     cost ... minutes\nNOTICED THAT BY  ...\nCAUSE            (for anybody) ...\n   deeper        ...\nCHANGED          ...                        finished on ...\nPROOF            ...\nI MYSELF         Since then I ..." } },
      { lines: { title: 'The three strongest sentences', lang: 'text', rows: [
        ['"That was my decision."', 'Responsibility, without a drama.'],
        ['"Our page could not cope with it."', 'Nobody is to blame.'],
        ['"In March it happened again, and nobody noticed."', 'The proof.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Beginning with the technology.', right: 'How long, how many, what they saw, who you were.' },
      { wrong: '"We fixed it."', right: '"I decided, Ravi turned it back."' },
      { wrong: 'Keeping quiet about the wrong turn.', right: 'Name it, with its price, and go on.' },
      { wrong: '"The editor had made a mistake."', right: '"Our page could not cope with a percent sign."' },
      { wrong: 'Ending with "now we are more careful".', right: 'One finished change and one proof.' }
    ],
    say: [
      'For 24 minutes, one in twelve visitors saw an empty page instead of our product list. I was on duty and led the response with two colleagues.',
      'I checked it myself, declared an incident, and had the last release turned back. That did not help and cost eight minutes. It was my decision. Then I read the error once more, saw that it came from the names, and we renamed one product.',
      'The cause was one character: a percent sign has a special meaning in web addresses.',
      'Since then a broken product is only left out, and changes to texts are in our list of changes. In March there was another strange name, and nobody noticed anything.'
    ],
    follow: [
      ['Who was to blame?', '"Nobody did anything unusual. A product may be called that. Our page should have coped with it." Stay with this, even if they ask again.'],
      ['How could you have found it faster?', 'Name one real place: "If texts had been in the list of changes, we would have seen it in the first minute."'],
      ['What was the hardest thing about it?', 'An honest, human answer: "Not looking into the code myself, since I was leading." This shows more than any technology.'],
      ['Why did you turn back although you did not know whether it was that?', '"It cost three minutes and would have been the right thing in most cases. And I had set a time by which we would notice that it was not."'],
      ['How did you narrow down the cause?', 'By halving: everybody or some, which page, since when, what has changed at that time. After four questions there was one suspect left.']
    ],
    quiz: [
      ['What is in the first sentence?', 'How long, how many, what they saw, who I was.'],
      ['What comes first: people or the cause?', 'People.'],
      ['Why tell the wrong turn?', 'It makes the story believable and shows your method.'],
      ['How long is the cause?', 'Two sentences, about 15 seconds.'],
      ['How does the story end?', 'With a finished change, a proof, and something about yourself.'],
      ['Who is to blame?', 'Nobody. The system could not cope with it.'],
      ['Eight equally likely causes, and each question excludes half of them. How many questions?', 'Three.']
    ],
    takeaways: [
      'Size first, technology last.',
      '"I" for decisions, names for the others.',
      'A wrong turn makes it real.',
      'Two sentences for the cause.',
      'The proof is what remains.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 160', title: 'Two minutes, divided',
        desc: 'Size 15; first minutes 40; wrong turn 25; cause 15; change and proof 25.',
        caption: 'The cause gets 15 seconds, although it is what one would like to tell most.',
        svg: `${[['size', 15, 'f-blue'], ['what I did', 40, 'f-green'], ['wrong turn', 25, 'f-yellow'], ['cause', 15, 'f-grey'], ['proof', 25, 'f-green']].map(([n, s, c], i, a) => { const x = 6 + a.slice(0, i).reduce((t, y) => t + y[1], 0) * 2.9, w = s * 2.9 - 3; return `<rect class="${c}" x="${x}" y="24" width="${w}" height="50" rx="5"/>` + T(x + w / 2, i % 2 ? 122 : 98, n, 'd-dim d-small d-mid') + `<path class="d-line d-dash" d="M${x + w / 2} 76 V${i % 2 ? 108 : 84}"/>` + T(x + w / 2, 54, String(s), 'd-bold d-mid'); }).join('')}${T(180, 150, 'seconds', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'clock', viewBox: '0 0 360 120', title: 'The first minutes in verbs',
        desc: 'Checked; declared; informed; turned back.',
        svg: frames([['11:01', 'checked it myself', 'The alarm came. Is it true? A look at the page takes ten seconds.'], ['11:02', 'declared it', 'One sentence into the channel: who leads, how bad it is.'], ['11:03', 'informed support', 'Meena writes: who is affected, and when the next message comes.'], ['11:06', 'turned back', 'Ravi turns back the last change. Only then does the search for the cause begin.']].map(([h, a, t], i) => [t, `${B(8, 30, 96, 54, 'f-grey', h)}${A('M108 57 H136')}${B(140, 30, 212, 54, i === 3 ? 'f-green' : 'f-blue', a)}${[0, 1, 2, 3].map(k => `<circle class="${k <= i ? 'f-blue' : 'f-grey'}" cx="${144 + k * 24}" cy="106" r="5"/>`).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Which ending stays in the memory?',
        intro: 'Three endings of the same story. Choose the strongest one.',
        markup: `<div class="demo-controls"><button type="button" data-a="0">"Since then we are much more careful."</button><button type="button" data-a="1">"We added a check and wrote a document."</button><button type="button" data-a="2">"In March it happened again, and nobody noticed."</button></div><p class="demo-readout en-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const R = ['A wish. The interviewer has heard it a hundred times.', 'Better: something was done. But did it help?', 'The strongest one. The same thing came again, and the change held.']; const r = root.querySelector('.en-r'); G.put(r, 'Choose one.');
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put(r, R[+b.dataset.a]));
        },
        read: 'Look for such a proof in your own story before the interview.'
      },
      {
        title: 'What does one hear?',
        intro: 'What do these sentences tell the interviewer about you?',
        markup: `<div class="demo-stage"><b class="oh-q"></b></div><div class="demo-controls"><button type="button" data-a="1">A good sign</button><button type="button" data-a="0">A bad sign</button><button type="button" class="oh-n">Next</button></div><p class="demo-readout oh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"That cost eight minutes, and it was my decision."', 1, 'Takes responsibility, and knows the price.'], ['"The junior had not tested it."', 0, 'Puts the blame on somebody weaker.'], ['"I was the only one who could repair it."', 0, 'And why was it like that? A team should not depend on one person.'], ['"I asked Meena to write the messages, so that I could keep the overview."', 1, 'Hands over work, and knows why.'], ['"It was some race condition in the scheduler, that is hard to explain."', 0, 'Two simple sentences are part of the task.'], ['"I would turn it back again today."', 1, 'Separates the decision from its outcome.']]; let at = 0;
          const draw = () => { G.put($('.oh-q'), Q[at][0]); G.put($('.oh-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.oh-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It is a good one. ' : 'It is a bad one. ')) + w); });
          $('.oh-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In none of the good sentences is there a technical term.'
      }
    ],
    prereqs: [['star', 'the frame for each story'], ['staff-incident-blameless-postmortem', 'how one leads such an evening'], ['frontend-error-monitoring', 'where the alarm comes from']],
    related: ['staff-incident-blameless-postmortem', 'beh-incomplete-data-decision', 'beh-failed-missed-deadline', 'frontend-error-monitoring', 'star'],
    staff: [
      'Lead in the story too: who had which role, and how you decided.',
      'Four layers, one sentence each, and only when asked.',
      'What have other teams gained from it?',
      'Say what you do not know about the damage.'
    ],
    sources: [
      ['Google SRE Book: Managing incidents', 'https://sre.google/sre-book/managing-incidents/'],
      ['Google SRE Book: Postmortem culture', 'https://sre.google/sre-book/postmortem-culture/'],
      ['Atlassian: Incident management handbook', 'https://www.atlassian.com/incident-management/handbook'],
      ['PagerDuty: Incident response guide', 'https://docs.pagerduty.com/ops-guides/incident-response-guide'],
      ['MDN: decodeURIComponent()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent'],
      ['MDN: URIError, malformed URI sequence', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Malformed_URI'],
      ['Amazon: a recruiting manager on interview answers', 'https://www.aboutamazon.com/news/workplace/amazon-interview-best-tips']
    ],
    portal: {
      good: ['First sentence: **how long, how many, what they saw, who I was**. Then the first ten minutes in verbs (checked it myself, declared it, informed support, turned back), people before the cause. "I" for your decisions, names for the others. Leave the **wrong turn** in, with its price: "That cost eight minutes, and it was my decision."', 'The **cause** in two sentences that anybody understands, about 15 of 120 seconds, with two deeper levels ready for questions. End with a finished change, a **proof** ("in March there was another strange name, and nobody noticed"), and something that you yourself do differently. Nobody is to blame: "Our page could not cope with it."'],
      code: { lang: 'text', tags: ['behavioural', 'incident', 'star', 'leadership'], src: "TWO MINUTES\n  15 s  For ... minutes, ... of ... people saw ...   I was ...\n  40 s  It was noticed by ...   I checked, I declared, I asked ... to ...\n  25 s  At first I thought ...   That cost ... minutes.   Then I ...\n  15 s  The cause, for anybody: ...\n  25 s  Since then ... (finished on ...)   Proof: ...   I myself now ...\n\nON THE SAME EVENING, TEN LINES\n  times | numbers | my part | the others | the wrong turn | what we change" }
    }
  });
})();
