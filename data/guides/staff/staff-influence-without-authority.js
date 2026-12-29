(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('staff-influence-without-authority', {
    schema: 3,
    id: 'staff-influence-without-authority',
    track: 'staff',
    order: 4,
    level: 'Hard',
    title: 'Influence across teams without authority: standards, migrations and adoption',
    concepts: ['staff', 'leadership', 'communication', 'dx'],
    verified: '2026-12-29',
    goal: 'After this guide you can get several teams to take over something new, although none of them has to do what you say.',
    ask: ['What went wrong for these teams in the past year?', 'How many hours does it cost **them**?', 'Who has already tried this, and what became of it?', 'When is it finished?'],
    plain: 'Nine teams build one shop, and each formats prices differently. You have built a good shared function. You write to everybody: "Please use it from now on." 14 people react with a thumbs up. Three months later, one team is using it: yours. You are not their boss. You cannot order anything. How do you get the other eight to take part, and gladly?',
    start: {
      know: 'You know how a proposal (RFC) is written, and how a story is told in an interview.',
      need: 'People change something if two things come together: it solves **their** problem, and it costs them **little**. You can work on both, without any power. A thumbs up is neither of the two.'
    },
    words: [
      ['Influence', 'Others do something although they do not have to.'], ['Standard', 'We all do it this way.'], ['Paved road', 'The recommended way is also the easiest one.'], ['Switching cost', 'What changing over costs a team.'], ['Pilot', 'One team goes first, for real.'], ['Codemod', 'A program that changes code by itself.'], ['Brake', 'A check: the old way may not become more.'], ['Holdout', 'A team that does not take part.'], ['Escalation', 'Ask somebody with more authority to decide.']
    ],
    big: [
      { figure: 'scale' },
      { ordered: ['Listen first.', 'One page.', 'One team to the end.', 'Take the work away.', 'A brake.', 'A "no" is information.'] }
    ],
    lesson: [
      {
        title: 'Listen first',
        body: [
          { word: ['Influence', 'It does not begin with a good argument, but with a question: "What went wrong for you with prices in the past year?" Go to each team, 20 minutes.'] },
          'Three things can come out:',
          { list: ['They have the same trouble. Then your proposal begins with **their** words.', 'They have a different trouble. Perhaps it is more important than yours.', 'They have none. Then stop here. A solution without a problem is taken over by nobody.'] },
          { play: { id: 'listen', title: 'Try it: what do they really say?', js: "const talks = [\n  { team: 'basket', trouble: ['prices', 'slow tests'] }, { team: 'search', trouble: ['prices'] }, { team: 'account', trouble: ['slow tests'] },\n  { team: 'invoice', trouble: ['prices', 'slow tests'] }, { team: 'help', trouble: ['slow tests'] },\n];\nconst count = {};\nfor (const t of talks) for (const x of t.trouble) (count[x] ??= []).push(t.team);\nfor (const [what, teams] of Object.entries(count).sort((a, b) => b[1].length - a[1].length)) console.log(what.padEnd(11), teams.length, 'teams:', teams.join(', '));", task: 'You wanted to improve the prices. What do these conversations tell you?' } },
          'And ask: "Has anybody tried this before?" The answer is nearly always yes. Find out why it came to nothing.',
          { think: { q: 'Why speak with each team by itself, and not all together in one meeting?', a: 'In a large round nobody says "we have a hole there". And in the single conversation you already learn who will be against it, and why.' } }
        ]
      },
      {
        title: 'Who decides, and who is listened to?',
        body: [
          'You need the agreement of eight teams. So eight conversations? Not quite. In each group there are people whose opinion the others wait for. Often they have no title for it.',
          { table: { title: 'Four people to find', head: ['Person', 'How you recognise them', 'What you need from them'], rows: [
            ['the owner of the decision', 'their name stands under earlier decisions', 'a yes'],
            ['the one who is asked', 'in discussions everybody waits for them', 'that they have read it, and are not surprised'],
            ['the one who bears the work', 'their team has the most old places', 'an honest number'],
            ['the one who was burnt', 'says "we already had that once"', 'the story of why it failed']
          ] } },
          'Speak to the last one **first**. They are the best tester of your plan. If they say in a meeting later "This time it was thought of", this is worth more than ten slides.',
          'How do you begin such a conversation? Not with your plan. A sentence that nearly always works: "I believe there is trouble with X. I may be wrong. How is it with you?" Then keep quiet. Most people need ten seconds before they say the important thing.',
          'And in the large meeting nobody should hear it for the first time. A surprise makes people careful, and careful people say no. So the meeting is only the place where the yes becomes visible.',
          { think: { q: 'Is it not secretive to talk to everybody beforehand?', a: 'Only if you tell everybody something different. Tell all the same thing, and write down openly who has said what. Then it is good preparation.' } }
        ]
      },
      {
        title: 'One page',
        body: [
          { word: ['Standard', 'Then write it down. Not ten pages, but **one**, with four parts:'] },
          { ordered: ['**What hurts**, with a number: "31 complaints about wrong prices in twelve months, from six teams."', '**The proposal**, in three sentences.', '**What it costs you**: "about four hours for each team, of which we take over three."', '**The way out**: "Whoever has a good reason can do it differently and writes it down here."'] },
          { word: ['Switching cost', 'The third point is missing in nearly every proposal. But it is the first thing that a team thinks about. If you name it honestly, they believe the rest as well.'] },
          { think: { q: 'Why a way out? Does it not weaken the standard?', a: 'The other way round. Without it, one single special case brings down the whole thing. With it, there are eight teams on the standard and one well-founded exception.' } }
        ]
      },
      {
        title: 'One team to the end',
        body: [
          { word: ['Pilot', 'Do not begin with all of them. Take **one** team, and go with it all the way to the real visitors.'] },
          'Which one? Not your own (it proves nothing) and not the easiest. But one that has the trouble **and** to which the others listen.',
          { stepper: 'grow' },
          'You will find mistakes in your solution. That is good: better with one team than with eight.',
          'And then let **them** tell about it. "It took us one afternoon, and the complaints have stopped." From the basket team, this is worth more than any presentation by you.',
          { play: { id: 'pilot', title: 'Try it: which team first?', js: "const teams = [\n  { name: 'yours', trouble: 2, heard: 1, effort: 1 }, { name: 'help', trouble: 0, heard: 1, effort: 1 },\n  { name: 'basket', trouble: 9, heard: 3, effort: 2 }, { name: 'invoice', trouble: 12, heard: 2, effort: 5 },\n];\nconst value = t => t.name === 'yours' ? 0 : t.trouble * t.heard / t.effort;\nfor (const t of teams.toSorted((a, b) => value(b) - value(a))) console.log(t.name.padEnd(8), value(t).toFixed(1));", task: 'The invoice team has the most trouble. Why is it nevertheless not first?' } },
          { think: { q: 'The pilot team says after two weeks: "It does not work for us." Is the whole thing dead?', a: 'No, now you know something that you did not know before. Improve it with them. If it cannot be solved, you have saved seven teams from it.' } }
        ]
      },
      {
        title: 'Take the work away',
        body: [
          { word: ['Paved road', 'People take the easiest way. So make yours the easiest: better documentation, a template, quick help.'] },
          { word: ['Codemod', 'A program that replaces the simple places by itself. And **you** open the pull request in each team\'s repository. They only have to read and press "Merge".'] },
          { play: { id: 'codemod', title: 'Try it: the simple places by itself', js: "const files = ['x = \"₹\" + price.toFixed(2)', 'y = \"₹\" + total.toFixed(2)', 'z = \"₹\" + (a - b * rate).toFixed(2)', 'w = euro ? \"€\" + p : \"₹\" + p'];\nlet done = 0;\nfor (const line of files) {\n  const next = line.replace(/\"₹\" \\+ (\\w+)\\.toFixed\\(2\\)/, 'money($1)');\n  if (next !== line) done++;\n  console.log(next === line ? 'BY HAND ' : 'done    ', next);\n}\nconsole.log(done, 'of', files.length, 'without anybody having to think');", task: 'Why leave the last two to a person, instead of making the program cleverer?' } },
          'A team that needs four hours finds no time for months. A team that has to read a pull request does it on the same day.',
          { demo: 0 },
          { think: { q: 'Is it fair that you do the work for the others?', a: 'It is quicker: you do it nine times and get faster each time. They would each have to learn it once. And you see what is awkward about your solution.' } }
        ]
      },
      {
        title: 'A brake',
        body: [
          'While you are changing the old places, new ones arise elsewhere, since nobody knows about the new way. You are bailing out a boat with a hole.',
          { word: ['Brake', 'So put in a check early on: the number of old places in each team may **fall but not rise**. Nobody is stopped because of old code. Only new code of the old kind is stopped.'] },
          { play: { id: 'brake', title: 'Try it: fall yes, rise no', js: "function check(before, now) {\n  const rose = Object.keys(now).filter(t => now[t] > (before[t] ?? 0));\n  return rose.length ? 'RED for ' + rose.join(', ') + ': please use money(). Help: channel #prices' : 'green';\n}\nconst before = { basket: 0, search: 14, invoice: 40 };\nconsole.log(check(before, { basket: 0, search: 14, invoice: 40 }));\nconsole.log(check(before, { basket: 0, search: 9, invoice: 40 }));\nconsole.log(check(before, { basket: 1, search: 14, invoice: 40 }));", task: 'What would happen if you forbade all old places on the first day?' } },
          'The message has to help: what is wrong, what to write instead, whom to ask. Not only "not permitted".',
          { think: { q: 'When is the right moment for the brake?', a: 'As soon as the new way really works, so after the pilot. Before that you would forbid something without offering anything in its place.' } }
        ]
      },
      {
        title: 'How far are we?',
        body: [
          '"How is the standard doing?" If you answer "quite well", nobody believes you. You need one picture that everybody can open, and that makes itself every night:',
          { play: { id: 'progress', title: 'Try it: who is where?', task: 'Which team would you call tomorrow, and what would you say?', js: "const teams = [\n  { name: 'basket',  old: 0,  weekAgo: 0,  owner: 'Asha' },\n  { name: 'search',  old: 6,  weekAgo: 14, owner: 'Ravi' },\n  { name: 'account', old: 21, weekAgo: 21, owner: 'Meena' },\n  { name: 'invoice', old: 33, weekAgo: 30, owner: 'Tom' },\n];\nfor (const t of teams.toSorted((a, b) => a.old - b.old)) {\n  const change = t.old - t.weekAgo;\n  const state = t.old === 0 ? 'done' : change < 0 ? `moving, about ${Math.ceil(t.old / -change)} weeks left` : change === 0 ? 'standing still' : 'getting WORSE';\n  console.log(t.name.padEnd(8), '#'.repeat(t.old).padEnd(34), String(t.old).padStart(2), state);\n}" } },
          'Look at the change and not at the number. "21" can be fine if last week it was 40. "33, and rising" means: here somebody does not know about the new way, or it does not fit.',
          'Do not use this picture to put a team in the pillory. If you show it in front of everybody with a red mark, you get a no for the next five years.',
          'Call instead: "I see that new ones are being added in your code. Is something missing in the new way?" In half of the cases, something **is** missing.',
          { think: { q: 'Management asks for a ranking list of the teams. Do you make it?', a: 'Rather a list of obstacles: "Two teams are waiting for the currencies, one has a freeze until March." A ranking list leads to teams deleting places without solving the problem.' } }
        ]
      },
      {
        title: 'A "no" is information',
        body: [
          { word: ['Holdout', 'One team says no. Your first sentence is not "But all the others …", but: "What would go wrong for you?"'] },
          'Often they have seen something that you overlooked: they need prices in 14 currencies, or they are allowed to change nothing until March. Then improve it, or make an exception.',
          { word: ['Escalation', 'If it is really only about time: go to the person who is responsible for both, **together** with the other team. Not with a complaint, but with a question of order: "Both are important. What comes first?" And never as a surprise.'] },
          'And at the end the last tenth. It is the most laborious, and nobody feels like it. Do it yourself. It is finished only when the **old way has been deleted**.',
          { demo: 1 },
          { think: { q: 'How do you tell this in an interview?', a: 'First whom you listened to, and what you changed because of it. Then the first team, and what you took off the others. Then a number. And one team that said no, with what you learned from it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'If you are new', body: [
        'Nobody knows you, so first solve something small for others. Whoever has helped three teams is listened to when making the fourth suggestion.'
      ] },
      { title: 'Borrowed authority', body: [
        '"The director wants it" works once. After that, people do only what is checked. Use it for deadlines that come from outside, such as a law, and say honestly where they come from.'
      ] },
      { title: 'Was it worth it?', body: [
        'Measure the number from the beginning again: the complaints, not the number of teams. Nine teams on the new way and still 31 complaints means: well introduced, but the wrong thing.'
      ] },
      { title: 'When to give up', body: [
        'If the pilot shows no use, or if three teams have good reasons against it. Write down what you learned and say so openly. This brings more trust than going on.'
      ] }
    ],
    walk: [
      'A complete answer to "Tell me how you influenced several teams". It is (invented), and only shows the shape:',
      { table: { title: 'An example (invented)', head: ['Part', 'Sentence'], rows: [
        ['Situation', '"Nine teams formatted prices differently. In a year there were 31 complaints about it."'],
        ['Listen', '"I talked to each team. For six of them it was a real problem, for three not."'],
        ['Pilot', '"We began with the basket team. After a week we noticed that my function could not do discounts, and changed it."'],
        ['Take away', '"For the others I wrote a small program and opened the pull requests myself. It cost each team about an hour."'],
        ['No', '"The invoice team refused. They need the prices of old invoices unchanged. They got an exception."'],
        ['Result', '"After four months eight teams were on it, and there were two complaints instead of 31."'],
        ['Learned', '"Next time I would talk to the invoice team first, and not last."']
      ] } },
      'And the brake, as a small program for the pipeline:',
      { code: { label: 'brake.js', lang: 'js', src: "// the number of old places per team may fall and must not rise\nexport function brake(before, now) {\n  const teams = new Set([...Object.keys(before), ...Object.keys(now)]);\n  const rose = [], next = {};\n  for (const team of teams) {\n    const was = before[team] ?? 0, is = now[team] ?? 0;       // a new team begins at zero\n    if (is > was) rose.push({ team, was, is });\n    next[team] = Math.min(was, is);                            // what has been won stays won\n  }\n  return { ok: rose.length === 0, rose, next };\n}\n\nexport const message = ({ team, was, is }) =>\n  `${team}: ${was} old places before, now ${is}.\\nPlease write money(price) instead of \"₹\" + price.toFixed(2).\\nQuestions, or a good reason against it? Channel #prices.`;" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['Math.min(was, is)', 'What is once better stays the new limit.'],
        ['or a good reason against it?', 'The way out is in the message.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A message to everybody, and then waiting.', right: 'First conversations, then one team, then the others one by one.' },
      { wrong: '"It is only a small effort."', right: 'Name the hours, and take over most of them.' },
      { wrong: 'The easiest team as a pilot.', right: 'One with the trouble, to which others listen.' },
      { wrong: 'Forbidding all old code on the first day.', right: 'A brake: only nothing new.' },
      { wrong: 'Going to the boss with a complaint.', right: 'With a question of order, and together with the other team.' }
    ],
    say: [
      'I begin with conversations: what went wrong for you? If nobody has the trouble, I stop. If they have it, the proposal begins with their words and a number.',
      'Then I go with one respected team all the way to real visitors, and let them tell about it. After that I take off the others as much work as possible: a small program for the simple places, and I open the pull requests.',
      'A check makes sure that the old way only becomes less. Nobody is stopped because of old code.',
      'If a team says no, I ask what would go wrong for them. Often they have seen something. And I do the last tenth myself, since it is finished only when the old way is gone.'
    ],
    follow: [
      ['What if a team refuses without a good reason?', 'First ask once more whether you have understood it. Then ask what it costs the others. If little, let it be and come back in half a year. If much, the two managers decide, with your facts.'],
      ['Is that not the task of a manager?', 'A manager can decide **that** something is done. That it fits, is easy and is really used, somebody has to see to who knows the code.'],
      ['How long does something like this take?', 'For nine teams, reckon with months, not weeks. The first half goes quickly, the last two teams take as long as all the others.'],
      ['How do you keep it alive afterwards?', 'With a name behind it: who maintains it, where does one ask, how quickly does one get an answer? Without an owner, the next own version arises after a year.'],
      ['Whom do you talk to first?', 'To the person who has seen an earlier attempt fail. They tell me what my plan is missing. Then to those on whom the others wait. In the large meeting nobody is surprised.'],
      ['How do you measure adoption?', 'The number of old places per team, automatically every night, and its change. If it stands still, I ask what is missing in the new way.']
    ],
    quiz: [
      ['When do people change something?', 'If it solves their problem and costs them little.'],
      ['What do you do before the proposal?', 'Ask each team what went wrong.'],
      ['Which team is a good pilot?', 'One with the trouble, to which others listen.'],
      ['What does the brake do?', 'The number of old places may fall but not rise.'],
      ['What is your first sentence after a no?', '"What would go wrong for you?"'],
      ['When is it finished?', 'When the old way has been deleted.'],
      ['A team has 33 old places, last week it was 30. What does that tell you?', 'New ones are being added. Either they do not know the new way, or it does not fit. So call and ask.']
    ],
    takeaways: [
      'A thumbs up is no use.',
      'Their problem, little effort.',
      'One team to the end.',
      'The easiest way wins.',
      'A no often knows something.'
    ],
    figures: [
      {
        id: 'scale', viewBox: '0 0 360 170', title: 'What a team weighs up',
        desc: 'Use on left, effort right; you can change both.',
        caption: 'You can work on both sides: make the use visible, and take the effort away.',
        svg: `${B(20, 14, 140, 56, 'f-green', 'use', 'for them, not for you')}${B(200, 14, 140, 56, 'f-red', 'effort', 'hours, risk')}<path class="d-line" d="M40 88 H320"/><path class="d-line" d="M180 88 V112"/>${T(90, 122, 'conversations, a number', 'd-dim d-small d-mid')}${T(90, 142, 'a team that tells of it', 'd-dim d-small d-mid')}${T(270, 122, 'finished pull requests', 'd-dim d-small d-mid')}${T(270, 142, 'help, a way out', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'grow', viewBox: '0 0 360 120', title: 'One after the other',
        desc: 'Zero, one pilot, three, eight plus exception.',
        svg: frames([[0, 0, 'A message to everybody. Many thumbs up, and nothing happens.'], [1, 0, 'One team goes all the way. Mistakes are found and repaired here.'], [4, 0, 'This team tells of it. Three others want it, too.'], [8, 1, 'Finished pull requests bring in the rest. One team has a good reason and gets an exception.']].map(([n, x, t]) => [t, Array.from({ length: 9 }, (_, i) => `<circle class="${i < n ? 'f-green' : x && i === 8 ? 'f-yellow' : 'f-grey'}" cx="${26 + i * 38.5}" cy="50" r="15"/>`).join('') + T(180, 104, n + ' of 9 teams' + (x ? ', 1 exception' : ''), 'd-bold d-mid')]))
      }
    ],
    demos: [
      {
        title: 'How many take part?',
        intro: 'Nine teams. Set the use and the effort.',
        markup: `<div class="demo-controls"><label>Hours of work for each team <input type="range" class="hm-h" min="0" max="40" value="16"></label><label><input type="checkbox" class="hm-p"> a respected team tells of it</label><label><input type="checkbox" class="hm-n"> the proposal names their own trouble</label></div><div class="demo-stage"><b class="hm-o"></b></div><p class="demo-readout hm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), T2 = [3, 5, 7, 9, 12, 15, 20, 26, 60];
          function draw() { const h = +$('.hm-h').value, use = 6 + ($('.hm-p').checked ? 10 : 0) + ($('.hm-n').checked ? 12 : 0); const n = T2.filter(t => use - h + 4 >= t * .8 || (h <= 1 && t < 60)).length; G.put($('.hm-o'), n + ' of 9 teams take part'); G.put($('.hm-r'), h + ' hours: ' + (n <= 1 ? 'the use is too small, or the effort too large.' : n < 6 ? 'some, but it does not become a standard.' : n < 9 ? 'good. The last one probably has a reason.' : 'all.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'An invented calculation. But the direction is right: taking away effort often does more than one more argument.'
      },
      {
        title: 'Your first sentence',
        intro: 'What do you answer?',
        markup: `<div class="demo-stage"><p><b class="yf-q"></b></p></div><div class="demo-controls"><button type="button" class="yf-a" data-i="0"></button><button type="button" class="yf-a" data-i="1"></button><button type="button" class="yf-n">Next</button></div><p class="demo-readout yf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"We will not take part."', ['But eight teams already do.', 'What would go wrong for you?'], 1, 'Perhaps they know something that you do not.'], ['"We have no time until March."', ['I will open the pull request. You only read it. All right?', 'It is only a small effort.'], 0, 'Take the effort away instead of talking it down.'], ['"We tried that two years ago."', ['This time it is different.', 'What did it fail on?'], 1, 'The answer saves you weeks.'], ['"Good idea!" (and nothing happens)', ['Great, thank you!', 'Shall we do the first page together on Thursday?'], 1, 'Agreement needs a date.']]; let at = 0;
          const draw = () => { G.put($('.yf-q'), Q[at][0]); root.querySelectorAll('.yf-a').forEach((b, i) => { b.textContent = Q[at][1][i]; }); G.put($('.yf-r'), 'Situation ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('.yf-a')) b.addEventListener('click', () => { const [, , a, w] = Q[at]; G.put($('.yf-r'), (+b.dataset.i === a ? 'Yes. ' : 'Better the other one. ') + w); });
          $('.yf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Three of the four good sentences are questions.'
      }
    ],
    prereqs: [['staff-rfc-design-doc', 'how a proposal is written'], ['staff-tech-debt-business', 'explaining technical trouble to others'], ['star', 'telling it as a story']],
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
      good: ['Ask each team what went wrong **before** proposing anything. One page: what hurts (with a number), the proposal, **what it costs them in hours**, and a way out. Take one respected team all the way to real visitors, and let **them** tell of it. Do the dull work yourself: a codemod for the simple places, and you open the pull requests.', 'Put in a **brake** early: old places may fall, not rise. Treat a **no** as information ("What would go wrong for you?"). To the manager you go with a question of order, together with the other team, never with a complaint. Do the last tenth yourself. It is finished when the old way has been deleted.'],
      code: { lang: 'js', tags: ['staff', 'adoption', 'ratchet', 'codemod'], src: "// the number of old places per team may fall and must not rise\nexport function brake(before, now) {\n  const teams = new Set([...Object.keys(before), ...Object.keys(now)]);\n  const rose = [], next = {};\n  for (const team of teams) {\n    const was = before[team] ?? 0, is = now[team] ?? 0;       // a new team begins at zero\n    if (is > was) rose.push(`${team}: ${was} before, ${is} now`);\n    next[team] = Math.min(was, is);                            // what has been won stays won\n  }\n  return { ok: rose.length === 0, rose, next };\n}\n// the message says what to write instead, where to ask, and that there is a way out" }
    }
  });
})();
