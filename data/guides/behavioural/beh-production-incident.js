(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: what happened (top) and how it is told (below).
  const fr = (time, what, tell, line, c = 'f-grey', k = 'd-good') => `${B(14, 14, 92, 46, 'f-none', [time, 'd-bold d-small'])}${B(116, 14, 590, 46, c, [what, R])}${T(14, 90, 'and this is how you tell it:', S)}${B(14, 100, 692, 44, 'f-blue', [tell, R])}${T(360, 172, line, k + ' d-small d-mid')}`;

  registerGuide('beh-production-incident', {
    schema: 2,
    id: 'beh-production-incident', track: 'behavioural', order: 13, level: 'Hard',
    title: 'Tell me about a production incident you led or handled',
    concepts: ['incidents', 'leadership', 'reliability', 'communication'],
    verified: '2026-12-26',
    goal: 'Tobermory has a good story. For 24 minutes, customers of the Thornwick bakeries saw a white page, and Tobermory led the response. But at the first interview it comes out like this: four minutes about web addresses, then "and then we fixed it". The interviewer asks: "And what was your part?" By the end of this guide you will be able to tell such a story in two minutes, so that everybody understands how large it was, what **you** did, why the first attempt was wrong and what is better since then. The incident in it is a real fault that you can rebuild.',
    question: ['Tell me about a production incident that you led or handled.'],
    ask: [
      'How large was it, and what was **your** part?',
      'What did you do in the first ten minutes?',
      'What did you get **wrong**?',
      'What is different since then, and how do you know that it helps?'
    ],
    plain: 'Something important was broken and you helped to put it right. How do you tell this so that a stranger understands in two minutes what you did, and why one would like to have you there next time?',
    expects: [
      'That the first sentence says how large and how long it was, and who you were.',
      'That customers came first, and the cause only later.',
      'That you say **I** where it was you, and name the others.',
      'That you explain the cause so that a baker would understand it.',
      'That at the end there is a proof, not an intention.'
    ],
    words: [
      ['Incident', 'Something is broken now, and people notice it.'],
      ['On duty, on call', 'It is your turn: if the alarm goes off, it rings at your place.'],
      ['Mitigation', 'What stops the damage. Does not have to be the final repair.'],
      ['Wrong trail', 'An assumption that turned out to be wrong and cost time.'],
      ['Cause', 'Why it happened. Mostly there are several reasons on top of each other.'],
      ['Status message', 'A short word to everybody: who is affected, what now, when the next one comes.'],
      ['Percent-encoding', 'In web addresses, special characters are written as % and two digits, a space for example as %20.'],
      ['URIError', 'The error in JavaScript when a % is not followed by two such digits.'],
      ['Scope', 'How many people, how long, which part.'],
      ['Follow-up question', 'What the interviewer asks afterwards. It decides more than the answer itself.'],
      ['STAR', 'Situation, task, action, result. A frame for telling stories.']
    ],
    prereqs: [['star', 'the frame for every story in an interview'], ['staff-incident-blameless-postmortem', 'how to lead such an evening. Here it is about telling it'], ['frontend-error-monitoring', 'where the alarm comes from']],
    analogy: {
      title: 'two people tell of the same fire',
      paras: [
        'The first one says: "So the pan was a cast-iron one, and the oil has a smoke point of 210 degrees, and the hood had a grease filter, which …" After three minutes you still do not know whether anybody was hurt.',
        'The second one says: "Last year there was a fire in our restaurant kitchen. Forty guests were there. I got them out, and in four minutes everybody was outside. First I had grabbed the wrong extinguisher. Since then the right one hangs next to the stove, and I have practised with everyone twice." Same fire. After the second story you know what you want to know, and you would let that person into your kitchen. If you want to hear about the filter, you ask.'
      ]
    },
    figures: [
      {
        id: 'budget', viewBox: '0 0 720 190', title: 'Two minutes, and where they belong',
        desc: 'Size and role 15 seconds. First ten minutes 40. Wrong trail and turn 25. Cause 15. What is different, with proof 25. Below: how most people divide it, with 80 seconds of cause.',
        caption: 'The cause is the part that was most exciting for you. For the listener it is the shortest.',
        svg: `${T(14, 24, 'good', 'd-bold d-small')}${[['size, role', 15, 'f-blue'], ['the first ten minutes', 40, 'f-green'], ['wrong trail', 25, 'f-yellow'], ['cause', 15, 'f-grey'], ['what is better', 25, 'f-green']].reduce(([x, o], [t, n, c]) => [x + n * 5.75, o + `<rect class="${c}" x="${x}" y="34" width="${n * 5.75 - 4}" height="44" rx="4"/>${T(x + n * 2.87 - 2, 54, t, S + ' d-mid')}${T(x + n * 2.87 - 2, 70, n + ' s', S + ' d-mid')}`], [14, ''])[1]}${T(14, 116, 'how it mostly happens', 'd-bold d-small')}${[['size?', 5, 'f-blue'], ['cause, cause, cause', 80, 'f-red'], ['"then we fixed it"', 25, 'f-grey'], ['', 10, 'f-none']].reduce(([x, o], [t, n, c]) => [x + n * 5.75, o + `<rect class="${c}" x="${x}" y="126" width="${n * 5.75 - 4}" height="44" rx="4"/>${T(x + n * 2.87 - 2, 153, n > 9 ? t : '', S + ' d-mid')}`], [14, ''])[1]}`
      },
      {
        id: 'depth', viewBox: '0 0 720 214', title: 'The same cause in three depths',
        desc: 'For everybody: a percent sign in a name brought down the page. For a developer: the name went unencoded into the address and was decoded again. For somebody who asks for more: decodeURIComponent throws a URIError at "% r", without an error boundary the whole page is gone.',
        caption: 'You begin at the top. One level deeper only if somebody asks. Have all three ready.',
        svg: `${B(14, 14, 692, 48, 'f-green', ['For everybody: "A percent sign in the name of a bread brought down the whole list."', R])}${A('M360 62 V82')}${T(374, 78, '"How can that be?"', S)}${B(50, 86, 620, 48, 'f-blue', ['For developers: "The name was never packed for the address, but unpacked."', R])}${A('M360 134 V154')}${T(374, 150, '"What exactly was thrown?"', S)}${B(86, 158, 548, 48, 'f-grey', ['decodeURIComponent: URIError, URI malformed. No try, no boundary.', M])}`
      },
      {
        id: 'we', viewBox: '0 0 720 186', title: 'I, we, and names',
        desc: 'Only we: nobody knows what you did. Only I: nobody believes it. Mixed: I led and decided, Hermione turned back, Prudence found the loaf.',
        caption: '"I" for decisions and acts of your own, names for those of others, "we" for what was really done together.',
        svg: `${B(14, 20, 220, 120, 'f-red', ['only "we"', 'd-bold d-small'], ['"We noticed it, we', S], ['fixed it."', S], ['And you?', 'd-bad d-small'])}${B(250, 20, 220, 120, 'f-red', ['only "I"', 'd-bold d-small'], ['"I found it, I repaired', S], ['it, I saved it."', S], ['Alone?', 'd-bad d-small'])}${B(486, 20, 220, 120, 'f-green', ['mixed', 'd-bold d-small'], ['"I led. Hermione turned', S], ['it back. Prudence knew', S], ['what was new."', S])}`
      },
      {
        id: 'minutes', viewBox: '0 0 720 190', title: 'The 24 minutes from the record',
        desc: '11:02 begins, 11:07 alarm, 11:10 to 11:18 wrong trail, 11:22 call, 11:26 back again, 11:41 declared over.',
        caption: 'The yellow part belongs in the story. Whoever leaves it out sounds as if they had read it somewhere.',
        svg: `${[[0, 5, 'f-red', 'unseen'], [5, 8, 'f-grey', ''], [8, 16, 'f-yellow', 'wrong trail'], [16, 24, 'f-green', 'names, call'], [24, 39, 'f-blue', 'watching']].map(([a, b, c, t]) => `<rect class="${c}" x="${20 + a * 17.4}" y="50" width="${(b - a) * 17.4 - 3}" height="46" rx="4"/>${T(20 + (a + b) / 2 * 17.4, 78, t, S + ' d-mid')}`).join('')}${[[0, '11:02'], [5, '11:07'], [8, '11:10'], [16, '11:18'], [24, '11:26'], [39, '11:41']].map(([m, t], i) => T(20 + m * 17.4, i % 2 ? 40 : 28, t, M + (i === 5 ? ' d-end' : i ? ' d-mid' : ''))).join('')}${T(20, 130, '208 of 2,600 visitors, 8 per cent, counted from the log', R)}${T(20, 152, 'the customers were helped at 11:26, "over" was only at 11:41', S)}`
      },
      {
        id: 'proof', viewBox: '0 0 720 196', title: 'From intention to proof',
        desc: 'We wanted to be more careful: worth nothing. We built in a protection: good. In March there was another strange name, and nobody saw a white page: proof.',
        caption: 'Three steps. Most stories stop at the second one. The third one costs you one look at the log.',
        svg: `${B(14, 116, 210, 60, 'f-red', ['intention', 'd-bold d-small'], ['"we take more care now"', S])}${B(254, 70, 210, 60, 'f-yellow', ['change', 'd-bold d-small'], ['"one loaf, not the list"', S])}${B(494, 20, 212, 60, 'f-green', ['proof', 'd-bold d-small'], ['"in March: 0 white pages"', S])}${A('M224 136 L250 112')}${A('M464 88 L490 62', '-good')}`
      }
    ],
    steppers: [{
      id: 'both', viewBox: '0 0 720 186', title: 'What happened, and how you tell it',
      desc: 'Seven frames. At the top the minute and what happened, below the sentence in the interview. From the alarm via the wrong trail to the proof in March.',
      svg: `<g class="step-frame" data-caption="Step 1: begin with the size and with yourself. In one sentence: what, how many, how long, and what you were there. The listener now knows what it is about.">${fr('24 min', '208 of 2,600 visitors saw a white page', '"One in twelve saw a white page for 24 minutes. I led the response."', 'size, length and role in one breath')}</g>
        <g class="step-frame" data-caption="Step 2: how did you find out? An alarm is good, a customer on the phone is honest. And you checked it yourself before you woke others.">${fr('11:07', 'alarm: nine times as many errors as usual', '"The alarm came after five minutes. I opened the page myself."', 'shows: does not trust a graph alone')}</g>
        <g class="step-frame" data-caption="Step 3: what did you do first, for the customers and for the team? Three acts are enough: declared, distributed, said when the next message comes.">${fr('11:09', 'declared, Hermione turns back the release', '"I led, Hermione turned it back, next message at 11:20."', 'I for your part, names for the others')}</g>
        <g class="step-frame" data-caption="Step 4: the wrong trail. It stays in, with its price and with whose decision it was. This is the moment at which the interviewer looks up.">${fr('11:18', 'turning back did not help', '"That cost us eight minutes, and it was my decision."', 'here the listener begins to believe you', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the turn. What did you do differently? Here: read slowly, and ask somebody who does not write code.">${fr('11:22', 'Prudence: a new loaf, &quot;100% rye&quot;', '"I read the error again, slowly, and rang Prudence."', 'thinking under pressure, seen from close up')}</g>
        <g class="step-frame" data-caption="Step 6: the cause, in two sentences that a baker understands. Everything deeper waits for the question.">${fr('11:26', 'renamed, the list is there again', '"One character. That one loaf took the whole list with it."', 'understood it if you can say it simply')}</g>
        <g class="step-frame" data-caption="Step 7: what is different, and how do you know? The end is not the repair but the next time at which nothing happened.">${fr('March', 'another strange name: one loaf missing', '"In March nobody saw a white page."', 'learnt, and proved it', 'f-green')}</g>`
    }],
    bigPicture: [
      'The interviewer does not want to know how web addresses work. There are three questions behind this one. Do you keep calm? Do you think of the customers first? And is anything better afterwards because of you? The technical part is only the stage.',
      { figure: 'budget' },
      'So a small incident with a clear part of your own is better than a famous one in which you sat in the last row. Eight per cent for 24 minutes, a wrong trail, a phone call and one proof: that is enough for a very good answer.'
    ],
    stepsIntro: ['Thornwick, the people and the course of events are invented, as an example. Take a **true** incident of your own. The fault itself is real: the old list, the new one and the counting of the log are three small programs with five tests.'],
    steps: [
      {
        title: 'choose the incident',
        body: [
          { stepper: 'both' },
          'Ask three questions of each candidate. Did real people notice it? Did I decide or do something without which it would have gone differently? Do I know what became of it? Three times yes, and you have your story.',
          'You do not have to have caused it, nor saved it alone. If you have never been on duty: a fault in a release for which you were responsible counts, and so does a broken test system on which forty colleagues depended. What does not work is a story from a colleague. At the second follow-up question it is noticed.',
          'Leave out what is confidential. "A large customer from the health sector" is enough. Nobody holds it against you, on the contrary.'
        ]
      },
      {
        title: 'get the numbers from the log',
        body: [
          'Memory exaggerates. Tobermory would have sworn that it was "about an hour, and nearly everybody". The log says: 24 minutes, 208 people, 8 per cent. `size` counts people and not lines, since somebody who reloads five times is one person.',
          { figure: 'minutes' },
          'Write such a record on the same evening, for yourself. Ten lines are enough: times, numbers, your part, and what you do **not** know. After half a year that is worth gold. If the incident is long ago and you no longer have the numbers, say "roughly one in ten" and that you are estimating it.'
        ]
      },
      {
        title: 'open with size and role',
        body: [
          '"For 24 minutes, one in twelve visitors saw a white page instead of the list of breads. I was on duty and led the response." Two sentences, and everything is on the table. Now the listener can relax and listen.',
          'Say it in people and not in percentages of a metric. "The error rate rose to 8.1 per cent" has to be translated first. And neither make it larger nor smaller than it was. Eight per cent is not "the whole site was down".'
        ]
      },
      {
        title: 'show the first ten minutes',
        body: [
          { figure: 'we' },
          'Here the listener wants to see you. What did you do at 11:09, with your own hands? Opened the page. Declared it an incident. Asked Hermione to turn back the release. Announced the next message. Short sentences with verbs.',
          'Keep the order: first what helped the customers, then the search for the cause. If in reality it was the other way round, say so. "Today I would turn back first" is a good sentence.',
          'And watch your "we". It sounds modest, but the listener cannot do anything with it. **You** have applied for the job. Say "I" for what you decided, and call the others by their names or their roles. That is not boasting. That is precise.'
        ]
      },
      {
        title: 'leave the wrong trail in',
        body: [
          'Turning back the release did not help. Eight minutes, and Tobermory had decided it. This belongs in the story, for two reasons. Without it, it sounds like a textbook. With it, the listener sees the most difficult thing of all: how you let go of an assumption.',
          'It was not a stupid decision, by the way. Mostly the last release really is the reason. Say both: "It was the most likely thing. It was wrong. After that I read the error again, slowly." Then comes the turn, the phone call to Prudence.',
          { callout: { kind: 'staff', paras: ['Do not choose a mistake that is really a strength in disguise, such as "I had perhaps been too thorough". Interviewers have heard it a hundred times. Take one that cost something, name the price in one number, and go on without apologising for it for long.'] } }
        ]
      },
      {
        title: 'explain the cause to a baker',
        body: [
          { figure: 'depth' },
          'Two sentences. "In web addresses the percent sign has a special meaning, and our page did not expect one in a name. That one loaf took the whole list with it." Try it out on somebody who does not program. If they ask "What is an address?", it is still too deep.',
          'Behind it you should have everything ready. In the old program the name went into the address as it was: `/bread/100% rye`. Later it was unpacked with `decodeURIComponent`. That function expects two digits after a %, finds a space and an "r", and throws `URIError: URI malformed`. Since nobody caught it, the entire page was gone. The mistake was twofold: not packed when building the address, and unpacked although nobody needed it, since the name was known.',
          'And think one layer further, since that is the most frequent follow-up question: why did nobody notice it before? Because in the test data there was "Olive & thyme" and "Crème loaf", but no percent sign. And because texts went online without anybody looking at them on the page.'
        ]
      },
      {
        title: 'end with a proof',
        body: [
          { figure: 'proof' },
          'Two changes, done, with a day. One against this fault: `after.js` leaves out one broken loaf and reports it. One against the next, different fault: the list of changes now contains texts as well, since that is where the search had gone wrong.',
          'And then the sentence that hardly anybody has: "In March there was another strange name. One loaf was missing for six minutes, and nobody saw a white page." For that you only need to look once after two months. If nothing has happened since, say how you tried it out.',
          'Last of all one sentence about yourself. Not "I learnt that communication is important", but something that one could watch: "I ask what has changed in the whole company now, and not only among the developers."',
          { table: { title: 'Follow-up questions, and what is behind them', head: ['Question', 'What they want to know', 'Have ready'], rows: [
            ['"What was your part?"', 'Were you really there?', 'Three verbs with "I"'],
            ['"Why did it take five minutes until the alarm?"', 'Do you know your own holes?', 'What you know about it, and what you do not'],
            ['"Who caused it?"', 'Do you pass on blame?', '"A text that we should have coped with"'],
            ['"What would you do differently?"', 'Do you learn?', 'One act, not a virtue'],
            ['"How did you know that it was over?"', 'Do you check?', 'A quarter of an hour without a white page']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'Practise with a clock and with somebody who does not know the story. Afterwards ask only one question: "What did **I** do?" If the answer is vague, the story still has too much "we" or too much technology.',
      'Prepare a second, shorter story, in which you were not the leader. Many companies ask twice, and the same one twice looks like the only one.'
    ],
    staffIntro: 'At staff level the same question is asked, but they listen for something else: whether you can lead without repairing, whether you see layers, and whether other teams have benefited from it.',
    staffPoints: [
      { title: 'Show that you led and not only repaired', body: [
        'A repair story has one person and one fault. A leadership story has roles. "I did not touch the code. Hermione looked, I decided and kept the time, and one person wrote to the shops." Say too how you decided: "I asked whether there were strong objections, and there were none." If you did repair it yourself, because at three o’clock at night nobody else was there, that is fine as well. Then say when you got somebody and why not earlier.'
      ] },
      { title: 'Tell the cause in layers', body: [
        'One cause is a beginner’s answer. Four layers are a good one: the percent sign broke the program. The test data did not contain one. The text went online without a preview. And one loaf could bring down the entire list. With each layer you can say what it would have needed. But only one sentence for each, and only when asked: "If you like, I can say what was behind it." This is an invitation, and nearly everybody accepts it.',
        { callout: { kind: 'staff', paras: ['The best layer is often outside the code. Here: nobody had thought of a new text as a change. That applied to all eleven teams, and so the shared list of changes was more useful than any `try` and `catch`.'] } }
      ] },
      { title: 'What did others gain from it?', body: [
        'Two sentences are enough. "Three other teams have taken over the protection for lists. And the texts are now in the change list of the whole company." It should be true and verifiable. If nothing of the kind happened, do not invent it. Say what you would propose today. That also shows that you look beyond your own team.'
      ] },
      { title: 'Be honest about the customers', body: [
        'Who was told, and what? Say it plainly: "We put a notice on the page for a day and rang the three shops with large orders. We do not know how many bought nothing because of it." The admission in the last sentence is stronger than an estimate in pounds. If the customers were **not** told although it would have been right, that is a good place for: "Today I would do that differently."'
      ] }
    ],
    walks: [
      { label: 'answer.txt: the answer in two minutes (invented)', lang: 'text',
        code: `"For 24 minutes, one in twelve visitors of the Thornwick bakeries saw
a white page instead of the list of breads. I was on duty and led the
response, together with two colleagues.

The alarm came at 11:07, five minutes after it had begun. I opened
the page myself, saw white, and wrote: this is an incident, I am
leading, next message at 11:20. Hermione turned back the release of
the day before, since that was the last change we knew of. Nothing
got better. That cost us eight minutes, and it was my decision.

Then I read the error again, slowly. It came from the names of the
breads. So I rang Prudence, who looks after the texts, and asked what
was new. At 11:02 a loaf had gone online, called '100% rye'. We gave
it another name for the moment, and at 11:26 the list was there again.
I watched it for a quarter of an hour before I said that it was over.

The reason was one character. In web addresses the percent sign has a
special meaning, and our page did not expect one in a name. That one
loaf took the whole list with it.

We changed two things. The page now leaves out a single broken loaf
instead of falling over. And our list of changes also contains texts
now, not only releases, because that is where I had looked in vain.
In March there was another strange name. One loaf was missing for six
minutes, and nobody saw a white page.

What I took from it for myself: I ask 'what has changed' in the whole
company now, and not only among the developers."`,
        notes: [
          'The cause has 34 words. It comes after everything that was done.',
          '"It was my decision" stands there without an excuse, and the next sentence goes on straight away.'
        ] },
      { label: 'record.txt: written on the same evening', lang: 'text',
        code: `FOR MY STORIES, written on the same evening              (Tobermory)

11:02  "100% rye" goes online
11:07  alarm: nine times as many errors as usual
11:09  opened it myself: white. Declared, I lead. Message to everybody
11:10  Hermione turns back yesterday's release            <- MY decision
11:18  no better. I had been wrong
11:20  message: "Turning back did not help. Next one at 11:35"
11:21  read the error again: it comes from the names of the breads
11:22  rang Prudence. New: "100% rye"
11:26  renamed. The list is there
11:41  a quarter of an hour without a white page: over

From the log    208 of 2,600 visitors, 8 per cent, 24 minutes
My part         leading, the wrong trail, the call to Prudence
Not my part     turning back (Hermione), the repair (Hermione and I)
I do not know   how many bought nothing because of it
Afterwards      2 changes done on 9 and 16 February
Proof           11 March: one loaf missing for 6 minutes, 0 white pages`,
        notes: [
          '"My part" and "Not my part" save you from an embarrassing follow-up question.',
          '"I do not know" is in it too. If somebody asks, that is the answer.'
        ] },
      { label: 'before.js and size.js: the fault and how large it was', lang: 'js',
        code: `// The list of breads, as it was. Every loaf links to a page of its own.
export const link = name => '/bread/' + name;

export function list(breads) {
  return breads.map(b => {
    const to = link(b.name);
    const title = decodeURIComponent(to.slice(7));   // "100% rye" stops here
    return \`<li><a href="\${to}">\${title}</a></li>\`;
  }).join('');
}

// How large was it? From the log, not from memory.
// Each line: { at: minute, visitor, broken: true or false }
export function size(lines) {
  const bad = lines.filter(l => l.broken);
  if (!bad.length) return { people: 0, percent: 0, minutes: 0 };
  const from = Math.min(...bad.map(l => l.at)), to = Math.max(...bad.map(l => l.at));
  const there = new Set(lines.filter(l => l.at >= from && l.at <= to).map(l => l.visitor));
  const hit = new Set(bad.map(l => l.visitor));
  return {
    people: hit.size,
    percent: Math.round(hit.size / there.size * 100),
    minutes: to - from + 1,
  };
}`,
        notes: [
          'Try `decodeURIComponent("100% rye")` in the console of your browser. This is the entire incident.',
          'With "Olive & thyme" and "Crème loaf" the old list works. So the test data showed nothing.'
        ] },
      { label: 'after.js: two protections', lang: 'js',
        code: `const safe = s => s.replace(/[&<>"]/g, c => \`&#\${c.charCodeAt(0)};\`);

// 1. The name is packed for the address, and never unpacked for the title.
export const link = name => '/bread/' + encodeURIComponent(name);

// 2. One bad loaf costs one loaf, not the whole list.
export function list(breads, report = () => {}) {
  return breads.map(b => {
    try {
      return \`<li><a href="\${link(b.name)}">\${safe(b.name)}</a></li>\`;
    } catch (e) {
      report(b, e);
      return '';
    }
  }).join('');
}`,
        notes: [
          'The first one repairs this fault. The second one softens the next one that nobody knows yet.',
          'A test clicks its way back: from each address the exact name comes out again, for "Bread 1/2" and "%" as well.'
        ] }
    ],
    demos: [
      {
        title: 'Bring down the bread list',
        intro: 'You are Prudence. Give the new loaf a name, and see what the old and the new list make of it.',
        markup: `<div class="demo-controls"><label>New loaf <input type="text" class="br-n" value="100% rye" maxlength="30"></label></div>
          <div class="demo-stage"><p class="br-o"></p><p class="br-w"></p></div><p class="demo-readout br-read" aria-live="polite"></p>`,
        css: '.br-o,.br-w{margin:0 0 .5rem;font:14px ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), rest = ['Farmhouse', 'Olive & thyme', 'Spelt'];
          function show() { const names = [rest[0], $('.br-n').value, rest[1], rest[2]]; let old, err = ''; try { old = names.map(n => decodeURIComponent('/bread/' + n).slice(7)).join(', '); } catch (e) { err = `${e.name}: ${e.message}`; } let skipped = 0; const neu = names.map(n => { try { return `${n}  (/bread/${encodeURIComponent(n)})`; } catch { skipped++; return ''; } }).filter(Boolean); const changed = !err && old !== names.join(', '); G.put($('.br-o'), `OLD LIST\n${err ? '(white page)' : old}`); G.put($('.br-w'), `NEW LIST\n${neu.join('\n')}`); G.put($('.br-read'), err ? `Old: ${err}. Four loaves are gone because of one. New: ${neu.length} of 4 are there.` : changed ? 'Old: no error, but the name is wrong. That is even harder to find.' : 'Both lists are fine. That is why nobody had noticed it.'); }
          $('.br-n').addEventListener('input', show); show();
        },
        read: 'Try "50% spelt", "Bread 1/2" and "20%25 more". The last one does not crash. It lies.'
      },
      {
        title: 'Divide up your two minutes',
        intro: 'How many seconds does each part of your story get? You hear what an interviewer thinks of it.',
        markup: `<div class="demo-controls"><label>Size and role <input type="range" class="bu-a" min="0" max="60" step="5" value="5"></label><label>What I did first <input type="range" class="bu-b" min="0" max="90" step="5" value="15"></label><label>What was wrong at first <input type="range" class="bu-c" min="0" max="60" step="5" value="0"></label><label>Cause <input type="range" class="bu-d" min="0" max="120" step="5" value="90"></label><label>What is better <input type="range" class="bu-e" min="0" max="60" step="5" value="10"></label></div>
          <p class="demo-readout bu-read" aria-live="polite"></p>`,
        css: '.bu-read{white-space:pre-line}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const [a, b, c, d, e] = ['a', 'b', 'c', 'd', 'e'].map(k => +$(`.bu-${k}`).value), sum = a + b + c + d + e, say = []; if (a < 10) say.push('How many people were affected? And what were you there?'); if (b < 25) say.push('What did you do yourself, in the first minutes?'); if (c < 10) say.push('It sounds as if everything had gone right. Was it like that?'); if (d > 30) say.push('I got lost in the technical part.'); if (d < 5) say.push('And what was it in the end?'); if (e < 15) say.push('Is anything better since then? How do you know?'); if (sum > 150) say.push('I would have liked to ask something in between.'); G.put($('.bu-read'), `${sum} seconds.\n${say.length ? say.join('\n') : 'I know what happened, what you did and what is better. Tell me more about the wrong trail.'}`); }
          for (const k of ['a', 'b', 'c', 'd', 'e']) $(`.bu-${k}`).addEventListener('input', show); show();
        },
        read: 'This is how the first interview went: 90 seconds of cause. Take from there and give it to the others, up to about two minutes.'
      }
    ],
    mistakes: [
      { wrong: 'Beginning with the technology.', right: 'How many, how long, and who you were.' },
      { wrong: '"We fixed it."', right: '"I decided, Hermione turned it back."' },
      { wrong: '"The whole site was down", when it was eight per cent.', right: 'The number from the log.' },
      { wrong: 'Keeping quiet about the wrong trail.', right: 'Name it, with its price, and go on.' },
      { wrong: '"The editor had made a mistake."', right: '"Our page did not cope with a percent sign."' },
      { wrong: 'Ending with "We are more careful now".', right: 'One change and one proof.' },
      { wrong: 'An incident with secret names and numbers.', right: 'Leave out whose it was. The course of events is enough.' }
    ],
    say: [
      'For 24 minutes, one in twelve visitors saw a white page instead of our list of breads. I was on duty and led the response with two colleagues.',
      'The alarm came after five minutes. I checked it myself, declared an incident, and had the last release turned back. That did not help and cost eight minutes. It was my decision. Then I read the error once more, saw that it came from the names, and rang the person who looks after the texts. A new loaf was called "100% rye". We renamed it, and the list was there again.',
      'The cause was one character: a percent sign has a special meaning in web addresses, and that one loaf took the entire list with it.',
      'Since then a broken loaf is only left out, and new texts are in our list of changes, just like releases. In March there was another strange name, and nobody saw a white page. I myself now ask in the whole company what has changed.'
    ],
    follow: [
      ['Why did you turn back the release although you did not know whether it was the reason?', 'Because it was the most likely thing and could be done quickly. Most of our incidents until then had come from a release, and turning back took about two minutes and could not break anything. What I would do differently: decide beforehand after how many minutes I will call it a failure. I waited for eight. Three would have been enough, since the errors would have gone down straight away. Today I say when starting: "If the errors have not halved by 11:14, it was not that."'],
      ['What if you have never led an incident?', 'Then say so, and take the closest thing: "I have not led one yet. But I was the person who found the cause in one, and I can tell you what I observed about leading." Tell your part precisely, and at the end one sentence on what you would do in the lead. This is much better than making yourself bigger. An experienced interviewer notices after two questions who had been in the room. And whoever is caught exaggerating here is not believed in the other answers either.'],
      ['Who was to blame?', '"Nobody did anything unusual. A bread is allowed to be called 100% rye. Our page should have coped with it." That is enough. If the interviewer insists: "The program is mine as well, I had reviewed it a year before and had not thought of it either." What the question really tests is whether you hand over a person when under pressure. Do not do it, not even when you have left the company and the person was unpleasant.'],
      ['How would you have found it faster?', 'In two places. If texts had been in the list of changes, "100% rye, 11:02" would have been at the very top at 11:09, and we would have been finished at about 11:12. That is the change we made. And the error had contained the name of the product, but it was in the second line and I had read only the first. So I now read an error to the end before I act. That takes 20 seconds.'],
      ['Tell me about one that went worse.', 'It is good to have one ready, short. The same structure, but the price is higher and the proof perhaps still missing. The important thing is that you do not explain why it was not your fault. "We lost an afternoon of orders, because I had thought for an hour that it was the payment provider. I should have got a second person after 15 minutes. Since then I do." Then stop. The silence after it is hard to bear, but whoever fills it mostly makes it worse.']
    ],
    quiz: [
      ['What is in the first sentence?', 'How many people, how long, what they saw, and what your role was.'],
      ['How much of the two minutes does the cause get?', 'About 15 seconds. More only if somebody asks.'],
      ['Why does the wrong trail belong in it?', 'It makes the story believable and shows how you let go of an assumption.'],
      ['When do you say "I", when "we"?', '"I" for decisions and acts of your own, names for others, "we" for what was done together.'],
      ['Why did decodeURIComponent("100% rye") throw an error?', 'After a % it expects two hexadecimal digits and finds a space and an r.'],
      ['How do you answer "Who caused it?"', 'With what the system did not cope with, without naming a person.'],
      ['What is better than a change at the end of the story?', 'A proof: the next time at which nothing happened.']
    ],
    takeaways: [
      'How many, how long, and who I was.',
      'Customers first, cause later.',
      'I, names, and we where it is true.',
      'The wrong trail stays in, with its price.',
      'Explain the cause to a baker.',
      'Numbers from the log, not from memory.',
      'End with a proof.',
      'Write ten lines on the same evening.'
    ],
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
      good: [
        'First sentence: **how many, how long, what they saw, what I was**. Then the first ten minutes in verbs (checked it myself, declared, turned back, announced the next message), customers before cause. "I" for your decisions, names for the others. Keep the **wrong trail** in, with its price: "That cost eight minutes, and it was my decision."',
        'The **cause** in two sentences that a baker understands, about 15 of 120 seconds; two deeper levels ready for questions. End with a change that is done and a **proof** ("in March another strange name, 0 white pages"), and one thing that you yourself do differently. Nobody is to blame: "our page did not cope with it". Numbers from the log.'
      ],
      code: { lang: 'text', tags: ['behavioural', 'incident', 'star', 'leadership'], src: 'TWO MINUTES\n  15 s  For ... minutes, ... of ... people saw ...   I was ...\n  40 s  It was noticed by ...   I checked, I declared, I asked ... to ...\n  25 s  At first I thought ... That cost ... minutes. Then I ...\n  15 s  The cause, for a baker: ...\n  25 s  Since then ... (done on ...)   Proof: ...   I myself now ...\n\nSAME EVENING, TEN LINES\n  times | numbers from the log | my part | not my part | I do not know\n\nREADY FOR QUESTIONS\n  Why did nobody notice before?   Why turn back first?\n  Who caused it?  -> what the system did not cope with\n  How did you know it was over?' }
    }
  });
})();
