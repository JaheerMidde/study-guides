(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: nine teams as boxes; the state of each, what happens, and what follows from it.
  const names = ['Seats', 'Refunds', 'Search', 'Account', 'Groups', 'Luggage', 'Station', 'Meals', 'Loyalty'];
  const fr = (state, what, line, k = 'd-dim') => `${names.map((n, i) => B(14 + i * 77.4, 14, 73, 40, { '.': 'f-grey', a: 'f-yellow', x: 'f-green', w: 'f-orange' }[state[i]], [n, S.replace('d-dim', 'd-text')])).join('')}${B(14, 74, 692, 46, 'f-blue', [what, R])}${T(360, 152, line, k + ' d-small d-mid')}`;

  registerGuide('staff-influence-without-authority', {
    schema: 2,
    id: 'staff-influence-without-authority', track: 'staff', order: 4, level: 'Hard',
    title: 'Influence across teams without authority: standards, migrations and adoption',
    concepts: ['staff', 'leadership', 'communication', 'dx'],
    verified: '2026-12-26',
    goal: 'At the Otterbourne railway, travellers abroad see the wrong day on their ticket. Three teams have found the fault in one year, each has repaired it alone, and it will come up in a fourth. Florian knows how to get rid of it for good. But there are nine teams, and none of them has to listen to Florian. A message to everybody got eleven thumbs up. After a month, two places had been changed. By the end of this guide you will be able to bring something new into teams that do not report to you, in such a way that they want it, and that it gets finished.',
    question: ['You want several teams to work in a new way. You are not their manager. How do you get there?'],
    ask: [
      'What do you do **before** you write the proposal?',
      'Everybody agrees, and nobody does it. Why?',
      'One team says no. What is your first sentence?',
      'When, if at all, do you go to the **director**?'
    ],
    plain: 'You have a good idea, and other people would have to do the work. You cannot order them to. How does it happen all the same?',
    expects: [
      'That you ask first what **hurts them**, and do not begin with your solution.',
      'That you make the new way **easier** than the old one, and do the dull part yourself.',
      'That one team has it **really in use** before you ask the others.',
      'That you treat a **no** as information.',
      'That you **finish** it, and know how.'
    ],
    words: [
      ['Standard', 'An agreement: we all do this in the same way.'],
      ['Paved road', 'The way that is prepared and looked after. One may leave it, but then one walks alone. Also called golden path.'],
      ['Pilot', 'The first team that uses it in earnest, with real customers.'],
      ['Switching cost', 'What a team has to do before it gets anything out of it.'],
      ['Codemod', 'A program that changes code in many places at once.'],
      ['Brake', 'A check in CI: the old way may become rarer, but not more frequent. Also called ratchet.'],
      ['Friend in the team', 'Somebody who works there and answers questions about it. Also called champion.'],
      ['Holdout', 'A team that does not join in. Mostly it has a reason.'],
      ['Borrowed authority', 'People listen to you because somebody above you stands behind it. It can be taken back.'],
      ['Way out', 'A written possibility of not joining in.'],
      ['The long tail', 'The last tenth, which takes as long as all the rest.']
    ],
    prereqs: [['staff-rfc-design-doc', 'how a proposal is written and discussed'], ['staff-tech-debt-business', 'how to explain technical trouble to others'], ['star', 'how to tell this as a story in an interview']],
    analogy: {
      title: 'the path across the lawn',
      paras: [
        'In a park there is a paved path that goes round the lawn. Everybody walks straight across, and by now there is a brown track. The gardener puts up a sign: "Please keep to the path." It does not help. So a fence. Now people climb.',
        'The next gardener stands there for a day and watches where people are going. To the station. Then a new path is laid, exactly where the brown track was, with a light and without puddles. Nobody needs a sign. People take it because it is the easiest way. And one old man still walks round the outside. When asked, he says that the new path is too steep for his wheelchair. That was worth knowing.'
      ]
    },
    figures: [
      {
        id: 'cost', viewBox: '0 0 720 196', title: 'What you ask of the others',
        desc: 'Version one: 214 places by hand, 10 minutes each, about 36 hours for nine teams. Version two: a tool changes 172 of them, Florian opens the pull requests, 42 places remain, about 7 hours for all together.',
        caption: 'The proposal is the same in both cases. The tool was run on 214 invented places. The ten minutes are an assumption.',
        svg: `${T(14, 30, '"please change it by April"', R)}<rect class="f-red" x="14" y="42" width="576" height="34" rx="4"/>${T(602, 65, '36 hours', 'd-bold')}${T(14, 116, '"here are the pull requests"', R)}<rect class="f-green" x="14" y="128" width="112" height="34" rx="4"/>${T(138, 151, '7 hours', 'd-bold')}${T(230, 151, 'and Florian has spent three days on the tool', S)}`
      },
      {
        id: 'brake', viewBox: '0 0 720 214', title: 'With and without a brake',
        desc: 'At the start there are 214 old places. Each month 20 are removed. Without a brake, 12 new ones appear each month, since nobody knows about the new way: finished after 27 months. With a brake, none are added: finished after 11 months.',
        caption: 'Calculated: 214 places, 20 fewer per month, 12 new ones. The new ones are the ones that people forget.',
        svg: `<line class="d-line" x1="40" y1="180" x2="700" y2="180"/><line class="d-line" x1="40" y1="20" x2="40" y2="180"/><path class="d-arrow-bad" fill="none" d="M40 30 L688 180" style="marker-end:none"/><path class="d-arrow-good" fill="none" d="M40 30 L304 180" style="marker-end:none"/>${T(50, 26, '214 old places', S)}${T(56, 156, 'with a brake', 'd-good d-small')}${T(430, 96, 'without: 12 new ones a month', 'd-bad d-small')}${T(304, 200, '11 months', 'd-good d-small d-mid')}${T(688, 200, '27 months', 'd-bad d-small d-end')}`
      },
      {
        id: 'no', viewBox: '0 0 720 206', title: 'What a no can mean',
        desc: 'Four reasons and what helps. We did not know about it: tell them, in person. We have no time now: agree on a month. It does not fit our case: change the proposal. We do not believe you: show the pilot, with numbers.',
        caption: 'Four different answers. "Stubborn" is not among them, because nothing follows from it.',
        svg: `${[['"We heard about it by chance"', 'go there, before it is finished', 'f-yellow'], ['"Not in this quarter"', 'agree on a month, write it down', 'f-yellow'], ['"It does not fit our case"', 'listen, change the proposal', 'f-green'], ['"Will it really help?"', 'let the pilot team speak', 'f-green']].map(([a, b, c], i) => `${B(14, 14 + i * 46, 300, 38, 'f-grey', [a, R])}${A(`M314 ${33 + i * 46} H366`)}${B(370, 14 + i * 46, 336, 38, c, [b, R])}`).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 190', title: 'The order of things',
        desc: 'Listen, two weeks. Pilot, until it is in real use. Tool and pull requests. Brake, from the first day on which teams join. One after the other. The last ones by hand. Remove the old way.',
        caption: 'The most frequent mistake is to begin with the fourth box: a rule, without the three before it.',
        svg: `${[['listen', 'what hurts?', 'f-blue'], ['pilot', 'one team, for real', 'f-blue'], ['make it easy', 'tool, pull requests', 'f-green'], ['brake', 'nothing new in the old way', 'f-yellow'], ['one by one', 'when it suits them', 'f-green'], ['finish', 'the rest yourself', 'f-orange']].map(([a, b, c], i) => { const x = 14 + (i % 3) * 236, y = 14 + Math.floor(i / 3) * 86; return `${B(x, y, 210, 60, c, [`${i + 1}  ${a}`, 'd-bold d-small'], [b, S])}${i % 3 < 2 ? A(`M${x + 210} ${y + 30} H${x + 232}`) : ''}`; }).join('')}${A('M591 74 V86 H119 V96')}`
      },
      {
        id: 'up', viewBox: '0 0 720 190', title: 'What one takes to the director',
        desc: 'Left, wrong: Refunds refuses, please tell them. Right: Refunds and we agree that it matters. In April they have the tax rules. Which of the two comes first? One moves a person, the other a decision.',
        caption: 'Both teams go together, or at least both know the sentence beforehand.',
        svg: `${B(14, 20, 330, 56, 'f-red', ['"Refunds refuses. Please tell them."', R])}${T(179, 100, 'a complaint about people', 'd-bad d-small d-mid')}${B(376, 20, 330, 74, 'f-green', ['"We both think it matters. In April', R], ['they have the tax rules.', R], ['Which comes first?"', R])}${T(541, 118, 'a decision that only the director can make', 'd-good d-small d-mid')}${B(14, 134, 692, 40, 'f-grey', ['and it is no surprise: Quentin has known since the pilot what it is about', R])}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 170', title: 'Nine teams, eight months',
      desc: 'Seven frames. Each shows the nine teams: grey not yet, yellow under way, green finished, orange with a reason of their own. From all grey to all green.',
      svg: `<g class="step-frame" data-caption="Step 1, March: Florian does not write a message but goes round. Nine conversations of half an hour. The question is the same each time: What went wrong with dates in the past year?">${fr('.........', '&quot;What went wrong with dates in the past year?&quot;', 'three teams tell of the same fault, and did not know about each other')}</g>
        <g class="step-frame" data-caption="Step 2, April: Seats has had the most trouble with it. Marigold says: come and sit with us. In two weeks, all 41 places are changed and in use. The luggage labels need a short form, which nobody had thought of.">${fr('a........', 'Seats: 41 places, in real use', 'what is missing shows itself here, while it is still cheap')}</g>
        <g class="step-frame" data-caption="Step 3, May: not one mail about wrong days at Seats. Marigold tells it at the monthly meeting, not Florian. Three teams ask of their own accord when it is their turn.">${fr('x.a..aa..', '&quot;It took us an hour, and it is quiet now.&quot;', 'this sentence is worth more from Marigold than from Florian', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4, May: the brake goes in. Whoever adds a new old place gets a message with the right line to copy. Nobody has to tidy up anything because of it.">${fr('x.xa.xx..', 'CI: old places may fall, not rise', 'from today on it can only get better', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5, June: Refunds had said no. The reason: a deadline is not a day. That was right. The tool now leaves everything alone that has a time in it. After that, Horatio reads the rule for deadlines and signs it.">${fr('xwxx.xxa.', '&quot;A deadline is not a day.&quot;', 'the best sentence in the proposal comes from the team that was against it', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6, August: eight teams have finished. Groups has no developer left who knows the old code. Florian does not write a third reminder but does it there, with somebody from the team who reads along.">${fr('xxxxaxxxx', 'Groups: 24 places, Florian does them', 'the last ones are the work of the person who wanted it')}</g>
        <g class="step-frame" data-caption="Step 7, October: zero old places. The rule in CI becomes a simple ban, the page with the explanation shrinks to three lines. Only now is there cake, and all nine teams are named.">${fr('xxxxxxxxx', '0 old places, 0 mails since July', 'celebrate at the end, not at 80 per cent', 'd-good')}</g>`
    }],
    bigPicture: [
      'A message to everybody costs you five minutes. For each team it means: read it, understand it, find the places, change them, test, and explain it to their own manager. For that they get something which they had not missed. So they press the thumb and go on working. This is neither laziness nor ill will. It is a sensible answer to a bad offer.',
      { figure: 'cost' },
      'So change the offer. Take over the work that you can take over. Solve something that hurts **them**. And let somebody speak who has already done it. What is called "influence" is mostly this: having listened beforehand, and having done the dull part oneself.',
      { figure: 'order' }
    ],
    stepsIntro: ['The railway, the teams and the course of events are invented. What can be tried out was tried out: the fault with the day, the tool that changes the code, and the brake have five tests. The tool was run on 214 invented places, 172 of which it changed by itself.'],
    steps: [
      {
        title: 'listen before you write',
        body: [
          { stepper: 'way' },
          'Go to the teams with a question to which you do not know the answer. "What went wrong with dates in the past year?" is one. "What do you think of my library?" is not, since the only polite answer is "fine".',
          'You are looking for three things: whether the trouble really exists, what they call it, and what they have already tried. Perhaps you find out that your idea solves a problem that only you have. Then you have saved half a year.',
          'Write down who said what, and put it into the proposal with their names, if they agree. People support what they have helped to shape. That is no trick. The proposal really does get better.'
        ]
      },
      {
        title: 'write one page, with a way out',
        body: [
          'The page begins with what hurts, in the words of the teams, with a number. Then the proposal in one sentence. Then the most important paragraph, which is missing nearly always: **what it asks of you**. In hours, not in "small effort".',
          'And there is a way out in it: "If you do not want to, then not. Please tell me why." That sounds like weakness. In truth it makes you credible, and it costs little. Whoever leaves the paved road looks after their own way themselves. When this is written down, hardly anybody leaves.',
          'Some things do not have a way out: security, law, data protection. Say so just as clearly, and do not present an order as an invitation.'
        ]
      },
      {
        title: 'bring one team to the end first',
        body: [
          'A pilot is not a demonstration. It means: in real use, with real customers, everything changed. Only there do you find out what is missing. At Seats, it was the short form for the luggage labels.',
          'Choose the team by two things: it hurts there, and others listen to them. Not your friends, and not the team with the easiest case. If a respected team with a difficult case manages it, nobody else can say: "It is different with us."',
          'Agree beforehand on what you will measure. Here: mails about wrong days, and hours for the change. And let the **team** tell the result, not you.'
        ]
      },
      {
        title: 'take the dull work away',
        body: [
          '`move.js` changes the simple places by itself, and names the others with line and text. It does not guess. If a call has options, or if the date comes from elsewhere, a person looks at it. 172 out of 214 is enough. For the rest, a cleverer tool would take longer than the people.',
          'Open the pull requests yourself, small, one per team, with an explanation of three sentences. Reading takes a quarter of an hour. This is the difference between "please do" and "please look".',
          'Then questions. Answer them within an hour in the first weeks. Write each answer into the guide, so that it is asked only once. And find one person in each team who understands it. Nine friends answer more questions than you do, and earlier.'
        ]
      },
      {
        title: 'put in the brake early',
        body: [
          { figure: 'brake' },
          'While you remove old places, others write new ones. Not to annoy you: they copy from the file next door. With 12 new ones a month, 11 months turn into 27.',
          '`fewer` compares the number per team with the number stored. Less is fine and is stored at once. More is an error, with a message that contains the right line. Nobody has to tidy up old code before they may publish something. That is the reason why this rule is accepted, and a complete ban is not.',
          { callout: { kind: 'warn', paras: ['Put in the brake only after the new way is really there and explained. A ban without an alternative teaches the teams to switch your checks off.'] } }
        ]
      },
      {
        title: 'treat a no as information',
        body: [
          { figure: 'no' },
          'Horatio had said no, in one line. The first answer was wrong: "It is only an hour, the others have done it." Whoever says that is no longer asking.',
          'The second attempt began with: "What would go wrong at your end?" And something would have gone wrong. A deadline for a refund depends on the time zone, and the tool would have flattened it. The proposal had a hole, and only the team that was against it had seen it.',
          'If there is really no time, agree on a month and write it into the list. "In June" is an answer that one can work with. And if there is a good reason not to join in at all, write this down too, with a date for looking at it again. An exception with a reason does not weaken the agreement. A secret one does.'
        ]
      },
      {
        title: 'take decisions upstairs, not people',
        body: [
          { figure: 'up' },
          'Sometimes both sides are willing, and there is still no room in the quarter. You cannot solve this between you, because it is not about dates but about order. For that there is a director. So go there together: "We both think it matters. In April there are the tax rules. Which comes first?"',
          'Do not surprise anybody. Quentin should have heard of the matter since the pilot, in two sentences per month. If the first conversation is about a quarrel, you have waited too long.',
          'And then finish it. The last tenth has a reason for being last: code that nobody knows, a team without people. Reminders do not help there. This is your work. It is over when the old way has been removed, not when most have changed over.',
          { table: { title: 'What to say, and what better not', head: ['Situation', 'Rather not', 'Better'], rows: [
            ['At the beginning', '"I have built something"', '"What went wrong last year?"'],
            ['The proposal', '"Best practice"', '"31 mails, 3 teams, 7 hours"'],
            ['The request', '"Please change it by April"', '"Here is the pull request"'],
            ['The no', '"The others have done it"', '"What would go wrong for you?"'],
            ['No time', '"It is only an hour"', '"Which month suits you?"'],
            ['Going to the director', '"They refuse"', '"What comes first?"'],
            ['At 80 per cent', '"Nearly finished!"', '"Four teams, by October"']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, tell **one** case, from the beginning to the end, and not the seven steps. Choose one in which somebody was against it and was right about something. That is the part that people remember, since it shows how you listen.',
      'Be ready for the question "What would you do differently?" A good answer here: "The brake. I put it in two months too late, and during that time 24 new places appeared."'
    ],
    staffIntro: 'A staff-level answer adds four things: when one should leave it, how one looks after the road, where one\'s own standing comes from, and how one hands it over.',
    staffPoints: [
      { title: 'Not everything needs to be the same', body: [
        'A standard costs something for ever. Each team that joins is one that you have to take along with each change. So ask of each idea: what happens if every team does it differently? With dates on a ticket, travellers are harmed. With the names of test files, nobody is. Choose two or three things a year in which being the same really helps, and leave the rest in peace. Whoever proposes something each month is soon no longer read. Your influence is a purse, and you pay with it each time.',
        { callout: { kind: 'staff', paras: ['Also stop your own standards. Once a year, go through what you have brought in, and ask: does anybody still need this? Removing a rule that has outlived its use earns more trust than three new ones.'] } }
      ] },
      { title: 'A road has to be looked after', body: [
        'At Spotify they speak of golden paths: "opinionated and supported". The second word is the expensive one. If `@otter/days` breaks something twice and nobody answers for three days, the teams will build their own again, and they will be right. So settle this before you ask the first team: who repairs, how quickly, who reads along with changes, what happens when you are ill? If there is no answer, the most honest standard is a page in the wiki with six lines to copy.'
      ] },
      { title: 'Where your standing comes from', body: [
        'Partly it is borrowed. People listen because somebody above you stands behind it, and this can end. So keep that person informed, with facts from the teams and without surprises. The other part is your own, and it grows slowly: from promises kept, from pull requests that were right, from the times when you said "you are right, I will change it". It is lost quickly if you present other people\'s work as yours. So name them, above all when they are not in the room.'
      ] },
      { title: 'Make yourself unnecessary', body: [
        'If every question about dates lands with you in October, it is not a standard but a hobby. A sign that it has worked: a team that you never spoke to uses it, and somebody else answers a question before you have read it. For that, there must be an owner after you, a team and not a person. Say at the beginning when you will leave. And when Horatio explains the difference between a day and a deadline to a new colleague, without mentioning you, then you have done it well.'
      ] }
    ],
    walks: [
      { label: 'proposal.txt: one page (invented)', lang: 'text',
        code: `SAME DAY FOR EVERYBODY                       Florian, 3 March, one page

What hurts     Travellers outside Britain see the day BEFORE their
               journey. 31 mails in twelve months, at Seats, Refunds
               and Groups. Each team has found and fixed it alone.

Why it returns new Date('2026-05-01') means midnight in London. In
               New York that is still 30 April. The code looks right,
               and at our desks it IS right.

Proposal       showDay('2026-05-01') from @otter/days. 6 lines.

What it asks   214 places in nine teams. A tool changes 172 of them.
of you         I open the pull requests. You read them, and look at
               42 places by hand: about 7 hours for all nine teams
               together.

What I have    Changed since the first draft: a short form for the
from you       luggage labels (Marigold), and refunds keep the time
               (Horatio). Thank you both.

If you do not  Then not. Please tell me why, so that I can write it
want to        down here. You look after your own version yourselves.

Not in this    Times, time zones of stations, calendars.

Decision       17 March. Until then every sentence here can change.`,
        notes: [
          'Two paragraphs do the work: "What it asks of you" and "If you do not want to".',
          '"What I have from you" changes with each version. Whoever finds themselves in it reads on.'
        ] },
      { label: 'move.js: the dull part', lang: 'js',
        code: `// Changes  new Date(x).toLocaleDateString()  into  showDay(x). Leaves alone what it does not understand.
import ts from 'typescript';

export function move(source, file = 'x.tsx') {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = [], byHand = [];
  (function visit(node) {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
        && node.expression.name.text === 'toLocaleDateString') {
      const made = node.expression.expression;
      const simple = ts.isNewExpression(made) && made.expression.getText() === 'Date'
        && made.arguments?.length === 1 && node.arguments.length === 0;
      const line = tree.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      if (simple) edits.push([node.getStart(), node.getEnd(), \`showDay(\${made.arguments[0].getText()})\`]);
      else byHand.push({ line, text: node.getText() });
    }
    ts.forEachChild(node, visit);
  })(tree);
  let text = source;
  for (const [from, to, now] of edits.reverse()) text = text.slice(0, from) + now + text.slice(to);
  if (edits.length && !/import .*\\bshowDay\\b/.test(source)) text = \`import { showDay } from '@otter/days';\\n\` + text;
  return { text, done: edits.length, byHand };
}`,
        notes: [
          'It works on the syntax tree and not with search and replace. So comments and strings remain as they are.',
          '`byHand` is as important as the changes: a list of places that a person has to look at.'
        ] },
      { label: 'fewer.js: the brake', lang: 'js',
        code: `// The number of old uses per team may fall, and must not rise.
export function fewer(before, now) {
  const teams = [...new Set([...Object.keys(before), ...Object.keys(now)])].sort();
  const rose = [], next = {};
  for (const team of teams) {
    const was = before[team] ?? 0, is = now[team] ?? 0;       // a new team starts at zero
    if (is > was) rose.push(\`\${team}: \${was} before, \${is} now\`);
    const left = Math.min(was, is);
    if (left) next[team] = left;                              // what has been won stays won
  }
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  return { ok: rose.length === 0, rose, next, left: sum(now), finished: teams.filter(t => before[t] && !now[t]) };
}`,
        notes: [
          'Store `next` after each merge into the main branch. Then a team that has cleaned up cannot slip back.',
          'The message in CI should contain the correct line, the page with the explanation, and a name.'
        ] },
      { label: 'horatio.txt: the same conversation twice (invented)', lang: 'text',
        code: `FIRST ATTEMPT, by message
Florian   Hi Horatio, all teams are to use @otter/days by April.
          Refunds still has 38 places. When can you do it?
Horatio   We have no time for this.
Florian   It is only an hour. The others have done it.
(no answer)

SECOND ATTEMPT, over a cup of tea
Florian   You were against it, and I do not know why yet. What would
          go wrong at your end?
Horatio   A refund has a deadline. It runs until 23:59, and then it
          matters WHICH zone. If somebody turns that into a "day",
          we pay out wrongly.
Florian   I did not know that. So a day and a deadline are two
          different things, and showDay must never touch a deadline.
Horatio   Exactly. And in April we have the new tax rules.
Florian   Two suggestions. The tool leaves out everything that has a
          time in it, and tells you where. And Refunds gets its turn
          in June. Would you read the rule for deadlines before I
          send it round?
Horatio   Send it to me. June is fine.`,
        notes: [
          'The first attempt has a date, a number and a comparison. All three close the conversation.',
          'The second one ends with a task for Horatio. Whoever checks a rule is no longer against it from outside.'
        ] }
    ],
    demos: [
      {
        title: 'Would you say yes?',
        intro: 'You lead one of the nine teams. Somebody comes with a proposal. Change what it asks of you and what it brings.',
        markup: `<div class="demo-controls"><label>Places in your code <input type="range" class="ye-n" min="0" max="60" value="38"></label><label>Done by a tool, in per cent <input type="range" class="ye-t" min="0" max="100" step="5" value="0"></label><label>Trouble it saves you, in hours per year <input type="range" class="ye-s" min="0" max="30" value="4"></label><label><input type="checkbox" class="ye-b"> your quarter is full</label></div>
          <div class="demo-stage"><p class="ye-out"></p></div><p class="demo-readout ye-read" aria-live="polite"></p>`,
        css: '.ye-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const n = +$('.ye-n').value, t = +$('.ye-t').value, s = +$('.ye-s').value, hours = n * (1 - t / 100) / 6 + (n && t ? .25 : 0), f = x => x.toFixed(1); G.put($('.ye-out'), `costs you now     ${f(hours)} hours\nsaves you a year  ${f(s)} hours`); const busy = $('.ye-b').checked, small = hours <= 1; G.put($('.ye-read'), hours === 0 ? 'Yes. It costs nothing.' : s === 0 && !small ? 'No. Why should you?' : small ? (busy ? 'Yes, even now. An hour can always be found.' : 'Yes.') : busy ? 'Not now. Ask for a month that suits you.' : hours <= s ? 'Yes. It pays within a year.' : 'A thumb up, and then nothing happens.'); }
          for (const s of ['.ye-n', '.ye-t', '.ye-s', '.ye-b']) $(s).addEventListener('input', show); show();
        },
        read: 'Begin as it is: a thumb up. Do not touch the benefit. Raise only the share that a tool does, to 90. Then fill the quarter.'
      },
      {
        title: 'When will it be finished?',
        intro: '214 old places. Each month some are removed, and some are added, because people copy from old files.',
        markup: `<div class="demo-controls"><label>Removed per month <input type="range" class="fi-r" min="5" max="40" value="20"></label><label>Added per month <input type="range" class="fi-a" min="0" max="25" value="12"></label><label>Brake from month <select class="fi-b"><option value="0">never</option><option value="1">1</option><option value="4">4</option><option value="8">8</option></select></label></div>
          <div class="demo-stage"><p class="fi-out"></p></div><p class="demo-readout fi-read" aria-live="polite"></p>`,
        css: '.fi-out{margin:0;font:13px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const r = +$('.fi-r').value, a = +$('.fi-a').value, b = +$('.fi-b').value; let n = 214, m = 0; const rows = []; while (n > 0 && m < 60) { m++; n = Math.max(0, n - r + (b && m >= b ? 0 : a)); if (m % 4 === 0 || !n) rows.push(`month ${String(m).padStart(2)}  ${'■'.repeat(Math.ceil(Math.min(n, 400) / 8))} ${n}`); } G.put($('.fi-out'), rows.slice(0, 8).join('\n')); G.put($('.fi-read'), n > 0 ? 'Never finished. As much is added as is removed, or more.' : `Finished after ${m} months.`); }
          for (const s of ['.fi-r', '.fi-a', '.fi-b']) $(s).addEventListener('input', show); show();
        },
        read: 'First without a brake: 27 months. Then double the effort, 40 per month: 8. Now back to 20, and the brake from month 1: 11, without anybody working more.'
      }
    ],
    mistakes: [
      { wrong: 'A message to everybody, and then waiting.', right: 'Conversations first, then one team, then the others one by one.' },
      { wrong: '"It is only a small effort."', right: 'Say how many hours. And take off as many of them as you can.' },
      { wrong: 'Choosing the easiest team as the pilot.', right: 'One where it hurts and to which others listen.' },
      { wrong: 'A complete ban on the first day.', right: 'A brake: nothing new in the old way. Nobody is stopped because of old code.' },
      { wrong: '"Refunds is being stubborn."', right: 'Refunds had found a hole in the proposal. Ask what would go wrong.' },
      { wrong: 'Going to the director with a complaint.', right: 'With a question of order, together with the other team.' },
      { wrong: 'Celebrating at 80 per cent.', right: 'Then nobody does the rest. Celebrate when the old way is gone.' }
    ],
    say: [
      'I begin with a question to each team: what went wrong in this area over the past year? If nobody has the trouble that I want to solve, I stop. If they have it, the proposal begins with their words and a number.',
      'Then I bring one respected team to the end, with real customers. After that I take as much work as possible off the others: a tool for the simple places, and I open the pull requests myself. They only have to read.',
      'As soon as the new way exists, I put in a check that lets the old one only become rarer. This stops new cases without stopping anybody\'s work.',
      'If a team says no, I ask what would go wrong at their end. Often they have seen something. If it is really about time, we go to the director together, with the question what comes first. And I do the last cases myself, because it is finished only when the old way is gone.'
    ],
    follow: [
      ['What if a team does not want to, and there is no good reason?', 'First check whether you have really understood it. "No good reason" often means "not told me". If there is none, ask what it costs the others when this one team goes its own way. Frequently: little. Then let it be, write it down, and look after the other eight. After half a year the team is alone with its own version and mostly comes by itself. If it does cost the others something, such as wrong tickets for travellers, then it is no longer a matter of taste. Then the managers of both teams have to decide, with you giving them the facts.'],
      ['How do you do this in a company where nobody knows you?', 'With something small. Mend a fault that annoys several teams, without asking for anything in return. Answer questions in the shared channel. Read other people\'s proposals carefully and leave a useful remark. After two months people know your name for a reason. And look for somebody who has been there for a long time, and ask: "Has anybody tried this before?" The answer is nearly always yes, and there is a story to it which you must know before you begin.'],
      ['How do you measure whether it was worth it?', 'With the number from the beginning. It said "31 mails in twelve months", so count the mails again. The number of teams that have changed over is a measure of your work, not of its use. If all nine have joined and the mails go on coming, you have finished the wrong thing. Also ask after half a year: "Would you do it again?" If a team says no, you learn more than from any diagram. And reckon honestly: three days for the tool, seven hours for the teams, against three teams that had looked for the same fault.'],
      ['Is a clear instruction from above not quicker?', 'For some things, yes. If there is a security hole, nobody should be won over, it should be closed, today. An instruction also works if everybody agrees and only the order is unclear. It works badly for everything that has to be done with understanding. People then fulfil the letter: the old call is gone, and in its place there is one that does the same thing under another name. And you do not hear about the hole which Horatio had found, since nobody argues with an instruction. They just suffer it.'],
      ['How do you deal with a second standard that another team is spreading?', 'Talk to them before the others have to choose. Mostly both solve a slightly different problem. Go through three real cases together, and write down which one suits what. Often one of the two is better, and it is not always yours. Then help it to win, and publicly. I know of no quicker way of gaining trust than burying one\'s own proposal in favour of a better one. The worst solution is that both go on: nine teams, two standards, and a third one that is to unite them.']
    ],
    quiz: [
      ['Which question do you ask before you write a proposal?', 'What went wrong in this area over the past year? One to which you do not know the answer.'],
      ['Eleven thumbs up, and nothing happens. Why?', 'The offer costs more than it brings, or the cost is not stated. Agreeing is free, changing is not.'],
      ['How do you choose the pilot team?', 'It hurts there, and others listen to them. Not the easiest case.'],
      ['What does the brake permit, and what not?', 'The old way may become rarer. New cases are stopped. Old code stops nobody.'],
      ['Horatio says no. What is the first sentence?', '"What would go wrong at your end?"'],
      ['With which sentence do you go to the director?', '"We both think it matters, and there is no room for both. Which comes first?"'],
      ['When is it finished?', 'When the old way has been removed. Not when most teams have changed over.']
    ],
    takeaways: [
      'Ask what hurts before you propose anything.',
      'Say in hours what it asks of others.',
      'Take the dull part yourself.',
      'One team to the end, then the rest.',
      'A brake early, a ban late.',
      'A no is information.',
      'Take decisions upstairs, never people.',
      'The last tenth is your work.'
    ],
    related: ['staff-rfc-design-doc', 'staff-tech-debt-business', 'migration', 'staff-mentoring-code-review', 'beh-cross-team-dependency'],
    staff: [
      'Two or three standards a year. Influence is a purse.',
      'Settle who repairs it before you ask the first team.',
      'Keep your sponsor informed, name the people who did it.',
      'It has worked when somebody else answers the question.'
    ],
    sources: [
      ['Will Larson: Staying aligned with authority', 'https://staffeng.com/guides/staying-aligned-with-authority/'],
      ['Will Larson: Migrations', 'https://lethain.com/migrations/'],
      ['Spotify: How we use golden paths', 'https://engineering.atspotify.com/2020/08/how-we-use-golden-paths-to-solve-fragmentation-in-our-software-ecosystem/'],
      ['Team Topologies: thinnest viable platform', 'https://teamtopologies.com/key-concepts-content/what-is-a-thinnest-viable-platform-tvp'],
      ['Martin Fowler: Mind the platform execution gap', 'https://martinfowler.com/articles/platform-prerequisites.html'],
      ['Staff Engineer: guides', 'https://staffeng.com/guides/'],
      ['TypeScript: using the compiler API', 'https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API']
    ],
    portal: {
      good: [
        'Ask each team what went wrong last year **before** proposing. One page: what hurts (with a number), the proposal, **what it asks of you in hours**, and a way out. Bring one respected team to the end with real customers, and let **them** tell it. Take the dull work yourself: a codemod for the simple places, and you open the pull requests.',
        'Put in a **brake** early: old uses may fall, not rise. Treat a **no** as information ("What would go wrong at your end?"). Take to the director a question of order, never a complaint about people, and never a surprise. Do the last tenth yourself, remove the old way, and only then celebrate.'
      ],
      code: { lang: 'js', tags: ['staff', 'adoption', 'ratchet', 'codemod'], src: "// The number of old uses per team may fall, and must not rise. Run in CI.\nexport function fewer(before, now) {\n  const teams = [...new Set([...Object.keys(before), ...Object.keys(now)])];\n  const rose = [], next = {};\n  for (const team of teams) {\n    const was = before[team] ?? 0, is = now[team] ?? 0;   // a new team starts at zero\n    if (is > was) rose.push(`${team}: ${was} before, ${is} now`);\n    if (Math.min(was, is)) next[team] = Math.min(was, is); // what is won stays won\n  }\n  return { ok: rose.length === 0, rose, next };\n}\n\n// Message in CI: say what to write instead, not only what is forbidden.\n//   new Date(x).toLocaleDateString()  shows the wrong day abroad.\n//   Please write:  showDay(x)   from '@otter/days'\n//   Why: /docs/days   Questions: Marigold (Seats), Horatio (Refunds)" }
    }
  });
})();
