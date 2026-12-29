(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-quality-vs-speed', {
    schema: 3,
    id: 'beh-quality-vs-speed',
    track: 'behavioural',
    order: 10,
    level: 'Medium',
    title: 'A tight-deadline trade-off: quality versus speed',
    concepts: ['trade-offs', 'technical debt', 'planning'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide where you may take a shortcut and where not, and tell about such a decision in an interview.',
    ask: ['What did you **leave out**, and what did you refuse to leave out?', 'By what did you **decide** it?', '**Who** knew about the shortcut and agreed?', 'Did you ever go **back** and repair it?'],
    plain: 'There is too little time to do everything well. What do you do properly, and what only roughly? This question is not about "good or fast". It is about whether you can **choose**.',
    start: {
      know: 'You know tests, and you have built something in a hurry before.',
      need: 'Two answers are weak: "I never make compromises" (nobody believes that) and "We just did it quickly" (that is no decision). A strong answer names the **rule** by which you sorted.'
    },
    words: [
      ['Trade-off', 'You get one thing and give up another for it.'], ['Shortcut', 'Deliberately doing something more simply, with a plan for later.'], ['External quality', 'What people notice: it works, it is right, it is quick.'], ['Internal quality', 'What only developers see: tidy, easy to change.'], ['Blast radius', 'How many people are hit if it goes wrong, and how badly.'], ['Rollback', 'Going back to the previous version.'], ['Non-negotiable', 'Something you do not leave out, no matter how little time there is.'], ['Technical debt', 'Work that you put off, and that costs a little more every week.'], ['Trigger', 'The event at which the shortcut has to go.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['Ask for each part: what happens if it is wrong?', 'Do the dangerous part first, and properly.', 'Make the rest really simple.', 'Get a yes from the person who bears the consequences.', 'Write down when it will be repaired.', 'Say honestly how it ended.'] }
    ],
    lesson: [
      {
        title: 'One question for each part',
        body: [
          { word: ['Trade-off', 'Do not decide for the whole project. Divide it, and ask for each part: "**What happens if this is wrong, and how do we get back?**"'] },
          { word: ['Blast radius', 'How many people does it hit, and how much does it hurt them?'] },
          { word: ['Rollback', 'Can we undo it in five minutes? Or are the wrong data already with the customers?'] },
          { table: { title: 'Example: a shop before a sale (invented)', head: ['Part', 'If it is wrong', 'So'], rows: [['calculating the price', 'customers pay the wrong amount', 'strict'], ['stock', 'we sell what we do not have', 'strict'], ['design of the start page', 'looks a bit simple', 'simple'], ['report for the office', 'somebody has to count by hand', 'simple']] } },
          { demo: 0 },
          { think: { q: 'A mistake hits everybody, but can be undone in a minute. Strict or simple?', a: 'Usually simple with a safety net: watch it closely after the release, and be ready to go back.' } }
        ]
      },
      {
        title: 'Three levels instead of two',
        body: [
          'Strict or simple: in reality there is a middle. If you have to divide twenty parts, three levels help, and for each one it is clear what it means:',
          { table: { title: 'What does each level mean?', head: ['Level', 'You do', 'You leave out'], rows: [
            ['**strict**', 'tests for the edge cases, a second person looks over it, tried on a real phone', 'nothing'],
            ['**normal**', 'one test for the usual case, a quick review', 'rare cases, written down in a ticket'],
            ['**simple**', 'try it by hand once', 'tests, beauty, everything that can be added later']
          ] } },
          { play: { id: 'levels', title: 'Try it: divide it up', task: 'Change one property of the report so that it becomes strict.', js: "const parts = [\n  { name: 'calculate price', harm: 5, undo: 'hard', people: 'all' },\n  { name: 'stock',           harm: 4, undo: 'hard', people: 'some' },\n  { name: 'product list',    harm: 3, undo: 'easy', people: 'all' },\n  { name: 'start page',      harm: 1, undo: 'easy', people: 'all' },\n  { name: 'report',          harm: 1, undo: 'easy', people: 'office' },\n];\nconst level = p => p.harm >= 4 || (p.harm >= 2 && p.undo === 'hard') ? 'strict' : p.harm >= 2 ? 'normal' : 'simple';\nfor (const p of parts) console.log(level(p).padEnd(7), p.name);" } },
          'The trick is that you agree on this list **beforehand**, with the whole team and in ten minutes. Without it, everybody decides alone in the evening when they are tired. One person polishes the start page while another skips a test for the price.',
          'And everybody may say: "I think this belongs one level higher." Then you talk about one part and not about "quality" in general. About quality in general everybody always agrees, and it changes nothing.',
          { think: { q: 'Accessibility: which level?', a: 'What people need in order to order at all, strict: keyboard, labels, contrast. Whoever cannot order is not "a rare case". Extras such as a nicer announcement may be normal.' } }
        ]
      },
      {
        title: 'What you never leave out',
        body: [
          { word: ['Non-negotiable', 'Say it clearly, and keep the list **short**. Otherwise it is not believable.'] },
          { list: ['Money must be right.', 'Data must not be lost.', 'Nobody may see what does not belong to them.', 'People must be able to use it, with the keyboard as well.'] },
          'Build this part **first**. If the time runs out, then it runs out for the pretty part and not for the important one.',
          { play: { id: 'price', title: 'Try it: tests only where it hurts', js: "// prices in paise, so that nothing gets lost in rounding\nfunction total(items, percentOff) {\n  const sum = items.reduce((s, item) => s + item.price * item.count, 0);\n  return sum - Math.round(sum * percentOff / 100);\n}\n\nfunction check(name, got, wanted) {\n  console.log(got === wanted ? 'ok' : 'WRONG: ' + got, '|', name);\n}\n\ncheck('normal', total([{ price: 10000, count: 2 }], 10), 18000);\ncheck('no discount', total([{ price: 999, count: 1 }], 0), 999);\ncheck('empty cart', total([], 50), 0);\ncheck('everything free', total([{ price: 500, count: 1 }], 100), 0);", task: 'Ten minutes for four checks. Which fifth case would you test for a discount? (Try more than 100 percent.)' } },
          { think: { q: 'Your boss says: "Leave out the tests." What do you answer?', a: '"For the design gladly. For the price I need just as long without a test, because then I calculate it by hand each time."' } }
        ]
      },
      {
        title: 'Simple means really simple',
        body: [
          'The most common mistake is to do **everything** a little worse. Then nothing is good and nothing is finished.',
          { word: ['Shortcut', 'Better: a few parts are done properly, and others in the simplest way that works.'] },
          { table: { title: 'Real shortcuts', head: ['Instead of', 'For this one time'], rows: [['a page for the office', 'a file that somebody downloads'], ['texts from the server', 'the text stands in the code'], ['automatic mails', 'somebody sends ten mails by hand']] } },
          { word: ['External quality', 'What the customers see is still right.'] },
          { word: ['Internal quality', 'Inside it is a bit untidy. This may be borrowed, for a short time.'] },
          { think: { q: 'What is the difference between a shortcut and carelessness?', a: 'With a shortcut you know what you leave out, somebody has agreed, and there is a date. Carelessness is noticed only later.' } }
        ]
      },
      {
        title: 'Who agrees?',
        body: [
          'The person who bears the consequences decides. That is often the product manager, sometimes the support team. And they need numbers that they understand:',
          { lines: { title: 'The question', lang: 'text', rows: [
            ['"The text stands in the code."', 'What we do.'],
            ['"This saves us four days now."', 'What we get.'],
            ['"It costs two days in May."', 'What it costs.'],
            ['"It holds for this one sale, not for the next."', 'How long it works.'],
            ['"Is that all right for you?"', 'A real question.']
          ] } },
          { think: { q: 'Why not decide it alone in the team?', a: 'Because later somebody is surprised, for example the support team, when customers ask. And because then you alone are to blame.' } }
        ]
      },
      {
        title: 'The way back',
        body: [
          { word: ['Technical debt', 'Every shortcut that stays costs again and again. In a comment `// TODO: later` nobody finds it.'] },
          { word: ['Trigger', 'So write four things: **what**, **who**, **when**, and **by what we notice** that it can no longer wait.'] },
          { code: { label: 'the ticket', lang: 'text', src: "What      The sale texts stand in the code\nWho       Asha\nWhen      6 and 7 May, already in the calendar\nTrigger   At the latest before the second sale is planned" } },
          { stepper: 'cost' },
          { think: { q: 'The next urgent thing comes in May. What happens to the two days?', a: 'They go under, unless they are already in the plan **before** you take the shortcut. That is why the date comes first.' } }
        ]
      },
      {
        title: 'Tell how it ended',
        body: [
          'Say it, even if it is not perfect: "We repaired it three weeks late. Since then the days are in the calendar before we begin."',
          'It is also a good ending if a shortcut turned out to be right: "Nobody ever asked for the report. We never built it."',
          { demo: 1 },
          { think: { q: 'Which question surely comes next?', a: '"Tell me about a shortcut that you regret." Have an example ready, with what it cost.' } }
        ]
      },
      {
        title: 'When it goes wrong',
        body: [
          'What if the shortcut hits you? For example, the text in the code was wrong on the day of the sale, and changing it took 40 minutes. This does not make the story worse, if you can answer three questions:',
          { ordered: ['**Was it the risk that you had agreed on?** "Yes, we had said: a text change takes an hour." Then the decision was right, and the case simply occurred.', '**Or was it one that you had not seen?** Then this is your learning: "We had not thought of the translations."', '**What did you do at that moment?** Not: "It was agreed." But: "I changed it and told Meena how long it would take."'] },
          { table: { title: 'Good decision, bad end', head: ['Rather not', 'Better'], rows: [
            ['"It was bad luck."', '"We had expected this case, and it cost what we had said: 40 minutes."'],
            ['"Never again a shortcut."', '"I would do it again. But the texts of the sale I would now put into a file that sales can change."']
          ] } },
          'Remember the difference: a decision is good if it was sensible with what was known **then**. The result depends on luck as well. Interviewers at higher levels ask exactly about this.',
          { think: { q: 'Everything went well, although you had left out the tests. Was it a good decision?', a: 'Not necessarily. Perhaps you were only lucky. Say what would have happened if it had gone wrong, and whether this price would have been all right.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Going back quickly', body: [
        'With a feature flag you can switch a part off without a new release. The easier the way back is, the less has to be right on the first day.'
      ] },
      { title: 'Learning or earning', body: [
        'If you only want to find out whether anybody needs it, almost everything may be simple, because perhaps you throw it away. But then really throw it away.'
      ] },
      { title: 'When harm is possible', body: [
        'If a mistake can harm somebody, for example with medicines or personal data, there is no trade-off. Say no, give the reason, and in writing.'
      ] },
      { title: 'Good is often faster', body: [
        'Over a few weeks, tidy code and a few tests save time. A shortcut pays only if the thing is small, or if you will soon throw it away.'
      ] }
    ],
    walk: [
      'The whole answer. It is invented. About two minutes:',
      { code: { label: 'an answer', lang: 'text', src: "SITUATION  \"Our shop planned a big sale. The date was printed on posters.\n           We were three people and had four weeks for work that\n           usually takes seven.\n\nSORTED     For each part I asked: what happens if it is wrong?\n           Wrong prices would reach thousands of customers, and one\n           cannot take that back. An untidy start page can be changed\n           in five minutes. So there were two piles.\n\nSTRICT     Prices and stock we built first. For them we wrote tests,\n           and calculated 300 old orders again, to compare.\n           With this we found two mistakes in rounding.\n\nSIMPLE     The sale texts stood in the code, and instead of a report\n           there was a file to download.\n\nAGREED     I went to Meena, our product manager. I said: this saves\n           two weeks now, costs three days in May, and holds for\n           one sale. She agreed.\n\nRESULT     The sale began on time, and no price was wrong. On the\n           second day there was a typing mistake on the start page.\n           Changing it needed a release, twenty minutes. That was the\n           price of the shortcut.\n\nPAID       We tidied up in May, but three weeks late, because something\n           else was more urgent. The report we never built,\n           nobody had asked for it.\n\nTODAY      Since then the days for tidying up are in the plan before\n           we take the shortcut.\"" } },
      { lines: { title: 'What makes it strong?', lang: 'text', rows: [
        ['what happens if it is wrong?', 'The rule, in one sentence.'],
        ['we built first', 'If time had run out, then at the right end.'],
        ['costs three days in May … She agreed', 'Nobody was surprised.'],
        ['three weeks late', 'Honest, and there is a consequence.']
      ] } },
      { code: { label: 'your card', lang: 'text', src: "Date        why was it fixed?\nRule        what happens if it is wrong, and how do we get back?\nStrict      two parts, and how you checked them\nSimple      two parts, and how simple\nYes from    whom, and with which numbers\nPrice       what the shortcut really cost\nPaid back   when, or why not\nToday       what you do differently" } }
    ],
    mistakes: [
      { wrong: '"I never make compromises with quality."', right: 'Say where not, and where you do.' },
      { wrong: '"We just did it quickly somehow."', right: 'Say by what you decided it.' },
      { wrong: 'Everything a little worse.', right: 'Strict in a few places, really simple in the others.' },
      { wrong: 'Beginning with the pretty part.', right: 'First what must be right.' },
      { wrong: '`// TODO: tidy up later`', right: 'What, who, when, and a trigger.' }
    ],
    say: [
      'I do not ask "good or fast?", but for each part: what happens if it is wrong, and how do we get back? Out of this come two piles.',
      'What must be right we built first and with tests: prices and stock. The rest was really simple. Our product manager had agreed: saves two weeks, costs three days in May.',
      'The sale began on time, and no price was wrong. We tidied up three weeks late. Since then the days are in the plan before we begin.'
    ],
    follow: [
      ['What would you never leave out?', '"Money, data, and what somebody else is not allowed to see. And that people can use it with the keyboard."'],
      ['Tell me about a shortcut that you regret.', 'An honest example with its price: "We had written the cities into the code, for one week. It became two years, and every new city cost a release. What was missing was a date."'],
      ['How do you convince a boss who always wants it faster?', '"With parts and numbers, not with the word quality: this part saves a day and risks wrong prices. Do we want that?"'],
      ['And if the team wants it to be perfect?', 'The same question the other way round: "What happens if we leave it simple? If nothing, then we leave it."'],
      ['How does the team know where to be careful?', 'We divide the parts into three levels before we begin, and for each it is written down what it means. That takes ten minutes.'],
      ['Was the shortcut right although something went wrong?', 'It was right if this risk was known and agreed. If I had not seen it, that is what I learned.']
    ],
    quiz: [
      ['Which question sorts the parts?', 'What happens if it is wrong, and how do we get back?'],
      ['What do you build first?', 'What must be right.'],
      ['What is a shortcut?', 'Deliberately simple, agreed, with a date.'],
      ['Who has to agree?', 'Whoever bears the consequences.'],
      ['Which four things belong in the ticket?', 'What, who, when, trigger.'],
      ['When does tidying up get into the plan?', 'Before you take the shortcut.'],
      ['When does one decide on the level of a part?', 'Before beginning, and together. Not in the evening before the release.']
    ],
    takeaways: [
      'Decide for each part, not for everything.',
      'The dangerous part first, and properly.',
      'The rest really simple.',
      'A yes, with numbers.',
      'The date for tidying up comes first.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 200', title: 'One question, two piles',
        desc: 'Question: what if it is wrong? Bad and hard to undo leads to strict: price, stock. Small or quickly undone leads to simple: design, report.',
        caption: 'Not the whole project is strict or simple. Each part gets its own answer.',
        svg: `${B(70, 6, 220, 40, 'f-yellow', 'What if it is wrong?')}${A('M130 46 L96 74')}${A('M230 46 L264 74')}${B(6, 78, 168, 48, 'f-red', 'strict', 'bad, hard to undo')}${B(186, 78, 168, 48, 'f-green', 'simple', 'small, quickly undone')}${B(6, 146, 80, 40, 'f-red', 'price')}${B(94, 146, 80, 40, 'f-red', 'stock')}${B(186, 146, 80, 40, 'f-green', 'design')}${B(274, 146, 80, 40, 'f-green', 'report')}`
      }
    ],
    steppers: [
      {
        id: 'cost', viewBox: '0 0 360 170', title: 'What a forgotten shortcut costs',
        desc: 'Four days saved. After each month another day is lost. After four months the gain is gone.',
        svg: frames([[0, 'Four days saved. That feels good.'], [2, 'After two months: every change takes a bit longer, two days are gone again.'], [4, 'After four months the gain is used up.'], [6, 'After six months the shortcut has cost more than it saved. That is why there is a date.']].map(([n, t]) => [t, `${T(12, 34, 'saved', 'd-dim d-small')}${[0, 1, 2, 3].map(i => `<rect class="f-green" x="${96 + i * 42}" y="14" width="36" height="32" rx="6"/>`).join('')}${T(12, 90, 'lost', 'd-dim d-small')}${Array.from({ length: n }, (_, i) => `<rect class="f-red" x="${96 + i * 42}" y="70" width="36" height="32" rx="6"/>`).join('')}${T(180, 140, n ? 'after ' + n + ' months' : 'today', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Strict or simple?',
        intro: 'Set how bad it is and how quickly you get back.',
        markup: `<div class="demo-controls"><label>If it is wrong <select class="qs-b"><option value="0">it looks odd</option><option value="1">somebody has extra work</option><option value="2">customers lose money or data</option></select></label><label>Getting back takes <select class="qs-u"><option value="0">a minute</option><option value="1">a day</option><option value="2">impossible</option></select></label></div><div class="demo-stage"><b class="qs-o"></b></div><p class="demo-readout qs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const b = +$('.qs-b').value, u = +$('.qs-u').value, s = b === 2 ? 2 : b + u >= 2 ? 1 : 0; G.put($('.qs-o'), ['Simple', 'In between', 'Strict'][s]); G.put($('.qs-r'), ['Take the shortest way that works. Nobody will miss anything.', 'Simple, but with a safety net: watch it after the release, and practise the way back.', 'Build it first, with tests, and let somebody check it.'][s]); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'Money and data are always strict, even if one could get back.'
      },
      {
        title: 'Shortcut or carelessness?',
        intro: 'What is it?',
        markup: `<div class="demo-stage"><b class="sc-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Shortcut</button><button type="button" data-a="0">Carelessness</button><button type="button" class="sc-n">Next</button></div><p class="demo-readout sc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"The texts stand in the code until 7 May. Meena knows."', 1, 'Known, agreed, with a date.'], ['"We did not get round to the tests."', 0, 'Nobody decided it. It just happened.'], ['"We did not tell support, they will notice."', 0, 'Those who bear the consequences do not know.'], ['"Instead of a report there is a file. If more than five people use it, we build the page."', 1, 'With a trigger. Very good.'], ['"// TODO: make this nice some day"', 0, '"Some day" is no day.']]; let at = 0;
          function draw() { G.put($('.sc-q'), Q[at][0]); G.put($('.sc-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sc-r'), (+b.dataset.a === a ? 'Right. ' : 'It is ' + (a ? 'a shortcut' : 'carelessness') + '. ') + w); });
          $('.sc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The code can be the same in both cases. The difference is whether somebody decided it.'
      }
    ],
    prereqs: [['beh-push-back-scope', 'taking things out, before one becomes less careful'], ['staff-tech-debt-business', 'what it costs to put things off'], ['star', 'the shape of a story']],
    related: ['beh-push-back-scope', 'staff-tech-debt-business', 'beh-failed-missed-deadline', 'star', 'frontend-testing-strategy'],
    staff: [
      'Write down once what nobody ever saves on.',
      'Make the careful way the shorter one.',
      'Count how many shortcuts were really paid back.',
      'Stand in front of a shortcut that you had agreed to.'
    ],
    sources: [
      ['Martin Fowler: Is high quality software worth the cost?', 'https://martinfowler.com/articles/is-quality-worth-cost.html'],
      ['Martin Fowler: Tradable quality hypothesis', 'https://martinfowler.com/bliki/TradableQualityHypothesis.html'],
      ['Martin Fowler: Technical debt', 'https://martinfowler.com/bliki/TechnicalDebt.html'],
      ['Martin Fowler: Technical debt quadrant', 'https://martinfowler.com/bliki/TechnicalDebtQuadrant.html'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide']
    ],
    portal: { good: ['Not "good or quick" but "good where?": sort by "what happens if it is wrong?". Strict: money, data, access, deleting, keyboard/screen reader; always a way back and a copy. Build the strict part first, try it with old real data; make the rest really simple (by hand is fine) instead of half-built.', 'Shortcut = decision only when the person who bears it said yes to its price and border ("saves 2 weeks, costs 4 days in May, holds for one sale"). Note: day, name, border, trigger; the build turns red after the day. Tell honestly whether it was paid back.'], code: { lang: 'js', tags: ['trade-offs', 'planning', 'behavioural'], src: '// In the code, one line in a fixed form:\n// SHORTCUT until 2027-05-14 (Meena, agreed with Tom): list pasted by hand. Not for two shops at once.\n\nconst FORM = /SHORTCUT until (\\d{4}-\\d\\d-\\d\\d) \\(([^,)]+)[^)]*\\): (.+)/g;\nfunction findShortcuts(files, today) {               // files: [[name, text]], today: \'2027-05-20\'\n  return files.flatMap(([file, text]) => [...text.matchAll(FORM)].map(([, until, who, what]) => ({\n    file, until, who, what, late: until < today,     // ISO dates can be compared as text\n  }))).sort((a, b) => (a.until < b.until ? -1 : 1));\n}\n// In the build: if (findShortcuts(files, today).some(s => s.late)) process.exitCode = 1;\n\n/* THE TALK  "This saves <days> now, and costs us <days> in <month>. It holds for <...>, and not for <...>. All right?"\n   THE STORY headline / date and why / what happens if it is wrong? two piles / strict part first, trial with old data /\n             who agreed, with price and border / result, also what went wrong / paid back when / habit today */' } },
  });
})();
