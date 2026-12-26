(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: two lanes (app and calendar), and what connects them.
  const fr = (when, app, cal, link, note, a = bl, c = gr) => `${T(12, 22, when, 'd-warn')}${T(12, 58, 'the app', S)}${B(100, 36, 608, 34, a, [app, 'd-small'])}${T(12, 142, 'the calendar', S)}${B(100, 120, 608, 34, c, [cal, 'd-small'])}${A('M404 74 V114')}${T(418, 100, link, 'd-small d-bold')}${T(12, 184, note)}`;

  registerGuide('beh-cross-team-dependency', {
    schema: 2,
    id: 'beh-cross-team-dependency', track: 'behavioural', order: 7, level: 'Medium',
    title: 'Tell me about a cross-team dependency that was blocking you',
    concepts: ['behavioural', 'leadership', 'planning', 'communication'],
    verified: '2026-12-25',
    goal: 'An app for blood donors has to start on 1 March. It needs the free appointments from another team, and that team says: not before April. Matei, an invented developer, is responsible for the app. By the end of this guide you will be able to tell in about two minutes how you got out of such a situation without scolding the others: how you found out what was holding them up, made your wish smaller, went on working in the meantime, and asked for a decision at the right moment. And you will have a page and a small test that you can really use for it.',
    question: ['Tell me about a time another team was blocking your project. What did you do?'],
    ask: [
      '**Why** could the other team not deliver?',
      'How did your team go on **working** in the meantime?',
      'When and how did you **escalate**?',
      'What was your **plan B**?',
      'What do you do **earlier** today?'
    ],
    plain: 'The app starts on the agreed day. The other team did not have to work at the weekend for it, and is glad when you come next time.',
    expects: [
      'That you know the **reason** of the other team, and that it sounds sensible.',
      'That you asked for **less**, and not only more loudly.',
      'That nobody sat there and waited: an agreement on paper, and a stand-in.',
      'That you offered something, for example your own work.',
      'That you brought a **choice** when you escalated, and not a complaint.',
      'That there was a way to start without them.'
    ],
    words: [
      ['Dependency', 'You can only finish when somebody else has done something.'],
      ['Blocked', 'You cannot go on. Often this is true only for a part.'],
      ['Contract', 'An agreement about question and answer between two programs.'],
      ['Stand-in, mock', 'A small program that answers like the real one will later.'],
      ['Contract test', 'Checks whether the real answer keeps to the agreement.'],
      ['Capacity', 'How much time a team has. Mostly less than it seems.'],
      ['Backlog', 'The list of things that a team still wants to do.'],
      ['Point of contact', 'One person with a name on the other side.'],
      ['Critical path', 'The chain of things that decides the date.'],
      ['Escalate', 'To ask for a decision that you may not make yourselves.'],
      ['Plan B, fallback', 'What you do if it does not arrive.'],
      ['Decision date', 'The day on which plan B begins, agreed in advance.'],
      ['Integration', 'The moment in which both parts meet.'],
      ['Scope', 'What belongs to it. The easiest lever of all.']
    ],
    prereqs: [
      ['star', 'the shape of a story'],
      ['mock-network-msw', 'stand-ins for a server that does not exist yet'],
      ['staff-influence-without-authority', 'winning people who do not report to you']
    ],
    analogy: {
      title: 'the house without water',
      paras: [
        'A house is being built, and the water works say: the connection comes three weeks late. One can send everybody home and complain on the telephone each morning. Or one goes over there and finds out that a main pipe has burst, and that everybody is standing in the mud. Then one asks differently: "What is the **smallest** thing that we need in order to go on?" It turns out that it is only the diameter of the pipe. With that, one can lay all the pipes in the house, and test them with water from a **tank**.',
        'And one says: "We will dig the trench ourselves, if you show us where." Three days before moving in, there is a date: if there is no water by then, the family stays one more week with their relatives. This was **agreed**, so nobody shouts. And when the water comes, one opens the tap slowly and looks for leaks. Not on the day of the move, but two weeks before.'
      ]
    },
    figures: [
      {
        id: 'smaller', viewBox: '0 0 720 214', title: 'From seven wishes to one',
        desc: 'Left, seven boxes: read free appointments, book, move, cancel, waiting list, reminders, statistics. Together three weeks of work for the other team. Right: only read free appointments, written by the app team, four hours for reading it. The others: old form, or in April.',
        caption: 'Each wish was sensible. But only **one** of them stood between them and 1 March.',
        svg: `${T(12, 20, 'what stood on the list', 'd-bold')}${[['read free appointments', ok], ['book', gr], ['move', gr], ['cancel', gr], ['waiting list', gr], ['reminders', gr], ['statistics', gr]].map(([s, f], i) => i ? B(12 + ((i - 1) % 3) * 98, 80 + Math.floor((i - 1) / 3) * 44, 92, 36, f, [s, 'd-small']) : B(12, 34, 288, 38, f, [s, 'd-small d-bold'])).join('')}${T(12, 192, 'three weeks for the other team', 'd-warn')}${A('M312 90 H396')}
          ${T(408, 20, 'what was needed for the start', 'd-bold')}${B(408, 34, 300, 38, ok, ['read free appointments', 'd-small d-bold'])}${B(408, 80, 300, 36, bl, ['book: with the old form', 'd-small'])}${B(408, 124, 300, 36, no, ['all others: in April', 'd-small'])}${T(408, 192, 'four hours for the other team', 'd-bold')}`
      },
      {
        id: 'lanes', viewBox: '0 0 720 190', title: 'Waiting, or side by side?',
        desc: 'Two pictures. Above, one after the other: calendar until April, then the app, start in May. Below, side by side: first one page with the agreement, then the app with a stand-in and the calendar part at the same time, then putting together, start on 1 March.',
        caption: 'The small box at the left makes the difference: **one page**, written on the first day.',
        svg: `${T(12, 18, 'one after the other', 'd-bold')}${B(12, 28, 330, 36, gr, ['the calendar', 'd-small'])}${B(348, 28, 250, 36, bl, ['the app', 'd-small'])}${B(604, 28, 104, 36, bad, ['May', 'd-bold'])}<path class="d-line" d="M12 80 H708"/>
          ${T(12, 102, 'side by side', 'd-bold')}${B(12, 112, 70, 68, ye, ['one', 'd-small'], ['page', 'd-small'])}${B(88, 112, 250, 32, bl, ['the app, with a stand-in', 'd-small'])}${B(88, 148, 250, 32, gr, ['the small calendar part', 'd-small'])}${B(344, 112, 96, 68, ye, ['put it', 'd-small'], ['together', 'd-small'])}${B(446, 112, 104, 68, ok, ['1 March', 'd-bold'])}`
      },
      {
        id: 'when', viewBox: '0 0 720 200', title: 'When do you go one level higher?',
        desc: 'A line of days. On the first day talk to the person. On the second, a smaller wish and an offer. Then a decision date. If it is not kept: together to both managers with two ways. Too early is before the talk. Too late is one week before the start.',
        caption: 'To escalate is no defeat and no threat. It is a **question** to the person who may decide it.',
        svg: `<path class="d-line" d="M12 92 H708"/>${[[70, 'talk to', 'the person', bl], [220, 'smaller wish,', 'own offer', bl], [370, 'agreed date', 'is not kept', ye], [520, 'together to', 'both managers', ok], [660, 'the start', '', gr]].map(([x, a, b, f]) => `<circle class="${f}" cx="${x}" cy="92" r="9"/>${T(x, 58, a, 'd-small d-mid')}${T(x, 76, b, 'd-small d-mid')}`).join('')}${B(12, 118, 118, 34, bad, ['here: too early', 'd-small'])}${B(462, 118, 118, 34, ok, ['here', 'd-bold'])}${B(590, 118, 118, 34, bad, ['here: too late', 'd-small'])}${T(12, 186, 'Rule of thumb: when plan B is still possible, but not much longer.', 'd-dim')}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'What the two and a half minutes are used for',
        desc: 'A bar divided by the words of the example: headline 28, situation 45, found out 77, went on working 65, stuck 50, result 53, today 27. Together 345 words, about two and a half minutes.',
        caption: 'The longest part is what Matei **found out** over there. Not how annoying it was.',
        svg: `${[['headline', 28, gr], ['situation', 45, gr], ['found out', 77, ok], ['went on', 65, bl], ['stuck', 50, ye], ['result', 53, ok], ['today', 27, bl]].reduce(([o, x], [t, n, f], i) => { const w = n * 1.98; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid'), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '345 words, about two and a half minutes', 'd-dim')}`
      },
      {
        id: 'three', viewBox: '0 0 720 196', title: 'The first real answer, five weeks before the start',
        desc: 'A table with three lines. Agreed: id as text, start in UTC, free as a number. Real: id 17 as a number, start 2027-03-01 09:00 without a time zone, free as the text 3. The test shows all three on the first day.',
        caption: 'Three trifles. On the evening **before** the start, they would have been a disaster.',
        svg: `${T(150, 20, 'agreed on the page', S)}${T(430, 20, 'the first real answer', S)}${[['id', '"a1", a text', '17, a number'], ['start', '2027-03-01T09:00:00Z', '2027-03-01 09:00'], ['free', '3, a number', '"3", a text']].map(([n, a, b], i) => `${T(12, 58 + i * 50, n, 'd-bold')}${B(150, 34 + i * 50, 260, 38, ok, [a, 'd-mono d-small'])}${B(430, 34 + i * 50, 278, 38, bad, [b, 'd-mono d-small'])}`).join('')}${T(12, 190, 'Found by the test on the first day, and repaired within a day.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 198', title: 'From "not before April" to 1 March',
      desc: 'Seven frames with two lanes, the app above and the calendar team below, and a word on the arrow between them: a no, a talk, a page, an offer, the joint question to the managers, the first real answer, the start.',
      svg: `<g class="step-frame" data-caption="Step 1: seven wishes on a list, and an answer. Up to here, nobody has talked to anybody.">${fr('week 3', 'needs seven things from the calendar', '"Not before April."', 'a ticket, a no', 'A no to a list is a no to the whole list.', bad, gr)}</g>
        <g class="step-frame" data-caption="Step 2: Matei goes over there, and first asks what they are working on.">${fr('the next day', '"What is going on with you at the moment?"', 'moves the whole database, for six weeks', 'a talk', 'Now it is no longer "they do not want to". They cannot.')}</g>
        <g class="step-frame" data-caption="Step 3: what is the smallest thing? Both write it on one page, errors too.">${fr('on the same day', 'needs only one: read free appointments', 'can live with that', 'one page', 'Booking goes through the old form. Cancelling comes in April.', bl, ye)}</g>
        <g class="step-frame" data-caption="Step 4: the app goes on with a stand-in, and Matei offers to write the missing part.">${fr('weeks 4 to 6', 'builds all screens with the stand-in', 'has to read it, four hours, instead of writing', 'an offer', 'Four hours instead of three weeks. This is a wish that one can fulfil.', ok, ye)}</g>
        <g class="step-frame" data-caption="Step 5: the four hours do not come. Corinne and Matei ask both managers together, with two ways.">${fr('week 7', 'has a plan B: the telephone number', 'would like to, but has no free person', 'one question', 'They both sign it. So nobody is being complained about.', ye, ye)}</g>
        <g class="step-frame" data-caption="Step 6: the first real answer, five weeks before the start. The test finds three differences.">${fr('25 January', 'the test: id, start and free do not fit', 'repairs it within a day', 'the first real answer', 'It is annoying, and it is the best moment for it.', bl, ok)}</g>
        <g class="step-frame" data-caption="Step 7: the start. And the first thing that Matei does is to thank the other team, in front of all.">${fr('1 March', '1,900 appointments in the first week', 'is named in the message to all', 'thank you', 'You will need this team again. So will the others.', ok, ok)}</g>`
    }],
    bigPicture: [
      'Nearly everything larger depends on others: another team, a supplier, the lawyers, somebody who gives a permission. So this question is not about bad luck. It wants to find out what you do when something is **not in your hands**.',
      'Three kinds of answers are common. "We waited, and it was not our fault." "I put on pressure until it worked." And the third: "I made it so small that they could do it, and in the meantime we went on." The first person is a passenger. The second gets it once, and then never again. The third is somebody whom one likes to give a project to.',
      { figure: 'smaller' },
      'The other team is not your opponent. It has its own goals, its own date and mostly a good reason. Whoever tells this well has already shown half of what is being looked for.'
    ],
    stepsIntro: [
      'Six movements, in this order. The order is important: whoever begins with the fifth burns the first four.'
    ],
    steps: [
      {
        title: 'go there and find out why',
        body: [
          'A "no" in a ticket says nothing. It may mean: no time, no understanding, not our thing, or too large. So speak with **one** person who has a name. And do not begin with your date, but with a question: "What are you working on at the moment?"',
          'In the example it was the move of a database. Six weeks in which one mistake can cost the whole company its data. Whoever knows this does not say "they were not cooperative" any more.',
          'In your story, this reason gets two sentences. It is the place where the listener notices how you talk about people who are in your way.'
        ]
      },
      {
        title: 'make the wish smaller',
        body: [
          'Ask yourselves honestly: what is needed for the **start**, and what would only be nice? Of seven things, one remained. For booking there was an old form, not pretty, but it worked. Cancelling could wait until April.',
          'Then the second question, to the other team: "Which part of it is **expensive** for you?" Often it is something other than you think. Perhaps a list once a night would be done in an hour, and the live answer would take two weeks. If the nightly list is enough, you have saved both of you a lot.',
          'A smaller wish is not a weak one. It is the only one that still fits between two large ones.'
        ]
      },
      {
        title: 'write down one page, and go on working',
        body: [
          { figure: 'lanes' },
          'The page holds: the question, the answer, the **errors**, how quickly, what is not in it, who does what by when. Write it together, and then it applies to both.',
          'From the page you build a **stand-in**, a small program that answers just like the real one will. It must also be able to answer "closed", "nothing free" and "too many questions". With that, you can build every screen, and even show it to users.',
          'And turn the page into a **test**. In the example, a few lines check each answer. The same test later runs against the real thing.'
        ]
      },
      {
        title: 'offer something',
        body: [
          'What does the other team lack? If it is time, you can bring some. "We write this part ourselves, according to your rules, and you only read it." From three weeks, four hours remained.',
          'But be careful: a gift can also be a burden. They will have to look after your part for years. So ask beforehand: would this help you? Who maintains it later? Which rules apply? And accept a no.',
          'If you cannot write it, there are other things: testing, sorting out questions from users, moving something of your own back, or simply **not** asking for anything else until April.'
        ]
      },
      {
        title: 'agree on plan B and its date',
        body: [
          'What do you do if it does not come? "Then we cannot start" is seldom true. In the example, the app would have shown a telephone number. This is not nice, and it means about 300 more calls a day, but it is a start.',
          'The important part is the **date** on which you decide it: 15 February. Early enough that the donor centres can prepare for it. Without a date, everybody hopes until the last evening.',
          'Put the part that depends on others behind a switch. So everything else can go out, no matter what happens over there. And plan to put it together **early**, weeks before the start. The first real answer is never what is written on the page.',
          { figure: 'three' }
        ]
      },
      {
        title: 'escalate together, and with a choice',
        body: [
          { figure: 'when' },
          'Sometimes both teams want to, and it still does not work, because somebody above has to say what is more important. Then you **have to** go higher. It would be wrong not to do so, out of politeness.',
          'Three rules make the difference. **Announce it**: the other person hears it from you first. **Together**, if possible, with one text. And with **two ways**, each with its price: four hours now, or a start with a telephone number. Then the managers can do what they are there for.',
          'Avoid the red traffic light in the weekly report as a means of pressure. It works once. After that, the other team writes everything down, and says nothing on the telephone any more.'
        ]
      },
      {
        title: 'say thank you, and ask earlier next time',
        body: [
          { stepper: 'way' },
          'In the message about the start stand the names from the other team, with what they did. This costs two lines. And you do not forget to show them what became of it: 1,900 appointments in the first week.',
          'Then the honest look back. "I ask in the first week: whom do we need who does not know it yet? This time I had asked in the third." With it, you show that a part of the block was home-made. It nearly always is.',
          { figure: 'arc' }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What exactly is missing?' },
      { table: { title: 'Different blocks need different things', head: ['What is missing', 'What helps'], rows: [['the thing itself', 'a page, a stand-in, a smaller wish'], ['time over there', 'your own work, or giving up something else'], ['a decision', 'two ways, a recommendation, a date'], ['a permission: law, security', 'come early, with finished documents, and ask what they need'], ['an answer to a question', 'call, instead of writing for the third time'], ['the will', 'find out what they would get out of it'], ['nobody is responsible', 'this is the real block: have it cleared up who is']] } },
      'The last line is the most common one in large companies, and it is often mistaken for the first.',
      { callout: { kind: 'staff', paras: ['Do not count only other teams with code. The text that a lawyer has to read, the access that somebody has to unlock, the translation, the approval of the app store: these quietly take the most days. Ask about them in the first week, too.'] } }
    ],
    staffIntro: 'At staff level, you look less at the one block, and more at why the same two teams keep getting in each other’s way.',
    staffPoints: [
      { title: 'See it before it blocks', body: [
        'Draw one page at the beginning: what do we need, from whom, by when, and do they **know** it? Most people fill in the first three columns and are shocked by the fourth. Put the most uncertain connection at the front of the plan, even if it is not the most important one. A rough connection that carries one real value through all parts in week two is worth more than ten finished screens in week eight.'
      ] },
      { title: 'If it is always the same team', body: [
        'Then the plan is not the problem, but the way in which the work is cut. If three teams wait for the calendar all the time, the calendar needs a finished interface that everybody can use **without asking**. Or the piece belongs to somebody else. Count how often in the last half year somebody has waited for whom. This list is a better argument than each complaint. And take it to the people who can change the cut.'
      ] },
      { title: 'You are the other team', body: [
        'Sometimes others are waiting for you. How do you say no so that they can go on? With the reason, a date by which you will look at it again, and an offer: "We cannot build it before April. But here is the page that says what it will look like, and you may write it yourselves." A no with a page is worth more than a yes without a date. A story from this side is rare in interviews, and it stays in the memory.'
      ] },
      { title: 'Keep the promise about later', body: [
        'To start with less, you had to put things off: cancelling in April, a part that you have written in the house of others, an old form that everybody finds ugly. Write down who does this and when, and check it in April. If you forget it, the next small wish will not be believed any more. "Only this one thing" is then heard as "and the rest on top, later". Your word is the most important thing that you have with other teams.'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"I would like to tell you how we got an app for blood donors ready
on time, although the team that we needed had no time for us."

[THE SITUATION]
"People were to book their appointment on the phone. The start was
fixed for 1 March, because of the national donor week. The free
appointments come from the calendar of another team, and that team
said: not before April. I was responsible for the app."

[WHAT I FOUND OUT]
"I went over there, to Corinne, and first asked what they were
working on. They were moving their whole database, and nobody could
do anything else for six weeks. That was a good reason. We had put
seven wishes on their list. I asked which one of them would be the
smallest, and it turned out that we needed only one for the start:
to read the free appointments. For the rest, there was the old form."

[HOW WE WENT ON WORKING]
"On the same day, Corinne and I wrote down on one page what a
question and an answer look like, the errors too. From this I built
a stand-in. So we could finish the app without waiting. Then I
offered: we write this one part ourselves, according to your rules,
and you only read it. That cost Corinne's team four hours instead of
three weeks."

[WHERE IT GOT STUCK]
"In the fourth week, nobody had found those four hours. I did not
want to complain about them. So Corinne and I went to our two
managers together, with two ways: four hours now, or a start with a
telephone number instead of the calendar. They found the four hours."

[RESULT]
"Five weeks before the start, we got the first real answer, and
three things in it were different from what we had agreed on. It was
repaired in a day. We started on 1 March, and 1,900 people booked in
the first week. Cancelling in the app came only in April, as agreed."

[WHAT I DO TODAY]
"I ask in the first week of each project: whom do we need who does
not know it yet? This time I had asked in the third."`,
        notes: [
          '345 words, about two and a half minutes at 140 words a minute. If you have only two, shorten "where it got stuck".',
          'Not one sentence scolds the other team.',
          'The end names the own share: asked in the third week, and not in the first.'
        ] },
      { label: 'page.txt: the agreement (invented)', lang: 'text',
        code: `ONE PAGE: FREE APPOINTMENTS          Matei (app), Corinne (calendar)

THE QUESTION     place and day
THE ANSWER       a list; for each: id (text), start (UTC), free (number)
                 nothing free: an empty list, not an error
WHEN IT FAILS    closed on this day / place unknown / too many questions,
                 each with a short code and a sentence
HOW QUICKLY      half a second, 50 questions a second in the first week

NOT IN IT        booking, moving, cancelling: later, not before April

WHO DOES WHAT    Matei writes it, by your rules.   until 15 January
                 Corinne's team reads it, 4 hours. until 22 January
                 first real answer                 25 January
IF IT IS LATE    the app shows the telephone number. Decided on
                 15 February.
CHANGES          only on this page, and both of us know about it`,
        notes: [
          'The most important lines are "not in it" and "if it is late".',
          'The errors were talked about **before** they happened.'
        ] },
      { label: 'contract.js: the page as code', lang: 'js',
        code: `// What two teams agreed on, as code. Both sides run it: we against our stand-in, they against the real thing.
const isTime = v => typeof v === 'string' && /^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\dZ$/.test(v);
const SLOT = { id: v => typeof v === 'string' && v.length > 0, start: isTime, free: v => Number.isInteger(v) && v >= 0 };
const PROBLEM = { code: v => ['closed', 'unknown-place', 'too-many-requests'].includes(v), message: v => typeof v === 'string' };

function differences(value, shape, where) {
  if (value === null || typeof value !== 'object') return [\`\${where}: an object was agreed, here is \${JSON.stringify(value)}\`];
  return Object.entries(shape).filter(([key, fits]) => !fits(value[key])).map(([key]) => \`\${where}.\${key}: does not fit, here is \${JSON.stringify(value[key])}\`);
}

export function checkSlots({ status, body }) {                 // GET /slots?place=…&day=…
  if (status === 200) return Array.isArray(body?.slots) ? body.slots.flatMap((slot, i) => differences(slot, SLOT, \`slots[\${i}]\`)) : ['slots: a list was agreed'];
  if (status === 409 || status === 404 || status === 429) return differences(body, PROBLEM, 'problem');
  return [\`status \${status}: was never talked about\`];
}`,
        notes: [
          'It says what does not fit, and what came instead. So the other team can repair it without asking.',
          'For larger things, there are finished tools such as OpenAPI and Pact. For one question, this is enough.'
        ] },
      { label: 'contract.test.js: against the stand-in and the first real answer', lang: 'js',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import { checkSlots } from './contract.js';
import { standIn } from './standin.js';

test.each(Object.entries(standIn))('our stand-in keeps the agreement: %s', (name, answer) => expect(checkSlots(answer())).toEqual([]));

test('the first real answer: three small differences, five weeks before the start', () => {
  const real = { status: 200, body: { slots: [{ id: 17, start: '2027-03-01 09:00', free: '3' }] } };
  expect(checkSlots(real)).toEqual(['slots[0].id: does not fit, here is 17', 'slots[0].start: does not fit, here is "2027-03-01 09:00"', 'slots[0].free: does not fit, here is "3"']);
});
test('something that nobody had talked about', () => {
  expect(checkSlots({ status: 503, body: null })).toEqual(['status 503: was never talked about']);
  expect(checkSlots({ status: 409, body: { code: 'zu', message: 'closed' } })).toEqual(['problem.code: does not fit, here is "zu"']);
});`,
        notes: [
          'All 6 tests passed with Vitest 5.1.2 on Node 24. The stand-in gives four answers: friendly, empty, closed, too busy.',
          'The "real" answer is invented too, but such differences are typical.'
        ] },
      { label: 'two-ways.txt: the question to the managers (invented)', lang: 'text',
        code: `To: both managers       From: Corinne and Matei, together

We need a decision by Wednesday.

What is stuck   Four hours for reading the new calendar part. All
                of Corinne's team are busy with moving the database,
                and that is more important than our app.

A  One person takes four hours this week.
   The move of the database is not in danger, says Corinne.
B  The app starts on 1 March without the calendar, with the
   telephone number. We expect about 300 more calls a day.

We would both take A. If it is B, we have to tell the donor centres
this week.`,
        notes: [
          'It says itself that the work of the other team is more important.',
          'Both have signed it, and both recommend the same.'
        ] },
      { label: 'weak.txt: how it often sounds (invented)', lang: 'text',
        code: `"We were blocked by another team. They always said that they had no
capacity. I wrote to them several times, and I put it in our status
report every week, in red. In the end I escalated it, and then
suddenly it was possible. We could start only two weeks later, but
that was not our fault."`,
        notes: [
          'What was this team working on? The person telling it does not know to this day.',
          '"That was not our fault" is probably true. But nobody had asked about that.'
        ] }
    ],
    demos: [
      {
        title: 'Can we start on 1 March?',
        intro: 'You have twelve weeks. Set what you ask for, and how you work in the meantime.',
        markup: `<div class="demo-controls"><label>You ask for <select class="bd-ask"><option value="7">all seven things</option><option value="3">three things</option><option value="1">only the one that you need</option></select></label><label>It is written by <select class="bd-who"><option value="them">the other team</option><option value="us">you, and they read it</option></select></label><label><input type="checkbox" class="bd-page"> one page and a stand-in</label><label><input type="checkbox" class="bd-b"> plan B with a switch</label></div>
          <div class="demo-stage"><div class="bd-lanes"></div></div><p class="demo-readout bd-read" aria-live="polite"></p>`,
        css: '.bd-lanes{display:grid;gap:8px}.bd-lane{position:relative;height:28px;border-left:2px solid #8791a7;border-right:2px dashed #fbbf24}.bd-lane b{position:absolute;top:0;height:26px;border-radius:6px;border:2px solid #60a5fa;box-sizing:border-box;overflow:hidden;white-space:nowrap;font-size:.8em;padding:2px 6px;font-weight:400}.bd-lane b.bd-them{border-color:#fbbf24}.bd-lane b.bd-late{border-color:#f87171}:root[data-theme="light"] .bd-lane b{border-color:#1d4ed8}:root[data-theme="light"] .bd-lane b.bd-them{border-color:#b45309}:root[data-theme="light"] .bd-lane b.bd-late{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), WEEKS = 12, SCALE = 24, weeks = n => n + (n === 1 ? ' week' : ' weeks');
          function draw() {
            const ask = +$('.bd-ask').value, us = $('.bd-who').value === 'us', page = $('.bd-page').checked, planB = $('.bd-b').checked;
            const theirs = us ? { 7: 5, 3: 2, 1: 1 }[ask] : { 7: 16, 3: 9, 1: 7 }[ask], own = 5 + (us ? { 7: 5, 3: 2, 1: 1 }[ask] : 0);
            const appFrom = page ? 1 : theirs, together = Math.max(appFrom + own, theirs + (page ? 1 : 0)), end = together + (page ? 1 : 2);
            const bar = (from, len, text, cls) => { const b = G.el('b', { class: cls + (from + len > WEEKS ? ' bd-late' : '') }, text); b.style.left = from / SCALE * 100 + '%'; b.style.width = Math.max(4, Math.min(len, SCALE - from) / SCALE * 100) + '%'; return b; };
            const lane = (...bars) => { const l = G.el('div', { class: 'bd-lane' }, ...bars); l.style.width = '100%'; return l; };
            G.put($('.bd-lanes'), lane(bar(0, theirs, 'calendar: ' + weeks(theirs), 'bd-them')), lane(bar(appFrom, own, 'app: ' + weeks(own), '')), lane(bar(together, end - together, 'together', '')));
            const late = end - WEEKS; G.put($('.bd-read'), 'Ready after ' + weeks(end) + ' of ' + WEEKS + '. ' + (late <= 0 ? 'You can start' + (late < -2 ? ', and there is air for surprises.' : late === 0 ? ', but on the last day. Nothing may go wrong.' : ', with ' + weeks(-late) + ' to spare.') : planB && page ? 'The rest can start on time with plan B. This part comes ' + weeks(late) + ' later.' : 'Too late by ' + weeks(late) + '.' + (planB ? ' Plan B only helps if the app does not have to wait: make the page first.' : '')));
          }
          root.querySelectorAll('select,input').forEach(e => e.addEventListener('change', draw)); draw();
        },
        read: 'The numbers of weeks are invented. But play with them: the page and the smaller wish help more than each pressure. The picture shows 24 weeks, and the start is in the middle.'
      },
      {
        title: 'Does the real answer keep to the agreement?',
        intro: 'This is the test from above, small enough to play with. Change the answer, or load one.',
        markup: `<div class="demo-controls"><button type="button" class="ct-good">As agreed</button><button type="button" class="ct-real">The first real answer</button><button type="button" class="ct-empty">Nothing free</button></div>
          <div class="demo-stage"><label class="ct-label">Answer from the other team <textarea class="ct-text" rows="4" spellcheck="false"></textarea></label><ul class="ct-list"></ul></div><p class="demo-readout ct-read" aria-live="polite"></p>`,
        css: '.ct-label{display:block}.ct-text{display:block;width:100%;box-sizing:border-box;margin-top:4px;font-family:monospace}.ct-list{margin:10px 0 0;padding-left:20px;display:grid;gap:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s), SLOT = [['id', v => typeof v === 'string' && v.length > 0, 'a text'], ['start', v => typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(v), 'a time in UTC, such as 2027-03-01T09:00:00Z'], ['free', v => Number.isInteger(v) && v >= 0, 'a whole number']];
          const load = o => { $('.ct-text').value = JSON.stringify(o, null, 1).replace(/\n\s*/g, ' '); check(); };
          function check() {
            let body; try { body = JSON.parse($('.ct-text').value); } catch { G.put($('.ct-list')); G.put($('.ct-read'), 'This is not valid JSON.'); return; }
            if (!Array.isArray(body?.slots)) { G.put($('.ct-list')); G.put($('.ct-read'), 'A list with the name "slots" was agreed.'); return; }
            const bad = body.slots.flatMap((s, i) => SLOT.filter(([k, f]) => !f(s?.[k])).map(([k, , want]) => 'slots[' + i + '].' + k + ': agreed was ' + want + ', here is ' + (JSON.stringify(s?.[k]) ?? 'nothing')));
            G.put($('.ct-list'), ...bad.map(t => G.el('li', {}, t))); G.put($('.ct-read'), bad.length ? bad.length + (bad.length === 1 ? ' difference' : ' differences') + '. Send the list to the other team, it is precise enough.' : body.slots.length ? 'It fits. ' + body.slots.length + (body.slots.length === 1 ? ' appointment.' : ' appointments.') : 'It fits. An empty list is a good answer, and not an error.');
          }
          $('.ct-good').addEventListener('click', () => load({ slots: [{ id: 'a1', start: '2027-03-01T09:00:00Z', free: 3 }, { id: 'a2', start: '2027-03-01T09:15:00Z', free: 0 }] }));
          $('.ct-real').addEventListener('click', () => load({ slots: [{ id: 17, start: '2027-03-01 09:00', free: '3' }] }));
          $('.ct-empty').addEventListener('click', () => load({ slots: [] })); $('.ct-text').addEventListener('input', check); $('.ct-good').click();
        },
        read: 'Delete a quotation mark or a letter. The test does not care whose fault it is. This makes the talk about it easier.'
      }
    ],
    mistakes: [
      { wrong: '"They were not cooperative."', right: 'Say what they were working on, and why it was important.' },
      { wrong: 'A list with seven wishes and one date.', right: 'The one that you need for the start.' },
      { wrong: 'Set the ticket to "blocked", and wait.', right: 'One page, a stand-in, and go on.' },
      { wrong: 'Put both parts together on the last evening.', right: 'Weeks before, with a test that names the differences.' },
      { wrong: 'Escalate first, and talk afterwards.', right: 'Talk, make it smaller, offer, and then ask together.' },
      { wrong: '"It has to work." Without a plan B.', right: 'A smaller start, with a date for the decision.' },
      { wrong: 'After the start, never come back to them.', right: 'Thank them by name, and keep what you have promised for later.' }
    ],
    say: [
      'I went there and asked what they were working on. They had a good reason, and I can say what it was.',
      'I made seven wishes into one, and offered to write it ourselves. So it was four hours for them, and not three weeks.',
      'In the meantime we worked with one page and a stand-in, and we had a plan B with a date.',
      'When it got stuck, we went to the managers together, with two ways. And today I ask in the first week whom we need.'
    ],
    follow: [
      ['What would you have done if the managers had said no?', 'Then plan B would have started: the app on 1 March with a telephone number, and the calendar in April. I would have told the donor centres on the same day, because they need more people at the telephone. And I would have accepted it. The move of the database really was more important, and we had asked the question fairly. I would only have asked for one more thing: a date on which we look at it again, so that "later" does not become "never".'],
      ['How do you deal with a team that does not answer at all?', 'I change the way. Not the fourth message, but a call, or five minutes at their desk. I ask others who works well with them, and whether there is another person. I make the question so small that it can be answered with yes or no. If I still hear nothing after a week, I tell their manager in a friendly way, as information: "I cannot reach anybody, and I need an answer to this by Thursday. Whom should I ask?" Mostly there is a simple reason, such as a holiday or a wrong address.'],
      ['Is it not risky to build against something that does not exist yet?', 'Yes, but less than waiting. The page makes the risk small, and the test shows it early. I build first what does not depend on details: the screens, the errors, the empty list. And I keep the place where both meet narrow: one file that translates the answer of the others into our own form. If something changes there, I change one file. What I do not do is build for weeks without having seen a single real answer.'],
      ['What if the dependency is outside of the company, such as a supplier?', 'The same, but more in writing. Earlier dates, because I cannot walk over there. A contact with a name and a deputy. I look at what the contract says about delays, and I involve the person who negotiated it. And plan B becomes more important: can we begin with another supplier, or without? I also ask for a test access on the first day. Whoever cannot give me one is probably not as far as the presentation said.'],
      ['Tell me about a time when your own team was the block.', 'A good question, and one should have an answer. For example: another team was waiting for a component of ours, and we had set it to "in progress" three weeks ago, although nobody was working on it. I found out by chance at lunch. I apologised, said honestly that it would take two weeks, and gave them on the same day a rough version to work with. Since then, we only write "in progress" if somebody is really on it, and each waiting team gets a sentence once a week.']
    ],
    quiz: [
      ['What do you ask the other team first?', 'What they are working on at the moment, and why.'],
      ['How does one get from three weeks to four hours?', 'With a smaller wish, and by writing the part yourselves so that they only read it.'],
      ['What stands on the page, besides question and answer?', 'The errors, the speed, what is not in it, who does what by when, and what happens if it is late.'],
      ['When does a plan B help?', 'When it has a date for the decision, and the app can start without the missing part.'],
      ['Which three rules hold for escalating?', 'Announce it, go together, and bring two ways with their price.'],
      ['Why should both parts meet weeks before the start?', 'The first real answer is never exactly what was agreed.'],
      ['Nobody is responsible for the thing that you need. What is the real block?', 'Exactly this. Have it cleared up first who is.']
    ],
    takeaways: [
      'Ask first what they are working on.',
      'Seven wishes become one.',
      'One page, one stand-in, one test.',
      'Bring work, and not only a date.',
      'Plan B needs a day.',
      'Escalate together, with two ways.',
      'Put it together weeks before.',
      'Next time, ask in the first week.'
    ],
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
    portal: {
      good: [
        'Order: talk to one named person and learn their reason, shrink the ask to what the start needs, one page + stand-in + contract test so your team goes on, offer your own work ("we write it by your rules, you review"), plan B behind a switch with a decision date, then escalate jointly with two priced options.',
        'Integrate weeks before the start: the first real answer always differs. Tell it without blame, name their good reason, thank them publicly, keep the promises for "later". Lesson to end with: ask in week one whom you need who does not know it yet.'
      ],
      code: { lang: 'text', tags: ['behavioural', 'planning', 'communication'], src: "ONE PAGE BETWEEN TWO TEAMS\nQUESTION        what is asked, with an example\nANSWER          fields, types, an example, what \"nothing\" looks like\nWHEN IT FAILS   each case with a short code\nHOW QUICKLY     time for an answer, how many a second\nNOT IN IT       what comes later, and when\nWHO DOES WHAT   name, day / name, day / first real answer: day\nIF IT IS LATE   plan B, decided on <day>\nCHANGES         only here, and both know about it\n\nTHE JOINT QUESTION TO BOTH MANAGERS\nWe need a decision by <day>. Stuck: <one sentence, with THEIR reason>.\nA) ... costs ...     B) ... costs ...     We would both take A.\n\nTHE STORY  headline / situation and date / what I found out over there / how we went on /\n           where it got stuck, two ways / result in numbers / what I ask in week one today" }
    }
  });
})();
