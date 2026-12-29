(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('migration', {
    schema: 3,
    id: 'migration',
    track: 'staff',
    order: 6,
    level: 'Hard',
    title: 'How would you lead a large migration?',
    concepts: ['staff', 'architecture', 'migration', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain how to move a large, running application to something new, without a standstill, and how to really bring it to an end.',
    ask: ['What hurts today, in numbers?', 'What exactly counts as "finished"?', 'How many pages or places are there, and which are still used?', 'How do we get back if it goes wrong?'],
    plain: 'A shop with 60 pages runs on an old framework. Plan A: rebuild everything for a year, and switch over on one Sunday. On Monday nothing works, and nobody can go back. Plan B: page by page. After eight months 45 are finished, then there are more urgent things. Three years later both systems still run, and each change has to be built twice. Both plans have failed. How do you do it right?',
    start: {
      know: 'You know how to win other teams over, and how to give an honest estimate.',
      need: 'Two rules. First: move in small steps, each of which can be **taken back** at once. Second: the gain comes only at the very end, when the old thing has been **deleted**. In between, everything is dearer than before. So anyone who stops at 80 percent has only paid.'
    },
    words: [
      ['Migration', 'Moving a running system to something new.'], ['Big bang', 'Everything at once, on one day.'], ['Strangler fig', 'The new grows around the old, until this is no longer needed.'], ['Baseline', 'The number before you begin.'], ['Inventory', 'A list of everything there is.'], ['Running alongside', 'Both calculate, and the answers are compared.'], ['Switch', 'A setting decides who gets the new one.'], ['Rollback', 'Going back to the old one.'], ['The rest', 'The last, difficult fifth.']
    ],
    big: [
      { figure: 'cost' },
      { ordered: ['Why, and when is it over?', 'Count, and throw away.', 'One page all the way.', 'Let both run alongside.', 'Switch over step by step.', 'The rest, and deleting.'] }
    ],
    lesson: [
      {
        title: 'Why, and when is it over?',
        body: [
          { word: ['Migration', '"The framework is old" is no reason. What **hurts**? "A small text change takes three days until it is live." Now everybody understands it.'] },
          { word: ['Baseline', 'Write down the number today: three days. At the end you measure it again. Otherwise nobody can say whether it was worth it, not even you.'] },
          'And define the end: not "most pages have been moved", but "**the old code has been deleted**, the old servers are off".',
          { play: { id: 'why', title: 'Try it: is it worth it at all?', js: "const costPerWeek = 5;                                        // person-days that the old thing costs each week\nconst work = 260, extraWhileMoving = 3;                        // person-days, and extra per week for two systems\nfor (const weeks of [20, 40, 80]) {\n  const price = work + weeks * extraWhileMoving;\n  console.log('move takes', weeks, 'weeks: price', price, 'days, back after', Math.round(price / costPerWeek), 'more weeks');\n}\nconsole.log('stopped at 80 %: price', Math.round(work * 0.8 + 40 * extraWhileMoving), 'days, gain: 0, and two systems for ever');", task: 'What does a move cost that takes twice as long? Where does the difference come from?' } },
          { think: { q: 'When should you advise **against** a migration?', a: 'If hardly anything is changed there any more. An old system that nobody touches costs little. Leave it alone and secure it.' } }
        ]
      },
      {
        title: 'Count, and throw away',
        body: [
          { word: ['Inventory', 'Make a list of all pages: how often used, how difficult, who knows about it. Look at the real numbers of the last three months, not at the menu.'] },
          { play: { id: 'inventory', title: 'Try it: what need not be moved at all?', js: "const pages = [\n  { path: '/product', visits: 90000, hard: 2 }, { path: '/basket', visits: 40000, hard: 5 }, { path: '/help', visits: 30000, hard: 1 },\n  { path: '/summer-2019', visits: 0, hard: 1 }, { path: '/fax-order', visits: 3, hard: 4 }, { path: '/compare', visits: 60, hard: 5 },\n];\nconst plan = p => p.visits < 10 ? 'delete' : p.visits < 100 ? 'ask whether anybody needs it' : 'move';\nfor (const p of pages) console.log(p.path.padEnd(13), String(p.visits).padStart(6), plan(p));\nconsole.log('to move:', pages.filter(p => plan(p) === 'move').length, 'of', pages.length);", task: '`/fax-order` has three visits. Before you delete it: whom do you ask?' } },
          'Often a quarter to a third drops out here. This is the cheapest progress of the whole project, and you have it in the first week.',
          { think: { q: 'A page has no visits, and yet someone says it is important. How do you find out?', a: 'Switch it off for two weeks, with a note "Do you need this? Write to us", and with the code still there. If nobody writes, delete it.' } }
        ]
      },
      {
        title: 'Who pays, and with what?',
        body: [
          'A migration rarely fails because of the technology. It fails because after four months nobody wants to give people for it any more. So calculate at the beginning what it costs **per page**, and check it with the first one:',
          { play: { id: 'cost', title: 'Try it: what does it cost altogether?', task: 'The first page took 9 days and not 5. What does the whole cost then?', js: "const pages = [                                 // after throwing away\n  { kind: 'simple', count: 40, days: 0.5 },\n  { kind: 'normal', count: 15, days: 3 },\n  { kind: 'hard',   count: 4,  days: 12 },\n];\nconst work = pages.reduce((sum, p) => sum + p.count * p.days, 0);\nconst foundation = 25;                          // sign-in, menu, measuring, pipeline: only once\nconst twoSystems = 0.15;                        // everything new has to fit both\nconst people = 3, daysPerMonth = 14;            // days that really remain for it\nconst total = (work + foundation) * (1 + twoSystems);\nconsole.log('pages:', work, 'days, foundation:', foundation, 'days');\nconsole.log('altogether about', Math.round(total), 'days =', (total / (people * daysPerMonth)).toFixed(1), 'months with', people, 'people');\nfor (const p of pages) console.log(p.kind.padEnd(7), Math.round(p.count * p.days / work * 100) + ' % of the work');" } },
          'Look at the last lines: four hard pages cost more than forty simple ones. If you begin with the simple ones, after two months 40 of 59 pages are finished. It looks like 68 percent, and it is a fifth of the work.',
          'So report **days** and not pages. Say from the beginning: "68 percent of the pages, 18 percent of the work." It sounds worse, but nobody is surprised afterwards.',
          'And agree on what the business gets in between. "In a year everything will be better" is no answer. "After the first month the offer pages open twice as fast" is one. So choose the order such that every few weeks something useful is finished.',
          { think: { q: 'Three people for a year, or everybody for three months?', a: 'Mostly the small group that stays. They know the difficult places. But the owners of each page have to look over it, otherwise nobody knows the new code afterwards.' } }
        ]
      },
      {
        title: 'One page all the way',
        body: [
          { word: ['Big bang', 'Rebuilding everything and switching over on one day fails so often because you learn everything too late, and all of it at the same time.'] },
          { word: ['Strangler fig', 'The better picture is a plant that grows around an old tree until this is no longer needed. Technically: a door in front of everything decides for each address whether the old or the new system answers.'] },
          { stepper: 'grow' },
          { play: { id: 'door', title: 'Try it: the door', js: "const moved = ['/help', '/product'];\nconst door = path => moved.some(m => path === m || path.startsWith(m + '/')) ? 'NEW' : 'old';\nfor (const p of ['/help', '/product/7', '/products', '/basket']) console.log(p.padEnd(12), door(p));", task: 'Why does `/products` still go to the old one? What would a simple `startsWith(\"/product\")` do?' } },
          'Which page first? **Look** at the hardest one first, for two days, so that you know whether the new way can do it at all. But **move** one with many visitors and little risk first, such as the help page. All the way: live, for 100 percent, old one deleted.',
          { think: { q: 'Why not begin with a page that hardly anybody visits? That would be the safest.', a: 'Because then you learn nothing. Mistakes only show with many different visitors. With the help page little happens, and yet you see them.' } }
        ]
      },
      {
        title: 'Let both run alongside',
        body: [
          'The old basket calculates discounts in a way that nobody can explain any more. Does the new one calculate the same?',
          { word: ['Running alongside', 'For a while ask **both**. People get the answer of the old one. You only write down where they differ:'] },
          { play: { id: 'shadow', title: 'Try it: compare without risk', js: "const oldTotal = b => { let t = b.price * b.n; if (b.n >= 10) t *= 0.9; if (t > 1000) t -= 50; return Math.floor(t); };\nconst newTotal = b => { let t = b.price * b.n; if (b.n > 10) t *= 0.9; if (t > 1000) t -= 50; return Math.floor(t); };\nconst baskets = [{ price: 20, n: 2 }, { price: 90, n: 10 }, { price: 200, n: 6 }, { price: 15, n: 12 }];\nlet same = 0;\nfor (const b of baskets) {\n  const right = oldTotal(b), other = newTotal(b);           // the person always gets `right`\n  if (right === other) same++; else console.log('DIFFERENT', JSON.stringify(b), 'old', right, 'new', other);\n}\nconsole.log(same + ' of ' + baskets.length + ' the same');", task: 'Find the difference in the code. Would you have noticed it when reading?' } },
          'Important: only with things that **read** or calculate. If both also order, everybody gets two parcels.',
          { think: { q: 'Both differ, and it turns out that the **old** one is wrong. What do you do?', a: 'First copy the mistake, move, and correct it afterwards as a separate step. Otherwise you can no longer tell what comes from the move.' } }
        ]
      },
      {
        title: 'Switch over step by step',
        body: [
          { word: ['Switch', 'A setting says which share of the visitors gets the new page. First colleagues, then 1, 10, 50, 100 percent. Anyone who has the new one keeps it.'] },
          { word: ['Rollback', 'Going back is the same setting. Everybody who is on duty may press it, without asking. **First back, then look for the reason.**'] },
          { play: { id: 'steps', title: 'Try it: who gets the new one?', js: "function share(id) { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) % 100; }\nconst people = Array.from({ length: 2000 }, (_, i) => 'v' + i);\nfor (const percent of [1, 10, 50, 0]) console.log(String(percent).padStart(3) + ' %:', people.filter(p => share(p) < percent).length, 'of 2000 get the new page');", task: 'Between 50 and 0 a mistake was noticed. How long did going back take?' } },
          'Practise it: switch back once deliberately, on an ordinary Tuesday. A way back that nobody has ever tried is a hope.',
          'And change only **one** thing. No new design along with it, "since we are at it anyway". Otherwise you never know what a change in the numbers comes from.',
          { demo: 0 },
          { think: { q: 'The new page has the same errors, but 5 percent fewer purchases. What do you do?', a: 'Back. Then look: is it slower, is a payment method missing, is a button further down? A move has to be **at least** as good as before.' } }
        ]
      },
      {
        title: 'What breaks at the border?',
        body: [
          'For months a visitor walks back and forth between old and new. They do not know this, and they must not notice it. These things break most often:',
          { table: { title: 'Five things at the border', head: ['What', 'How it shows', 'What you do beforehand'], rows: [
            ['sign-in', 'suddenly signed out', 'both read the same cookie'],
            ['basket', 'empty after changing the page', 'one place for the data, never two copies'],
            ['address', 'old links lead nowhere', 'keep addresses, or forward with a 301'],
            ['measuring', 'numbers jump on the day of switching over', 'both send the same names. Measure two weeks before with both.'],
            ['look', 'the menu jumps by 4 pixels', 'compare pictures of both pages automatically']
          ] } },
          'The line "measuring" is the treacherous one. If the new page counts visitors differently, then on the day of switching over it looks as if 10 percent had disappeared. Everybody gets a fright, and you switch back for nothing. So first let the measurement run along on both sides and compare the numbers.',
          { think: { q: 'Why is one shared cookie better than signing people in twice in the background?', a: 'Two sign-ins run out at different times and have two ways of signing out. Someone signs out in the new part and is still signed in in the old one. This is a security hole.' } }
        ]
      },
      {
        title: 'The rest, and deleting',
        body: [
          { word: ['The rest', 'After eight months 80 percent are finished. Everybody is tired, the interesting part is over, and what is left are the difficult pages that nobody wanted. This is **the most dangerous moment**.'] },
          'Because now two systems run. Two pipelines, two kinds of knowledge, each change twice. That is dearer than before the beginning!',
          { ordered: ['Plan the time for the last fifth **from the beginning**: often a third of the whole.', 'A brake: nothing new in the old system.', 'A visible list: "nine pages left", with a name beside each.', 'A date on which the old servers are switched off.', 'And then delete. Do not leave it there "to be on the safe side".'] },
          { play: { id: 'rest', title: 'Try it: how long will it take?', js: "let left = 60, month = 0;\nconst speed = m => m < 3 ? 5 : m < 9 ? 7 : 2.5;                // slow start, quick middle, hard end\nwhile (left > 0) {\n  left = Math.max(0, left - speed(month)); month++;\n  if ([3, 6, 9].includes(month) || left === 0) console.log('month', month + ':', Math.ceil(left), 'left', '#'.repeat(Math.ceil(left / 2)));\n}", task: 'After nine months it looks as if it were nearly finished. How much time is really still missing?' } },
          'Celebrate when it has been deleted, and not at 80 percent. And then measure the number from the beginning: three days? Now it is 20 minutes.',
          { demo: 1 },
          { think: { q: 'Management wants to take people away at 85 percent: "It works, after all." What do you say?', a: '"At the moment we pay for two systems. With two more people for ten weeks, one of them disappears. If we stop now, we pay for both, and for ever."' } }
        ]
      }
    ],
    deeper: [
      { title: 'Taking over a stuck move', body: [
        'First count what is left, and ask why it stopped. Then decide honestly: finish it, or go **back** to the old one. Both are better than staying in the middle.'
      ] },
      { title: 'And new functions in the meantime?', body: [
        'They go on. But only in the new system. If the page has not been moved yet, this is a good reason to move it next.'
      ] },
      { title: 'Data', body: [
        'With data the order is: write to both, copy the old ones over, compare, read from the new one, stop writing to the old one. Each step can be taken back by itself.'
      ] },
      { title: 'Tools', body: [
        'A codemod does the simple 70 percent of the places. Stop there. The remaining cases are quicker by hand than by an ever cleverer program.'
      ] }
    ],
    walk: [
      'An answer in the interview, as a whole. It is (invented):',
      { table: { title: 'An example (invented)', head: ['Part', 'Sentence'], rows: [
        ['Why', '"A text change took three days. That was our number."'],
        ['End', '"Finished meant: the old servers are off."'],
        ['Count', '"There were 60 pages. 17 had no visitors, and we deleted them."'],
        ['First', '"We looked at the basket for two days, but moved the help page first."'],
        ['Safely', '"For the basket, both ran alongside for two weeks. We found four differences in discounts."'],
        ['Problem', '"At month nine we got stuck at nine pages. I showed what two systems cost each week, and got ten more weeks."'],
        ['Result', '"After 14 months the old one was off. A text change now takes 20 minutes."'],
        ['Learned', '"I would plan the last fifth from the beginning."']
      ] } },
      'And running alongside, as a function:',
      { code: { label: 'alongside.js', lang: 'js', src: "// asks both. People get the old answer at once. Only for calls that change nothing!\nexport function alongside(oldWay, newWay, report, { share = 1, same = isSame } = {}) {\n  return async (...args) => {\n    const right = await oldWay(...args);\n    if (Math.random() < share) {\n      Promise.resolve()\n        .then(() => newWay(...args))\n        .then(other => { if (!same(right, other)) report({ args, right, other }); })\n        .catch(error => report({ args, right, error: error.message }));      // the new one may fail, nobody notices\n    }\n    return right;\n  };\n}\n\nexport const isSame = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));\n\nfunction sorted(v) {                                                         // the order of the fields does not matter\n  if (Array.isArray(v)) return v.map(sorted);\n  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])]));\n  return v;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['no await in front of the second', 'Nobody waits for the new one.'],
        ['share', 'With many visitors, 5 percent are enough.'],
        ['.catch(…)', 'A mistake in the new one must not harm anybody.']
      ] } }
    ],
    mistakes: [
      { wrong: '"The framework is old" as a reason.', right: 'A number that hurts today.' },
      { wrong: 'Moving all 60 pages.', right: 'Count first, and delete what nobody needs.' },
      { wrong: 'Everything at once on one Sunday.', right: 'Page by page, with a way back.' },
      { wrong: 'A new design along with it.', right: 'One thing after the other.' },
      { wrong: 'Leaving the old code there to be on the safe side.', right: 'It is finished only when it has been deleted.' }
    ],
    say: [
      'I begin with a number and with the end. Why are we doing this, measured by something that hurts today? And finished means that the old code has been deleted.',
      'Then I count. Part of it is mostly no longer used and can go. I look at the hardest page first, but move one with many visitors and little risk first, all the way.',
      'For each page both ways run alongside for a while, and I compare. Then colleagues, 1, 10, 50, 100 percent. Going back is a setting that everybody on duty may press.',
      'I change only one thing at a time. And I plan the last fifth from the beginning, because that is where moves get stuck. While two systems run, everything is dearer. The gain comes with deleting.'
    ],
    follow: [
      ['When would a big bang be right after all?', 'With something small that one can switch over in an evening and back again. Or if both cannot run side by side at all. Then practise it several times beforehand.'],
      ['How do you keep the team going for a year?', 'With visible steps: each deleted page is a small celebration. And by letting people change over: nobody should only move pages for twelve months.'],
      ['How do you explain it to management?', 'With their number: "A change takes three days today, afterwards 20 minutes." And with the cost of stopping in the middle, before it comes to that.'],
      ['Which numbers do you watch while moving?', 'For each page: errors, speed, and what people do there, for example purchases. For the whole: pages left, and the weekly cost of two systems.'],
      ['How do you estimate a migration?', 'Sort the pages into simple, normal and hard, do one to the end, then calculate. Plus the foundation, plus a share for two systems at the same time. I report days and not pages.'],
      ['What breaks typically between old and new?', 'Sign-in, shared data such as the basket, addresses, and the measurement. Those I settle before the first page moves.']
    ],
    quiz: [
      ['When is a migration finished?', 'When the old code has been deleted.'],
      ['What do you do before moving?', 'Count, and delete what nobody uses.'],
      ['Which page do you move first?', 'One with many visitors and little risk.'],
      ['What happens when running alongside?', 'Both calculate, people get the old answer, and differences are written down.'],
      ['What do you do first after a mistake?', 'Switch back. Then look for the reason.'],
      ['Why is 80 percent the most dangerous moment?', 'Two systems run, and the interest is gone.'],
      ['40 of 59 pages are finished. Is the project two thirds finished?', 'Not necessarily. The hard pages often cost more than all the simple ones together. Count days and not pages.']
    ],
    takeaways: [
      'A number, and a clear end.',
      'What nobody needs is not moved.',
      'Small steps with a way back.',
      'One thing at a time.',
      'The gain comes with deleting.'
    ],
    figures: [
      {
        id: 'cost', viewBox: '0 0 360 180', title: 'What it costs each week',
        desc: 'Before level, during higher, after low; stop stays high.',
        caption: 'In the middle everything is dearer than before. Anyone who stops there keeps the dashed line for ever.',
        svg: `<path class="d-line" d="M30 150 H350"/><path class="f-red" d="M30 96 H100 L130 50 H230 L270 124 H350 V150 H30 Z"/>${T(64, 88, 'before', 'd-dim d-small d-mid')}${T(180, 42, 'two systems', 'd-bold d-mid')}${T(312, 116, 'after', 'd-dim d-small d-mid')}<path class="d-line d-dash" d="M230 50 H350"/>${T(302, 42, 'stopped', 'd-dim d-small d-mid')}${T(66, 170, 'begin', 'd-dim d-small d-mid')}${T(270, 170, 'deleted', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'grow', viewBox: '0 0 360 130', title: 'The new grows around the old',
        desc: '0, 2, 6, 9 of 10 new, then old removed.',
        svg: frames([[0, 'At the beginning the old system answers everything. In front of it there is now a door.'], [2, 'The first pages go to the new one. Visitors notice nothing.'], [6, 'More and more. Each page can go back by itself.'], [9, 'One page is left. Both systems have to run just for it.'], [10, 'Deleted. Only now does it become cheaper.']].map(([n, t]) => [t, Array.from({ length: 10 }, (_, i) => `<rect class="${i < n ? 'f-green' : 'f-grey'}" x="${10 + i * 34.5}" y="24" width="29" height="48" rx="5"/>`).join('') + T(180, 108, n === 10 ? 'old one is gone' : n + ' of 10 are new', 'd-bold d-mid')]))
      }
    ],
    demos: [
      {
        title: 'Three plans',
        intro: 'Each week the old system costs 5 days. The move is 200 days of work.',
        markup: `<div class="demo-controls"><label>Plan <select class="mp-p"><option value="0">leave everything as it is</option><option value="1">move, and stop at 80 %</option><option value="2">move, and delete the old one</option></select></label><label>Look after, in weeks <input type="range" class="mp-w" min="10" max="200" step="10" value="60"></label></div><div class="demo-stage"><b class="mp-o"></b></div><p class="demo-readout mp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const cost = (p, w) => { if (p === 0) return w * 5; const m = 40, d = Math.min(w, m); let c = d * (5 + 3) + Math.min(1, w / m) * (p === 1 ? 160 : 200); if (w > m) c += (w - m) * (p === 1 ? 8 : 1); return c; };
          function draw() { const p = +$('.mp-p').value, w = +$('.mp-w').value, all = [0, 1, 2].map(x => Math.round(cost(x, w))), best = all.indexOf(Math.min(...all)); G.put($('.mp-o'), all[p] + ' days in all after ' + w + ' weeks'); G.put($('.mp-r'), 'Leave: ' + all[0] + ', stop at 80 %: ' + all[1] + ', to the end: ' + all[2] + '. Cheapest: ' + ['leaving it', 'stopping', 'to the end'][best] + '.'); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Stopping in the middle is never the cheapest, no matter where you look.'
      },
      {
        title: 'What next?',
        intro: 'You lead the move. Choose the better step.',
        markup: `<div class="demo-stage"><p><b class="wx-q"></b></p></div><div class="demo-controls"><button type="button" class="wx-a" data-i="0"></button><button type="button" class="wx-a" data-i="1"></button><button type="button" class="wx-n">Next</button></div><p class="demo-readout wx-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['10 percent have the new page. Errors rise.', ['Switch back, then look.', 'Look for the reason first.'], 0, 'Looking can take hours. Switching takes seconds.'], ['The design team wants a new look along with it.', ['Good opportunity, both together.', 'First move, then the design.'], 1, 'Otherwise you do not know what changed the numbers.'], ['The new one calculates one case differently, and more correctly.', ['Copy the old mistake first, repair it later.', 'Leave the better one in.'], 0, 'One thing after the other. Then the comparison stays meaningful.'], ['All pages have been moved. The old code is still there.', ['Leave it for a year, for safety.', 'Delete it. It is in Git.'], 1, 'As long as it is there, it has to be maintained.']]; let at = 0;
          const draw = () => { G.put($('.wx-q'), Q[at][0]); root.querySelectorAll('.wx-a').forEach((b, i) => { b.textContent = Q[at][1][i]; }); G.put($('.wx-r'), 'Situation ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('.wx-a')) b.addEventListener('click', () => { const [, , a, w] = Q[at]; G.put($('.wx-r'), (+b.dataset.i === a ? 'Yes. ' : 'Better the other one. ') + w); });
          $('.wx-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Each time it is about the same thing: stay able to go back, and stay able to compare.'
      }
    ],
    prereqs: [],
    related: ['migrate-monolith-to-mfe', 'staff-influence-without-authority', 'staff-estimating-roadmapping', 'mfe-independent-deploys-canaries', 'staff-tech-debt-business'],
    staff: [
      'Calculate not moving as well, over the years it still has to live.',
      'One line per month, always the same: pages left, number, next.',
      'Move pages and data separately. Data have no way back.',
      'Write down what nobody had known. The next move will come.'
    ],
    sources: [
      ['Martin Fowler: Strangler fig application', 'https://martinfowler.com/bliki/StranglerFigApplication.html'],
      ['Will Larson: Migrations', 'https://lethain.com/migrations/'],
      ['GitHub: Scientist, measure twice, cut once', 'https://github.blog/developer-skills/application-development/scientist/'],
      ['GitHub: the Scientist library', 'https://github.com/github/scientist'],
      ['Martin Fowler: Patterns of legacy displacement', 'https://martinfowler.com/articles/patterns-legacy-displacement/'],
      ['Martin Fowler: Feature toggles', 'https://martinfowler.com/articles/feature-toggles.html'],
      ['Martin Fowler: Parallel change', 'https://martinfowler.com/bliki/ParallelChange.html']
    ],
    portal: {
      good: ['Name **one number** that hurts today, and define finished as: the old code has been **deleted**. First an inventory (unused pages go). Look at the hardest page first, but move one with many visitors and little risk first, all the way to 100 percent. While two systems run, everything is dearer, so stopping at 80 percent is the worst result.', 'For each page: let both run **alongside** (people get the old answer, differences are written down, only for calls that change nothing), then colleagues, 1, 10, 50, 100 percent. Going back is a setting, first back and then look for the reason. **One thing at a time**, no new design along with it. The time for the last fifth is in the plan from the first day.'],
      code: { lang: 'js', tags: ['staff', 'migration', 'rollout', 'shadow'], src: "// asks both. People get the old answer at once, differences are only written down.\n// Only for calls that change nothing!\nexport function alongside(oldWay, newWay, report) {\n  return async (...args) => {\n    const right = await oldWay(...args);\n    Promise.resolve()\n      .then(() => newWay(...args))                              // nobody waits for this\n      .then(other => { if (!isSame(right, other)) report({ args, right, other }); })\n      .catch(error => report({ args, right, error: error.message }));\n    return right;\n  };\n}\nconst total = alongside(oldTotal, newTotal, saveDifference);" }
    }
  });
})();
