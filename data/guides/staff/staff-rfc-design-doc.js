(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('staff-rfc-design-doc', {
    schema: 3,
    id: 'staff-rfc-design-doc',
    track: 'staff',
    order: 1,
    level: 'Medium',
    title: 'Write an RFC or design doc that gets approved',
    concepts: ['staff', 'communication', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a short design doc that leads to a decision, and get people to agree or to object in time.',
    ask: ['**When** do you write one, and when not?', 'Which parts does it need, and which one do people **forget**?', 'How do you compare **options** in a fair way?', 'What do you do **before** the meeting?', 'What happens when somebody **disagrees** to the end?'],
    plain: 'You want to change something large in the code, and other teams are affected. Before you start, you write down what you plan and why. What does such a text look like, and how do you get a yes?',
    start: {
      know: 'You have worked in a team on a shared codebase.',
      need: 'A design doc is not documentation. It is written **before** the work, and its purpose is a **decision**. If you remember only this, you will leave out most of what makes such documents long and boring.'
    },
    words: [
      ['Design doc', 'A short text that describes a planned change so that others can decide about it.'], ['RFC', '"Request for comments". Often another name for the same thing.'], ['Goal', 'What should be better afterwards. It can be checked.'], ['Non-goal', 'Something reasonable that you leave out on purpose.'], ['Option', 'One possible way, with its price.'], ['Trade-off', 'You gain something and give up something else for it.'], ['Rollback', 'The way back if it goes wrong.'], ['Decider', 'The one person who decides in the end.'], ['ADR', '"Architecture decision record": one page that keeps the decision.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['Is a document needed at all?', 'Begin with the problem.', 'Say what you do **not** do.', 'Compare real options.', 'Describe the way in and the way back.', 'Talk to people beforehand, and come to an end.'] }
    ],
    lesson: [
      {
        title: 'Do you need one at all?',
        body: [
          { word: ['Design doc', 'It costs you a day, and each reader half an hour. That is only worth it if there is something to decide.'] },
          { word: ['RFC', 'Some companies say RFC, others tech spec. The idea is the same.'] },
          'Write one if at least one of these is true:',
          { list: ['It is **hard to undo**: a database, a public API, a new framework.', '**Several teams** are affected.', 'You are **not sure** which way is right.'] },
          { demo: 0 },
          { think: { q: 'You want to rename a function that only your team uses. Do you write a design doc?', a: 'No. A pull request is enough. It can be undone in five minutes.' } }
        ]
      },
      {
        title: 'Problem first, with a number',
        body: [
          'Many documents begin with the solution: "I would like to introduce GraphQL." Then readers argue about GraphQL, and nobody knows which problem it solves.',
          { lines: { title: 'A good beginning (invented)', lang: 'text', rows: [
            ['Problem', '"The product page makes 14 requests. On a phone it takes 6 seconds."'],
            ['Why now', '"In March the app for two more countries starts, with slower networks."'],
            ['If we do nothing', '"Then we expect the same complaints as last summer."']
          ] } },
          { word: ['Goal', 'Say what will be true afterwards, so that one can check it: "The page is usable in 3 seconds on an average phone." Not: "The page gets faster."'] },
          { think: { q: 'You have no number. What do you do?', a: 'Measure for half a day. If the problem cannot be measured or shown at all, perhaps it is not large enough for a document.' } }
        ]
      },
      {
        title: 'What you do not do',
        body: [
          { word: ['Non-goal', 'This is the part that most people forget. It says what somebody could reasonably expect, but what is **not** included.'] },
          { table: { title: 'Non-goals', head: ['Useless', 'Useful'], rows: [['"We do not rebuild the whole company."', '"The search page stays as it is. We look at it in summer."'], ['"We do not make mistakes."', '"Old apps keep using the old address until December."']] } },
          'It saves you half of the discussion. Otherwise somebody asks in the meeting: "And what about the search?", and twenty minutes are gone.',
          { think: { q: 'Somebody wants a non-goal to be included after all. Is that bad?', a: 'No, that is exactly what the list is for. Now it is discussed before the work and not after it.' } }
        ]
      },
      {
        title: 'Real options, with your own flaw',
        body: [
          { word: ['Option', 'Two or three, and always also: **do nothing**. Describe each as somebody would who is in favour of it.'] },
          { word: ['Trade-off', 'Each option costs something. Your favourite as well. Name its greatest weakness yourself, before somebody else does.'] },
          { table: { title: 'Options (invented example)', head: ['Option', 'Best argument', 'Price'], rows: [['0. Do nothing', 'no work', 'complaints in March'], ['1. One new address for the page', 'small, two weeks', 'each page needs its own'], ['2. GraphQL for everything', 'solves it for all pages', 'three months, new knowledge needed']] } },
          '"I propose option 1. Its weakness: with the tenth page we will have ten addresses. If we get to five, we look at option 2 again."',
          { demo: 1 },
          { think: { q: 'A document has one good option and two silly ones. What do readers think?', a: 'That the decision was already made, and that they are only supposed to nod. They then trust the rest less, too.' } }
        ]
      },
      {
        title: 'How do people read it?',
        body: [
          'You have written for two weeks. How long do the others read? Mostly ten minutes, and not from top to bottom. The decider reads the first five lines and then the price. The security colleague looks for the word "login". So write in such a way that everybody finds their part:',
          { table: { title: 'Who looks for what?', head: ['Reader', 'Looks for', 'So'], rows: [
            ['decider', 'what do I have to decide, what does it cost?', 'in the first five lines'],
            ['affected team', 'what do **we** have to do, and by when?', 'an own section with the name of the team'],
            ['expert (security, data)', 'is my subject thought of?', 'a heading that names it'],
            ['somebody in two years', 'why did they do it like this?', 'the options you did **not** take']
          ] } },
          'The last reader is the most important one, and nearly everybody forgets them. The code shows what was built. No code shows what was **rejected** and why. Without the document somebody proposes exactly the same thing again in two years.',
          'How detailed should it be? A test: could a colleague from the team build it without asking you every hour? Then it is enough. If you are already writing function names and file names, you have gone too far. Those change on the first day of building.',
          { lines: { title: 'Too fine, right, too coarse', lang: 'text', rows: [
            ['"class PriceFetcher with the method getPriceById(id, opts)"', 'Too fine. It will be different tomorrow, and nobody can say anything about it.'],
            ['"The page asks one address. It returns price, stock and pictures together, at most 200 ms."', 'Right. One can disagree: "200 ms will not be enough with stock."'],
            ['"We make the communication more efficient."', 'Too coarse. Nobody can be against it, so nobody helps.']
          ] } },
          'The middle sentence has the decisive property: somebody can **contradict** it. That is what the document is for. A sentence to which everybody nods has not helped you.',
          { think: { q: 'Your document has twelve pages. Which test do you make before you send it?', a: 'Give the first page to a colleague for two minutes. Then take it away and ask: what do I want, and what does it cost? If the answer is wrong, the beginning is wrong and not the reader.' } }
        ]
      },
      {
        title: 'The way in and the way back',
        body: [
          'A plan that can only be switched on completely at once is dangerous. Describe small steps:',
          { stepper: 'steps' },
          { word: ['Rollback', 'For each step: how do you get back, and what is lost by it? "Switch off the flag, nothing is lost" is a good answer. "We cannot go back after step 3" is also allowed, but then everybody must know it.'] },
          { think: { q: 'How do you notice that you have to go back?', a: 'Write it down beforehand: "If more than 1 percent of the orders fail, we switch back." Then nobody has to argue under stress.' } }
        ]
      },
      {
        title: 'Talk first, then decide',
        body: [
          'Do not send the document to forty people with "comments welcome". Then nobody feels responsible.',
          { ordered: ['Show the draft **individually** to the two or three people who will probably be against it.', 'Listen, and change something.', 'Ask three people **by name**, each for one part, until a certain day.', 'Answer every comment: changed, not changed because …, or open.', 'In the meeting only what is still open.'] },
          { word: ['Decider', 'At the top of the document stands **one** name. Not everybody has to agree, but everybody should have been heard.'] },
          { word: ['ADR', 'Afterwards write one page: what was decided, what was not chosen, and why. In two years somebody will ask exactly this.'] },
          { think: { q: 'A colleague is still against it at the end. What do you do?', a: 'Write down their best argument, so that the decider sees it. Then a decision is made. And afterwards everybody works in the same direction, including the one who was against it.' } }
        ]
      },
      {
        title: 'Deal with objections',
        body: [
          'Forty comments have come. Do not simply work from top to bottom. Sort them first:',
          { table: { title: 'Four kinds of comments', head: ['Kind', 'Example', 'What you do'], rows: [
            ['a mistake', '"The table has no such column."', 'correct it, say thank you'],
            ['a gap', '"What happens if the address is down?"', 'add it. Often this is the most valuable comment.'],
            ['another taste', '"I would call it differently."', 'decide quickly, one word is enough'],
            ['another goal', '"We should replace the whole thing."', '**do not answer in writing.** Talk.']
          ] } },
          'The last kind is the one on which documents fail. Behind it there is no question about your plan, but another wish. In a comment this becomes endless. In a conversation of fifteen minutes it often turns out: they are afraid that their own project comes later because of yours.',
          'And what if two deciders want different things? Then you do not need a better argument. You need **one** decider. Ask openly: "Who of you decides this?" Put the name at the top of the document.',
          { think: { q: 'A comment is right and makes your plan look silly. What do you write?', a: '"You are right, I had overlooked this. I have changed option 1, the price goes up by a week." Whoever corrects themselves openly is believed with the next number.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How long?', body: [
        'Two pages for the decision. Everything that only the builders need goes into an appendix: diagrams, table structures, addresses.'
      ] },
      { title: 'When it is urgent', body: [
        'Then half a page: problem, two options, proposal, way back. Better short and today than complete next week.'
      ] },
      { title: 'Written with an AI', body: [
        'It can help with finding missing objections and shortening. But the numbers and the reasons must come from you, because you have to defend them.'
      ] },
      { title: 'Look again after three months', body: [
        'Did the number improve? One line in the record is enough. This shows whether your estimates are right, and hardly anybody does it.'
      ] }
    ],
    walk: [
      'A complete example on one page. It is invented:',
      { code: { label: 'design doc', lang: 'text', src: "ONE ADDRESS FOR THE PRODUCT PAGE\nAuthor: Asha            Decides: Meena, on 20 January\nAsked:  Ravi (server), Tom (app)      Comments until: 16 January, noon\n\nIN SHORT\n  The product page makes 14 requests and takes 6 seconds on a phone.\n  I propose one new address that delivers everything. Two weeks of work.\n\nWHY NOW\n  In March the app starts in two countries with slower networks.\n\nGOALS\n  Usable in 3 seconds on an average phone, measured with real visitors.\n\nNOT GOALS\n  The search page stays as it is.\n  Old apps keep the old addresses until December.\n\nOPTIONS\n  0  Do nothing        no work            complaints in March\n  1  One new address   small, two weeks   each page needs its own\n  2  GraphQL for all   helps every page   three months, new knowledge\n\nPROPOSAL\n  Option 1. Weakness: with many pages there will be many addresses.\n  If we get to five, we look at option 2 again.\n\nIN, AND BACK\n  Behind a flag: we ourselves, 5 %, 50 %, all.\n  If more than 1 % of the requests fail: flag off. Nothing is lost.\n\nOPEN\n  How long may the answer be cached?   Ravi, 14 January" } },
      { lines: { title: 'What a reader finds at once', lang: 'text', rows: [
        ['Decides: Meena, on 20 January', 'There will be an end.'],
        ['IN SHORT', 'Whoever has only one minute reads this.'],
        ['Weakness: …', 'The author is honest, so one believes the rest too.'],
        ['OPEN … Ravi, 14 January', 'Each open question has a name and a day.']
      ] } },
      'And the record afterwards:',
      { code: { label: 'decision record', lang: 'text', src: "DECISION 12: one address for the product page          Status: accepted, 20 January\nContext:     14 requests, 6 seconds on a phone\nDecision:    one new address, delivered by the server team\nNot chosen:  GraphQL for all pages (three months), do nothing\nFollows:     + faster page   - one more address to look after\nLook again:  20 April, with the measured times" } }
    ],
    mistakes: [
      { wrong: 'Beginning with the solution.', right: 'Problem, number, why now.' },
      { wrong: 'Twelve pages, to be on the safe side.', right: 'Two pages for the decision, the rest in the appendix.' },
      { wrong: 'The other options are obviously silly.', right: 'Describe each as its supporter would.' },
      { wrong: 'Sending it to forty people: "comments welcome".', right: 'Three people by name, for one part each, until a day.' },
      { wrong: 'Waiting until everybody agrees.', right: 'Everybody is heard, one person decides.' }
    ],
    say: [
      'I write a design doc when there is something to decide: when it is hard to undo, when several teams are affected, or when I am not sure. Otherwise a pull request is enough.',
      'I begin with the problem and a number. Then come goals, non-goals, two or three real options including "do nothing", my proposal with its weakness, and the way back.',
      'Before the meeting I talk individually to the people who will probably be against it. One person decides on a fixed day. Then I write a one-page record, and after three months I look at the number again.'
    ],
    follow: [
      ['Tell me about a document that was not approved.', 'Say what you had overlooked, and what you changed. For example: "The server team would have had the most work, and I had asked them last. Now I ask those who have the work first."'],
      ['A very senior person is against it and gives no reason. What do you do?', 'Ask alone: "What would have to be true for you to be able to live with it?" There is often an old experience behind it, and it belongs in the document.'],
      ['How do you prevent everybody adding something?', 'With the non-goals. And one person writes the text. Suggestions are welcome, but not all of them are taken.'],
      ['Does a small team need this too?', 'Rarely. But the one-page record is also worth it for three people, because everybody forgets the reasons.'],
      ['How detailed do you write?', 'So that a colleague could build it without asking me every hour, but without names of functions. Each sentence has to be one that somebody could contradict.'],
      ['What do you do if the comments go round in circles?', 'Usually somebody has another goal. I talk to them directly, write the result into the document, and if needed ask who decides.']
    ],
    quiz: [
      ['What is the purpose of a design doc?', 'A decision.'],
      ['Name one reason to write one.', 'Hard to undo, several teams, or unclear.'],
      ['What does one begin with?', 'With the problem and a number.'],
      ['Which option always belongs to it?', 'Do nothing.'],
      ['Which part is forgotten the most?', 'The non-goals.'],
      ['How many people decide?', 'One.'],
      ['What does the document contain that no code shows?', 'What was rejected, and why.']
    ],
    takeaways: [
      'Only if there is something to decide.',
      'Problem before solution.',
      'Write down what you do not do.',
      'Name your own weakness.',
      'Talk beforehand, one person decides.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 130', title: 'From the problem to the decision',
        desc: 'Problem, draft, talks, decision, record. From the talks an arrow goes back to the draft.',
        caption: 'The way back from the talks to the draft is normal and good.',
        svg: `${['Problem', 'Draft', 'Talks', 'Decision'].map((n, i) => B(4 + i * 93, 50, 72, 46, ['f-red', 'f-yellow', 'f-blue', 'f-green'][i], n) + (i < 3 ? A('M' + (76 + i * 93) + ' 73 H' + (94 + i * 93)) : '')).join('')}${A('M224 50 C 200 14, 156 14, 134 46')}${T(180, 16, 'change', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'steps', viewBox: '0 0 360 140', title: 'In small steps',
        desc: 'First the own team, then 5 percent, 50 percent, all. After each step one can go back.',
        svg: frames([[0, 'Only you yourselves. If something is broken, no customer notices it.'], [1, '5 percent. Now you see real phones and real networks.'], [2, '50 percent. Compare both halves.'], [3, 'All. Only now is the old way deleted.']].map(([k, t]) => [t, `${['we', '5 %', '50 %', 'all'].map((n, i) => B(6 + i * 90, 24, 78, 46, i === k ? 'f-yellow' : i < k ? 'f-green' : 'f-grey', n)).join('')}${k ? A('M' + (45 + k * 90) + ' 76 C ' + (30 + k * 90) + ' 104, ' + (-20 + k * 90) + ' 104, ' + (-41 + k * 90) + ' 78') + T(k * 90, 118, 'back: possible', 'd-dim d-small d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Do you need a document?',
        intro: 'Answer three questions.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="nd"> hard to undo</label><label><input type="checkbox" class="nd"> several teams affected</label><label><input type="checkbox" class="nd"> I am not sure about the way</label></div><div class="demo-stage"><b class="nd-o"></b></div><p class="demo-readout nd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [...root.querySelectorAll('.nd')];
          function draw() { const [a, b, c] = I.map(i => i.checked), n = a + b + c; G.put($('.nd-o'), !n ? 'No. Make a pull request.' : n === 1 && c ? 'Half a page, or a conversation.' : n === 3 ? 'Yes, and talk to people early.' : 'Yes, one or two pages.'); G.put($('.nd-r'), !n ? 'It can be undone quickly and only concerns you.' : a ? 'You cannot simply go back later. So think first.' : b ? 'The others should not find out only afterwards.' : 'Writing it down already helps you to think.'); }
          for (const i of I) i.addEventListener('change', draw); draw();
        },
        read: 'Most changes need none. That is fine.'
      },
      {
        title: 'Better or worse?',
        intro: 'Which sentence belongs in a good document?',
        markup: `<div class="demo-stage"><b class="bw-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Good</button><button type="button" data-a="0">Better not like this</button><button type="button" class="bw-n">Next</button></div><p class="demo-readout bw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"We should finally use a modern framework."', 0, 'Which problem does it solve? "Modern" is no reason.'], ['"The page takes 6 seconds on a phone. The goal is 3."', 1, 'Problem and goal, both can be checked.'], ['"The weakness of my proposal is that it needs one more server."', 1, 'Whoever names it themselves is believed.'], ['"Option 2 is nonsense."', 0, 'Describe it as a supporter would, then its price.'], ['"The payment page is not part of this. We look at it in May."', 1, 'A useful non-goal.'], ['"All 40 colleagues are invited to comment."', 0, 'Then nobody feels responsible. Ask three by name.']]; let at = 0;
          function draw() { G.put($('.bw-q'), Q[at][0]); G.put($('.bw-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.bw-r'), (+b.dataset.a === a ? 'Right. ' : 'I see it differently. ') + w); });
          $('.bw-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Go through your last document with the same eyes.'
      }
    ],
    prereqs: [['client-feature-flags-no-flicker', 'switches, so that a plan can go back']],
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
    portal: { good: ['Write one only for a real decision: hard to undo, several teams, or unclear. Head: author, decider, date. Then problem with a number and why now, checkable goals, **non-goals**, 2 to 3 options incl. "do nothing", proposal with its own flaw, rollout and way back, open questions with names.', 'Show the draft 1:1 to the likely doubters and change it; ask reviewers by name, per part, with a deadline; every comment gets "changed", "not changed because" or "open, owner". One person decides; keep a one-page record, supersede it instead of editing, check the number after 3 months.'], code: { lang: 'text', tags: ['staff', 'communication'], src: 'TITLE\nAuthor:            Decides: <one name>, on <day>\nAsked by name: <who, for which part>   Comments until: <day, time>\n\nIN SHORT        problem, proposal, cost (4 lines)\nWHY NOW         one number, and what happens if we wait\nGOALS           1 to 3 sentences that can be checked afterwards\nNOT GOALS       reasonable things that we leave out on purpose\nPROPOSAL        half a page, details in the appendix\nOPTIONS         0. do nothing   1. ...   2. ... (each: best reason, price)\nRISKS           what could go wrong, and how we would see it\nIN, AND BACK    steps, who gets it first, how to undo it, what is lost\nOPEN QUESTIONS  question, name, day\n\nAFTERWARDS: record = status, context, decision, not chosen, what follows (+ and -), day of the second look' } },
  });
})();
