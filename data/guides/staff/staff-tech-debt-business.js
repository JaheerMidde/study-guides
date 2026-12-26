(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the month, days for a price change, days already spent, days saved, a sentence.
  const fr = (when, change, spent, saved, what, note) => `${T(12, 22, when, 'd-warn')}${B(12, 36, 696, 40, bl, what)}${T(12, 108, 'one price change', S)}${B(150, 92, change * 40, 24, change > 3 ? bad : ok, [change + ' days', 'd-small'])}${T(12, 140, 'work put in', S)}${spent ? B(150, 124, spent * 15, 24, ye, [String(spent), 'd-small']) : T(150, 140, '0 days', S)}${T(12, 172, 'days won back', S)}${saved ? B(150, 156, Math.max(26, saved * 15), 24, ok, [String(saved), 'd-small']) : T(150, 172, '0 days', S)}${T(12, 206, note)}`;

  registerGuide('staff-tech-debt-business', {
    schema: 2,
    id: 'staff-tech-debt-business', track: 'staff', order: 2, level: 'Medium',
    title: 'Prioritising and paying down tech debt with the business',
    concepts: ['staff', 'prioritization', 'communication', 'leadership'],
    verified: '2026-12-25',
    goal: 'The cable car "Snow Finch" sells its tickets online. Each new price takes a week, and three times the ticket gate has turned guests away because of a wrong price. Frida, who leads the web team, has twice asked for "six weeks for technical debt", and twice Kasimir from the product side has said no. By the end of this guide you will be able to find the debt that really costs something, leave the rest alone with a good conscience, and ask for the work in such a way that a yes is easy. The people and their numbers are invented. The small tools are real, and tested.',
    question: ['How do you prioritise technical debt, and how do you convince the business to pay for it?'],
    ask: [
      'Which debt do you pay **first**, and which do you leave **alone**?',
      'How do you say it in the language of the **business**?',
      'How do you **pay**: on the way, a fixed share, or a project?',
      'How do you show **afterwards** that it was worth it?'
    ],
    plain: 'You get a new ticket, a new price or a new page in days and not in weeks. And at the gate, the price is right.',
    expects: [
      'That you do not ask for a **stop** of all features.',
      'That you can name a cost: days, errors, money, risk. Not "ugly".',
      'That you know: old code that nobody touches costs **nothing**.',
      'That you give a **range**, and not an exact number that you cannot know.',
      'That you see the product side as a partner, and hide nothing from them.',
      'That you come back with the result.'
    ],
    words: [
      ['Technical debt', 'Work that was left out, and that now makes every next change more expensive.'],
      ['Interest', 'What it costs again and again: extra days, errors, annoyance.'],
      ['Principal', 'What it costs once to clean it up.'],
      ['Deliberate debt', 'A shortcut that you take on purpose, and know about.'],
      ['Hotspot', 'A file that is changed often **and** is hard to change.'],
      ['Cold code', 'Code that works and that nobody touches.'],
      ['Payback time', 'After how long the saved days are as many as the days spent.'],
      ['Steady share', 'A part of each week that belongs to upkeep.'],
      ['Boy scout rule', 'Leave the place a little tidier than you found it.'],
      ['Big rewrite', 'Building everything anew, while the old thing stands still. Often goes wrong.'],
      ['Slice', 'A part of the work after which everything runs, and you could stop.'],
      ['Debt list', 'A short list of what costs you something, and of what you leave.'],
      ['End of support', 'The day from which a version gets no more repairs.'],
      ['Baseline', 'The number before the work. Without it, there is no "after".']
    ],
    prereqs: [
      ['staff-rfc-design-doc', 'writing down a proposal with options'],
      ['migration', 'replacing something large in small parts'],
      ['git-basics', 'what a commit and a history are']
    ],
    analogy: {
      title: 'the drawer in the kitchen',
      paras: [
        'In a kitchen there is one drawer that jams. You open it **ten times a day**, and each time you shake it for some seconds. In the cellar there is a shelf that stands crooked. It has stood like that for six years, and there are old jars on it. A guest who sees both would say: "The shelf is worse!" But the shelf costs you nothing. The drawer costs you every day.',
        'You also would not say to the family: "I need a week for the kitchen, it is in a bad state." They would ask what is wrong with it, because the food comes on the table. You would say: "The drawer costs us a quarter of an hour each day. I need Saturday morning." To this, people say yes. And if next month the whole kitchen is **torn out**, you do not repair the drawer any more.'
      ]
    },
    figures: [
      {
        id: 'interest', viewBox: '0 0 720 208', title: 'The interest is paid with each change',
        desc: 'Two rows with six price changes each. Above, in the knotted file, each change takes 5 days, 30 days together. Below, in the tidy file, each takes 2 days, 12 days together. The difference is 18 days in half a year.',
        caption: 'The cleaning up is paid **once**. The interest comes back with each change, and only then.',
        svg: `${T(12, 20, 'as it is: 6 changes in half a year', 'd-bold')}${[0, 1, 2, 3, 4, 5].map(i => B(12 + i * 112, 32, 42, 38, bl, ['2', 'd-small']) + B(56 + i * 112, 32, 62, 38, bad, ['+ 3', 'd-small'])).join('')}${T(12, 100, '30 days, 18 of them are interest', 'd-warn')}<path class="d-line" d="M12 116 H708"/>
          ${T(12, 142, 'if it were tidy', 'd-bold')}${[0, 1, 2, 3, 4, 5].map(i => B(12 + i * 112, 154, 42, 38, ok, ['2', 'd-small'])).join('')}`
      },
      {
        id: 'map', viewBox: '0 0 720 304', title: 'Often changed, or only ugly?',
        desc: 'A map with two axes: to the right, how often a file is changed; upwards, how hard it is to change. Top right: price rules and payment test, pay now. Top left: annual report, leave alone. Bottom right: texts, fine as they are. Bottom left: imprint, forget it.',
        caption: 'The top **left** corner is where many teams lose their time. It looks the worst, and costs the least.',
        svg: `<path class="d-line" d="M60 262 H700"/><path class="d-line" d="M60 262 V12"/>${T(380, 290, 'how often is it changed?', S + ' d-mid')}<text class="d-dim d-small d-mid" transform="translate(28 137) rotate(-90)" x="0" y="0">how hard is it to change?</text>
          ${B(72, 16, 300, 116, gr)}${B(384, 16, 312, 116, bad)}${B(72, 140, 300, 114, gr)}${B(384, 140, 312, 114, ok)}
          ${T(84, 38, 'leave it alone', 'd-bold')}${T(396, 38, 'pay this first', 'd-bold')}${T(84, 162, 'forget it', 'd-bold')}${T(396, 162, 'all is well', 'd-bold')}
          <circle class="f-yellow" cx="130" cy="78" r="8"/>${T(146, 83, 'annual report, 900 lines', 'd-small')}<circle class="f-yellow" cx="610" cy="66" r="8"/>${T(594, 71, 'price rules', 'd-small d-end')}<circle class="f-yellow" cx="560" cy="102" r="8"/>${T(544, 107, 'payment test', 'd-small d-end')}<circle class="f-yellow" cx="120" cy="210" r="8"/>${T(136, 215, 'imprint', 'd-small')}<circle class="f-yellow" cx="620" cy="216" r="8"/>${T(604, 221, 'texts of the start page', 'd-small d-end')}`
      },
      {
        id: 'translate', viewBox: '0 0 720 200', title: 'The same thing, said twice',
        desc: 'Left the sentence of the engineer, right the sentence for the business. The price module has no clear structure: each new price takes 5 days instead of 2. We must update the framework: from May on, there are no more repairs for security holes. The tests are flaky: every third release waits half a day.',
        caption: 'The right side is not a **trick**. It is the more exact sentence, because it can be checked.',
        svg: `${T(12, 20, 'what we feel', S)}${T(380, 20, 'what it costs', S)}${[['"The price module is a mess."', 'A new price takes 5 days, not 2.'], ['"The framework is old."', 'No security repairs after May.'], ['"The tests are flaky."', 'Each third release waits half a day.']].map(([a, b], i) => `${B(12, 32 + i * 56, 300, 44, gr, [a, 'd-small'])}${A(`M320 ${54 + i * 56} H370`)}${B(380, 32 + i * 56, 328, 44, ok, [b, 'd-small'])}`).join('')}`
      },
      {
        id: 'ways', viewBox: '0 0 720 214', title: 'Four ways to pay',
        desc: 'From small to large. On the way, up to an hour, inside of a normal change. In front of a feature, some days, as part of its estimate. A steady share, each week a fixed part, for updates and tests. A project of its own, weeks, with a proposal and slices. Struck out at the end: everything stops for three months.',
        caption: 'Choose by the **size** of the thing, and not by how angry it makes you.',
        svg: `${[['on the way', 'up to an hour', 'names, small repairs', ok], ['before a feature', 'some days', 'what stands in its way', ok], ['a steady share', 'each week', 'updates, tests', ye], ['a project', 'weeks, in slices', 'with a proposal', ye]].map(([a, b, c, f], i) => { const x = 12 + i * 176, h = 70 + i * 22; return `${B(x, 146 - h, 166, h, f, [a, 'd-bold'], [b, 'd-small'])}${T(x + 83, 168, c, S + ' d-mid')}`; }).join('')}${T(12, 202, '"Everything stops for three months" is not one of them.', 'd-warn')}`
      },
      {
        id: 'slices', viewBox: '0 0 720 176', title: 'After each slice, you could stop',
        desc: 'Four steps in a row: tests hold what the old code does today; the table stands beside the old code and both are compared; the simple prices go over to the table, then the hard ones; the old code is deleted. After each step the site works.',
        caption: 'The last box is the one that is **forgotten**. Without it, you now have two systems, and more debt than before.',
        svg: `${[['1. tests', 'hold what is so today', bl], ['2. beside it', 'the table, compared', bl], ['3. go over', 'simple prices first', ye], ['4. delete', 'the old file is gone', ok]].map(([a, b, f], i) => `${B(12 + i * 180, 36, 156, 76, f, [a, 'd-bold'], [b, S])}${i < 3 ? A(`M${171 + i * 180} 74 H${188 + i * 180}`) : ''}`).join('')}${T(12, 22, 'three weeks of work', S)}${[0, 1, 2, 3].map(i => T(90 + i * 180, 140, 'works', 'd-small d-mid')).join('')}${T(12, 168, 'If something urgent comes in between, you lose nothing.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'halfyear', viewBox: '0 0 720 218', title: 'The price rules, from November to June',
      desc: 'Seven frames with three bars: days for one price change, days of work put in, days won back. It begins with 5 days for a change. After tests and slices the change takes 2 days. The work of 15 days is won back in June.',
      svg: `<g class="step-frame" data-caption="Step 1: Frida asks for six weeks for technical debt. Kasimir says no. From what was said, this is the right answer.">${fr('November, first try', 5, 0, 0, '"We need six weeks for technical debt."', 'Nobody knows what it costs today, or what would be better after it.')}</g>
        <g class="step-frame" data-caption="Step 2: Frida looks into the history and into the old tickets. Six price changes, 5 days each, three errors at the gate.">${fr('November, one hour later', 5, 0, 0, 'one file is changed in every second release', 'Now there is a number for before. It is written down.')}</g>
        <g class="step-frame" data-caption="Step 3: the second request is tied to something that Kasimir wants: the family ticket.">${fr('December', 5, 0, 0, 'proposal: three slices before the family ticket. Yes!', 'And the start page moves by one month. Frida says so at once.')}</g>
        <g class="step-frame" data-caption="Step 4: first slice. Tests write down what the old code does today, with all of its oddities.">${fr('January, week 1', 5, 5, 0, 'slice 1: 140 tests for the prices of today', 'Nothing is quicker yet. But an error would be seen now.')}</g>
        <g class="step-frame" data-caption="Step 5: second slice. The simple prices come from the table. Kasimir changes one of them alone.">${fr('January, week 2', 3, 10, 0, 'slice 2: the simple prices come from a table', 'Already a small win. If the work had to stop, it would stay.')}</g>
        <g class="step-frame" data-caption="Step 6: the hard prices too, and the old file is deleted. The family ticket takes two days.">${fr('January, week 3', 2, 15, 3, 'slice 3: the rest, and the old file is deleted', 'The family ticket is the first change that costs 2 days.')}</g>
        <g class="step-frame" data-caption="Step 7: in June, the work is paid back. Frida had sent the two numbers in April, without being asked.">${fr('June', 2, 15, 15, 'five price changes since then, no error at the gate', 'From now on it is a gain. The next request will be easier.')}</g>`
    }],
    bigPicture: [
      'Ward Cunningham made up the picture of debt in a report from 1992, to explain why a program needs to be reworked after it has been delivered. You may borrow time and deliver earlier. This can be wise. But as long as you do not pay back, you pay **interest**: each change takes longer than it had to.',
      { figure: 'interest' },
      'The most important part of this picture is mostly forgotten: interest comes only when you **touch** the code. Martin Fowler says it clearly: areas that are ugly but stable can be left alone. So the question is never "how bad is this code?" It is "how much does it cost us in the next year?"',
      'And there is debt that nobody made by carelessness. While you build, you learn how you should have built it. Fowler calls this inevitable, also in very good teams. So nobody has to be ashamed of the list, and nobody is to blame.'
    ],
    stepsIntro: [
      'We go with Frida from the bad mood to a yes, and then to the proof.'
    ],
    steps: [
      {
        title: 'look where you really work',
        body: [
          'Ask the history, and not only your feelings. Git knows how often each file was changed. Multiply this by its size, as a rough sign for "hard to change", and you have a list of candidates. It is a method that Adam Tornhill made known, under the name **hotspots**.',
          { figure: 'map' },
          'The list is only a first hint. We ran our script on the repository of these guides, and the first two places went to files that a **program** writes at each build. Nobody ever has to change them by hand. So always look with your own eyes, and ask the team: "Which file do you fear?"',
          'Then add what git does not know: errors in this area, how long a change took, and a coming date, such as the end of support of a version.'
        ]
      },
      {
        title: 'turn it into days, errors, risk',
        body: [
          { figure: 'translate' },
          'There are four kinds of costs that everybody understands. **Time**: a price takes 5 days and not 2. **Errors**: three wrong prices at the gate. **Risk with a date**: no security repairs after May. **People**: new colleagues need three weeks until their first change.',
          'Give a range and say where it comes from: "about 4 days a month, estimated from the last six tickets". Do not invent a sum in euros. If Kasimir finds one invented number, the good ones are gone too.',
          'You will meet strong numbers from studies. One of them, with 39 closed code bases, found 15 times more defects in bad code, and 124 percent more time for each piece of work. It was measured with a commercial tool. It shows a direction, but it does not say what **your** file costs. Your six tickets are the better argument.'
        ]
      },
      {
        title: 'calculate whether it is worth it',
        body: [
          'You need four numbers: the interest today, the interest **afterwards** (it is hardly ever zero), the cost as a range, and how long the thing will still be used. For the price rules: 4 days a month, afterwards 1, cost 12 to 20 days. This is paid back after 4 to 7 months.',
          'The last number decides more than one thinks. If the shop is replaced in a year anyway, you repair only what pays back in a few months. And if nobody can say whether the thing will still be there, take small slices.',
          'The annual report has 900 ugly lines and costs perhaps an hour a month. Cleaning it up would take more than 15 days. This would **never** come back. Write it on the list under "left alone on purpose", with a sentence about when you would look at it again. This one line earns more trust than ten requests.'
        ]
      },
      {
        title: 'choose the way to pay by its size',
        body: [
          { figure: 'ways' },
          '**On the way**: small things in the file that you are changing anyway. Keep them in a commit of their own, so that the reviewer can see what is what.',
          '**Before a feature**: what stands in the way of the next feature belongs into its estimate, openly. "The family ticket takes 5 days. Or 3 weeks once, and from then on 2 days for each." This is the best way of all, because the use is already wanted.',
          '**A steady share** of each week for updates, tests, small repairs. Often one hears 20 percent. This is a habit and no law of nature. Look at how much you need, and agree on it once, instead of asking for each update.',
          '**A project** only for the few large things. It needs a proposal with options, like any other project.'
        ]
      },
      {
        title: 'ask in such a way that a yes is easy',
        body: [
          'Kasimir has to choose between your work and other work. So give what is needed for choosing: what it costs today, what it will cost, what you get, **what moves because of it**, and what happens if we do not do it.',
          'The last two are the test of honesty. "The start page moves by a month." And: "If we do not do it, nothing breaks. We go on paying 4 days a month." Whoever threatens with a collapse that never comes is not believed the next time.',
          'And do not hide anything. A cleaning up of two weeks inside of a ticket for two days comes out, and then every estimate is doubted. If you think that something must be done, say it, and accept a no. Ask what would have to be different: often it is only the wrong month.'
        ]
      },
      {
        title: 'work in slices that can stand alone',
        body: [
          { figure: 'slices' },
          'First, tests hold what the old code does **today**, with its oddities. Perhaps a guest association lives from one of them. Then build the new way beside the old, let both calculate, and compare. Then move over piece by piece, with a switch.',
          'After each slice, the site works, and something is already better. If a storm tears down the ticket machine and all hands are needed, you lose nothing. This is the difference to the big rewrite, which is worth nothing until its last day.',
          'And plan the deletion as a slice of its own, with a day. Two ways side by side are more debt than before.'
        ]
      },
      {
        title: 'come back with the result',
        body: [
          { stepper: 'halfyear' },
          'Send the two numbers that you have promised, without being asked: before, after. Three lines are enough. "A price change: from 5 days to 2. Errors at the gate: from 3 to 0 in five changes. One thing took longer than we thought."',
          'Be honest here too. Five changes are few, and the winter was quiet. Say it. And if it did **not** help, say that all the more, and what you have learnt. The next request will be judged by this message.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which case is it?' },
      { table: { title: 'What to do with it', head: ['Case', 'Example', 'What you do'], rows: [['changed often, hard', 'price rules', 'pay, before the next feature there'], ['slows down everybody', 'a test that fails now and then', 'pay at once, it is mostly cheap'], ['has a date', 'end of support in May', 'plan backwards from the date'], ['ugly, never touched', 'annual report', 'leave it, write it down'], ['will be replaced soon', 'the old ticket machine', 'only what is burning'], ['a matter of taste', 'another way of naming', 'on the way, or never']] } },
      'A debt with a **date** does not fit into the calculation of days. It costs nothing until May, and then suddenly a lot. So keep it separate, and plan it like an appointment.',
      { callout: { kind: 'staff', paras: ['If somebody asks "how much of our time should go into technical debt?", do not answer with a percentage. Ask back what is slowing the team down most. A good month needs 5 percent, and a month before the end of support needs 60.'] } }
    ],
    staffIntro: 'At staff level, you look after more than one file: how new debt comes into being, who sees it, and what happens across the teams.',
    staffPoints: [
      { title: 'Take on debt with open eyes', body: [
        'Sometimes the shortcut is right. If nobody knows whether guests want a family ticket at all, three fixed prices in the code are enough for one winter. But write down two things: **what** was left out, and **when** it must be looked at. Not "later", but "when a fourth price is added" or "on 1 April". A shortcut with a trigger is a plan. Without one, it is an accident that nobody has noticed yet.'
      ] },
      { title: 'Stop the flow before you empty the bucket', body: [
        'If five teams go on writing in the old way while one team cleans up, the work never ends. So first make the new way the **easier** one: an example, a template, a rule in the linter that forbids new uses of the old thing, but leaves the existing ones. The number of old uses may then only go down. A small script in the build can check this. It is often worth more than the cleaning itself.'
      ] },
      { title: 'Debt that belongs to nobody', body: [
        'The worst places lie between the teams: the shared design package, the build, the login. Everybody pays interest, and nobody has it on their list, because for each team alone it is not worth it. Here a senior person has to add up. "It costs each of six teams half a day a week" is three days a week. With this sum you go to the person above all six teams. No single team can see it.'
      ] },
      { title: 'When the answer is still no', body: [
        'Then assume first that the other side knows something. Perhaps the season decides whether the company survives. Ask about it. Agree on a **threshold**: "If the next two prices again take a week, we talk about it again." Write it down, and keep to it. What you should not do is work through the weekends to make up for it. Then the cost becomes invisible again, and nothing will ever change.'
      ] }
    ],
    walks: [
      { label: 'hotspots.mjs: ask the history', lang: 'js',
        code: `// node hotspots.mjs [folder] [since] : which files are changed often AND are large?
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function countChanges(log) {                                    // git log --format=%x01%s --name-only
  const files = new Map();
  for (const commit of log.split('\\x01').slice(1)) {
    const [subject, ...names] = commit.split('\\n').filter(Boolean), repair = /\\b(fix|bug|hotfix|revert)/i.test(subject);
    for (const name of names) { const f = files.get(name) ?? { changes: 0, repairs: 0 }; f.changes++; if (repair) f.repairs++; files.set(name, f); }
  }
  return files;
}

export function rank(files, linesOf) {
  return [...files].map(([name, f]) => ({ name, ...f, lines: linesOf(name) })).filter(f => f.lines > 0)   // 0: deleted meanwhile
    .map(f => ({ ...f, score: f.changes * f.lines })).sort((a, b) => b.score - a.score);
}

if (import.meta.main) {
  const [folder = '.', since = '6 months ago'] = process.argv.slice(2);
  const log = execFileSync('git', ['log', '--no-merges', '--no-renames', \`--since=\${since}\`, '--format=%x01%s', '--name-only', '--', '*.js', '*.jsx', '*.ts', '*.tsx', '*.css'], { cwd: folder, encoding: 'utf8', maxBuffer: 1e9 });
  const lines = name => { try { return readFileSync(join(folder, name), 'utf8').split('\\n').length; } catch { return 0; } };
  console.table(rank(countChanges(log), lines).slice(0, 8), ['name', 'changes', 'repairs', 'lines', 'score']);
}`,
        notes: [
          'Lines are a poor measure for "hard to change", but anybody can count them. Often it is enough for a first list.',
          'A repair is found by words in the message, such as "fix". This is only as good as your messages.'
        ] },
      { label: 'Its output for the repository of these guides', lang: 'text',
        code: `name                                                        changes  repairs  lines  score
data/manifest.js                                            45       0        319    14355
data/portal-index.js                                        44       0        315    13860
data/guides/design/offset-vs-cursor-pagination.js           4        0        537    2148
data/guides/js/typed-event-emitter.js                       3        0        554    1662
data/guides/machine/multi-step-form-wizard.js               2        0        774    1548
data/guides/machine/image-carousel.js                       2        0        767    1534`,
        notes: [
          'Really run on 25 December 2026. The table was made narrower, and two more lines were cut off.',
          'The first two files are written by the build. They are changed all the time and cost nobody anything. So the top of the list was a **false** alarm.'
        ] },
      { label: 'worth.js: is it paid back?', lang: 'js',
        code: `// Is it worth it? All in days. Give the cost as [good case, bad case], because nobody knows it exactly.
export function worth({ interestPerMonth, cost: [low, high], after = 0, usedFor }) {
  const saved = interestPerMonth - after;                               // what it costs today, minus what will still be left
  const back = days => (saved > 0 ? days / saved : Infinity);           // months until the work is paid back
  const win = days => saved * usedFor - days;
  return { back: [back(low), back(high)], win: [win(high), win(low)], answer: win(high) > 0 ? 'yes' : win(low) > 0 ? 'only if it goes well' : 'no' };
}`,
        notes: [
          'It takes a good case and a bad case for the cost. If only the good case brings a win, the answer says so.',
          'It does not know risks with a date. Do not press them into this formula.'
        ] },
      { label: 'debt.test.js: both tools, tested', lang: 'js',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { countChanges, rank } from './hotspots.mjs';
import { worth } from './worth.js';

test('counts changes and repairs from a real git log', () => {
  const dir = mkdtempSync(join(tmpdir(), 'debt-')), git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.example', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8' });
  const save = (message, files) => { for (const [n, lines] of Object.entries(files)) writeFileSync(join(dir, n), 'x\\n'.repeat(lines)); git('add', '-A'); git('commit', '-qm', message); };
  git('init', '-q');
  save('First version', { 'old-report.js': 900, 'price.js': 100, 'title.js': 5 });
  save('Fix price for groups', { 'price.js': 180 }); save('Add winter price', { 'price.js': 260, 'title.js': 6 }); save('Fix rounding', { 'price.js': 300 });
  const files = countChanges(git('log', '--format=%x01%s', '--name-only')), size = { 'old-report.js': 900, 'price.js': 300, 'title.js': 6 };
  expect(files.get('price.js')).toEqual({ changes: 4, repairs: 2 });
  expect(rank(files, n => size[n]).map(f => [f.name, f.score])).toEqual([['price.js', 1200], ['old-report.js', 900], ['title.js', 12]]);
  rmSync(dir, { recursive: true });
});
test('deleted files are left out', () => expect(rank(new Map([['gone.js', { changes: 9, repairs: 0 }]]), () => 0)).toEqual([]));

test('worth it: the price rules', () => {
  const r = worth({ interestPerMonth: 4, after: 1, cost: [12, 20], usedFor: 24 });
  expect(r.back.map(Math.round)).toEqual([4, 7]); expect(r.win).toEqual([52, 60]); expect(r.answer).toBe('yes');
});
test('not worth it: the ugly old report', () => {
  expect(worth({ interestPerMonth: 0.1, cost: [15, 30], usedFor: 24 }).answer).toBe('no');
  expect(worth({ interestPerMonth: 1, cost: [8, 16], usedFor: 12 }).answer).toBe('only if it goes well');
  expect(worth({ interestPerMonth: 1, after: 1, cost: [1, 2], usedFor: 12 }).back).toEqual([Infinity, Infinity]);
});`,
        notes: [
          'All 4 tests passed with Vitest 5.1.2 on Node 24. The first one builds a small real git repository in a temporary folder.'
        ] },
      { label: 'ask.txt: the second request (invented)', lang: 'text',
        code: `To: Kasimir (product)     From: Frida (web team)

THE NEW FAMILY TICKET WILL BE LATE, UNLESS WE CLEAN UP FIRST

What it costs today
In the last six months we changed the ticket prices six times. Each
change took about 5 days. Two would be normal. The rest goes into
one file in which every rule depends on every other. Three of the
six changes had an error that guests saw at the ticket gate.
All in all: about 4 lost days a month.

What I propose
Before the family ticket, we put the price rules into a table, in
three steps of about one week each. After each step the site works
as before, and you can stop us.

What it costs
12 to 20 days, two people. The new start page moves from January to
February. It is the only thing that moves.

What you get
The family ticket in 2 days instead of 5, and every price change
after it as well. After 4 to 7 months, the work is paid back.

What if we do not do it?
Nothing breaks. We go on paying 4 days a month.

How we will know
I send you two numbers in April: days for each price change, and
errors at the gate.`,
        notes: [
          'The title is about the family ticket, and not about the code. The word "debt" does not occur.',
          'It says what moves, and that nothing breaks without it.'
        ] },
      { label: 'list.txt: the short list (invented)', lang: 'text',
        code: `OUR LIST (at most ten lines, looked at every three months)

WHAT                    COSTS US TODAY         WORK        HOW
price rules, one file   4 days a month         12-20 days  project,
                                                           before the
                                                           family ticket
payment test that       1-2 days a month       3 days      now
  fails now and then
framework version       nothing yet, but no    8 days      steady share,
                        repairs after May                  done by April
timetable form          about 1 day a month    6 days      when we work
                                                           there next

LEFT ALONE ON PURPOSE
annual report, 900      nobody has touched it  15-30 days  no. Look again
  ugly lines            for three years                    if it must
                                                           change
old names of classes    a little annoyance     10 days     no`,
        notes: [
          'Six lines, and two of them are a no. A list with 300 tickets is read by nobody.',
          'The framework version has no cost yet, but a date.'
        ] }
    ],
    demos: [
      {
        title: 'When is it paid back?',
        intro: 'Move the sliders for a piece of debt that you know.',
        markup: `<div class="demo-controls"><label>Costs us today, days a month <input type="range" class="td-now" min="0" max="10" step="0.5" value="4"></label><label>Will still cost afterwards <input type="range" class="td-after" min="0" max="5" step="0.5" value="1"></label><label>Work, in days <input type="range" class="td-cost" min="1" max="60" value="16"></label><label>Still used for, months <input type="range" class="td-used" min="3" max="48" step="3" value="24"></label></div>
          <div class="demo-stage td-bars"></div><p class="demo-readout td-read" aria-live="polite"></p>`,
        css: '.td-bars{display:grid;gap:10px}.td-row{display:grid;grid-template-columns:130px 1fr 76px;gap:8px;align-items:center}.td-row b{display:block;height:20px;border-radius:5px;min-width:2px;background:#fbbf24}.td-row b.td-win{background:#34d399}:root[data-theme="light"] .td-row b{background:#b45309}:root[data-theme="light"] .td-row b.td-win{background:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => +$(s).value, day = n => n + (n === 1 ? ' day' : ' days');
          function draw() {
            const now = v('.td-now'), after = v('.td-after'), cost = v('.td-cost'), used = v('.td-used'), saved = now - after, high = Math.round(cost * 1.5), total = Math.max(0, saved * used), max = Math.max(total, high, 1);
            const row = (n, d, win) => { const b = G.el('b', { class: win ? 'td-win' : '' }); b.style.width = Math.max(1, d / max * 100) + '%'; return G.el('div', { class: 'td-row' }, G.el('span', {}, n), b, G.el('span', {}, day(d))); };
            G.put($('.td-bars'), row('work, as planned', cost), row('work, half more', high), row('saved in ' + used + ' months', total, true));
            const back = d => Math.ceil(d / saved * 10) / 10;
            G.put($('.td-read'), 'Today ' + day(now) + ' a month, afterwards ' + after + '. ' + (saved <= 0 ? 'Nothing is saved, so it is never paid back. Leave it alone.' : 'Paid back after ' + back(cost) + ' months, or ' + back(high) + ' if the work takes half as long again. ' + (total > high ? (back(high) <= 12 ? 'Worth it, also in the bad case.' : 'Worth it on paper, but only after a long time. Look for a smaller slice.') : total > cost ? 'Only worth it if all goes well.' : 'Not worth it in this time.')));
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('input', draw)); draw();
        },
        read: 'Make "still used for" very small. A good repair on something that will soon be replaced is a waste.'
      },
      {
        title: 'You have 20 days',
        intro: 'Which of these do you do this quarter? Tick them, and look at what comes back in a year.',
        markup: `<div class="demo-stage"><div class="tl-list"></div></div><p class="demo-readout tl-read" aria-live="polite"></p>`,
        css: '.tl-list{display:grid;gap:6px}.tl-list label{display:grid;grid-template-columns:24px 1fr auto;gap:8px;align-items:center;border:1px solid #8791a7;border-radius:8px;padding:6px 10px}.tl-list label.tl-on{border-color:#60a5fa;border-width:2px}.tl-list small{opacity:.8}:root[data-theme="light"] .tl-list label.tl-on{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), ITEMS = [['Price rules in one file', 16, 3], ['Annual report, 900 ugly lines', 15, 0.1], ['Payment test that fails now and then', 3, 1.5], ['Framework version, no repairs after May', 8, 0], ['Old names of classes', 10, 0.2], ['Timetable form', 6, 0.8]], chosen = new Set();
          const round = n => Math.round(n * 10) / 10;
          let best = 0; for (let m = 0; m < 64; m++) { let d = 0, s = 0; ITEMS.forEach(([, c, i], k) => { if (m >> k & 1) { d += c; s += i * 12; } }); if (d <= 20) best = Math.max(best, s); }
          function draw() {
            const list = [...chosen].map(i => ITEMS[i]), days = list.reduce((a, x) => a + x[1], 0), saved = round(list.reduce((a, x) => a + x[2] * 12, 0)), date = chosen.has(3);
            root.querySelectorAll('.tl-list label').forEach((l, i) => l.classList.toggle('tl-on', chosen.has(i)));
            G.put($('.tl-read'), !days ? 'Nothing chosen yet.' : days + ' of 20 days. ' + (days > 20 ? 'Too much. Something must wait.' : 'Saved in a year: ' + saved + ' days' + (saved >= round(best) ? ', and more is not possible with 20 days.' : '.') + (date ? ' And the date in May is met.' : ' But who takes care of May?')));
          }
          G.put($('.tl-list'), ...ITEMS.map(([n, c, i], k) => { const box = G.el('input', { type: 'checkbox' }); box.addEventListener('change', () => { box.checked ? chosen.add(k) : chosen.delete(k); draw(); }); return G.el('label', {}, box, G.el('span', {}, n), G.el('small', {}, c + ' days, saves ' + i + ' a month')); })); draw();
        },
        read: 'The best sum leaves out the framework. That is why a debt with a date does not belong into the same calculation. Plan it separately, or say openly that you take the risk.'
      }
    ],
    mistakes: [
      { wrong: '"We need six weeks for technical debt."', right: '"A price takes 5 days instead of 2. Three slices change that, before the family ticket."' },
      { wrong: 'Start with the ugliest file.', right: 'Start where you often work and lose time.' },
      { wrong: 'Hide the cleaning up in another ticket.', right: 'Say it openly, in the estimate.' },
      { wrong: 'Threaten with the collapse of everything.', right: 'Say what really happens if nothing is done.' },
      { wrong: 'A list with 300 tickets for debt.', right: 'At most ten lines, and some of them say no.' },
      { wrong: 'Build all of it anew, and switch over at the end.', right: 'Slices after which you could stop, and a day for the deletion.' },
      { wrong: 'Finish the work and say nothing.', right: 'Send the number before and after, also if it is a small one.' }
    ],
    say: [
      'Debt costs interest only when we touch the code. So I look for places that are changed often and are hard to change, and I leave ugly but quiet code alone.',
      'I do not say "debt" to the business. I say what it costs: days for each change, errors, a risk with a date. With a range, and with the source of the number.',
      'Small things I do on the way, larger ones before the feature that needs them. There is a steady share for updates, and only few things become a project, in slices.',
      'I say what moves because of it, and what happens if we do not do it. And afterwards I come back with the numbers.'
    ],
    follow: [
      ['How do you measure the interest if nobody writes down hours?', 'Roughly, and I say so. I take the last five or six changes in this area and look at the time from the first commit to the release, and compare them with changes of the same size elsewhere. I ask two colleagues what they would have needed in a tidy place. This gives a range, such as 2 to 4 days for each change. For a decision, this is enough. If the answer would be yes at 2 days too, I do not have to know it more exactly.'],
      ['Product says: "First the feature, we clean up afterwards." What do you say?', 'Sometimes this is right, for example if the feature is a test that may be thrown away. Then I write down what we leave out, and the trigger for coming back. If the feature lies in the middle of the difficult place, I show both ways with numbers: 5 days now and 5 for each following one, or 3 weeks once and then 2. The decision is theirs. What I do not accept is an "afterwards" without a day.'],
      ['When is a complete rewrite right?', 'Seldom. I would think of it if the technology has no future, for example no more security repairs and nobody who knows it, **and** the thing is small enough for a few months, **and** we know exactly what it does today. Even then I would replace it piece by piece, with the old and the new side by side. The danger of the big rewrite is that the old system goes on changing while you copy it.'],
      ['How do you keep the steady share from being eaten up by features?', 'I make it visible. The work stands on the same board as the features, with a sentence about its use. Each quarter I show in one line what came of it. And I do not treat it as a reserve: if we need it for an emergency, we say so, and give it back later. If it is eaten up three times in a row, it is a decision, and I want the person who makes it to say it out loud.'],
      ['Does AI that writes code change anything here?', 'It can lower the cost of paying back: writing tests for old code, moving many files in the same way, explaining what a file does. So some things are worth it now that were not before. But it can also make new debt more quickly than a team can read it. The questions stay the same: how often do we touch it, what does it cost, and does somebody understand it? I would measure the time until a change is **live**, and not the number of lines.']
    ],
    quiz: [
      ['A file with 900 ugly lines was last changed three years ago. What do you do?', 'Leave it alone, and write down when you would look at it again.'],
      ['What are the two parts of a hotspot?', 'It is changed often, and it is hard to change.'],
      ['It costs 4 days a month today, 1 afterwards, and the work takes 15 days. When is it paid back?', 'After 5 months.'],
      ['Why does "no repairs after May" not fit into this calculation?', 'It costs nothing until the date, and then suddenly a lot. It is an appointment, not interest.'],
      ['Which two sentences show that a request is honest?', 'What moves because of it, and what happens if we do not do it.'],
      ['What is the last slice of each cleaning up?', 'To delete the old way.'],
      ['Six teams each lose half a day a week because of the build. Why does nobody repair it?', 'For each team alone it is not worth it. Somebody has to add it up: three days a week.']
    ],
    takeaways: [
      'Interest comes only when you touch it.',
      'Often changed and hard: there you begin.',
      'Ugly and quiet: leave it.',
      'Days, errors, risk, and not "mess".',
      'A range and its source, no invented sums.',
      'Tie it to something that is wanted.',
      'Slices, and a day for the deletion.',
      'Come back with before and after.'
    ],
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
    portal: {
      good: [
        'Interest is paid only when code is touched: start with hotspots (changed often AND hard to change; ignore generated files), leave ugly but quiet code alone and write that down. Say days, errors, dated risk, never "messy"; ranges with their source. Payback = work / (cost now - cost after).',
        'Pay on the way, before the feature that needs it, as a steady share, or (rarely) as a sliced project. The ask names what moves and what happens without it. Never hide it, never freeze features. Tests, new way beside it, move over, delete; then send before/after numbers.'
      ],
      code: { lang: 'js', tags: ['staff', 'prioritization'], src: "// Which files are changed often and are large? In a shell:\n//   git log --since='6 months ago' --no-merges --format= --name-only -- '*.js' '*.ts*' | sort | grep . | uniq -c | sort -rn | head\n// Then ignore generated files, and ask the team which file they fear.\n\n// Is it worth it? All in days; cost as [good case, bad case]\nfunction worth({ interestPerMonth, after = 0, cost: [low, high], usedFor }) {\n  const saved = interestPerMonth - after, win = days => saved * usedFor - days;\n  return {\n    paidBackAfterMonths: saved > 0 ? [low / saved, high / saved] : [Infinity, Infinity],\n    answer: win(high) > 0 ? 'yes' : win(low) > 0 ? 'only if it goes well' : 'no',\n  };\n}\n// worth({ interestPerMonth: 4, after: 1, cost: [12, 20], usedFor: 24 })  -> 4 to 7 months, 'yes'\n// A debt with a date (end of support) does not belong here: plan it backwards from the date.\n\n// The ask, in this order: cost today / proposal in slices / cost, and what moves / what you get / if we do not / how we will know" }
    }
  });
})();
