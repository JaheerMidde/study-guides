(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-cross-team-dependency', {
    schema: 3,
    id: 'beh-cross-team-dependency',
    track: 'behavioural',
    order: 7,
    level: 'Medium',
    title: 'Tell me about a cross-team dependency that was blocking you',
    concepts: ['behavioural', 'leadership', 'planning', 'communication'],
    verified: '2026-12-29',
    goal: 'After this guide you can go on working when you have to wait for another team, and tell about it without speaking badly of them.',
    ask: ['**Why** could the other team not deliver?', 'How did your team go on **working** in the meantime?', 'When and how did you **escalate**?', 'What was your **plan B**?', 'What do you do **earlier** today?'],
    plain: 'Your page needs data from another team. They say: "In three weeks at the earliest." Your release is in two. What do you do, and how do you tell it in an interview?',
    start: {
      know: 'You know that frontend and server are often built by different teams, and the shape of a story.',
      need: 'The easy story is: "They did not deliver, so we were late." It is also the weakest. A good story shows what **you** could do, although you may not give orders to the other team.'
    },
    words: [
      ['Dependency', 'You need something that others make.'], ['Blocked', 'Your work cannot go on without it.'], ['Contract', 'A page on which both sides write down what the data will look like.'], ['Mock', 'A stand-in for the real server while you are building.'], ['Contract test', 'A test that compares the real answer with what was agreed.'], ['Capacity', 'How much a team can manage in a given time.'], ['Plan B', 'A smaller way that works without the others.'], ['Decision date', 'The day on which you choose between plan A and B.'], ['Escalate', 'Taking the question to somebody who may decide about both teams.']
    ],
    big: [
      { figure: 'ways' },
      { ordered: ['Go there and ask why.', 'Make your wish smaller.', 'Agree on one page, and go on working.', 'Offer something.', 'Have a plan B with a date.', 'If necessary, escalate together.'] }
    ],
    lesson: [
      {
        title: 'Go there and ask why',
        body: [
          { word: ['Dependency', 'You have written a ticket, and for a week nothing has happened. Do not write a second one. Talk to a person.'] },
          'Ask: "What are you working on at the moment?" And then: "What would have to be left lying for my wish?" Almost always there is a good reason.',
          { word: ['Capacity', 'For example: two people are ill, and there is a security update with a fixed date. They are not unwilling, they have no hands free.'] },
          { table: { title: 'In the interview', head: ['Weak', 'Strong'], rows: [['"The server team was not cooperative."', '"The server team was moving to a new database until the end of the month. They could not stop in the middle."']] } },
          { think: { q: 'Why is this sentence so important in the interview?', a: 'The interviewer imagines that one day **they** will be the other team, and hears how you would talk about them.' } }
        ]
      },
      {
        title: 'See it coming',
        body: [
          'The best story about a dependency begins **before** you are stuck. How do you notice early that another team will become a problem? Ask four questions about each thing you need from others:',
          { table: { title: 'Four questions', head: ['Question', 'A bad sign'], rows: [
            ['Do they know about it?', 'only your boss has told their boss'],
            ['Is it in **their** plan, with a name?', '"We will squeeze it in somehow"'],
            ['What happens for them if it does not come?', 'nothing'],
            ['When would we notice that it is not coming?', 'only on the last evening']
          ] } },
          { play: { id: 'risk', title: 'Try it: which one will bite?', task: 'What would make the riskiest line harmless?', js: "const needs = [                                  // what we need from others\n  { what: 'status address', known: true,  inPlan: false, matters: false, weeksEarly: 0 },\n  { what: 'translations',   known: true,  inPlan: true,  matters: true,  weeksEarly: 2 },\n  { what: 'legal check',    known: false, inPlan: false, matters: false, weeksEarly: 1 },\n];\nconst danger = n => (n.known ? 0 : 3) + (n.inPlan ? 0 : 2) + (n.matters ? 0 : 1) + (n.weeksEarly >= 2 ? 0 : 2);\nfor (const n of needs.toSorted((a, b) => danger(b) - danger(a)))\n  console.log(n.what.padEnd(15), 'danger', danger(n), danger(n) >= 6 ? '-> talk to them TODAY' : danger(n) >= 3 ? '-> this week' : '-> fine, ask every week');" } },
          'The third question surprises many: "What happens for **them** if it does not come?" If the answer is "nothing", their own work will always come first. This is no ill will, it is their job. So give them a reason of their own, or make it so small that it can be done in between.',
          'In the interview this is a strong last sentence: "Today I make this list in the first week." It shows that the trouble has turned into a method.',
          { think: { q: 'The other team says "Yes, we will manage". Is this enough?', a: 'It is a friendly sentence and no plan. Ask: "Who will do it, and when can I try it for the first time?" If there is no answer, it is not in their plan yet.' } }
        ]
      },
      {
        title: 'Make the wish smaller',
        body: [
          'Often one asks for everything at once: seven fields, sorting, filters, history. That is three weeks. So ask yourself: **what do I need for the first release?**',
          { lines: { title: 'Example (invented)', lang: 'text', rows: [
            ['Before', '"We need an address for orders with status, history, filter, search, invoices …"'],
            ['After', '"We need the status for one order number. Everything else later."'],
            ['Effect', 'Three weeks became one day of work.']
          ] } },
          { demo: 0 },
          { think: { q: 'Does it not look weak to ask for less?', a: 'On the contrary. You have thought about what is really needed, and you save the others work.' } }
        ]
      },
      {
        title: 'One page, and go on working',
        body: [
          { word: ['Blocked', 'Very little is really blocked. The missing thing is usually only the **data**, not the whole page.'] },
          { word: ['Contract', 'Sit down for half an hour and write down what the answer will look like:'] },
          { code: { label: 'the agreement, one page', lang: 'json', src: "// GET /orders/:id/status\n{ \"id\": \"A17\", \"status\": \"packed\", \"since\": \"2027-03-04T09:00:00Z\" }\n// status: \"new\" | \"packed\" | \"sent\"\n// unknown number: 404" } },
          { word: ['Mock', 'With this you build against a stand-in, for example with MSW. Your page is finished before the server exists.'] },
          { word: ['Contract test', 'And later a small test compares the real answer with this page:'] },
          { play: { id: 'fits', title: 'Try it: does the real answer fit?', js: "const agreed = { id: 'string', status: ['new', 'packed', 'sent'], since: 'string' };\n\nfunction check(answer) {\n  const problems = [];\n  for (const [name, rule] of Object.entries(agreed)) {\n    const value = answer[name];\n    if (Array.isArray(rule) ? !rule.includes(value) : typeof value !== rule) {\n      problems.push(name + ': got ' + JSON.stringify(value));\n    }\n  }\n  return problems.length ? problems : 'fits';\n}\n\nconsole.log(check({ id: 'A17', status: 'packed', since: '2027-03-04T09:00:00Z' }));\nconsole.log(check({ id: 17, status: 'PACKED' }));", task: 'The second answer has three problems. Would you rather find them today or on the last evening?' } },
          { think: { q: 'The other team changes something. Is the page now worthless?', a: 'No. Because it is written down, one notices the change, and usually only one place in your code has to be adapted.' } }
        ]
      },
      {
        title: 'The first message',
        body: [
          'How do you write to a team that does not know you and has no time? The first message often decides. Two versions of the same request:',
          { lines: { title: 'Weak', lang: 'text', rows: [
            ['"Hi, we need the status API urgently for our release. When can you deliver?"', 'Your trouble, your date, and an order. Nothing about them.'],
            ['"Can we have a quick call?"', 'About what? They have to ask back. This costs a day.']
          ] } },
          { lines: { title: 'Better', lang: 'text', rows: [
            ['"We are building a page on which customers see where their order is. 300 people a day call support because of this."', 'Why it matters, in one sentence.'],
            ['"For it we need one thing from you: the status of an order by its number."', 'Exactly one wish.'],
            ['"I have written down how the answer could look, five lines. Does this fit your data?"', 'A question that can be answered in two minutes.'],
            ['"We could write the first version ourselves, and you only look over it."', 'An offer.'],
            ['"Our date is 20 March, with a way out if it does not work."', 'An honest date, without a threat.']
          ] } },
          'What makes the difference? The reader can **answer** the second one straight away. A message to which one can reply "Fits, but the field is called `state` in our system" gets a reply. One that first needs an appointment stays lying there.',
          { think: { q: 'There is no answer for two days. Write again?', a: 'Once in their public channel, short and friendly, with the question who the right person is. Then go there or call. After five days with nothing, tell your own boss. This is not telling tales, it is planning.' } }
        ]
      },
      {
        title: 'Offer something',
        body: [
          'You want something from people who have no time. So ask: "**What could we take off your hands?**"',
          { list: ['Write the first version yourself, and they only review it.', 'Write the tests for it.', 'Answer the questions of the customers about it.'] },
          'For them, three weeks of work then become a few hours of looking at it. But only do so if they agree. Changing somebody else\'s code without asking makes everything worse.',
          { think: { q: 'They say no because it is their system. What then?', a: 'Accept it. They will have to look after it later. Then ask for the smallest thing they can do themselves, and by when.' } }
        ]
      },
      {
        title: 'Plan B with a date',
        body: [
          { word: ['Plan B', 'Think about what you release if nothing comes: "The page shows the order, and for the status there is a link to the old page."'] },
          { word: ['Decision date', 'And write down **now** on which day you decide: "If the address does not work by 10 March, we take plan B." Without this day one hopes until the last evening.'] },
          { stepper: 'plan' },
          { think: { q: 'How do you find the day?', a: 'Backwards: release on the 20th, plan B needs five days, testing two. So the 11th at the latest, better the 10th.' } }
        ]
      },
      {
        title: 'Escalate, and thank',
        body: [
          { word: ['Escalate', 'If two teams have different priorities, neither of them can solve it. That is no quarrel, but a question for somebody who sees both.'] },
          'Go **together**, and bring a choice: "A) The status address comes this week, then the database is finished two days later. B) We release without the status. Both are possible. What matters more?"',
          { demo: 1 },
          'And afterwards: thank them by name, also in front of their manager. Next time you will need them again.',
          'What you do differently today: "In the first week I write down whom we need, and talk to them before our plan is fixed."',
          { think: { q: 'What do you say to the other team before you go to the managers?', a: 'Exactly this: "We cannot solve it by ourselves. I would like us to ask together. Is this how you see it, too?"' } }
        ]
      }
    ],
    deeper: [
      { title: 'A team outside the company', body: [
        'With a supplier your wish is smaller, and the contract larger. So have a plan B from the beginning, and test their part early with real data.'
      ] },
      { title: 'When nobody answers', body: [
        'Ask in their channel: "I need an answer by Thursday. Whom should I ask?" Mostly there is a simple reason, for example a holiday.'
      ] },
      { title: 'When your team is the brake', body: [
        'Prepare this story too: "Another team was waiting for our component, and we had not noticed. I apologised, named an honest date, and gave them a rough version on the same day."'
      ] },
      { title: 'Need each other less', body: [
        'If you wait for the same team every month, it is not about people but about how the work is divided. Then the question is: can we have this part ourselves?'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "SITUATION  \"We wanted to release a page on 20 March on which customers see\n           their orders. The status came from the server team, and they\n           said: three weeks at the earliest.\n\nWHY        I went there. They were moving to a new database until the\n           end of the month, and could not stop in the middle.\n           That was sensible.\n\nWHAT I     I went through our seven wishes with our product manager. For\nDID        the first release we only needed the status for one number.\n           Then I sat down with Ravi from the server team for half an\n           hour. We wrote down on one page what the answer looks like.\n           With it we built and tested our page against a stand-in.\n           I also offered to write the address ourselves, if they\n           reviewed it. For them that was four hours.\n\nPLAN B     We agreed: if it does not work by 10 March, we release without\n           the status, with a link to the old page.\n\nSTUCK      Then their review did not come, because of a fault.\n           Ravi and I went to both managers together, with two ways.\n           They moved one other ticket by two days.\n\nRESULT     It worked on 9 March. When we put it together, the test\n           found two differences, both repaired in an hour.\n           We released on the 20th, with one of the seven wishes.\n           Three others came in April.\n\nTODAY      Today I ask in the first week: whom do we need? In this case\n           I had only done it in the fourth.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['That was sensible.', 'No word against the other team.'],
        ['seven wishes, one needed', 'Your own contribution, not only waiting.'],
        ['if it does not work by 10 March', 'Nobody had to hope.'],
        ['Ravi and I went … together', 'Escalated without a quarrel.']
      ] } },
      { code: { label: 'message to both managers', lang: 'text', src: "Ravi and I need a decision by Thursday.\n\nThe review of the status address is stuck because of yesterday's fault.\nA)  Review on Thursday.  Then ticket 412 is finished two days later.\nB)  We release on the 20th without the status, with a link to the old page.\n\nWe would both take A. If B: that works too, customers then click once more.\n\nAsha and Ravi" } }
    ],
    mistakes: [
      { wrong: '"They were not cooperative."', right: 'What they were working on, and why it mattered.' },
      { wrong: 'A list with seven wishes and one date.', right: 'The one that you need for the start.' },
      { wrong: 'Setting the ticket to "blocked" and waiting.', right: 'One page, a stand-in, and go on.' },
      { wrong: 'Putting both parts together on the last evening.', right: 'Early, with a test that names the differences.' },
      { wrong: 'Hoping without a plan B.', right: 'A smaller start, and a date for the decision.' }
    ],
    say: [
      'We needed the order status from the server team, and they were busy with a database until the end of the month. I went there and asked, and it was sensible.',
      'I made seven wishes into one, wrote down with them on one page what the answer looks like, and we went on building against a stand-in. We offered to write it ourselves, and agreed on a plan B with a date.',
      'When the review got stuck, we went to both managers together with two ways. We released on time. Today I ask in the first week whom we need.'
    ],
    follow: [
      ['What if the managers had said no?', '"Then plan B: release without the status. And I would have asked for a date for later, so that later does not become never."'],
      ['Is it not risky to build against something that does not exist?', '"A little. That is why there is one page written by both, and a test that compares. We found two differences in an hour."'],
      ['Why did you not simply write it yourselves without asking?', '"It is their system, and they have to look after it at night. Without them we would have got it once, and never again."'],
      ['What did you do for the other team afterwards?', 'Something real: thanks by name, written documentation, or help with the next thing.'],
      ['How do you notice a risky dependency early?', 'Four questions in the first week: do they know about it, is it in their plan with a name, does it matter to them, and when would we notice that it is not coming?']
    ],
    quiz: [
      ['What do you do first?', 'Talk to a person and ask why.'],
      ['How do you make the work of the others smaller?', 'Ask only for what you need for the start, and offer help.'],
      ['How do you go on without the server?', 'With an agreed page and a stand-in.'],
      ['What belongs to a plan B?', 'A date on which you decide.'],
      ['How do you escalate?', 'Together, and with a choice.'],
      ['What do you do earlier next time?', 'Ask in the first week whom you need.'],
      ['What belongs in the first message to another team?', 'Why it matters, exactly one wish, a question that can be answered at once, and an offer.']
    ],
    takeaways: [
      'Their reason is sensible. Find it out.',
      'One wish instead of seven.',
      'Agree on the shape, then go on building.',
      'Plan B with a date.',
      'Escalate together, thank by name.'
    ],
    figures: [
      {
        id: 'ways', viewBox: '0 0 360 200', title: 'Waiting, or four other ways',
        desc: 'You need something from the other team. Instead of waiting: ask for less, work with a stand-in, help them, plan B.',
        caption: 'Waiting is only one of five possibilities, and the worst.',
        svg: `${B(6, 74, 86, 50, 'f-blue', 'You', 'need data')}${['wait', 'ask for less', 'use a stand-in', 'help them', 'plan B'].map((n, i) => B(200, 4 + i * 39, 152, 32, i ? 'f-green' : 'f-red', n) + A('M92 ' + (80 + i * 9) + ' L196 ' + (20 + i * 39))).join('')}`
      }
    ],
    steppers: [
      {
        id: 'plan', viewBox: '0 0 360 140', title: 'Calculate backwards',
        desc: 'Release on 20 March. Two days of testing before. Plan B needs five days before. So decide on 10 March.',
        svg: frames([[1, 'The release on 20 March is fixed.'], [2, 'Before it, two days for testing.'], [3, 'Before that, five days to build plan B.'], [4, 'So the decision must be made on 10 March, with a little reserve.']].map(([n, t]) => [t, `${L('M10 80 H350')}${[[282, 68, 'f-green', '20', 'release'], [212, 62, 'f-blue', '18', 'test'], [96, 108, 'f-yellow', '11', 'plan B'], [10, 78, 'f-red', '10', 'decide']].slice(0, n).map(([x, w, c, d, s]) => B(x, 36, w, 48, c, s)).join('')}${[[316, '20 Mar'], [243, '18 Mar'], [150, '11 Mar'], [49, '10 Mar']].slice(0, n).map(([x, s]) => T(x, 108, s, 'd-dim d-small d-mid')).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'How much do you ask for?',
        intro: 'Tick what you want for the first release.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="hm" value="1" checked> status of one order</label><label><input type="checkbox" class="hm" value="4" checked> list with filter</label><label><input type="checkbox" class="hm" value="5" checked> search</label><label><input type="checkbox" class="hm" value="3" checked> history</label><label><input type="checkbox" class="hm" value="4" checked> invoices as PDF</label></div><div class="demo-stage"><b class="hm-o"></b></div><p class="demo-readout hm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.hm')];
          function draw() { const d = I.reduce((n, i) => n + (i.checked ? +i.value : 0), 0); G.put($('.hm-o'), d + (d === 1 ? ' day' : ' days') + ' of work for the other team'); G.put($('.hm-r'), !d ? 'Then you do not need them at all.' : !I[0].checked ? 'Without the status the page has no purpose.' : d <= 1 ? 'That fits in between. Ask for this today.' : d <= 6 ? 'Possible, if they have a free week.' : 'This has to be planned. And that takes weeks before anybody begins.'); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'A day finds a place, three weeks need a plan.'
      },
      {
        title: 'Escalated well?',
        intro: 'Which message would you send?',
        markup: `<div class="demo-stage"><b class="eg-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Send</button><button type="button" data-a="0">Rather not</button><button type="button" class="eg-n">Next</button></div><p class="demo-readout eg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"The server team has been blocking us for weeks!"', 0, 'A complaint without a question. Nobody can decide anything.'], ['"Ravi and I see two ways, A and B. What matters more?"', 1, 'Together, with a choice.'], ['"Can you please tell them to work faster?"', 0, 'They are working. The question is on what.'], ['"If A, ticket 412 is two days later. If B, we release without the status."', 1, 'Each way with its price.'], ['"I am writing to you without the others knowing …"', 0, 'They will find out, and then trust is gone.']]; let at = 0;
          function draw() { G.put($('.eg-q'), Q[at][0]); G.put($('.eg-r'), 'Message ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.eg-r'), (+b.dataset.a === a ? 'Right. ' : 'I see it differently. ') + w); });
          $('.eg-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'A good escalation is a question that somebody can answer in one minute.'
      }
    ],
    prereqs: [['star', 'the shape of a story'], ['mock-network-msw', 'stand-ins for a server that does not exist yet'], ['staff-influence-without-authority', 'winning people who do not report to you']],
    related: ['staff-influence-without-authority', 'mock-network-msw', 'beh-conflict-peer-senior', 'contract-tests-visual-regression', 'staff-estimating-roadmapping'],
    staff: [
      'Draw who needs what from whom, and whether they know it.',
      'Count who waits for whom, and take the list higher.',
      'A no with a page is better than a yes without a date.',
      'Keep what you promised for later.'
    ],
    sources: [
      ['Martin Fowler: Contract testing', 'https://martinfowler.com/articles/microservice-testing/testing-contract-introduction.html'],
      ['Microsoft: Consumer-driven contract testing', 'https://microsoft.github.io/code-with-engineering-playbook/automated-testing/cdc-testing/'],
      ['Thoughtworks Technology Radar: Consumer-driven contract testing', 'https://thoughtworks.com/radar/techniques/consumer-driven-contract-testing'],
      ['Harvard Program on Negotiation: Focus on interests', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/principled-negotiation-focus-interests-create-value/'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide']
    ],
    portal: { good: ['Order: talk to one named person and learn their reason, shrink the ask to what the start needs, one page + stand-in + contract test so your team goes on, offer your own work ("we write it by your rules, you review"), plan B behind a switch with a decision date, then escalate jointly with two priced options.', 'Integrate weeks before the start: the first real answer always differs. Tell it without blame, name their good reason, thank them publicly, keep the promises for "later". Lesson to end with: ask in week one whom you need who does not know it yet.'], code: { lang: 'text', tags: ['behavioural', 'planning', 'communication'], src: 'ONE PAGE BETWEEN TWO TEAMS\nQUESTION        what is asked, with an example\nANSWER          fields, types, an example, what "nothing" looks like\nWHEN IT FAILS   each case with a short code\nHOW QUICKLY     time for an answer, how many a second\nNOT IN IT       what comes later, and when\nWHO DOES WHAT   name, day / name, day / first real answer: day\nIF IT IS LATE   plan B, decided on <day>\nCHANGES         only here, and both know about it\n\nTHE JOINT QUESTION TO BOTH MANAGERS\nWe need a decision by <day>. Stuck: <one sentence, with THEIR reason>.\nA) ... costs ...     B) ... costs ...     We would both take A.\n\nTHE STORY  headline / situation and date / what I found out over there / how we went on /\n           where it got stuck, two ways / result in numbers / what I ask in week one today' } },
  });
})();
