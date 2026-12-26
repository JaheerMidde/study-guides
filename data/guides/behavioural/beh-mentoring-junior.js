(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the week, what Ama does, what the colleague does, and how long changes stay open.
  const fr = (week, ama, col, days, note) => `${T(12, 22, week, 'd-warn')}${T(12, 58, 'Ama', S)}${B(100, 36, 608, 34, bl, [ama, 'd-small'])}${T(12, 102, 'colleague', S)}${B(100, 80, 608, 34, ye, [col, 'd-small'])}${T(12, 146, 'open for', S)}${B(100, 128, days * 48, 26, days > 5 ? bad : ok, [days + ' days', 'd-small'])}${T(12, 184, note)}`;

  registerGuide('beh-mentoring-junior', {
    schema: 2,
    id: 'beh-mentoring-junior', track: 'behavioural', order: 8, level: 'Medium',
    title: 'Tell me about mentoring a struggling or junior teammate',
    concepts: ['mentoring', 'leadership', 'communication'],
    verified: '2026-12-25',
    goal: 'Ama, an invented developer, works on the planning software for chimney sweeps. A new colleague gets stuck: the changes are huge, and lie there for eleven days. Ama helps at once, with links and a course, and it does not help at all. By the end of this guide you will be able to tell a story like this in about two minutes: how you found out what was really in the way, what you did and what you left alone on purpose, how you could see that it worked, and how to protect the person you are talking about.',
    question: ['Tell me about a time you helped a junior or a struggling teammate.'],
    ask: [
      'How did you find out what the **real** problem was?',
      'What did you do, and what did you **not** do?',
      'How did you **notice** that it was working?',
      'What if it had **not** worked?'
    ],
    plain: 'Somebody becomes able to do something alone that they could not do before. And in the interview, you tell it in such a way that this person could be sitting next to you.',
    expects: [
      'That you **asked** first, and did not give advice at once.',
      'A cause that is not simply "too weak".',
      'That you did not take over the work.',
      'That your help became **less**, by plan.',
      'A result that belongs to the **other** person.',
      'No name, and nothing that would embarrass the person.'
    ],
    words: [
      ['Mentoring', 'To accompany somebody so that they grow, over weeks or months.'],
      ['Coaching', 'To help with questions, so that somebody finds the way themselves.'],
      ['Diagnosis', 'To find out what is in the way, before one does something.'],
      ['Symptom', 'What one sees: late, large, many corrections.'],
      ['Cause', 'What is behind it: does not know how one cuts a task.'],
      ['Taper', 'To help less and less, on purpose and by agreement.'],
      ['Slice', 'A part of a task that one can already show.'],
      ['Feedback', 'To tell somebody what you have seen, and what it led to.'],
      ['SBI', 'Situation, behaviour, impact: a form for feedback without judgement.'],
      ['GROW', 'Goal, reality, options, will: four kinds of questions for a talk.'],
      ['Ownership', 'The task belongs to the person, with its mistakes and its praise.'],
      ['Median', 'The middle value. One very late change does not spoil it.'],
      ['Performance plan', 'A formal step by the manager. Not the task of a mentor.'],
      ['Anonymise', 'To tell it so that nobody can be recognised.']
    ],
    prereqs: [
      ['staff-mentoring-code-review', 'how one reviews and mentors in daily work'],
      ['star', 'the shape of a story'],
      ['beh-proudest-project', 'numbers that one can defend']
    ],
    analogy: {
      title: 'the plant on the window sill',
      paras: [
        'A plant is hanging its leaves. Most people reach for the watering can, because it is standing there. Next week it looks worse, and they give it even more water. Somebody else first puts a **finger** into the earth. It is wet. Then they look at the window, at the pot, at the roots. The roots have long since filled the pot. It never needed water. It needed **room**.',
        'With people one makes the same mistake, only more politely. One gives what one likes to give: links, courses, good advice. It costs half an hour of asking to find out what is missing. And another thing about plants: nobody pulls at them so that they grow faster. One changes the conditions, and then one has to be able to **wait**.'
      ]
    },
    figures: [
      {
        id: 'below', viewBox: '0 0 720 222', title: 'One symptom, five causes',
        desc: 'On the left the symptom: large changes, late, many corrections. On the right five possible causes with what helps for each: does not know how to cut, cut together; does not understand the goal, talk to a user; is afraid of judgement, show unfinished things yourself; too much at the same time, take something away; something private, listen and ask what would help.',
        caption: 'The course would have helped with **none** of them. And from outside, all five look the same.',
        svg: `${B(12, 72, 170, 78, bad, ['large changes,', 'd-small'], ['late, much', 'd-small'], ['done twice', 'd-small'])}${[['does not know how one cuts tasks', 'cut together'], ['does not see what it is good for', 'go to a user together'], ['is afraid of being judged', 'show unfinished work yourself'], ['has too much at the same time', 'take something away'], ['something private', 'listen, ask what would help']].map(([a, b], i) => `${A(`M186 111 C214 111 206 ${28 + i * 42} 232 ${28 + i * 42}`)}${B(240, 11 + i * 42, 250, 34, i ? gr : ye, [a, 'd-small'])}${B(500, 11 + i * 42, 208, 34, i ? gr : ok, [b, 'd-small'])}`).join('')}`
      },
      {
        id: 'cut', viewBox: '0 0 720 194', title: 'When does the first look come?',
        desc: 'Above, one piece: 11 days of work, then the first look, and then five days of correction. Below, five pieces, with a look after each. The misunderstanding is noticed on day two.',
        caption: 'It is the same amount of work. But the misunderstanding on day 2 costs one hour, and on day 11 it costs a **week**.',
        svg: `${T(12, 20, 'one piece', 'd-bold')}${B(12, 30, 396, 40, gr, ['eleven days of work', 'd-small'])}<circle class="f-red" cx="426" cy="50" r="10"/>${B(444, 30, 200, 40, bad, ['five days of correcting', 'd-small'])}<path class="d-line" d="M12 88 H708"/>
          ${T(12, 112, 'five pieces', 'd-bold')}${[0, 1, 2, 3, 4].map(i => `${B(12 + i * 92, 122, 68, 40, i ? ok : ye, [String(i + 1), 'd-bold'])}<circle class="${i ? 'f-green' : 'f-yellow'}" cx="${92 + i * 92}" cy="142" r="8"/>`).join('')}${T(12, 184, 'A dot is a look. On the first one: "Oh, I had understood that differently."', S)}`
      },
      {
        id: 'less', viewBox: '0 0 720 206', title: 'The help becomes less, and this is agreed',
        desc: 'Bars for ten weeks. Hours of Ama per week: 3, 3, 2, 2, 1.5, 1, 1, 0.5, 0.5, 0.25. Above them the phases: I cut, we cut, you cut and I look at the list.',
        caption: 'Say at the **beginning** that it will become less. Otherwise it feels like a punishment.',
        svg: `${[3, 3, 2, 2, 1.5, 1, 1, 0.5, 0.5, 0.25].map((h, i) => { const x = 12 + i * 70; return `<rect class="${i < 2 ? bl : i < 4 ? ye : ok}" x="${x}" y="${150 - h * 34}" width="60" height="${h * 34}" rx="6"/>${T(x + 30, 170, String(i + 1), S + ' d-mid')}`; }).join('')}${T(12, 26, 'I cut', 'd-small d-bold')}${T(160, 60, 'we cut together', 'd-small d-bold')}${T(300, 84, 'you cut, and I look at the list', 'd-small d-bold')}${T(12, 196, 'weeks, and hours of Ama in each week', S)}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'Most of the time goes to finding out',
        desc: 'A bar divided by the words of the example: headline 27, situation 47, my wrong guess 36, how I found it out 83, what I did 55, result 46, today 11. Together 305 words, about two minutes and ten seconds.',
        caption: 'The wrong guess is in it on purpose. It makes the right one **believable**.',
        svg: `${[['headline', 27, gr], ['situation', 47, gr], ['wrong guess', 36, bad], ['found out', 83, ok], ['did', 55, bl], ['result', 46, ok], ['', 11, gr]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.24; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + (t ? T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid') : ''), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '305 words, about two minutes and ten seconds', 'd-dim')}`
      },
      {
        id: 'whose', viewBox: '0 0 720 190', title: 'Whose result is it?',
        desc: 'Four endings from weak to strong. They were very grateful: about you. The code got better: about the code. Two days and not eleven: a measurement. My colleague planned the calendar view for the whole team, into nine pieces: about the person.',
        caption: 'The last one is the best, because in it you **no longer** occur.',
        svg: `${[['"They were very grateful."', 'about you', bad], ['"The code got better."', 'about the code', ye], ['"Two days, and not eleven."', 'measured', ok], ['"They planned the calendar view for all of us."', 'about the person', ok]].map(([a, b, f], i) => `${B(12, 12 + i * 44, 460, 36, f, [a, 'd-small'])}${T(488, 35 + i * 44, b, 'd-small d-bold')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'weeks', viewBox: '0 0 720 198', title: 'Ten weeks, with one detour',
      desc: 'Seven frames with what Ama does, what the colleague does, and a bar for how long changes stay open. It begins with 11 days. After links and a course it is still 11. After the half hour of asking and cutting together it goes down to 5, 3 and 2 days, and in the end the colleague plans for the whole team.',
      svg: `<g class="step-frame" data-caption="Step 1: Ama sees the symptom. Large changes, eleven days, much of it done twice.">${fr('month 2', 'writes long comments', 'builds everything, and then shows it', 11, 'Up to here, nobody has asked anything.')}</g>
        <g class="step-frame" data-caption="Step 2: the wrong guess. Links, a course, good will.">${fr('the three weeks after', 'sends links and a course', 'does the course too, in the evenings', 11, 'More water for a plant that needs room.')}</g>
        <g class="step-frame" data-caption="Step 3: half an hour, in which Ama only asks. The answer comes with the second ticket.">${fr('week 1 of the ten', '"Show me how you begin with a ticket."', '"I got the tasks already divided before."', 11, 'Now it is clear. Nobody had ever shown how one cuts.')}</g>
        <g class="step-frame" data-caption="Step 4: Ama cuts, aloud, and the colleague watches. Ten minutes for each ticket.">${fr('weeks 1 and 2', 'cuts the ticket, and says why', 'shows something on the second day', 5, 'The first small piece is still strange: "But it is not finished!"')}</g>
        <g class="step-frame" data-caption="Step 5: now together. Ama waits longer before saying something.">${fr('weeks 3 and 4', 'asks: "What could one show today?"', 'cuts, and Ama adds something', 3, 'Waiting is the hardest part. Count to ten before you help.')}</g>
        <g class="step-frame" data-caption="Step 6: the colleague cuts alone. Ama only looks at the list, and later not even that.">${fr('weeks 5 to 10', 'looks at the list, five minutes', 'cuts and shows without being asked', 2, 'A piece was once too large. The colleague noticed it alone.')}</g>
        <g class="step-frame" data-caption="Step 7: in summer. This is the sentence with which the story ends.">${fr('in summer', 'is one of those who get a piece', 'plans the calendar view, nine pieces', 2, '"I would have seen seven."')}</g>`
    }],
    bigPicture: [
      'The question is not whether you are nice. It wants to know whether you can make **others** better, because from a certain point on that is worth more than your own code. And it looks at how you speak about somebody who is weaker than you at the moment.',
      'So the story has a different middle than others. Not the great idea, but the moment in which you understood what was in the way. Whoever tells "I helped, and then it got better" has left out this moment.',
      { figure: 'below' },
      'How you review and mentor in daily work is in the guide on code review. Here it is about the one story, and about the detective work in it.'
    ],
    stepsIntro: [
      'Six parts, and at the end the question that hurts: what if it does not work?'
    ],
    steps: [
      {
        title: 'choose a person whom you really accompanied',
        body: [
          'One person, some weeks, something that changed visibly. Not "I have mentored many", and not the one afternoon on which you repaired an error together. You need no title for it. A student helper, somebody from another department, a colleague of the same age: all of that counts.',
          'If you are at the beginning yourself, take a case in which you were **half a step** ahead. "I had been there for four months, and somebody new came" would be a fine beginning. You showed what you had only just learnt yourself.',
          'Then protect the person. No name, no detail by which somebody could recognise them, no secret that they told you. Say "a new colleague". The test: they read your answer in the evening. Would they be proud, or would they turn red?'
        ]
      },
      {
        title: 'separate what you saw from what you thought',
        body: [
          '"The changes lay there for eleven days, and had 700 lines" is something that one can see. "Was overwhelmed" is a guess. In the story, first only say what one could see. This is fair, and it makes the listener curious.',
          'Numbers help here too, but be careful. Look at the **whole** team first, and at yourself. If everybody’s changes lie there for nine days, the person does not have the problem, the team has it. The small program below calculates the middle value, so that one very late change does not spoil the picture.',
          'And never use such numbers behind somebody’s back. Show them, if they help, and say what you have them for.'
        ]
      },
      {
        title: 'admit the first wrong guess',
        body: [
          'Nearly everybody begins with advice. Ama too: links, a course. Three weeks later nothing had changed, "only that my colleague now also had homework". Two sentences, and the listener trusts you.',
          'You did not have a wrong guess? Then think again. Perhaps you helped for too long, or noticed too late. If it really went well from the beginning, say how you **knew** where to start.',
          { figure: 'arc' }
        ]
      },
      {
        title: 'show how you found it out',
        body: [
          'The best question is a request: "**Show me** how you begin with a ticket." People can seldom say what they are missing, because they do not know it. But one sees it when one watches.',
          'Then keep asking, and keep quiet. When would you show it to somebody? What was the last thing that went easily? What was different there? The last two are worth a lot, because they find what already **works**. In the example, it was the holiday list, for which somebody had written down three steps.',
          'If you like a scaffold: GROW has four kinds of questions, for the goal, the reality, the options, and the next step. And if you have to say something unpleasant, there is SBI: the situation, the behaviour, the effect. "On Tuesday there were 900 lines in the change, and I needed two days for it. So the others had to wait." No "you always".'
        ]
      },
      {
        title: 'say what you did, and what you left alone',
        body: [
          { figure: 'cut' },
          'It should fit the cause. No knowledge was missing, but one habit: cutting. So they cut, ten minutes for each ticket, with one question: "What is the smallest thing that one can show today?"',
          'Then the sentence about what you did **not** do. "I did not rewrite any code." It shows that you had thought about it, and that it was hard for you. Because it would have been quicker.',
          { figure: 'less' },
          'The help became less, and this was agreed from the beginning. First I, then we, then you. If it stays the same after two months, you have not helped somebody, you have done their work.'
        ]
      },
      {
        title: 'end with what the other person can do now',
        body: [
          { figure: 'whose' },
          'One number for the change, and then one thing that the person did **without** you. "In the summer, my colleague planned the calendar view for the whole team, and cut it into nine pieces. I would have seen seven." With the last half sentence, you say that they have become better than you in this. Hardly anything stronger can be said about a mentor.',
          'Stay honest with the credit. It was mostly their work. "I showed how one cuts, my colleague practised for ten weeks." And other things helped too, perhaps a calmer month or a new project.',
          { stepper: 'weeks' }
        ]
      },
      {
        title: 'be ready for "and if it had not worked?"',
        body: [
          'This question comes nearly always, and there is no shame in it. Say how you would have noticed it, and when: "I had agreed with myself on six weeks. If nothing had moved, I would have said so openly, to my colleague first."',
          'Then what comes next. Look for another cause, since the first guess may have been wrong. Ask somebody else to accompany the person. Find out whether the **task** fits. And at some point the manager has to know, with the knowledge of the person, and not behind their back. A mentor does not judge, and does not carry it alone for months either.',
          'If you have a true story in which it did **not** go well, it can be a very good answer, as long as you speak with respect about the person who left.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What you say, and what one hears' },
      { table: { title: 'The same thing, more fairly', head: ['Instead of', 'Rather'], rows: [['"A weak junior."', '"A colleague in the second month, whose changes became very large."'], ['"The code was a mess."', '"In the review, much had to be done again."'], ['"I fixed it."', '"I showed it on the first ticket. From the third on, it was my colleague."'], ['"I told them to communicate better."', '"We agreed: something to look at on the second day."'], ['"They were very grateful."', '"In summer, they planned for the whole team."'], ['"Twenty-two, from the agency in…"', '"A new colleague."']] } },
      { callout: { kind: 'staff', paras: ['Interviewers sometimes ask: "And what did you learn from this person?" If you have no answer, it was a one-way street. Ama has one: "That a course is my way of being helpful without having to listen."'] } }
    ],
    staffIntro: 'With more experience, it is less about the one person, and more about whether people around you grow, even when you are not there.',
    staffPoints: [
      { title: 'Ask why it did not come up earlier', body: [
        'For two months, nobody had noticed that somebody did not know how to cut a task. This is not the mistake of the new person. What does the first week look like in your team? Is there somebody who sits down with new people and looks at how they begin? A good story at this level ends with a change for **everybody**: "Since then, everybody who is new cuts their first three tickets together with somebody." The next five people never had the problem.'
      ] },
      { title: 'Mentor the mentors', body: [
        'If you always do it yourself, only one or two people a year grow. Ask somebody with two years of experience to accompany the next new person, and talk with this mentor every two weeks. "What did you ask? What did you want to say, and did not?" You have a double effect, and you find out who might like to lead people one day. The story about it is rare, and strong.'
      ] },
      { title: 'Know the border to the manager', body: [
        'A mentor is on the side of the person. A manager has to judge as well. If you mix the two, you do not hear the truth any more. So agree at the beginning on what stays between you, and what does not: "What you tell me about your doubts stays with me. If I have the impression that you will not manage it, I will tell you first, and then we go to Uta together." And do not let yourself be used to collect material about somebody.'
      ] },
      { title: 'Give the good tasks away', body: [
        'The calendar view was an interesting task, and Ama could have taken it. After ten weeks of help, this was the real gift: to say in the meeting "that would be something for my colleague", and then to be quiet. Look around for who never gets such tasks, although they could. Often these are people who do not call out loudly. To recommend somebody when they are not in the room has more effect than ten lessons.'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"I would like to tell you about a new colleague whose changes lay
there for eleven days, and about my first attempt to help, which
was wrong."

[THE SITUATION]
"We make the planning software for chimney sweeps. The colleague had
been with us for two months. The changes were large, 700 lines and
more, and much had to be done again in the review. I was not the
manager, but I did most of the reviews."

[MY WRONG GUESS]
"I thought that knowledge was missing. So I sent links and a course.
Three weeks later nothing had changed, only that my colleague now
also had homework. I had answered a question that nobody had asked."

[HOW I FOUND IT OUT]
"Then I did what I should have done on the first day. I said: 'Show
me how you begin with a ticket.' We sat there for half an hour, and
I only asked. I saw it on the second ticket: my colleague read it as
one single piece, and wanted to have all of it ready before anybody
saw it. In the job before that, tasks had come cut into small steps
by somebody else. Nobody had ever shown how one cuts them."

[WHAT I DID]
"So we cut. For each ticket, ten minutes together: what is the
smallest thing that one can show today? In the first two weeks I
did the cutting, in the next two we did it together, and then my
colleague did it, and I only looked at the list. I did not rewrite
any code."

[RESULT]
"After ten weeks the changes were open for two days, with about 100
lines. But something else was more important to me: in the summer,
my colleague planned the calendar view for the whole team, and cut
it into nine pieces. I would have seen seven."

[WHAT I DO TODAY]
"I let people show me something first, before I give advice."`,
        notes: [
          '305 words, about two minutes and ten seconds at 140 words a minute.',
          'The colleague has no name and no pronoun that gives something away. It does not sound strange when spoken.',
          'Two people learn something in it: the colleague how one cuts, and Ama how one asks.'
        ] },
      { label: 'weak.txt: well meant, and told badly (invented)', lang: 'text',
        code: `"There was a junior called Danny who was really struggling. The code
was a mess. I fixed most of it in the reviews and sent a lot of
articles. I also said to be more careful. Danny was very grateful
and got better over time. I think I am a good mentor because I am
patient."`,
        notes: [
          'A name, a verdict, and "I fixed most of it".',
          'What was in the way? The person telling it does not know.'
        ] },
      { label: 'first-talk.txt: the half hour (invented)', lang: 'text',
        code: `WHAT I ASKED IN THE HALF HOUR            WHAT I HEARD

"Which ticket are you on? Show me        Read it twice, then began with
how you began."                          the database.

"When would you show it to somebody?"    "When it is finished."

"How do you notice that you are          "When the review comes."
on the right way?"

"What was the last thing that            "The holiday list. You had
went easily?"                            written down the three steps."

"What did you do before, when            "I got the tasks already
a task was large?"                       divided."

WHAT I DID NOT SAY
"You should make smaller changes."  (True, but useless without how.)`,
        notes: [
          'The fourth question is the most useful one: what already went easily?',
          'The last line is hard to keep. The right advice at the wrong time is only noise.'
        ] },
      { label: 'cut.txt: one ticket, five pieces (invented)', lang: 'text',
        code: `TICKET   Sweeps can swap their visits with each other.

IN ONE PIECE    11 days, then the first look

IN PIECES       1  a button "swap" that only shows who has time
                   -> can be shown today. Is this what they want?
                2  ask the other person, by message
                3  the other person says yes, both plans change
                4  the other person says no
                5  the customer is told about the new time

THE QUESTION FOR EACH PIECE
Can somebody try it out, and would we learn something from it?`,
        notes: [
          'The first piece does nearly nothing, and yet it answers the most important question: is this what they want?',
          'Not cut like this: first the database, then the server, then the screen. There is nothing to look at until the end.'
        ] },
      { label: 'open-days.js: how long do changes lie there?', lang: 'js',
        code: `// How long do changes stay open, and how large are they? Look at the team, and at yourself first.
const DAY = 86_400_000;
const middle = list => { const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export function openDays(changes, now = Date.now()) {                  // [{ opened, merged?, lines }]
  if (!changes.length) return null;
  const days = changes.map(c => ((c.merged ? Date.parse(c.merged) : now) - Date.parse(c.opened)) / DAY);
  return { changes: changes.length, days: +middle(days).toFixed(1), lines: middle(changes.map(c => c.lines)), stillOpen: changes.filter(c => !c.merged).length };
}`,
        notes: [
          'Meant for the whole team, and for yourself first. It is not a school report for one person.',
          'What is still open counts until today. Otherwise the slowest ones would be missing.'
        ] },
      { label: 'open-days.test.js: with the numbers of the story', lang: 'js',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import { openDays } from './open-days.js';

const day = n => new Date(Date.UTC(2026, 2, 1) + n * 86_400_000).toISOString();
const change = (opened, merged, lines) => ({ opened: day(opened), merged: merged === null ? undefined : day(merged), lines });

test('before and after, with the middle value and not the average', () => {
  const before = [change(0, 9, 640), change(4, 15, 910), change(10, 24, 720)], after = [change(60, 61, 90), change(61, 63, 120), change(63, 65, 60), change(65, 90, 110)];
  expect(openDays(before)).toEqual({ changes: 3, days: 11, lines: 720, stillOpen: 0 });
  expect(openDays(after)).toEqual({ changes: 4, days: 2, lines: 100, stillOpen: 0 });      // one lay there for 25 days, and does not spoil it
});
test('what is still open counts until today', () => {
  expect(openDays([change(0, null, 50)], Date.parse(day(6)))).toEqual({ changes: 1, days: 6, lines: 50, stillOpen: 1 });
  expect(openDays([])).toBe(null);
});`,
        notes: [
          'Both tests passed with Vitest 5.1.2 on Node 24. The changes in it are invented.',
          'With the average, "after" would be 7.5 days, because of one single change. The middle value says 2.'
        ] }
    ],
    demos: [
      {
        title: 'Water, or room?',
        intro: 'Four people, all with the same symptom: large changes, late. You may ask two questions. Then decide what helps.',
        markup: `<div class="demo-stage"><p class="mj-who"></p><div class="mj-asks"></div><ul class="mj-log"></ul><div class="mj-helps"></div></div><div class="demo-controls"><button type="button" class="mj-next">Next person</button></div><p class="demo-readout mj-read" aria-live="polite"></p>`,
        css: '.mj-who{margin:0 0 8px;font-weight:700}.mj-asks,.mj-helps{display:flex;flex-wrap:wrap;gap:6px}.mj-log{margin:8px 0;padding-left:20px;min-height:44px}',
        js(root, G) {
          const $ = s => root.querySelector(s), ASK = ['Show me how you begin.', 'When do you show it to somebody?', 'What are you working on besides this?', 'What is this ticket good for?'], HELP = ['Cut tickets together', 'Show unfinished work yourself', 'Take something away', 'Visit a user together'];
          const P = [[['"I read it, and then I build all of it. Is there another way?"', '"When it is finished. I did not know that one can show half of it."', '"Only this."', '"The sweeps want to swap visits."'], 0], [['Begins well, in small steps. But the steps are never shown.', '"Not before it is good. In my last team, people laughed about it."', '"Only this."', '"So that nobody has to telephone any more."'], 1], [['Begins, is called, comes back, looks for the place again.', '"I would like to, but I do not get to it."', '"The old invoices, the support on Mondays, and the two interns."', '"I think for the swap. I had no time to read it."'], 2], [['Builds quickly, and builds a lot that nobody has ordered.', '"Oh, on the second day. And then it is always wrong."', '"Only this."', '"No idea, honestly. It just says calendar."'], 3]];
          let i = 0, asked = [];
          function show() { asked = []; G.put($('.mj-who'), 'Person ' + (i + 1) + ' of ' + P.length); G.put($('.mj-asks'), ...ASK.map((q, k) => { const b = G.el('button', { type: 'button' }, q); b.addEventListener('click', () => ask(k, b)); return b; })); G.put($('.mj-log')); G.put($('.mj-helps')); G.put($('.mj-read'), 'You have two questions.'); }
          function ask(k, b) { if (asked.length >= 2 || asked.includes(k)) return; asked.push(k); b.disabled = true; $('.mj-log').append(G.el('li', {}, P[i][0][k])); if (asked.length < 2) return void G.put($('.mj-read'), 'One more question.'); root.querySelectorAll('.mj-asks button').forEach(x => { x.disabled = true; }); G.put($('.mj-read'), 'What helps?'); G.put($('.mj-helps'), ...HELP.map((h, n) => { const o = G.el('button', { type: 'button' }, h); o.addEventListener('click', () => G.put($('.mj-read'), n === P[i][1] ? 'Yes. This fits the cause.' : 'This is well meant, but it does not fit what you have heard. Or did the right question not come up? Then ask on in real life, nobody limits you to two.')); return o; })); }
          $('.mj-next').addEventListener('click', () => { i = (i + 1) % P.length; show(); }); show();
        },
        read: 'From outside, all four look the same. And there is no button for "send a link to a course".'
      },
      {
        title: 'How many pieces?',
        intro: 'A ticket of ten days, and somewhere in it there is a misunderstanding. Choose the number of pieces.',
        markup: `<div class="demo-controls"><label>Pieces <input type="range" class="cp-n" min="1" max="10" value="1"></label><label>The misunderstanding is on day <input type="range" class="cp-day" min="1" max="10" value="2"></label></div>
          <div class="demo-stage"><div class="cp-bar"></div></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-bar{display:flex;gap:4px;height:36px}.cp-bar i{display:block;border:2px solid #34d399;border-radius:6px;box-sizing:border-box}.cp-bar i.cp-wrong{border-color:#fbbf24}.cp-bar i.cp-lost{border-color:#f87171}:root[data-theme="light"] .cp-bar i{border-color:#047857}:root[data-theme="light"] .cp-bar i.cp-wrong{border-color:#b45309}:root[data-theme="light"] .cp-bar i.cp-lost{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), one = x => Math.round(x * 10) / 10;
          function draw() {
            const n = +$('.cp-n').value, day = +$('.cp-day').value, size = 10 / n, k = Math.min(n, Math.ceil((day - 0.5) / size)), seen = k * size, lost = Math.max(0, seen - (day - 1)), looks = n * 0.1;
            G.put($('.cp-bar'), ...Array.from({ length: n }, (_, i) => { const b = G.el('i', { class: i + 1 === k ? (lost > 2 ? 'cp-lost' : 'cp-wrong') : '' }); b.style.flex = '1'; return b; }));
            G.put($('.cp-read'), n + (n === 1 ? ' piece' : ' pieces') + ' of ' + one(size) + (one(size) === 1 ? ' day' : ' days') + '. Somebody notices it on day ' + one(seen) + ', and ' + one(lost) + (one(lost) === 1 ? ' day has' : ' days have') + ' to be done again. The looks cost ' + one(looks) + (one(looks) === 1 ? ' day' : ' days') + ' in all.');
          }
          $('.cp-n').addEventListener('input', draw); $('.cp-day').addEventListener('input', draw); draw();
        },
        read: 'A simple model: each look takes about 48 minutes of a working day of eight hours. From about five pieces on, it hardly gets any better.'
      }
    ],
    mistakes: [
      { wrong: 'Begin with advice.', right: 'Begin with "show me", and then ask.' },
      { wrong: 'Name the person, or describe them so that everybody knows who it is.', right: '"A new colleague." They could read it.' },
      { wrong: '"I fixed the code in the reviews."', right: 'Say what you did not do, although it would have been quicker.' },
      { wrong: 'The cause is "not good enough".', right: 'Something specific that can be learnt or changed.' },
      { wrong: 'Help for months in the same way.', right: 'I, we, you: agreed at the beginning.' },
      { wrong: 'It ends with gratitude.', right: 'It ends with something that the person did without you.' },
      { wrong: 'No idea what you would have done if it had failed.', right: 'A date for looking at it, another cause, then openly to the manager.' }
    ],
    say: [
      'I first gave the wrong help, links and a course, because I had not asked.',
      'Then I said "show me how you begin", and saw that nobody had ever shown how one cuts a task.',
      'We cut together, ten minutes for each ticket, first I, then both of us, then my colleague alone. I did not rewrite any code.',
      'Changes were open for two days, and not eleven. In summer, my colleague planned for the whole team. Since then, I let people show me something first.'
    ],
    follow: [
      ['How did the person react to your help?', 'Say it honestly, both sides. For example: "At first with caution. After the course, my colleague thought that I was not satisfied. I should have said at the beginning what it was about: not a judgement, but that I would like to spend less time on corrections, and my colleague too." Then what loosened it, perhaps that you showed something unfinished of your own. If you do not know how it was for the person, you did not ask. You could still do it now, before the interview.'],
      ['What if the person did not want any help?', 'Then I would not force it on them. I would say what I see, once, without judgement: "Your changes lie there for a long time, and I believe that we can make this easier. Would you like to?" If the answer is no, I ask what else would help, or who. And I change what lies in my own power: I ask for smaller changes in all reviews, also with others. If it hits the whole team, it is a matter for the manager, and I tell the person so beforehand.'],
      ['How much time did it cost you, and what did your boss say to it?', 'About three hours a week in the beginning, later one, in the end minutes. Over ten weeks that was about fifteen hours. I had discussed it beforehand, because it had to come from somewhere: I gave up one smaller task. And I calculated: before, I had needed three to four hours a week for the huge reviews. After a month and a half it was already less work than without. This is not the reason for doing it, but it helps to get the time for it.'],
      ['Was it perhaps simply time that helped, and not you?', 'This may well be, and I would say so. New people get better by themselves too. What speaks for the cutting: in the three weeks with the course nothing had moved, and in the two weeks afterwards it went from eleven to five days. But it is one single case. The most reliable sign for me is another one: my colleague shows it to others today, with nearly the same words.'],
      ['Tell me about somebody who mentored you.', 'A nice question, and it shows what you value. Choose one person, one situation and one sentence that you still have in your ear. "I was allowed to hold my first presentation, and in the last row, where only I could see it, somebody was nodding." Then what you do differently because of it. If you never had a mentor, say from whom you learnt without their knowing, and what you wished for. This often explains why you help others today.']
    ],
    quiz: [
      ['What is the difference between a symptom and a cause?', 'The symptom is what one sees. The cause is what one has to find out by asking.'],
      ['Which request finds out more than "what is your problem?"', '"Show me how you begin."'],
      ['Why ask about the last thing that went easily?', 'Because it shows what already works, and under which conditions.'],
      ['Which piece comes first when you cut a ticket?', 'The smallest one that somebody can try out, and from which one learns something.'],
      ['What belongs to each kind of help, right at the beginning?', 'An agreement about how it becomes less.'],
      ['Which ending is stronger: grateful, or planned something alone?', 'Planned something alone. It belongs to the person.'],
      ['It does not work after six weeks. Who hears it first?', 'The person themselves. Then you go to the manager together.']
    ],
    takeaways: [
      'First a finger into the earth.',
      '"Show me" beats "tell me".',
      'Say what one could see, not a verdict.',
      'The wrong guess belongs into the story.',
      'What did you leave alone?',
      'I, we, you.',
      'The result belongs to them.',
      'They could read it tonight.'
    ],
    related: ['staff-mentoring-code-review', 'star', 'staff-influence-without-authority', 'beh-conflict-peer-senior', 'beh-proudest-project'],
    staff: [
      'Turn the one case into a better first week for all.',
      'Accompany those who accompany others.',
      'Agree on what stays between you.',
      'Recommend people when they are not in the room.'
    ],
    sources: [
      ['Imperial College London: The GROW model', 'https://www.imperial.ac.uk/personal-tutors-guide/developing-students/coaching/the-grow-model/'],
      ['University of Calgary: The SBI model', 'https://www.ucalgary.ca/hr/training-development/connect-perform/one-one-meetings/sbi-model'],
      ['CCL: Feedback you can fathom', 'https://www.ccl.org/blog/feedback-you-can-fathom/'],
      ['University of Oxford: GROW in mentoring conversations (PDF)', 'https://www.nds.ox.ac.uk/files/intranet-files/using-grow-in-mentoring-conversations.pdf/@@download'],
      ['University of Warwick: Mentor’s toolkit (PDF)', 'https://warwick.ac.uk/services/lmd/lead-man-dev/mentoring/be-a-mentor/mentors_toolkit_v2june_2022.pdf'],
      ['Utah State University: Questions on coaching', 'https://www.usu.edu/hr/hiring-toolkit/question-library/core-competency/coaching-and-talent-development']
    ],
    portal: {
      good: [
        'Say what one could see (11 days, 700 lines), not a verdict. Admit the first wrong guess (advice before asking). Find the cause with "show me how you begin" and "what went easily last?". The same symptom can mean: cannot cut tasks, does not see the goal, fear, too much, private.',
        'Help that fits the cause, less each week (I, we, you), and one sentence about what you did not do. End with something the person did without you. No name, nothing recognisable. Ready for "and if not?": a date, another cause, the person first, then the manager together.'
      ],
      code: { lang: 'text', tags: ['behavioural', 'mentoring', 'communication'], src: "THE STORY (about 2 minutes)\nHEADLINE     a colleague whose ... , and my first attempt, which was wrong\nWHAT ONE SAW two facts, no verdict; what my role was\nWRONG GUESS  what I did before I had asked\nFOUND OUT    \"Show me how you begin.\" -> what was really missing\nWHAT I DID   fits the cause; I -> we -> you; what I did NOT do\nRESULT       one number + something the person did WITHOUT me\nTODAY        what I do first now\n\nTHE FIRST HALF HOUR (only ask)\nShow me how you began.   When would you show it to somebody?\nHow do you notice that you are on the right way?   What was the last thing that went easily?\nWhat are you working on besides this?              What would help you most, from me?\n\nCUT A TICKET: the smallest thing that somebody can try out today, and from which we learn something\nSAY SOMETHING HARD: situation, behaviour, effect. \"On Tuesday ... So ...\" Never \"you always\"." }
    }
  });
})();
