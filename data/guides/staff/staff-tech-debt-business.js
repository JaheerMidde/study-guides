(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('staff-tech-debt-business', {
    schema: 3,
    id: 'staff-tech-debt-business',
    track: 'staff',
    order: 2,
    level: 'Medium',
    title: 'Prioritising and paying down tech debt with the business',
    concepts: ['staff', 'prioritization', 'communication', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide which old code is worth cleaning up, and explain it in such a way that somebody without technical knowledge says yes.',
    ask: ['Which debt do you pay **first**, and which do you leave **alone**?', 'How do you say it in the language of the **business**?', 'How do you **pay**: on the way, a fixed share, or a project?', 'How do you show **afterwards** that it was worth it?'],
    plain: 'Some code in your project is messy, and each change takes ages. You would like to clean up. Your manager says: "First the new features." How do you decide and argue?',
    start: {
      know: 'You have worked in a codebase that has grown over time.',
      need: 'The word "debt" is a comparison with money: you got something earlier, and now you pay **interest**. This comparison helps to decide, because one does not repay every debt immediately.'
    },
    words: [
      ['Technical debt', 'Code that makes every later change slower or riskier.'], ['Interest', 'The extra time you pay with each change.'], ['Principal', 'The work needed to remove the debt.'], ['Hotspot', 'Code that is changed often **and** is difficult.'], ['Cold code', 'Code that hardly anybody touches.'], ['Payback time', 'After how long the work has paid off.'], ['Steady share', 'A fixed part of the time for such work.'], ['Slice', 'A small part that is already useful on its own.'], ['Baseline', 'The number from before, with which you compare.']
    ],
    big: [
      { figure: 'map' },
      { ordered: ['Look where work is really being done.', 'Translate it into days, errors and risk.', 'Calculate whether it is worth it.', 'Choose the way of paying.', 'Ask so that a yes is easy.', 'Show the result.'] }
    ],
    lesson: [
      {
        title: 'Interest, not ugliness',
        body: [
          { word: ['Technical debt', 'Not everything that you do not like is debt. The question is: does it make later work slower or riskier?'] },
          { word: ['Interest', 'A price change should take two days, but takes five. The three days are the interest. You pay it **each time**.'] },
          { word: ['Principal', 'The one-off work of putting it in order, for example 15 days.'] },
          { word: ['Cold code', 'An ugly file that nobody has touched for two years costs **no** interest. Leave it alone.'] },
          { think: { q: 'Is quick and simple code always debt?', a: 'No. For an experiment that may be thrown away in a month, it is the right decision. It becomes debt if it stays and is extended.' } }
        ]
      },
      {
        title: 'Find the hotspots',
        body: [
          { word: ['Hotspot', 'Look for files that are **changed often and are difficult**. Git knows how often:'] },
          { code: { label: 'the most frequently changed files of the last six months', lang: 'bash', src: "git log --since='6 months ago' --format= --name-only | sort | grep . | uniq -c | sort -rn | head" } },
          { play: { id: 'hot', title: 'Try it: find the hotspots', js: "const files = [\n  { name: 'price.js',    changes: 48, lines: 1900 },\n  { name: 'button.js',   changes: 40, lines: 60 },\n  { name: 'old-pdf.js',  changes: 1,  lines: 3200 },\n  { name: 'checkout.js', changes: 31, lines: 1200 },\n];\n\nconst list = files\n  .map(file => ({ ...file, heat: file.changes * file.lines }))\n  .sort((a, b) => b.heat - a.heat);\n\nfor (const { name, changes, lines, heat } of list) {\n  console.log(name.padEnd(12), 'changes', changes, 'lines', lines, 'heat', heat);\n}", task: 'Why is the largest file, `old-pdf.js`, so far down? Would you clean it up?' } },
          'The number is only a hint. So also ask the team: "Which file are you afraid of?"',
          { think: { q: 'A file is changed very often, but is short and clear. Is it debt?', a: 'No. Frequent changes alone are no problem.' } }
        ]
      },
      {
        title: 'Say it without technical words',
        body: [
          '"We have to refactor the price module" says nothing to a product manager. They can only decide if they know what it **means**:',
          { table: { title: 'Translated', head: ['We say', 'They understand'], rows: [['"The code is messy."', '"A new price takes 5 days instead of 2."'], ['"There are no tests."', '"In the last three months there were 4 wrong prices."'], ['"The library is out of date."', '"From June on there will be no more security updates."']] } },
          'So three things count: **time**, **errors**, and **risk with a date**. Say where the number comes from, and rather give a range: "about 2 to 4 days".',
          { demo: 0 },
          { think: { q: 'May you exaggerate so that it works? "Everything will soon collapse!"', a: 'No. It does not collapse, and next time nobody believes you.' } }
        ]
      },
      {
        title: 'Where do the numbers come from?',
        body: [
          '"A price change takes 5 days instead of 2." Who says so? If you cannot answer this, the conversation is over. There are four sources, and all of them already lie in your tools:',
          { table: { title: 'Four sources', head: ['Source', 'What you read from it', 'Careful'], rows: [
            ['tickets', 'days from "begun" to "live", for similar tasks', 'waiting is included'],
            ['Git', 'how often a file was changed to repair something: `git log --grep=fix`', 'only as good as the messages'],
            ['incidents', 'how many were caused in this module, and hours until they were repaired', 'small numbers, so no percentages'],
            ['asking the team', '"How many days did this cost you in the last sprint?"', 'a guess, say so']
          ] } },
          { play: { id: 'slow', title: 'Try it: what does one place cost?', task: 'Calculate it for the search module. Is it worth starting there?', js: "const tickets = [                                                  // finished tasks of one quarter\n  { module: 'price', days: 5 }, { module: 'price', days: 6 }, { module: 'price', days: 4 }, { module: 'price', days: 9 },\n  { module: 'profile', days: 2 }, { module: 'profile', days: 1.5 }, { module: 'profile', days: 3 },\n  { module: 'search', days: 3 }, { module: 'search', days: 2 },\n];\nconst middle = list => { const s = [...list].sort((a, b) => a - b), m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2; };\nconst usual = middle(tickets.filter(t => t.module !== 'price').map(t => t.days));\nconst price = tickets.filter(t => t.module === 'price').map(t => t.days);\nconsole.log('usual task:', usual, 'days, in the price module:', middle(price), 'days');\nconsole.log('too much in this quarter:', price.reduce((sum, d) => sum + d - usual, 0), 'days');" } },
          'Is that exact? No. The tasks differ. But "16 days in one quarter, give or take 5" is a basis on which somebody can decide. "It is terribly slow" is not.',
          'And say **how** you calculated, in half a sentence: "compared with similar tasks in other modules". Whoever shows their calculation is believed. If somebody finds a mistake in it, you correct it together. Then it is already a common number.',
          { think: { q: 'Your number comes out small: 3 days in a quarter. What do you do?', a: 'Be glad and leave it. The place is ugly, but it costs nearly nothing. This is exactly why one calculates beforehand.' } }
        ]
      },
      {
        title: 'Is it worth it?',
        body: [
          { word: ['Payback time', 'Work divided by what you save per month:'] },
          { play: { id: 'payback', title: 'Try it: payback time', js: "function payback({ work, saves, changesPerMonth }) {\n  const perMonth = saves * changesPerMonth;           // days saved per month\n  return perMonth > 0 ? work / perMonth : Infinity;\n}\n\nconst list = {\n  'price module': { work: 15, saves: 3, changesPerMonth: 2 },\n  'old PDF':      { work: 20, saves: 4, changesPerMonth: 0 },\n  'search':       { work: 30, saves: 1, changesPerMonth: 1 },\n};\nfor (const [name, values] of Object.entries(list)) {\n  console.log(name.padEnd(13), payback(values).toFixed(1), 'months');\n}", task: 'The search will be replaced in a year anyway. Is it worth it?' } },
          'Up to about six months the decision is easy. Over two years it is almost always a no.',
          'A risk with a date is an exception. If a library gets no more security updates from June, you do not calculate. You plan backwards from June.',
          { think: { q: 'Your numbers are only estimates. Does the calculation help anyway?', a: 'Yes. Whether it is 2 or 3 months does not matter. That it is not 30 is what counts.' } }
        ]
      },
      {
        title: 'Four ways of paying',
        body: [
          { table: { title: 'Choose according to size', head: ['Way', 'For what'], rows: [['**On the way**', 'small things in the file you are changing anyway'], ['**Before the feature**', 'what makes the next feature easier'], ['**Steady share**', 'updates, small repairs, about 10 to 20 percent'], ['**A project**', 'rarely, only for large things, and in slices']] } },
          { word: ['Steady share', 'It works only if it is really kept, even in stressful weeks. Otherwise it is the first thing to be cut.'] },
          { word: ['Slice', 'Never plan "six weeks of cleaning up". Divide it so that something is better after **each** part, and one could stop after each.'] },
          { stepper: 'slices' },
          { think: { q: 'Why is "we write everything anew" so rarely right?', a: 'It takes longer than thought, and the old one has to be looked after in the meantime. And the new one lacks many small things that nobody remembered.' } }
        ]
      },
      {
        title: 'Ask, and come back',
        body: [
          'Make the yes easy. In this order:',
          { ordered: ['What it costs us **today**.', 'What I propose, in slices.', 'What it costs, and **what moves** because of it.', 'What we get for it.', 'What happens if we do not do it.'] },
          { word: ['Baseline', 'Write down the number **before** you begin: "A price change takes 5 days." Afterwards you can show: "Now 2."'] },
          'And do come back, even if the result is smaller than hoped. That is why the next yes becomes easier.',
          { demo: 1 },
          { think: { q: 'Your manager says no. What do you do?', a: 'Accept it, and ask what would have to change. Do small things on the way. Do not clean up secretly: that costs trust as soon as it comes out.' } }
        ]
      },
      {
        title: 'What the other side says, and what you answer',
        body: [
          'A product manager who hesitates is not against quality. They have a date and a boss of their own. Prepare for these sentences:',
          { table: { title: 'Five sentences', head: ['They say', 'Behind it there is', 'A good answer'], rows: [
            ['"Can this wait?"', 'something else is more urgent', '"Yes. Until March it costs us about 3 days per price change. After that the campaign begins."'],
            ['"What do customers get out of it?"', 'they have to justify it to others', '"New prices in two days, and no more wrong amounts."'],
            ['"You said that last time too."', 'an old promise was not kept', '"That is true. This time: one slice, two weeks, and then we look at the number."'],
            ['"Do it on the side."', 'they think it is small', '"A part of it, yes. This one needs three days in a row. Which task moves for it?"'],
            ['"We will do it next year in the new system."', 'a large plan is in the air', '"Then I only repair what costs us something until then."']
          ] } },
          'Notice what is **not** in any answer: "best practice", "clean", "that is how one does it". And no threat.',
          'Sometimes the no is right. Perhaps the company needs a customer in the next eight weeks, otherwise there is no next year. Then debt is a sensible loan. Your job then is to keep the list and to remember it when the moment comes.',
          { think: { q: 'You have received a yes for two weeks, and after one week you see that it takes four. What do you do?', a: 'Say so on that day, with a choice: stop after the first slice, which is already useful, or two more weeks. That is why slices must each be useful by themselves.' } }
        ]
      }
    ],
    deeper: [
      { title: '"We clean up afterwards"', body: [
        'Say: "All right. Then I will write down now what is left and what it costs, with a day." An "afterwards" without a day never comes.'
      ] },
      { title: 'A list with an end', body: [
        'A list of 300 tickets helps nobody. Keep at most ten lines, and write "we leave this" next to some of them. That is a decision too.'
      ] },
      { title: 'Not hiding it', body: [
        'What belongs to a feature is part of its estimate, and you may say so: "Three days, one of them to put the price module in order first."'
      ] },
      { title: 'Prevent new debt', body: [
        'Rules that a machine checks are the cheapest: lint, types, tests, size of a file. Then nobody has to argue in a review.'
      ] }
    ],
    walk: [
      'A complete request, as a message to a product manager. The example is invented:',
      { code: { label: 'the request', lang: 'text', src: "PRICE CHANGES IN 2 DAYS INSTEAD OF 5\n\nToday      A price change takes about 5 days. In the last three months there\n           were 6 of them, and 4 wrong prices reached customers.\n\nProposal   Three slices of about one week each:\n           1  Tests for all prices     -> wrong prices are noticed before\n           2  One place for discounts  -> a new discount takes 1 day\n           3  Delete the old way       -> 2 days for a price change\n\nCosts      3 weeks for one person. The new filter moves to February.\n\nYou get    The spring offers can start two weeks later than planned\n           and still be finished in time.\n\nIf not     We need about 18 extra days until summer. Nothing collapses.\n\nMy wish    Can we start with slice 1 on Monday? After that you decide again." } },
      { lines: { title: 'Why is this easy to approve?', lang: 'text', rows: [
        ['The title', 'It says what one gets, not what is being rebuilt.'],
        ['Costs … moves to February', 'Honest. Nobody has to ask.'],
        ['Nothing collapses.', 'No threat, so one believes the rest.'],
        ['start with slice 1', 'Only a small yes is needed today.']
      ] } },
      'And afterwards, two sentences: "Slices 1 and 2 are finished. The last two price changes took 2 and 3 days, and there was no wrong price."'
    ],
    mistakes: [
      { wrong: '"We need six weeks for technical debt."', right: '"A price change takes 5 days instead of 2. Three slices change that."' },
      { wrong: 'Starting with the ugliest file.', right: 'With the one that you change often and that costs time.' },
      { wrong: 'Cleaning up secretly.', right: 'Say it openly, in the estimate.' },
      { wrong: 'Building everything anew and switching over at the end.', right: 'Slices after which one could stop.' },
      { wrong: 'Finishing and saying nothing.', right: 'Show the number before and after.' }
    ],
    say: [
      'Debt costs interest only when we touch the code. So I look for places that are changed often and are difficult. Ugly but quiet code I leave alone.',
      'To the business I do not say "debt", but what it costs: days per change, errors, or a risk with a date. Then I calculate after how many months it pays off.',
      'Small things I do on the way, larger ones before the feature that needs them, updates in a steady share. Projects are rare and in slices. And afterwards I come back with the number.'
    ],
    follow: [
      ['How do you measure the interest if nobody records hours?', 'Look at the last five tickets in that place: from start to release. Ask the people what took so long. A rough number is enough.'],
      ['When is a complete rewrite right?', 'If the basis no longer exists, for example if a platform is switched off, or if the requirements are completely different. Even then in slices, with old and new side by side.'],
      ['How do you prevent the steady share being eaten up?', 'It is in the plan like any other work, with names. And once a month I show what has become better through it.'],
      ['Does AI that writes code change anything?', 'It makes some repairs cheaper. But it also produces code quickly that nobody has understood. So tests and small steps become more important.'],
      ['Where do your numbers for technical debt come from?', 'From tickets, Git and incidents: I compare similar tasks in this module with others. And I say how I calculated it, with a range.']
    ],
    quiz: [
      ['When does debt cost interest?', 'When the code is changed.'],
      ['What is a hotspot?', 'Often changed and difficult.'],
      ['What do you do with ugly code that nobody touches?', 'Leave it alone.'],
      ['Which three things does the business understand?', 'Time, errors, and risk with a date.'],
      ['How do you calculate the payback time?', 'Work divided by savings per month.'],
      ['What must every slice be?', 'Useful on its own.'],
      ['Name two sources for the cost of a bad module.', 'The duration of tasks in the ticket system, the repairs in Git, the incidents, or asking the team.']
    ],
    takeaways: [
      'Interest, not ugliness.',
      'Often changed and difficult: first.',
      'Speak in days, errors and dates.',
      'Slices, no large rebuild.',
      'Write down the number before, and show it after.'
    ],
    figures: [
      {
        id: 'map', viewBox: '0 0 360 220', title: 'Four fields',
        desc: 'To the right: changed often. Upwards: difficult. Top right: first. Top left: leave it alone. Bottom: all right.',
        caption: 'Only the field at the top right is worth it.',
        svg: `${B(50, 10, 146, 80, 'f-grey', 'Leave it', 'ugly, but quiet')}${B(204, 10, 146, 80, 'f-red', 'First!', 'costs every week')}${B(50, 98, 146, 80, 'f-grey', 'Leave it', 'all is well')}${B(204, 98, 146, 80, 'f-green', 'Leave it', 'often, but easy')}${T(123, 202, 'rarely changed', 'd-dim d-small d-mid')}${T(277, 202, 'often changed', 'd-dim d-small d-mid')}${T(4, 54, 'hard', 'd-dim d-small')}${T(4, 142, 'easy', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'slices', viewBox: '0 0 360 150', title: 'After each slice something is better',
        desc: 'At the start 5 days and 4 errors. After slice 1: 5 days, 0 errors. After slice 2: 3 days. After slice 3: 2 days.',
        svg: frames([[0, '5 days', '4 errors', 'Today: a price change takes 5 days, and there were 4 wrong prices.'], [1, '5 days', '0 errors', 'Slice 1: tests. It is not faster yet, but errors are noticed.'], [2, '3 days', '0 errors', 'Slice 2: one place for discounts. Now it is faster.'], [3, '2 days', '0 errors', 'Slice 3: the old way is deleted. One could also have stopped before.']].map(([k, d, e, t]) => [t, `${['today', '1', '2', '3'].map((n, i) => B(6 + i * 90, 10, 78, 40, i === k ? 'f-yellow' : i < k ? 'f-green' : 'f-grey', n)).join('')}${B(50, 78, 120, 52, 'f-blue', d, 'per change')}${B(190, 78, 120, 52, e[0] === '0' ? 'f-green' : 'f-red', e, 'in 3 months')}`]))
      }
    ],
    demos: [
      {
        title: 'Translate',
        intro: 'Choose what you would say to a colleague. What do you say to the business?',
        markup: `<div class="demo-controls"><label>To a colleague <select class="tr-s"><option value="0">"The state is a mess."</option><option value="1">"The build is too slow."</option><option value="2">"We are three versions behind."</option><option value="3">"The names in this file are ugly."</option></select></label></div><div class="demo-stage"><b class="tr-o"></b></div><p class="demo-readout tr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['"Every second change to the cart breaks something else. Last month that cost us 6 days."', 'Errors and time, with a period.'], ['"Eight people wait 12 minutes five times a day. That is one whole position."', 'Calculated over the whole team, it becomes large.'], ['"From June there will be no more security updates. The change takes 3 weeks, so we must start by the beginning of May."', 'A risk with a date, planned backwards.'], ['(nothing)', 'If you find no days, no errors and no risk, it is a matter of taste. Do it on the way, or leave it.']];
          function draw() { const [o, r] = D[+$('.tr-s').value]; G.put($('.tr-o'), o); G.put($('.tr-r'), r); }
          $('.tr-s').addEventListener('change', draw); draw();
        },
        read: 'If the translation does not succeed, that is an answer too.'
      },
      {
        title: 'Is it worth it?',
        intro: 'Set the numbers.',
        markup: `<div class="demo-controls"><label>Work (days) <input type="range" class="wi-w" min="1" max="60" value="15"></label><label>Saves per change (days) <input type="range" class="wi-s" min="0" max="5" step="0.5" value="3"></label><label>Changes per month <input type="range" class="wi-c" min="0" max="8" value="2"></label></div><div class="demo-stage"><b class="wi-o"></b></div><p class="demo-readout wi-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.wi-w').value, s = +$('.wi-s').value, c = +$('.wi-c').value, m = s * c ? w / (s * c) : Infinity; G.put($('.wi-o'), m === Infinity ? 'never paid back' : 'paid back after ' + m.toFixed(1) + ' months'); G.put($('.wi-r'), w + ' days of work, saves ' + s + ' days per change, ' + c + ' changes per month. ' + (m === Infinity ? 'Leave it alone.' : m <= 6 ? 'Worth it.' : m <= 18 ? 'Perhaps. Can you find a smaller first slice?' : 'Rather not.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Set the changes to 0: even the ugliest file is then not worth a single day.'
      }
    ],
    prereqs: [['staff-rfc-design-doc', 'writing down a proposal with options'], ['migration', 'replacing something large in small parts'], ['git-basics', 'what a commit and a history are']],
    related: ['staff-rfc-design-doc', 'migration', 'staff-influence-without-authority', 'staff-estimating-roadmapping', 'beh-quality-vs-speed'],
    staff: [
      'Give each shortcut a trigger and not a "later".',
      'Forbid new uses first, then remove the old ones.',
      'Add up what no single team can see.',
      'After a no, agree on a threshold.'
    ],
    sources: [
      ['Martin Fowler: Technical Debt', 'https://martinfowler.com/bliki/TechnicalDebt.html'],
      ['Martin Fowler: Technical Debt Quadrant', 'https://martinfowler.com/bliki/TechnicalDebtQuadrant.html'],
      ['Adam Tornhill: Your Code as a Crime Scene', 'https://pragprog.com/titles/atcrime2/your-code-as-a-crime-scene-second-edition/'],
      ['Tornhill and Borg: Code Red, The Business Impact of Code Quality', 'https://arxiv.org/abs/2203.04374v1'],
      ['InfoQ: The business impact of code quality', 'https://www.infoq.com/articles/business-impact-code-quality'],
      ['Agile Alliance: Introduction to the technical debt concept (PDF)', 'https://agilealliance.org/wp-content/uploads/2016/05/IntroductiontotheTechnicalDebtConcept-V-02.pdf'],
      ['git log', 'https://git-scm.com/docs/git-log']
    ],
    portal: { good: ['Interest is paid only when code is touched: start with hotspots (changed often AND hard to change; ignore generated files), leave ugly but quiet code alone and write that down. Say days, errors, dated risk, never "messy"; ranges with their source. Payback = work / (cost now - cost after).', 'Pay on the way, before the feature that needs it, as a steady share, or (rarely) as a sliced project. The ask names what moves and what happens without it. Never hide it, never freeze features. Tests, new way beside it, move over, delete; then send before/after numbers.'], code: { lang: 'js', tags: ['staff', 'prioritization'], src: '// Which files are changed often and are large? In a shell:\n//   git log --since=\'6 months ago\' --no-merges --format= --name-only -- \'*.js\' \'*.ts*\' | sort | grep . | uniq -c | sort -rn | head\n// Then ignore generated files, and ask the team which file they fear.\n\n// Is it worth it? All in days; cost as [good case, bad case]\nfunction worth({ interestPerMonth, after = 0, cost: [low, high], usedFor }) {\n  const saved = interestPerMonth - after, win = days => saved * usedFor - days;\n  return {\n    paidBackAfterMonths: saved > 0 ? [low / saved, high / saved] : [Infinity, Infinity],\n    answer: win(high) > 0 ? \'yes\' : win(low) > 0 ? \'only if it goes well\' : \'no\',\n  };\n}\n// worth({ interestPerMonth: 4, after: 1, cost: [12, 20], usedFor: 24 })  -> 4 to 7 months, \'yes\'\n// A debt with a date (end of support) does not belong here: plan it backwards from the date.\n\n// The ask, in this order: cost today / proposal in slices / cost, and what moves / what you get / if we do not / how we will know' } },
  });
})();
