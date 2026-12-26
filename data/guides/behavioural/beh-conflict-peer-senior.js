(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: two people, the distance between them (0 to 8), what each says.
  const fr = (when, gap, a, b, note, c = 'f-red') => { const x = gap * 30; return `${T(12, 22, when, 'd-warn')}${B(330 - x - 60, 40, 84, 40, bl, ['Pim', 'd-bold'])}${B(306 + x + 60, 40, 84, 40, ye, ['Renske', 'd-bold'])}<path class="d-line${gap > 3 ? ' d-dash' : ''}" d="M${354 - x + 2} 60 H${366 + x - 2}"/>${B(12, 96, 340, 36, c, [a, 'd-small'])}${B(368, 96, 340, 36, c, [b, 'd-small'])}${T(12, 160, note)}`; };

  registerGuide('beh-conflict-peer-senior', {
    schema: 2,
    id: 'beh-conflict-peer-senior', track: 'behavioural', order: 5, level: 'Medium',
    title: 'Tell me about a conflict with a peer or a senior engineer',
    concepts: ['behavioural', 'communication', 'leadership'],
    verified: '2026-12-25',
    goal: 'Pim, an invented developer, works for a flower auction, and is in a dispute with Renske, the most senior engineer of the team. It is about one number on a screen. There are 23 comments, and both are getting louder. By the end of this guide you will be able to tell such a story in two minutes, so that nobody in it looks like a villain, show how you got from two opinions to one question, and say honestly what your own share in the quarrel was. And you will have some sentences that help in a real dispute too.',
    question: ['Tell me about a conflict or a strong disagreement with a colleague or a senior engineer. How did you handle it?'],
    ask: [
      'What was it **about**, in one sentence?',
      'How did the **other** person see it, and why was that sensible?',
      'What did **you** do so that it got better?',
      'How was it **decided**, and how do you get on today?'
    ],
    plain: 'You can talk about a quarrel without speaking badly of anybody. The listener thinks: "With this person I could disagree, and we would still have lunch together afterwards."',
    expects: [
      'A **real** disagreement in which something was at stake.',
      'That you tell the view of the other person so well that they would nod.',
      'That you spoke with the person, and not first about them.',
      'That you turned opinions into something that can be **tried out**.',
      'That you name your own share in the quarrel.',
      'That you still work well together, and how one can see that.'
    ],
    words: [
      ['Conflict', 'Two people want different things, and both are important to them.'],
      ['Position', 'What somebody demands: "The price must come from the server!"'],
      ['Interest', 'Why they demand it: "Nobody may pay a wrong price."'],
      ['Steelman', 'To tell the other view in its strongest form. The opposite of a straw man.'],
      ['Straw man', 'A weak copy of the other view that is easy to knock over.'],
      ['Peer', 'A colleague at the same level.'],
      ['Seniority', 'Longer experience, and mostly more influence.'],
      ['Task conflict', 'Dispute about the matter.'],
      ['Relationship conflict', 'Dispute about the person. Much more expensive.'],
      ['Criterion', 'What you both want to measure it by, agreed before measuring.'],
      ['Time box', 'A fixed end: half a day, then we decide.'],
      ['Escalate', 'To ask somebody who can decide. Best together.'],
      ['Common ground', 'What you both want anyway.'],
      ['Repair', 'What you do so that the relationship holds: an apology, a coffee.']
    ],
    prereqs: [
      ['star', 'the shape of a two-minute story'],
      ['staff-influence-without-authority', 'winning people over without being their boss'],
      ['staff-mentoring-code-review', 'comments that do not hurt']
    ],
    analogy: {
      title: 'two people and one orange',
      paras: [
        'Two people quarrel over the last orange. Each of them says "I need it!", and each has good reasons. After ten minutes they cut it in half. The one squeezes the half and throws the peel away. The other one grates the peel for a cake and throws the rest away. If one of them had asked "**What** do you need it for?", both could have had a whole one.',
        'This old story is often told in courses on negotiating, because it is so common. What people **demand** collides. What they **need** often fits together. But one finds out only by asking, and one asks only as long as one does not believe that the other person is stupid.'
      ]
    },
    figures: [
      {
        id: 'iceberg', viewBox: '0 0 720 230', title: 'What is said, and what is below it',
        desc: 'Two columns, Pim and Renske. Above the water line are the positions: the browser draws the price, the server sends each price. Below are the interests: buyers on farms with weak signal click in time; nobody pays another price than the one on the screen. At the bottom both together: a fair auction.',
        caption: 'Above the line they **exclude** each other. Below it they do not.',
        svg: `${T(190, 22, 'Pim', 'd-bold d-mid')}${T(530, 22, 'Renske', 'd-bold d-mid')}${B(30, 32, 320, 40, bad, ['"The browser draws the price!"', 'd-small'])}${B(370, 32, 320, 40, bad, ['"The server sends each price!"', 'd-small'])}<path class="d-line d-dash" d="M12 92 H708"/>${T(12, 110, 'below the water', S)}
          ${B(30, 120, 320, 48, bl, ['Buyers with a weak signal', 'd-small'], ['must be able to click in time.', 'd-small'])}${B(370, 120, 320, 48, ye, ['Nobody pays another price than', 'd-small'], ['the one on the screen.', 'd-small'])}${B(160, 184, 400, 36, ok, ['Both: a fair auction.', 'd-bold'])}`
      },
      {
        id: 'channel', viewBox: '0 0 720 200', title: 'Where you argue changes how you argue',
        desc: 'Four places from left to right with less and less audience: comments in front of the team, a chat between two, a call, sitting together. In the comments people defend themselves. Sitting together they ask. Then the result goes back to the comments.',
        caption: 'In front of an audience, hardly anybody changes their mind. Go away from the stage, and bring the **result** back.',
        svg: `${[['comments', 'eight people read it', bad], ['chat', 'no voice, no face', ye], ['a call', 'you hear the tone', ok], ['at one table', 'you see one sheet', ok]].map(([a, b, f], i) => `${B(12 + i * 180, 36, 156, 64, f, [a, 'd-bold'], [b, S])}${i < 3 ? A(`M${171 + i * 180} 68 H${188 + i * 180}`) : ''}`).join('')}${T(12, 22, 'defending', S)}${T(696, 22, 'asking', S + ' d-end')}${A('M640 110 C640 160 90 160 90 110', '-good')}${T(360, 176, 'the result goes back to the place where the quarrel was', 'd-small d-mid')}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'Who gets how much time?',
        desc: 'A bar divided by the words of the example: headline 25, what it was about 49, how it went wrong 40, what I did 101, how we decided 70, afterwards 41. Together 326 words, about two minutes and twenty seconds.',
        caption: 'The quarrel itself is **short**. If it is the longest part, you are still angry.',
        svg: `${[['headline', 25, gr], ['the matter', 49, bl], ['the quarrel', 40, bad], ['what I did', 101, ok], ['how we decided', 70, ok], ['afterwards', 41, bl]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.1; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid'), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '326 words, about two minutes and twenty seconds', 'd-dim')}`
      },
      {
        id: 'measured', viewBox: '0 0 720 218', title: 'What the half day showed',
        desc: 'Three ways with two bars each. Only from the server: 9 steps wrong, stands still for 380 milliseconds. Only in the browser: 6 steps wrong, 40 milliseconds. Server time drawn in the browser: 1 step, 40 milliseconds.',
        caption: 'Really calculated, with a simulated bad line. **Both** were worse than they thought.',
        svg: `${T(230, 20, 'wrong by, in steps', S)}${T(478, 20, 'stands still, in ms', S)}${[['only the server', 9, 380, ye], ['only the browser', 6, 40, bl], ['server time, browser draws', 1, 40, ok]].map(([n, a, b, f], i) => `${T(12, 60 + i * 60, n, 'd-small d-bold')}${B(230, 38 + i * 60, a * 23, 36, f, [String(a), 'd-small'])}${B(478, 38 + i * 60, Math.max(34, b * 0.58), 36, f, [String(b), 'd-small'])}`).join('')}`
      },
      {
        id: 'four', viewBox: '0 0 720 204', title: 'Four ways out, and none of them is defeat',
        desc: 'Four boxes. A third solution, the best case. The other way, because their reason is better. Your way, because the measurement says so, with thanks for the doubt. No agreement: together to the person who decides, with one common sheet.',
        caption: 'For an interview, the second one is often the **strongest** story: you have changed your mind.',
        svg: `${[['a third way', 'both needs fit in', ok], ['their way', 'their reason was better', ok], ['your way', 'measured, not louder', bl], ['no agreement', 'together to the one who decides', ye]].map(([a, b, f], i) => `${B(12 + (i % 2) * 352, 12 + Math.floor(i / 2) * 78, 344, 66, f, [a, 'd-bold'], [b, 'd-small'])}`).join('')}${T(12, 194, 'Not a way out: to be silent, and to be right later.', 'd-warn')}`
      }
    ],
    steppers: [{
      id: 'distance', viewBox: '0 0 720 176', title: 'How far apart are they?',
      desc: 'Seven frames. Two boxes named Pim and Renske, whose distance shows how the quarrel goes. In the first frames they move apart: a comment, 23 comments, a hurtful sentence. Then an apology and a question bring them closer, saying back, measuring, and in the end they stand next to each other.',
      svg: `<g class="step-frame" data-caption="Step 1: a normal comment. Two opinions, no quarrel yet.">${fr('Monday', 2, '"It runs more smoothly in the browser."', '"The price must come from the server."', 'Up to here it is good work: two people have thought about it.', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: comment number 12. Both repeat what they have said, only longer.">${fr('Tuesday, 12 comments', 4, '"As I said…"', '"As I explained above…"', 'When the same thing comes for the third time, nobody is reading any more.')}</g>
        <g class="step-frame" data-caption="Step 3: a sentence about the person, and not about the price. In front of eight people.">${fr('Wednesday, 23 comments', 6, '"That is not how one does it today."', 'does not answer', 'From here on it is no longer about the auction. This was the mistake of Pim.')}</g>
        <g class="step-frame" data-caption="Step 4: Pim stops, apologises for the sentence, and asks for half an hour, alone.">${fr('Thursday morning', 4, '"I am sorry. What do you see that I miss?"', '"At two. Bring coffee."', 'The apology is for the sentence, and not for the opinion.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 5: Pim asks about earlier, listens, and says it back. Only then comes the own worry.">${fr('Thursday, two o’clock', 2, '"So nobody may ever pay another price?"', '"Yes, exactly."', '"Yes, exactly" is the sentence that you are waiting for.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: they write down both needs, agree on what to measure, and take half a day.">${fr('Friday', 1, '"Mine is up to six steps wrong."', '"Mine stands still. I did not think so."', 'Now they sit on the same side of the table, and the problem on the other.', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: a third way, written down by both. A year later, Renske asks Pim to work on the next design.">${fr('a year later', 0, 'writes the next design with Renske', 'asked Pim for it', 'This is the proof that the relationship held.', 'f-green')}</g>`
    }],
    bigPicture: [
      'Where good people work together, they disagree. So "I never have conflicts" is no good answer: either it is not true, or you say nothing. The question is meant to find out what it is like to be of a **different opinion** from you.',
      'The listener will soon sit where Renske sat. So they do not ask themselves "who was right?", but "how would this person speak about **me**?" This is why the view of the other side is the most important part of your story.',
      { figure: 'iceberg' },
      'Researchers distinguish disputes about the **matter** from disputes about the **person**. For a long time, people said that the first kind is good for a team. A review of many studies from 2003 could not confirm this: on average, teams with **both** kinds did worse. It was less bad where the matter did not turn into something personal. So in a good story one sees the moment in which it was about to become personal, and what you did.'
    ],
    stepsIntro: [
      'First choose the right dispute, then the four movements: away from the stage, ask, say it back, try it out.'
    ],
    steps: [
      {
        title: 'choose a dispute in which both had a point',
        body: [
          'It needs a stake: money, users, months of work. "We could not agree on tabs or spaces" is too small. And it needs two sensible sides. If the other person was simply lazy or rude, the story is about something else, and you can hardly come out of it well.',
          { figure: 'arc' },
          'With whom? The question often says "peer" or "senior". A dispute with somebody more experienced shows that you dare to, and that you listen. One with a colleague shows how you manage without rank. Have **both** ready.',
          'Leave out what is really a complaint for the personnel department: insults, harassment, discrimination. That was not a conflict between two opinions. You do not have to tell it, and if you want to, not as an example for this.'
        ]
      },
      {
        title: 'tell the other view first, and at its strongest',
        body: [
          'A good test: Renske is sitting in the room. Would Renske nod? "Renske wanted every price to come from the server, because three years earlier a buyer had paid another price than the one on the screen." This is a **steelman**: the strongest form of the other view.',
          'The opposite is the straw man: "stuck in the past", "just did not want anything new". The listener hears two things: that you did not understand the other person, and how you will talk about them one day.',
          'Leave out names, or change them. And be sparing with adjectives. "Stubborn" is an opinion. "Had written the same thing three times" is an observation, and then you have to add: "I had too."'
        ]
      },
      {
        title: 'leave the stage',
        body: [
          { figure: 'channel' },
          'In front of eight readers, giving in feels like losing. So the first good act is often only a change of place: "Let us look at it together, and write the result here." Do not disappear without a word, because the others are waiting too.',
          'If you have written something that hurts, begin with it. Apologise for the **sentence**, not for your opinion: "My sentence from yesterday was out of place. I am sorry." No "but" after it.',
          'And speak **with** the person first. If you go to the boss before that, it is an attack, no matter how you mean it.'
        ]
      },
      {
        title: 'ask, listen, say it back',
        body: [
          'The best first question to an experienced person is about the past: "What happened here before my time?" Nearly every strange rule has a wound behind it. "What are you worried about?" is good as well.',
          'Then say it back, in your own words, until you hear "**yes, exactly**". Before that, your counter-arguments go into empty space, because the other person is still busy with being heard.',
          'And only then your own worry, in the same form: "I am afraid that buyers with a weak signal click too late." Not: "Your way is slow." You notice the difference: both sentences describe the same thing, but only the first can be solved together.'
        ]
      },
      {
        title: 'agree on the measure, and then measure',
        body: [
          { figure: 'measured' },
          'Write down both needs on **one** sheet. Then ask: "What would we have to see so that one of us changes their mind?" Agree on this **before** you measure. Afterwards, everybody finds reasons why the measurement does not count.',
          'Give it a time box: half a day, and then we decide. In the example, both were surprised. The way of Pim drifted away, because the clocks of two computers never run in exactly the same way. The way of Renske stood still for more than a third of a second.',
          'Not everything can be measured. Then a small trial helps, or an outside eye, or the question which of the two ways is easier to **take back**. If it is only a matter of taste, let the one decide who has to maintain it.'
        ]
      },
      {
        title: 'come to an end, also without agreement',
        body: [
          { figure: 'four' },
          'The third way is the best ending, but not the only good one. "I had not known this reason, and I took over the solution of Renske" is a very strong sentence. It shows that you want the right thing, and not to be right.',
          'If you do not agree and it is important, go **together** to the person who decides, with one common sheet that describes both ways fairly. "We both would like your decision" is something quite different from "Renske does not want to". What comes after a decision against you is a story of its own, and has its own guide.'
        ]
      },
      {
        title: 'name your share, and what has remained',
        body: [
          '"I had also written that this is not how one does it today. I am not proud of that." One such sentence is enough. It makes everything else believable. Without it, you are the hero in a story in which only the others had to learn something.',
          'Then the relationship. "We get on well" can be said by anybody. "A year later, Renske asked me to work on the next design" can be **seen**.',
          { stepper: 'distance' },
          'And what do you do differently today? For Pim it is a small rule: after the third comment in a row, get up and go over there.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Sentences that help, in the dispute and in the story' },
      { table: { title: 'Instead of this, rather that', head: ['Instead of', 'Rather', 'Why'], rows: [['"That does not work."', '"What happens then with a weak signal?"', 'a question can be answered'], ['"You do not understand me."', '"I will try to say it in another way."', 'the work is on your side'], ['"Everybody does it like this."', '"I have seen it in two projects, there it worked because…"', 'can be checked'], ['"Yes, but…"', '"Yes. And what worries me is…"', 'the yes stays standing'], ['"Fine, then do it your way."', '"I am not convinced yet. What would we have to see?"', 'the door stays open'], ['"As I said…"', '"Can we talk for ten minutes?"', 'repeating never helped anybody']] } },
      { callout: { kind: 'staff', paras: ['Some interviewers push: "But who was right?" They want to see whether you now let go of the fairness. A good answer: "With the smoothness I was, with the safety Renske was. If we had only followed one of us, it would have gone wrong either way."'] } }
    ],
    staffIntro: 'With more influence, you are more often the Renske in the story. And you are asked to settle disputes that are not your own.',
    staffPoints: [
      { title: 'You are the more powerful one now', body: [
        'If you have a title, a "hm" from you is already a no. Others stop too early, and you think that they agree. So say your opinion **later**, ask first, and say how sure you are: "This is a feeling, about 60 percent. Convince me." A strong story at this level goes: "Somebody younger contradicted me, I first reacted too sharply, and then I noticed that they were right." And how you made sure that they would do it again.'
      ] },
      { title: 'Two others are in a dispute', body: [
        'Do not be the judge at once. Then you get each dispute on your desk. Help them to do what stands above: each says the view of the other one until they hear "yes, exactly". Often you only have to ask this one thing. If it is about who may decide, then clear **that** up, because it will come back in the next dispute. And if one of them has been hurt, talk about this first, and about the architecture tomorrow.'
      ] },
      { title: 'Too little dispute is also a sign', body: [
        'If nobody contradicts in the meeting and everybody does in the corridor afterwards, you have a problem that no design doc solves. Ask one person before the meeting to make the case against it. Thank somebody in front of all for a doubt that has changed the plan. And look at how it went for the last person who contradicted you. The others have looked at it too.'
      ] },
      { title: 'Turn the dispute into a rule, or do not', body: [
        'If two teams have the same quarrel for the third time, it needs a common decision that is written down: "Prices are always decided by the server, but may be drawn in the browser." This saves the next ones the quarrel. But not each dispute deserves a rule. If it is a matter of taste, or comes only once, a rule is only the longer way of being right.'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"I would like to tell you about a dispute with the most senior
engineer of our team, Renske, in which we were both half right."

[WHAT IT WAS ABOUT]
"I worked for a flower auction. There the price falls every moment,
and whoever clicks first gets the flowers. I had built the falling
price in the browser, because it runs smoothly there. Renske wanted
every single price to come from the server. On a bad connection,
that jumps."

[HOW IT WENT WRONG]
"We argued in the comments of my change, in front of the whole team.
After 23 comments, neither of us had moved. I had also written
'That is not how one does it today'. I am not proud of that."

[WHAT I DID]
"I asked Renske for half an hour, alone, and began with a question:
'What happened here before my time?' Three years earlier, a buyer
had seen another price than the one on the invoice. Renske had
spent two weeks clearing it up with a lawyer. So this was not about
technology for Renske. It was about nobody ever paying another price
than the one on the screen. I said it back, and Renske said: yes,
exactly. Then I could say what I was afraid of: buyers on a farm
with a weak signal see the price jump, and click too late."

[HOW WE DECIDED]
"We wrote both fears on one sheet and measured for half a day, on an
artificially bad line. My way was up to six steps wrong. Renske's
way was up to nine steps late, and stood still for more than a third
of a second. So neither was good. We built a third one: the server
gives the time, the browser draws, and at the click, only the server
counts."

[AFTERWARDS]
"It has been running for a year without a dispute about a price.
And Renske asked me to work on the next design together. What I
have kept: after the third comment in a row, I stand up and go over."`,
        notes: [
          '326 words, about two minutes and twenty seconds at 140 words a minute. If you have only two minutes, shorten the measuring.',
          'Renske gets the better reason of the two. This is on purpose.',
          'The own mistake is in the middle, and not at the end, where it would sound like an afterthought.'
        ] },
      { label: 'weak.txt: the same dispute, told in anger (invented)', lang: 'text',
        code: `"There was this senior engineer who was really stuck in the past. I
suggested a modern solution, and of course it was rejected. I tried
to explain it many times, but some people just don't listen. In the
end I went to our manager, who agreed with me. So we did it my way,
and it worked. I think it is important to stay professional."`,
        notes: [
          'Why did the other person refuse? The story does not say it, and this is the answer.',
          'First to the boss, and "my way" as a victory. Who would like to be the next one?'
        ] },
      { label: 'message.txt: how Pim got off the stage (invented)', lang: 'text',
        code: `PIM, IN THE COMMENTS, FOR ALL TO SEE
Renske and I will look at this together today and write the result
here. Until then, please do not merge it.

PIM TO RENSKE, ALONE
Hi Renske, I think we are turning in circles, and my sentence from
yesterday was out of place. I am sorry. I would like to understand
what you see here that I do not see. Do you have half an hour, at
two? I will bring coffee, and no slides.`,
        notes: [
          'Two messages: one for the others, so that they know what is happening, and one for Renske alone.',
          '"What you see here that I do not see" already assumes that there is something.'
        ] },
      { label: 'measure.mjs: the half day, as a small simulation', lang: 'js',
        code: `// The half day of Pim and Renske: three ways to show a falling price on a bad connection.
// The price falls by one step every 50 ms. The server decides what is true.
const STEP = 50, TIME = 20_000, priceAt = ms => 1000 - Math.floor(Math.max(0, ms) / STEP);
let seed = 7; const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // the same "random" in each run
const delay = () => 80 + chance() * chance() * 400;                                      // most messages quick, some very late

function run(show) {
  let most = 0, still = 0, last = null, since = 0;
  for (let now = 500; now < TIME; now += 10) {                                            // what does the buyer see, 100 times a second?
    const seen = show(now); most = Math.max(most, Math.abs(seen - priceAt(now)));
    if (seen !== last) { last = seen; since = now; } still = Math.max(still, now - since);
  }
  return { 'wrong by at most (steps)': most, 'stands still for up to (ms)': still };
}

const mails = []; for (let t = 0; t < TIME; t += 100) mails.push({ arrives: t + delay(), price: priceAt(t), sent: t });
const pushed = now => mails.filter(m => m.arrives <= now).reduce((a, m) => (m.sent > a.sent ? m : a), { sent: -1, price: 1000 }).price;

const start = 300, drift = 1.01, alone = now => priceAt((now - start) * drift);          // begins when the start message arrives, own clock 1% too quick
const offset = 25, together = now => priceAt(now - offset);                              // server time is known, wrong by 25 ms

console.table({ 'only from the server (Renske)': run(pushed), 'only in the browser (Pim)': run(alone), 'server time, drawn in the browser': run(together) });`,
        notes: [
          'It really runs. The output with Node 24: 9 steps and 380 ms, 6 steps and 40 ms, 1 step and 40 ms.',
          'The delays are invented, not measured on a real farm. With other delays there are other numbers.'
        ] },
      { label: 'result.txt: one sheet by two people (invented)', lang: 'text',
        code: `WHAT WE BOTH WANT
1  Nobody pays another price than the one on the screen.  (Renske)
2  The price also runs calmly on a farm with a weak signal.  (Pim)

WHAT WE MEASURED, half a day, 20 seconds of auction, bad line
                              wrong by      stands still
only from the server          9 steps       380 ms
only in the browser           6 steps        40 ms
server time, browser draws    1 step         40 ms

DECIDED, together: the third. The click is valid only with the
price of the server. If the two differ by more than two steps, we
ask the buyer.

LOOK AT IT AGAIN  after 1,000 auctions. How often did we ask?`,
        notes: [
          'Both needs stand at the top, each with a name.',
          'The third line of the decision comes from the worry of Renske: what if both differ?'
        ] }
    ],
    demos: [
      {
        title: 'Until "yes, exactly"',
        intro: 'Four people demand something. What could be behind it? Choose the sentence to which they would nod.',
        markup: `<div class="demo-stage"><p class="ye-says"></p><div class="ye-options"></div></div><div class="demo-controls"><button type="button" class="ye-next">Next person</button></div><p class="demo-readout ye-read" aria-live="polite"></p>`,
        css: '.ye-says{margin:0 0 10px;font-weight:700;border-left:4px solid #fbbf24;padding-left:10px}.ye-options{display:grid;gap:6px}.ye-options button{text-align:left}:root[data-theme="light"] .ye-says{border-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), P = [
            ['Renske: "The price has to come from the server!"', [['You do not trust the browser, because you know it from earlier.', 'No. "I have nothing against browsers." You have guessed at the person, and not at the worry.'], ['You want to be sure that nobody ever pays another price than the one they see.', 'Yes, exactly! And now Renske would like to hear what you are worried about.'], ['You want it to be simpler for the server team.', 'No. This is a reason, but not the one that keeps Renske awake.']], 1],
            ['A tester: "I will not sign this off without two more days."', [['You think that we work carelessly.', 'No. Now the tester has to defend themselves too.'], ['You always need more time.', 'No. "Always" has never yet led to a yes.'], ['You are afraid that something breaks at the weekend, when nobody is there.', 'Yes, exactly! Perhaps Monday morning is the solution, and not two more days.']], 2],
            ['A designer: "The button must stay blue."', [['The colour tells people everywhere that they can press here, and you do not want to break that.', 'Yes, exactly! So it is about recognising it, and one can look for something else that does the same.'], ['You like blue best.', 'No. It may even be true, but it makes the reason small.'], ['The style guide says so.', 'Not quite. The style guide says so for a reason.']], 0],
            ['A colleague: "No new library, please."', [['You do not want to learn anything new.', 'No. This sentence ends the talk.'], ['You are the one who gets the call when it breaks in a year.', 'Yes, exactly! Then the question is who will look after it, and not which one is prettier.'], ['You prefer to write everything yourself.', 'No. Ask first what happened with the last library.']], 1]];
          let i = 0, tries = 0;
          function show() { tries = 0; const [says, opts, good] = P[i]; G.put($('.ye-says'), says); G.put($('.ye-options'), ...opts.map(([t, back], k) => { const b = G.el('button', { type: 'button' }, '"' + t + '"'); b.addEventListener('click', () => { tries++; G.put($('.ye-read'), back + (k === good && tries === 1 ? ' At the first try.' : '')); }); return b; })); G.put($('.ye-read'), 'Person ' + (i + 1) + ' of ' + P.length + '. What do you say back?'); }
          $('.ye-next').addEventListener('click', () => { i = (i + 1) % P.length; show(); }); show();
        },
        read: 'In real life you often need two or three tries. This does not matter. The other person notices that you are looking for it.'
      },
      {
        title: 'The falling price on a bad line',
        intro: 'Set how late the messages arrive. The true price falls by one step every 50 milliseconds.',
        markup: `<div class="demo-controls"><label>Messages arrive late by up to <input type="range" class="fp-late" min="50" max="800" step="50" value="400"> <span class="fp-ms"></span></label><label>The clock of the buyer is wrong by <select class="fp-drift"><option value="1">nothing</option><option value="1.01" selected>1 percent</option><option value="1.03">3 percent</option></select></label></div>
          <div class="demo-stage"><div class="fp-rows"></div></div><p class="demo-readout fp-read" aria-live="polite"></p>`,
        css: '.fp-rows{display:grid;gap:10px}.fp-row{display:grid;grid-template-columns:minmax(110px,170px) 1fr;gap:4px 10px;align-items:center}.fp-row b{display:block;height:14px;border-radius:4px;background:#f87171;min-width:2px}.fp-row b.fp-still{background:#fbbf24}.fp-row span{font-size:.9em}:root[data-theme="light"] .fp-row b{background:#b91c1c}:root[data-theme="light"] .fp-row b.fp-still{background:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), TIME = 20000, at = ms => 1000 - Math.floor(Math.max(0, ms) / 50);
          function run(show) { let most = 0, still = 0, last = null, since = 0; for (let now = 900; now < TIME; now += 20) { const seen = show(now); most = Math.max(most, Math.abs(seen - at(now))); if (seen !== last) { last = seen; since = now; } still = Math.max(still, now - since); } return [most, still]; }
          function draw() {
            const late = +$('.fp-late').value, drift = +$('.fp-drift').value; let seed = 7; const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647; G.put($('.fp-ms'), late + 80 + ' ms');
            const mails = []; for (let t = 0; t < TIME; t += 100) mails.push([t + 80 + chance() * chance() * late, t]); mails.sort((a, b) => a[0] - b[0]);
            let k = 0, newest = 0; const pushed = now => { while (k < mails.length && mails[k][0] <= now) newest = Math.max(newest, mails[k++][1]); return at(newest); };
            const ways = [['only the server', run(pushed)], ['only the browser', run(now => at((now - 80 - late / 2) * drift))], ['server time, browser draws', run(now => at(now - 25))]];
            G.put($('.fp-rows'), ...ways.map(([n, [m, s]]) => { const a = G.el('b'), b = G.el('b', { class: 'fp-still' }); a.style.width = Math.min(100, m * 4) + '%'; b.style.width = Math.min(100, s / 8) + '%'; return G.el('div', { class: 'fp-row' }, G.el('span', {}, n), G.el('div', {}, a, G.el('span', {}, 'wrong by up to ' + m + (m === 1 ? ' step' : ' steps')), b, G.el('span', {}, 'stands still for up to ' + s + ' ms'))); }));
            const [x, y, z] = ways.map(w => w[1]); G.put($('.fp-read'), 'Server alone: ' + x[0] + ' steps. Browser alone: ' + y[0] + '. Together: ' + z[0] + '. ' + (Math.abs(x[0] - y[0]) <= 1 ? 'Neither of the two is clearly better.' : x[0] < y[0] ? 'Here Renske would be right.' : 'Here Pim would be right.'));
          }
          $('.fp-late').addEventListener('input', draw); $('.fp-drift').addEventListener('change', draw); draw();
        },
        read: 'Depending on the line and the clock, one or the other is right. This is why the quarrel could not be won with arguments.'
      }
    ],
    mistakes: [
      { wrong: '"I never have conflicts."', right: 'Take a small one with a real stake, and tell it calmly.' },
      { wrong: 'A colleague who is stupid, lazy or old-fashioned.', right: 'Their best reason, told so that they would nod.' },
      { wrong: 'Argue on in the comments, in front of all.', right: 'Say that you will talk, talk, and write the result there.' },
      { wrong: 'Go to the boss first.', right: 'First to the person. Then, if necessary, together to the boss.' },
      { wrong: 'Collect arguments until the other one gives up.', right: 'Agree on what you want to see, and then measure.' },
      { wrong: 'A story in which only the other person made mistakes.', right: 'One sentence about your own share.' },
      { wrong: 'It ends with "and I was right".', right: 'It ends with how you work together today.' }
    ],
    say: [
      'I say in one sentence what it was about, and then the view of the other person, so that they would nod.',
      'I left the comments, apologised for a sentence, and asked what had happened before my time. When I heard "yes, exactly", I told my own worry.',
      'We wrote both needs on one sheet, agreed on what we would measure, and took half a day. Out of this came a third way.',
      'My share was a sentence in front of the team. Since then I get up after the third comment. And we work together to this day.'
    ],
    follow: [
      ['What if the other person did not want to talk at all?', 'Then I try it once more, in another way and at another time: shorter, in writing, or over lunch without a topic. I ask whether there is something between us that has nothing to do with the matter. If nothing comes, I say openly what I will do: "I need a decision by Thursday. I would like to go to Mara together with you. If that does not suit you, I will go alone, and show you beforehand what I say." So it is no back door. In the story, I say honestly that it was not nice.'],
      ['Tell me about a conflict that did not end well.', 'It exists, and it is a fair question. Choose one in which the matter was solved but the relationship stayed cool, or the other way round. Say what you tried, and where you stopped too early or for too long. "I talked to them for the first time after six weeks. By then it was too late, everybody had their story." And what you do earlier today. You do not have to pretend that all people like each other in the end. To work together reliably is enough.'],
      ['How do you deal with somebody who is simply rude?', 'Once is a bad day, and I let it pass or ask whether everything is all right. If it happens again, I say it in private, with an example and its effect: "When you wrote yesterday that my code is rubbish, I closed the computer. I would like to know what is wrong with it, but in another tone." If it goes on or hits others, it is no longer my private matter, and I go to the manager. I do not have to bear insults in order to seem easy to work with.'],
      ['What if the senior person had the power and just decided?', 'Then I check whether I have been heard. If yes, I support it, even if I would have decided differently. This is what "disagree and commit" is about, and there is a guide on it. If no, I say it once more, briefly and in writing, with the risk that I see and a sign by which we would notice it. I would not go on fighting after that, except if it is about security, the law, or harm to people.'],
      ['Is it all right to tell of a dispute with a manager?', 'Yes, if it is about a matter: a date, a priority, a person who should not work at the weekend. Be especially fair, because your future manager is listening. Show that you came with a proposal and not only with a no, and that you can live with a decision. What does not fit: a settling of scores with your last boss. If you left because of this person, that belongs to another question, and there too in one calm sentence.']
    ],
    quiz: [
      ['What is the difference between a position and an interest?', 'The position is what somebody demands, the interest is why.'],
      ['How do you test whether you tell the other view fairly?', 'Imagine the person sitting in the room. Would they nod?'],
      ['What do you apologise for, if you have written something hurtful?', 'For the sentence, and not for your opinion. Without a "but".'],
      ['When do you bring your own worry?', 'After you have said back the other one, and heard "yes, exactly".'],
      ['When do you agree on what a measurement must show?', 'Before measuring.'],
      ['You do not agree, and it is important. What now?', 'Go together to the person who decides, with one sheet that is fair to both.'],
      ['How do you show that the relationship held?', 'With something that one can see, such as a later piece of work together.']
    ],
    takeaways: [
      'Two sensible people, one real stake.',
      'The other view first, at its strongest.',
      'Away from the stage.',
      'Ask about earlier times.',
      'Wait for "yes, exactly".',
      'Agree on the measure, then measure.',
      'Changing your mind is a good ending.',
      'Your own share makes it believable.'
    ],
    related: ['beh-disagree-and-commit', 'staff-influence-without-authority', 'star', 'staff-mentoring-code-review', 'beh-push-back-scope'],
    staff: [
      'Say your opinion last, and how sure you are.',
      'Let two who quarrel say back each other’s view.',
      'Look at how it went for the last one who contradicted you.',
      'Write a rule only when the same dispute comes back.'
    ],
    sources: [
      ['Harvard Program on Negotiation: Six guidelines for getting to yes', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/six-guidelines-for-getting-to-yes/'],
      ['Harvard Program on Negotiation: Focus on interests', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/principled-negotiation-focus-interests-create-value/'],
      ['De Dreu and Weingart, 2003: Task versus relationship conflict (PDF)', 'https://web.mit.edu/curhan/www/docs/Articles/15341_Readings/Group_Performance/DeDreu_%26_Weingart_2003_Task_versus_Relationship_Conflict.pdf'],
      ['DeChurch and others, 2013: Conflict in teams (PDF)', 'https://atlas.northwestern.edu/wp-content/uploads/2017/03/DeChurch-et-al.-2013.pdf'],
      ['Duke University: How would you handle a difficult coworker?', 'https://careerhub.students.duke.edu/blog/2025/02/14/how-to-answer-how-would-you-handle-a-difficult-coworker-in-an-interview/'],
      ['Utah State University: Questions on conflict resolution', 'https://www.usu.edu/hr/hiring-toolkit/question-library/core-competency/conflict-resolution']
    ],
    portal: {
      good: [
        'Two sensible sides and a real stake. Tell their view first, so well that they would nod (steelman). Position = what they demand, interest = why. Leave the comments, apologise for the sentence and not the opinion, ask "what happened before my time?", say it back until "yes, exactly", then your worry.',
        'Agree on the criterion before measuring, time-box it. Good endings: third way, their way, your way by data, or together to the decider with one fair sheet. Name your own share, prove the relationship held, say your new rule. Never: villain, boss first, "I was right".'
      ],
      code: { lang: 'text', tags: ['behavioural', 'communication'], src: "THE STORY (about 2 minutes)\nHEADLINE     a dispute with <role> about <matter>, both half right\nTHE MATTER   my way + reason / their way + their BEST reason\nTHE QUARREL  short; my own share: \"I had also ...\"\nWHAT I DID   left the stage, asked about earlier, said it back, then my worry\nDECIDED      both needs on one sheet, measure agreed first, half a day\nAFTERWARDS   result, how we work together today, my rule since then\n\nSENTENCES FOR A REAL DISPUTE\n\"My sentence from yesterday was out of place. I am sorry.\"\n\"What do you see here that I do not see?\"     \"What happened here before my time?\"\n\"So for you it is about ... Is that right?\"    (wait for: yes, exactly)\n\"What worries me is ...\"\n\"What would we have to see so that one of us changes their mind?\"\n\"We do not agree. Shall we go to <decider> together, with one sheet?\"" }
    }
  });
})();
