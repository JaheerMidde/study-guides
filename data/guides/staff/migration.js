(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: 64 pages as small squares; g = deleted, n = new, t = under way, the rest old.
  const fr = (gone, neu, way, what, line, c = 'f-blue', k = 'd-dim') => `${Array.from({ length: 64 }, (_, i) => `<rect class="${i >= 64 - gone ? 'f-none d-dash' : i < neu ? 'f-green' : i < neu + way ? 'f-yellow' : 'f-grey'}" x="${14 + (i % 32) * 21.7}" y="${14 + Math.floor(i / 32) * 24}" width="18" height="20" rx="3"/>`).join('')}${T(14, 82, `old ${64 - gone - neu - way}   under way ${way}   new ${neu}   deleted ${gone}`, S)}${B(14, 94, 692, 42, c, [what, R])}${T(360, 162, line, k + ' d-small d-mid')}`;

  registerGuide('migration', {
    schema: 2,
    id: 'migration', track: 'staff', order: 6, level: 'Hard',
    title: 'How would you lead a large migration?',
    concepts: ['staff', 'architecture', 'migration', 'leadership'],
    verified: '2026-12-26',
    goal: 'The Pennyfield insurance company has 64 web pages in an old framework. Correcting a typing mistake takes three days there. Two years ago, somebody had begun to move them. After four months most of it was done, there was cake, and everybody turned to other things. Since then Pennyfield has had **two** systems, and everything takes even longer than before. Now Minerva is to take it on. By the end of this guide you will be able to move something large without anybody noticing it, to go back at any moment, and above all: to finish.',
    question: ['You are to move a large application from an old technology to a new one, while it is running and while the teams go on building. How do you go about it?'],
    ask: [
      'How do you know at the end **that** it was worth it?',
      'Which page do you move first, and which one do you **look at** first?',
      'How do you find out that the new way calculates the same, before anybody depends on it?',
      'Eighty per cent are done. Why is this the **most dangerous** moment?'
    ],
    plain: 'You move house while people are living there and visitors are coming. How do you do that without anybody standing in the rain, and without half of the boxes staying in the old house for ever?',
    expects: [
      'That you can say in a number **why** you are doing it.',
      'That you move in **small pieces**, each with a way back.',
      'That you **compare** old and new before you switch over.',
      'That you change only **one thing** at a time.',
      'That finished means: the old way is **deleted**.'
    ],
    words: [
      ['Migration', 'Moving something that is running from an old technology to a new one.'],
      ['Big bang', 'Rebuilding everything and switching over on one day. Goes wrong most of the time.'],
      ['Strangler fig', 'The new grows around the old, piece by piece, until the old is no longer needed.'],
      ['Baseline', 'The number before the beginning, with which you compare later.'],
      ['Inventory', 'The list of everything there is, with how often it is used.'],
      ['Switch', 'A setting that decides per page: old or new. Without a new version of the program.'],
      ['Way back', 'Being on the old one again within a minute.'],
      ['Running alongside', 'Asking both ways, using the old answer, writing down the differences. Also called shadow run.'],
      ['Two houses', 'The time in which old and new both have to be looked after. The most expensive phase.'],
      ['The rest', 'The last fifth. It has a reason for being last.'],
      ['End of support', 'The day after which nobody repairs security holes any more.']
    ],
    prereqs: [['staff-influence-without-authority', 'how to bring other teams along'], ['staff-estimating-roadmapping', 'how to give an honest date for it'], ['migrate-monolith-to-mfe', 'the same thing with the focus on the architecture']],
    analogy: {
      title: 'moving house while living in it',
      paras: [
        'You are moving, but only three streets away, and you have half a year. You could pack everything on one day. Then in the evening you find that the cooker does not fit, and you sleep between boxes. Or you take one room at a time. First the study, since nobody misses it. In the evening you still cook in the old kitchen. If something does not fit, you carry it back.',
        'That works well up to the cellar. There are the things of which nobody knows what they are. So they stay for the time being. And you go on paying rent for two flats, month after month, because of three boxes and a broken lamp. The move is not over when you live in the new flat. It is over when you have handed in the old key.'
      ]
    },
    figures: [
      {
        id: 'houses', viewBox: '0 0 720 210', title: 'What the care costs per month',
        desc: 'Only the old one: 6 days a month. Both: 9 days a month. Only the new one: 2 days a month. Whoever stops at 80 per cent pays 9 for ever.',
        caption: 'Invented numbers, but the order is always the same: both together are dearer than either one. Whoever stops in the middle has made it worse.',
        svg: `${[['only the old one', 6, 'f-yellow', ''], ['both, stopped at 80 per cent', 9, 'f-red', 'for ever'], ['only the new one', 2, 'f-green', '']].map(([t, n, c, x], i) => `${T(14, 42 + i * 54, t, R)}<rect class="${c}" x="250" y="${20 + i * 54}" width="${n * 40}" height="34" rx="4"/>${T(262 + n * 40, 43 + i * 54, `${n} days`, 'd-bold d-small')}${x ? T(262 + n * 40, 60 + i * 54, x, 'd-bad d-small') : ''}`).join('')}${T(360, 196, 'the profit lies entirely in the last step', 'd-dim d-small d-mid')}`
      },
      {
        id: 'sort', viewBox: '0 0 720 196', title: 'Sorting 64 pages before anything is moved',
        desc: '19 pages that nobody has opened in 90 days: ask, then delete. One page with many visitors and little risk: first. 43 pages after it, from easy to difficult. The payment page: last, but looked at first.',
        caption: 'Nearly a third did not have to be moved at all. This is the cheapest week of the entire project.',
        svg: `${B(14, 20, 190, 70, 'f-none d-dash', ['19 pages', 'd-bold d-small'], ['nobody has been there', S], ['ask, delete', S])}${B(220, 20, 120, 70, 'f-green', ['/contact', 'd-bold d-small'], ['many visitors,', S], ['little risk', S])}${B(356, 20, 200, 70, 'f-blue', ['43 pages', 'd-bold d-small'], ['from easy to difficult', S])}${B(572, 20, 134, 70, 'f-orange', ['/pay', 'd-bold d-small'], ['money and forms', S])}${T(280, 112, 'first', 'd-good d-small d-mid')}${T(639, 112, 'last', 'd-warn d-small d-mid')}${A('M639 122 V150 H280 V122')}${T(460, 170, 'but take a look at it before you begin: does it work at all?', 'd-dim d-small d-mid')}`
      },
      {
        id: 'beside', viewBox: '0 0 720 200', title: 'Running alongside',
        desc: 'A question about the premium goes to the old way. Its answer goes to the customer. At the same time the same question goes to the new way. Its answer goes only to the comparison. Differences are written down. If the new way fails or is slow, nobody notices.',
        caption: 'Only for questions that change nothing. A payment must not be carried out twice.',
        svg: `${B(14, 60, 130, 56, 'f-blue', ['customer', R], ['premium?', S])}${A('M144 76 L216 44')}${A('M144 100 L216 140', ' d-dash')}${B(220, 16, 170, 56, 'f-yellow', ['old way', 'd-bold d-small'], ['£312.40', M])}${B(220, 114, 170, 56, 'f-green', ['new way', 'd-bold d-small'], ['£312.41', M])}${A('M220 30 H79 V56', '-good')}${T(148, 20, 'the customer gets this', 'd-good d-small d-mid')}${B(520, 92, 186, 56, 'f-orange', ['different!', 'd-bold d-small'], ['written down', S])}${A('M390 58 L516 106')}${A('M390 142 L516 126')}`
      },
      {
        id: 'steps', viewBox: '0 0 720 190', title: 'One page is switched over',
        desc: 'Five steps: running alongside until the differences are explained. Colleagues only. 10 per cent. 50 per cent. 100 per cent. From each step an arrow leads back to old, in one minute.',
        caption: 'The same person always gets the same. Whoever is in the 10 per cent is also in the 50 per cent.',
        svg: `${[['alongside', 'nobody sees it'], ['colleagues', '12 people'], ['10 %', 'two days'], ['50 %', 'two days'], ['100 %', 'two weeks']].map(([a, b], i) => `${B(14 + i * 142, 20, 122, 54, i < 1 ? 'f-grey' : 'f-green', [a, 'd-bold d-small'], [b, S])}${i < 4 ? A(`M${136 + i * 142} 47 H${152 + i * 142}`) : ''}${i ? `<path class="d-line d-dash" d="M${75 + i * 142} 74 V120"/>` : ''}`).join('')}${B(156, 120, 550, 40, 'f-yellow', ['back to old: one minute, anybody on duty, without asking', R])}`
      },
      {
        id: 'tail', viewBox: '0 0 720 214', title: 'The last nine pages',
        desc: 'Pages moved over time. After 3 months 20 of 45, after 5 months 36. The last nine take four months. Two years ago people stopped at this bend.',
        caption: 'An invented course, and a typical one. The bend is not a sign that something is going wrong. It is to be expected, and therefore belongs in the plan.',
        svg: `<line class="d-line" x1="50" y1="180" x2="700" y2="180"/><line class="d-line" x1="50" y1="20" x2="50" y2="180"/><path class="d-arrow-good" style="marker-end:none" fill="none" d="M50 180 L120 166 L190 141 L260 113 L330 77 L400 56 L470 46 L540 38 L610 28 L680 24"/><line class="d-line d-dash" x1="400" y1="20" x2="400" y2="180"/>${T(392, 34, 'here, two years ago, there was cake', 'd-bad d-small d-end')}${T(408, 110, 'and from here on it is hard:', S)}${T(408, 128, 'the page nobody understands,', S)}${T(408, 146, 'the partner with the old link', S)}${T(44, 32, '45', S + ' d-end')}${[0, 3, 5, 9].map(m => T(50 + m * 70, 200, m ? `month ${m}` : 'start', S + ' d-mid')).join('')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 176', title: '64 pages, February to November',
      desc: 'Seven frames with 64 small squares. Dashed means deleted, green new, yellow under way, grey old. 1: inventory. 2: first page. 3: look at the hardest. 4: series. 5: an incident. 6: the rest. 7: deleted.',
      svg: `<g class="step-frame" data-caption="Step 1, February: Minerva counts. 64 pages, and 19 of them have not been opened by anybody in 90 days. After asking around, all 19 are deleted. Nobody complains.">${fr(19, 0, 0, '19 pages: asked, waited for two weeks, deleted', 'nearly a third done, without a line of new code', 'f-blue', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2, March: one single page goes the whole way, /contact. Really through the build, the sign-in, the counting, the cache, and back again once for practice. It takes three weeks. The next one takes two days.">${fr(19, 1, 0, '/contact: new, switched back for practice, new again', 'the first one pays for all the others')}</g>
        <g class="step-frame" data-caption="Step 3, also March: Minerva takes a look at the hardest page, /pay. Four days, only to understand it. It turns out that the bank sends people back to an old address. That cannot be changed before September. Good to know now.">${fr(19, 1, 1, '/pay: only looked at. The bank needs until September.', 'found in month 2, not in month 9', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4, from April on: in series. A tool does the monotonous part, the teams move their own pages, and new pages may no longer be built in the old way. Each one runs alongside first, then 10, 50, 100 per cent.">${fr(19, 14, 6, '10, 50, 100 per cent, two to three pages a week', 'boring, and that is how it should be', 'f-blue', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5, June: on the page for claims the photographs from old iPhones are missing. At 10 per cent. Ludovic is on duty, moves the switch back, and only then looks for the reason. 50 seconds.">${fr(19, 20, 4, '/claims: back to old in 50 seconds, then looked for the reason', 'nobody had to be asked', 'f-red', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6, August to October: nine pages left, and each one is a special case. Four weeks had been kept free for this in October. Two pages get a simpler solution than a move: one becomes a PDF, one a telephone number.">${fr(19, 36, 4, 'the last nine: every one a special case', 'here the first attempt had stopped', 'f-orange', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7, 16 November: the old way has not been asked for in 30 days. Minerva deletes the old code, its build and its access rights. A typing mistake now takes two hours, everywhere. Now there is cake.">${fr(19, 45, 0, 'old code deleted, 2 hours instead of 3 days', 'the key has been handed in', 'f-green', 'd-good')}</g>`
    }],
    bigPicture: [
      'Nobody needs a new framework. What people need is that a typing mistake is corrected within two hours. A move that cannot name such a number has no end, since nobody can say when it is reached. So Minerva wrote down the number first, and next to it: "Finished when the old code has been deleted."',
      { figure: 'houses' },
      'This picture explains why finishing matters so much. During the move you look after two systems. That is dearer than either one alone. The entire profit comes only on the day on which the old one is gone. Whoever moves 80 per cent and stops has had the whole cost and gets no profit.'
    ],
    stepsIntro: ['Pennyfield, its people and its months are invented. The four small programs of this guide are real and have six tests: sorting the pages, choosing old or new per person, running alongside, and checking whether the old way may go.'],
    steps: [
      {
        title: 'write down why, and when it is over',
        body: [
          { stepper: 'way' },
          'One number that hurts today and that will be better afterwards. "The code is old" is not one. "Three days for a typing mistake" is. "No security repairs from 31 December" is another, and it even brings its own date.',
          'If you do not find a number, then perhaps do not move. An ugly system that nobody touches costs nothing. It may stay ugly.',
          'And write down the end, as something that one can check: no page, no request in 30 days, code deleted. If "finished" is only decided at the end, it is decided when people are tired.'
        ]
      },
      {
        title: 'count, and throw away',
        body: [
          { figure: 'sort' },
          'Before moving comes clearing out. `inventory` takes the list of pages with their visits from the server log. 19 of 64 had not been opened in 90 days. Ask in the company, wait for two weeks, delete. Watch out for pages that one needs only once a year, such as the tax certificate, and for those that the law requires. They have few visitors and still have to stay.',
          'Then the order. **First** comes a page with many visitors and little risk. Many, so that mistakes show themselves. Little risk, so that they do no harm. The dangerous one, with money and forms, comes last.',
          'But **look at** the most dangerous one first. For four days, without building anything. If there is a reason why it cannot work, you want to know it in the second month and not in the ninth.'
        ]
      },
      {
        title: 'bring one page all the way',
        body: [
          '`/contact` took three weeks, although it has only one form. What took so long was everything around it: the build, the sign-in, the counting of visitors, the cache, the error reports, the texts from the editorial system. Each later page uses this again.',
          '"All the way" means: real customers, 100 per cent, two weeks long. A demonstration on your own computer shows nothing of all this. And practise the way back **once on purpose**, on a quiet Tuesday. A way back that has never been walked does not exist.'
        ]
      },
      {
        title: 'run alongside before you switch over',
        body: [
          { figure: 'beside' },
          'The old system contains rules that nobody has written down. A discount for customers from before 1998. Rounding that is done twice. You do not find these by reading but by comparing.',
          '`compared` asks both. The customer gets the old answer, immediately. The new one is compared in the background, and if it fails or takes too long, only the log hears of it. Begin with one request in a hundred, or else you double the load. GitHub has published a well-known library for this, Scientist.',
          'With each difference, decide: is the new one wrong, or was the old one wrong? Both happen. If the old one was wrong, that is a decision for the business. Somebody has been paying one penny too much for twenty years.',
          { callout: { kind: 'warn', paras: ['This works only for **questions**. If a call changes something, such as paying or sending a letter, running alongside would do it twice. There, compare what **would** be sent, without sending it.'] } }
        ]
      },
      {
        title: 'switch over a little at a time',
        body: [
          { figure: 'steps' },
          '`chooser` decides per page and person. Three properties matter. The same person always gets the same, or else the page changes with each click. Whoever is in the first 10 per cent stays in when it becomes 50. And another page picks other people, so that it is not always the same ones who find the mistakes.',
          'The way back is a setting and not a new version. In June, photographs were missing on the claims page. Ludovic switched back in 50 seconds and looked for the reason **afterwards**. Whoever has to ask first for permission loses the most expensive quarter of an hour.',
          'For this, both ways have to understand the same data. As long as the old one may come back, the new one must not store anything that the old one cannot read.'
        ]
      },
      {
        title: 'change only one thing',
        body: [
          'It is tempting: "If we are touching the page anyway, let us make it beautiful too." Then something is different afterwards, and nobody knows whether it is a mistake or intended. Comparing becomes impossible, the design has to be approved, and three weeks become three months.',
          'So move as it is, even the ugly corner. Write down ideas on a list, and do them afterwards, when it takes two hours instead of three days. The exceptions are things which would not work otherwise, and security holes.',
          'At the same time the teams go on working. New pages are built only in the new way from the first day. And if an old page needs a larger change, its turn comes now: then move it first, and change it afterwards.'
        ]
      },
      {
        title: 'plan for the last nine, and delete',
        body: [
          { figure: 'tail' },
          'The last ones are not last by chance. A page that nobody understands. A partner who has printed the old address in a brochure. A team that no longer exists. Here the curve bends, the interest fades, and a new project is calling. This is where it had stopped two years ago.',
          'Against that, only what one has done **beforehand** helps. Four weeks in October, already in the plan in February. The agreement with Thornton that no other project begins before the deletion. And the freedom to solve the rest differently: not every page has to be moved. One became a PDF.',
          '`mayDelete` says what is still in the way: a page at 95 per cent, a request three days ago, a file that still imports it. If the list is empty, delete everything: code, build, rights, monitoring, documentation. Not "switch off". What is still there gets used again.',
          { table: { title: 'What stops a move, and what helps', head: ['When', 'What happens', 'What helps'], rows: [
            ['Month 1', 'Nobody knows why', 'One number that hurts'],
            ['Month 2', 'The hardest page cannot be moved', 'Look at it first'],
            ['Month 3', '"And a new design as well"', 'One thing at a time, a list for later'],
            ['Month 4', 'New pages in the old way', 'Forbid new ones from the first day'],
            ['Month 5', 'A mistake, and fear afterwards', 'A way back that has been practised'],
            ['Month 6', '80 per cent, cake, end', 'Time for the rest is already in the plan'],
            ['Afterwards', 'The old one stays "to be on the safe side"', 'An owner and a day for the deletion']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, tell it from behind: "Finished means that the old code is deleted, and I plan backwards from there." This is unusual, and it answers the question that the interviewer had saved up for the end.',
      'Have one story ready in which you switched back. Whoever says that nothing ever went wrong has either moved little or measured little.'
    ],
    staffIntro: 'A staff-level answer adds four things: when one should not move, how one keeps the support from above, what happens to the data, and what remains for the next time.',
    staffPoints: [
      { title: 'Not moving is a decision too', body: [
        'Do the calculation. Leaving it: 6 days a month. Moving: 200 days once, ten months with both systems, then 2 days a month. This pays after five and a half years, if everything goes well. If the application is to be switched off in three years, the answer is no, and that is a good answer. In between there are cheaper ones: move only the four pages that change often. Put the old thing into a closed box, with one interface, and leave it in peace. Or buy something ready-made. A good staff engineer has prevented at least one move.',
        { callout: { kind: 'staff', paras: ['The most dangerous reason is: "Nobody wants to work with the old technology any more." It is understandable and can even be true. But then call it by its name, with a number: two people have left, and it took five months to replace them. If it stands in the proposal disguised as "future-proof", everybody notices.'] } }
      ] },
      { title: 'Keep the support for nine months', body: [
        'At the beginning everybody is in favour. In month five Thornton asks: "Are you still at it?" So give something **on the way**. Order the pages in such a way that people notice an improvement each month. One line per month, always the same: "Pages left: 17. Typing mistake: 2 hours on 28 pages, 3 days on 17. Next: claims." And a warning against celebrating at 80 per cent. Will Larson writes that recognition should be kept for the completion, because otherwise one rewards half-finished moves. If you want to thank people, thank them for each page that has been **deleted**.'
      ] },
      { title: 'Data move differently', body: [
        'A page can be switched back within a minute, a database cannot. So with data one goes in small steps, each of which can stay for weeks. Write to both, still read from the old one. Copy what is old. Compare. Read from the new one, still write to both. Only then stop writing to the old one. After the last step there is no way back, and so this one gets a day of its own, with everybody present. If the move of the pages can manage without a move of the data, separate the two. That is worth more than any tool.'
      ] },
      { title: 'So that the next one is easier', body: [
        'In five years the new technology will be the old one. What makes the next move cheap can be built in now: few places at which the framework is touched directly, calculations without a framework, tests that look at what a person sees and not at how it is made. With these tests, Minerva could check both ways with the same script. And write down two pages: what took longer than expected, which rule nobody had known, what we would do differently. The first attempt had not left behind a single line.'
      ] }
    ],
    walks: [
      { label: 'plan.txt: one page (invented)', lang: 'text',
        code: `AWAY FROM THE GREEN PAGES                     Minerva, 2 February

Why        A corrected typing mistake takes 3 days until customers see
           it. On the new pages it takes 2 hours. The old framework
           gets no more security repairs after 31 December.

Finished   when these four are true, and not before:
           1. no page uses the old framework
           2. nobody has asked for the old way in 30 days
           3. the old code, its build and its rights are deleted
           4. a typing mistake takes 2 hours, everywhere

Not in it  a new design, new functions, a new database.
           One thing at a time.

Order      19 pages nobody has opened in 90 days: ask, delete.
           /contact first. A copy of /pay in March, just to look.
           Then 43 more. /pay as the last one.

Way back   each page has a switch of its own. Back in one minute,
           by anybody on duty, without asking.

The rest   Four weeks in October are kept free for the last ones.
           Thornton knows this and has agreed to it.

Deletion   has an owner (Minerva) and a day (16 November).`,
        notes: [
          '"Finished" has four points that can be checked. The last one is the reason for the whole thing.',
          '"Not in it" is the paragraph that will save you the most time.'
        ] },
      { label: 'inventory.js and switch.js: sorting and choosing', lang: 'js',
        code: `// Which pages have to move, in which order, and which ones can simply go.
export function inventory(pages, { unusedAfter = 90 } = {}) {
  const used = pages.filter(p => p.lastVisitDays < unusedAfter || p.required);
  const unused = pages.filter(p => !used.includes(p));
  const risk = p => (p.money ? 4 : 0) + (p.forms ? 2 : 0) + (p.visits > 10_000 ? 1 : 0);
  const order = used.toSorted((a, b) => risk(a) - risk(b) || b.visits - a.visits);
  return {
    first: order.slice(0, 1),                                // little risk, but really visited
    then: order.slice(1),
    hardest: order.at(-1),                                   // look at this one BEFORE you begin
    askAndDelete: unused.map(p => p.path)
  };
}

// Old or new? The same person always gets the same answer, and the way back takes seconds.
function place(id, page) {                                    // 0 to 99, always the same for this pair
  let h = 2166136261;
  for (const c of \`\${page}/\${id}\`) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16;  // stirred once more
  return (h >>> 0) % 100;
}

export function chooser(settings) {
  return (page, visitor) => {
    const s = settings()[page];
    if (!s || s.off) return 'old';                            // unknown or switched off: the known way
    if (s.people?.includes(visitor)) return 'new';            // colleagues first
    return place(visitor, page) < s.percent ? 'new' : 'old';
  };
}`,
        notes: [
          '`required` protects pages that have no visitors and still have to stay.',
          'The page is part of the number, so that not the same people come first on every page. In the test, of the 10 per cent on one page, fewer than two in ten were also chosen on the other.'
        ] },
      { label: 'compare.js: running alongside', lang: 'js',
        code: `// Asks both. People get the old answer. Differences are only written down.
export function compared(oldWay, newWay, { report, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), patience = 2000 }) {
  return async (...args) => {
    const right = await oldWay(...args);
    (async () => {                                            // nobody waits for this
      const late = new Promise((_, no) => setTimeout(() => no(new Error('too slow')), patience).unref?.());
      const other = await Promise.race([newWay(...args), late]);
      report(same(right, other) ? { ok: true } : { ok: false, args, right, other });
    })().catch(error => report({ ok: false, args, error: error.message }));
    return right;
  };
}`,
        notes: [
          'If the **old** way fails, the customer sees the error, as before. The new one is not asked at all.',
          'Hand over a `same` of your own if order or spaces do not matter. Otherwise the log fills up with differences that are none.'
        ] },
      { label: 'gone.js: may it go?', lang: 'js',
        code: `// May the old way be removed? Says what is still in the way.
export function mayDelete({ settings, oldCalls, days = 30, today, importsOfOld }) {
  const reasons = [];
  for (const [page, s] of Object.entries(settings)) {
    if (s.off || s.percent < 100) reasons.push(\`\${page} is at \${s.off ? 'off' : s.percent + ' per cent'}\`);
  }
  for (const { page, day } of oldCalls) {
    if (today - day < days) reasons.push(\`\${page} was still asked for the old way \${today - day} days ago\`);
  }
  for (const file of importsOfOld) reasons.push(\`\${file} still imports it\`);
  return { ok: reasons.length === 0, reasons };
}`,
        notes: [
          'Let this run every morning from the first day on. The list gets shorter, and everybody sees by what.',
          '30 days are for something that is used weekly. For the annual statement you need to wait longer.'
        ] }
    ],
    demos: [
      {
        title: 'Who gets the new page?',
        intro: 'Forty visitors. Filled squares see the new page. Raise the share, and watch who joins.',
        markup: `<div class="demo-controls"><label>Page <select class="mv-p"><option>/contact</option><option>/claims</option></select></label><label>Share in per cent <input type="range" class="mv-n" min="0" max="100" value="10"></label><label><input type="checkbox" class="mv-o"> switched back</label></div>
          <div class="demo-stage"><p class="mv-out"></p></div><p class="demo-readout mv-read" aria-live="polite"></p>`,
        css: '.mv-out{margin:0;font-size:22px;letter-spacing:4px;line-height:1.4;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s); let last = null;
          function place(id, page) { let h = 2166136261; for (const c of `${page}/${id}`) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16; return (h >>> 0) % 100; }
          function show() { const p = $('.mv-p').value, n = +$('.mv-n').value, off = $('.mv-o').checked, now = Array.from({ length: 40 }, (_, i) => !off && place(`visitor-${i}`, p) < n), many = now.filter(Boolean).length; let left = 0; if (last && last.p === p && !off && n >= last.n) left = last.now.filter((x, i) => x && !now[i]).length; G.put($('.mv-out'), now.map(x => x ? '■' : '□').join('')); G.put($('.mv-read'), off ? 'Everybody is back on the old page. Nothing was deployed.' : `${many} of 40 see the new page.${last && last.p === p && n > last.n ? ` Nobody who had it before has lost it: ${left}.` : ''}`); if (!off) last = { p, n, now }; }
          for (const s of ['.mv-p', '.mv-n', '.mv-o']) $(s).addEventListener('input', show); show();
        },
        read: 'Raise it slowly: squares are added, none disappears. Then change the page at 30 per cent. Other people.'
      },
      {
        title: 'Finish, stop, or never begin?',
        intro: 'Days of work over the years. Care per month: old 6, both 9, new 2. The first 80 per cent take 140 days, the rest another 60.',
        markup: `<div class="demo-controls"><label>Years until the application is switched off <input type="range" class="co-y" min="1" max="10" value="6"></label><label>The rest costs, in days <input type="range" class="co-r" min="20" max="200" step="10" value="60"></label></div>
          <div class="demo-stage"><p class="co-out"></p></div><p class="demo-readout co-read" aria-live="polite"></p>`,
        css: '.co-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const m = +$('.co-y').value * 12, r = +$('.co-r').value, first = Math.min(m, 7), more = Math.min(m - first, Math.ceil(r / 20)), leave = 6 * m, stop = 140 + 9 * m, done = 140 + r + 9 * (first + more) + 2 * (m - first - more), rows = [['never begin', leave], ['stop at 80 per cent', stop], ['finish', done]], best = [...rows].sort((a, b) => a[1] - b[1])[0][0]; G.put($('.co-out'), rows.map(([n, d]) => `${n.padEnd(20)} ${String(d).padStart(5)} days`).join('\n')); G.put($('.co-read'), `Cheapest: ${best}. ${stop >= done ? 'Stopping at 80 per cent is the dearest.' : 'Finishing is dearer still in so short a time.'}`); }
          for (const s of ['.co-y', '.co-r']) $(s).addEventListener('input', show); show();
        },
        read: 'Begin with 6 years: finishing wins. Then 3 years: better not to begin. Look for a setting in which stopping at 80 per cent is the best choice.'
      }
    ],
    mistakes: [
      { wrong: '"The framework is old" as the reason.', right: 'A number that hurts today: three days for a typing mistake.' },
      { wrong: 'Moving all 64 pages.', right: 'Count first. 19 of them needed nobody.' },
      { wrong: 'Beginning with the hardest page.', right: 'Look at it first, move it last. Begin with much traffic and little risk.' },
      { wrong: 'Rebuilding everything and switching over on one Sunday.', right: 'Page by page, 10, 50, 100 per cent, with a way back.' },
      { wrong: 'A new design at the same time.', right: 'One thing. Otherwise you cannot compare.' },
      { wrong: 'After a mistake, looking for the reason first.', right: 'Switch back first, then look.' },
      { wrong: 'Leaving the old code there, "to be on the safe side".', right: 'It is over only when it has been deleted.' }
    ],
    say: [
      'I begin with a number and with the end. Why are we doing this, measured in something that hurts today? And finished means: the old code has been deleted, not: most of it has been moved.',
      'Then an inventory. Part of it is mostly no longer used at all and can go. I look at the hardest page first, for a few days, but move one with many visitors and little risk first, all the way to 100 per cent.',
      'For each page, both ways run alongside each other for a time, and I compare the answers. Then colleagues, 10, 50, 100 per cent. The switch is a setting, anybody on duty may move it back, and we practise that.',
      'I change only one thing: no new design at the same time. And I plan for the rest from the beginning, because that is where moves come to a stop. In the time with two systems, everything is dearer than before. The profit comes only with the deletion.'
    ],
    follow: [
      ['A move has been stuck at 60 per cent for half a year. You take over. What do you do first?', 'Count: what is left, who uses it, and why was it not moved? Mostly there are three groups. Things that nobody needs: delete them. Things for which nobody had time: a small group takes four weeks and does them. Things that do not work: for these, decide on another solution. Then go to the management with two honest ways: finish it, with this many days, or go back. Yes, back is a possibility too, if only a little has been moved. Only one thing is not possible: leaving it as it is. That is the dearest of the three, and it can be calculated.'],
      ['What if the business does not allow a stop of new functions?', 'It should not have to. The whole approach is built so that nobody has to stop. New things are built in the new way from now on. Old pages are moved when nobody is working on them, or right before a larger change. What you do need is an agreement for each page: during these three days nobody touches it. That is feasible. Whoever asks for half a year of standstill does not get it, or gets it and is abandoned after four months.'],
      ['How do you deal with an incident during the move?', 'First back, then look. Then write down in three sentences what happened, what will be different on the next page, and whether a page already moved has the same fault. After that, on with it, the same week if possible. The danger is not the incident but the fear afterwards: suddenly everything needs three approvals, and two pages a week become two a month. Show that the way back has worked. Ten per cent of the visitors for 50 seconds, that is not a failure. That is the reason why we do it in this way.'],
      ['How far should a tool do it automatically?', 'As far as it is monotonous. Rewriting imports, renaming properties, moving files: that is something for a program. Stop as soon as a special case takes longer than doing it by hand. A tool that does 80 per cent reliably and marks the rest is worth more than one that does 95 per cent and is silently wrong in between. Today a language model can also help with the rest. But then the comparison is all the more important, since the result looks convincing even when a rule is missing.'],
      ['What do you do if the old and the new differ and nobody knows which is right?', 'Then you have found a rule that nobody had written down. Look for the oldest person in the department, for the ticket from back then, for a letter to a customer. If nobody knows, the owner of the subject decides, not you. Until then the new way does it like the old one, on purpose, with a comment and a link to the open question. Moving as it is means: mistakes too. Otherwise the customer gets another bill because of a change of technology, and nobody can explain why.']
    ],
    quiz: [
      ['When is a migration finished?', 'When the old code, its build and its rights have been deleted, and nobody has asked for the old way in 30 days.'],
      ['Which page do you move first?', 'One with many visitors and little risk. The hardest one you only look at first.'],
      ['Why is the time with both systems so dear?', 'Both have to be looked after. In the example 9 days a month instead of 6 or 2.'],
      ['What does the customer get while both ways run alongside each other?', 'The old answer. The new one is only compared.'],
      ['For which calls must you not run alongside?', 'For those that change something, such as a payment. It would happen twice.'],
      ['Photographs are missing at 10 per cent. What do you do first?', 'Switch back. Only then look for the reason.'],
      ['Why no new design at the same time?', 'Because then nobody can tell whether a difference is a mistake or intended.']
    ],
    takeaways: [
      'One number for why, four points for finished.',
      'Clear out before you move.',
      'Look at the hardest first, move it last.',
      'One page all the way, and back once for practice.',
      'Run alongside, then 10, 50, 100 per cent.',
      'Back first, reasons afterwards.',
      'One thing at a time.',
      'The rest is in the plan from the first day.'
    ],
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
      good: [
        'Name **one number** that hurts today, and define finished as: old code, build and rights **deleted**. Inventory first (unused pages go), look at the hardest page first but move one with many visitors and little risk first, all the way to 100 per cent. During the move both systems cost more than either one: the profit comes only with the deletion, so stopping at 80 per cent is the worst result.',
        'Per page: run both **alongside** (people get the old answer, differences are logged, only for calls that change nothing), then colleagues, 10, 50, 100 per cent, sticky per person. The switch is a setting; anybody on duty may switch back, reasons afterwards. **One thing at a time**, no redesign. Time for the last fifth is in the plan from the first day.'
      ],
      code: { lang: 'js', tags: ['staff', 'migration', 'rollout', 'shadow'], src: "// Ask both. People get the old answer at once; differences are only written down.\nexport function compared(oldWay, newWay, report) {\n  return async (...args) => {\n    const right = await oldWay(...args);\n    (async () => {                                   // nobody waits for this\n      const other = await newWay(...args);\n      if (JSON.stringify(other) !== JSON.stringify(right)) report({ args, right, other });\n    })().catch(e => report({ args, error: e.message }));\n    return right;                                    // only for calls that change nothing!\n  };\n}\n\n// Sticky choice per page and person: 10 per cent stay in when it becomes 50.\nexport const choose = settings => (page, person) => {\n  const s = settings()[page];\n  if (!s || s.off) return 'old';                     // back in a minute, no deploy\n  let h = 2166136261;\n  for (const c of page + '/' + person) h = Math.imul(h ^ c.codePointAt(0), 16777619);\n  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16;\n  return (h >>> 0) % 100 < s.percent ? 'new' : 'old';\n};" }
    }
  });
})();
