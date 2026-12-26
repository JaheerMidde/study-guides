(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: a line with the decision in the middle, a marker, what Tariq says and does.
  const fr = (at, when, says, does, note) => `<path class="d-line" d="M12 44 H708"/>${B(334, 28, 52, 32, ye, ['door', 'd-small'])}${T(180, 22, 'before: disagree', S + ' d-mid')}${T(540, 22, 'after: commit', S + ' d-mid')}<circle class="${at < 3 ? 'f-red' : at > 3 ? 'f-green' : 'f-yellow'}" cx="${[60, 170, 280, 360, 450, 560, 670][at]}" cy="${at === 3 ? 72 : 44}" r="10"/>${T(12, 98, when, 'd-warn')}${T(12, 130, 'says', 'd-dim')}${B(66, 110, 642, 32, bl, [says, 'd-small'])}${T(12, 170, 'does', 'd-dim')}${B(66, 150, 642, 32, gr, [does, 'd-small'])}${T(12, 208, note)}`;

  registerGuide('beh-disagree-and-commit', {
    schema: 2,
    id: 'beh-disagree-and-commit', track: 'behavioural', order: 6, level: 'Medium',
    title: 'Tell me about a time you disagreed with a decision and then committed to it',
    concepts: ['behavioural', 'leadership', 'communication'],
    verified: '2026-12-25',
    goal: 'An opera festival sells 9,000 tickets, and everybody comes at ten o’clock on the same morning. Tariq, an invented developer, wants to build a waiting room for the crowd. Benedikta, who runs the festival, decides against it. By the end of this guide you will be able to tell such a story in two to three minutes: how you contradicted clearly and with reasons, how you accepted the decision, what you did so that it worked, and what you thought of it in the end. And you will know in which cases you should **not** go along.',
    question: ['Tell me about a time you disagreed with a decision, but committed to it anyway.'],
    ask: [
      'What did you **say**, to whom, and when?',
      'Why was it decided **differently**?',
      'How could one see that you **really** supported it?',
      'What came out, and what do you think about it **today**?',
      'When would you not go along?'
    ],
    plain: 'You can be of a different opinion, say so, and still work on it with joy the next day. People like to decide with somebody like that, because they hear the truth and get no brake.',
    expects: [
      'That you contradicted **before** the decision, and to the person who decides.',
      'That you can explain the reason for the decision, so that it sounds sensible.',
      'That your commitment is **visible**: something that you did, and not only did not do.',
      'No "I told you so", also not between the lines.',
      'An honest result, no matter who was right.',
      'That you know the limit: law, safety, harm to people.'
    ],
    words: [
      ['Disagree and commit', 'To contradict clearly, and then to support the decision fully.'],
      ['Decider', 'The person who has the last word on this question.'],
      ['Objection', 'A reason against it, said openly and in time.'],
      ['Consensus', 'All agree. Good, but often not possible.'],
      ['Consent', 'Nobody has a serious objection. This is less, and mostly enough.'],
      ['Commitment', 'You act as if it had been your own idea.'],
      ['Passive resistance', 'To say yes, and then be slow, forget things, sigh.'],
      ['Safeguard', 'A small protection for the case that your fear comes true.'],
      ['Trigger', 'An agreed sign at which you talk about it again.'],
      ['New information', 'Something that nobody knew when it was decided.'],
      ['Two-way door', 'A decision that one can take back.'],
      ['Red line', 'Something that you do not go along with, no matter who decides it.'],
      ['Escalate', 'To take it openly to the next level.'],
      ['United front', 'To the outside, the team speaks with one voice.']
    ],
    prereqs: [
      ['star', 'the shape of a story'],
      ['beh-conflict-peer-senior', 'the quarrel itself, and how to get out of it'],
      ['staff-rfc-design-doc', 'how decisions are prepared']
    ],
    analogy: {
      title: 'two people in a canoe',
      paras: [
        'Two people come to a fork in the river. The one at the front wants to go left, because it looks calmer there. The one at the back, who steers, says: "Right. On the left there is a weir." There is time for a short exchange before the fork. "Are you sure?" "I saw it on the map." Then the bow turns, and now there is only one thing that is worse than the wrong arm: that one of the two paddles **left** and the other one **right**. Then they hit the rock in the middle.',
        'So the one at the front paddles right with full strength, and keeps an eye on the water. If a tree lies across it, the call is "Tree!", and not "I would have gone left". And if the right arm is beautiful, one says that as well. But if the other one wanted to go over the **weir**, one would get out.'
      ]
    },
    figures: [
      {
        id: 'door', viewBox: '0 0 720 208', title: 'The same sentence, before and after the door',
        desc: 'A line with a door in the middle, the decision. Before it: contradict openly, with reasons, ask, propose. After it: support, explain, make it better. Contradicting in the corridor after the decision is marked in red, as is being silent before it.',
        caption: 'There are **two** ways to get it wrong: to be silent before, and to grumble after.',
        svg: `<path class="d-line" d="M12 104 H708"/>${B(326, 70, 68, 68, ye, ['decided', 'd-small'])}${B(12, 14, 290, 44, ok, ['"I would advise against it, because…"', 'd-small'])}${B(418, 14, 290, 44, ok, ['"This is how we do it, and why."', 'd-small'])}${B(12, 152, 290, 44, bad, ['says nothing, looks at the ceiling', 'd-small'])}${B(418, 152, 290, 44, bad, ['"I would have done it differently…"', 'd-small'])}${T(12, 90, 'before', S)}${T(696, 90, 'after', S + ' d-end')}`
      },
      {
        id: 'grid', viewBox: '0 0 720 258', title: 'How strongly do you object?',
        desc: 'A grid with two axes: how bad would it be, and can it be taken back. Small and can be taken back: say it once. Small but hard to take back: write it down. Large and can be taken back: write it, and agree on a trigger. Large and hard to take back: to the decider, with a proposal, and if necessary one level higher. Outside of the grid: law, safety, harm to people, no commitment.',
        caption: 'Whoever fights for everything is not heard any more when it **counts**.',
        svg: `${T(238, 20, 'can be taken back', S + ' d-mid')}${T(478, 20, 'can hardly be taken back', S + ' d-mid')}${T(12, 74, 'little', S)}${T(12, 92, 'damage', S)}${T(12, 168, 'much', S)}${T(12, 186, 'damage', S)}
          ${B(120, 32, 232, 84, gr, ['say it once', 'd-bold'], ['and good', 'd-small'])}${B(362, 32, 232, 84, bl, ['write it down', 'd-bold'], ['two sentences are enough', 'd-small'])}${B(120, 126, 232, 84, bl, ['write it, and agree', 'd-bold'], ['on a trigger', 'd-bold'])}${B(362, 126, 232, 84, ye, ['fight for it', 'd-bold'], ['openly, with a proposal', 'd-small'])}
          ${B(606, 32, 102, 178, bad, ['law,', 'd-small'], ['safety,', 'd-small'], ['harm to', 'd-small'], ['people', 'd-small'], ['NO', 'd-bold'])}${T(12, 244, 'The red field lies outside. There, one does not commit.', 'd-warn')}`
      },
      {
        id: 'stairs', viewBox: '0 0 720 214', title: 'Five kinds of yes',
        desc: 'Five steps from left to right. Works against it secretly. Sighs and is slow. Does what is said. Supports it. Makes it better. Only the last two are commitment.',
        caption: 'Many stories end on the **third** step: "So I did what I was told." This is not enough.',
        svg: `${[['works against it', 'secretly', bad], ['sighs,', 'is slow', bad], ['does what', 'is said', gr], ['supports it', 'explains it', ok], ['makes it', 'better', ok]].map(([a, b, f], i) => B(12 + i * 141, 136 - i * 26, 132, 60, f, [a, 'd-small'], [b, 'd-small'])).join('')}${T(12, 24, 'after the decision', 'd-bold')}<path class="d-line d-dash" d="M430 40 V206"/>${T(442, 206, 'from here on it is commitment', S)}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'Both halves are about equally long',
        desc: 'A bar divided by the words of the example: headline 34, the decision 73, how I disagreed 86, how I committed 94, the result 31, what I learnt 32. Together 350 words, two and a half minutes.',
        caption: 'If the "disagree" is three times as long as the "commit", you are still **not** finished with it.',
        svg: `${[['headline', 34, gr], ['the decision', 73, gr], ['disagree', 86, bad], ['commit', 94, ok], ['result', 31, bl], ['learnt', 32, bl]].reduce(([o, x], [t, n, f], i) => { const w = n * 1.96; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid'), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '350 words, two and a half minutes at a calm pace', 'd-dim')}`
      },
      {
        id: 'after', viewBox: '0 0 720 196', title: 'What if it goes well, and what if not?',
        desc: 'Two columns. The decision was right: say it, name the reason that you had underestimated, use it the next time. The decision was wrong: help first, no I told you so, look together at what was known then.',
        caption: 'In an interview, the left side is mostly the **better** story. It costs you a little pride, and that is why.',
        svg: `${B(12, 12, 340, 172, ok)}${T(182, 38, 'it goes well', 'd-bold d-mid')}${['"You were right about that."', 'What had I underestimated?', 'What do I ask first today?'].map((s, i) => T(182, 74 + i * 34, s, 'd-small d-mid')).join('')}
          ${B(368, 12, 340, 172, ye)}${T(538, 38, 'it goes badly', 'd-bold d-mid')}${['Help first. The trigger was agreed.', 'No "I told you so", not even a look.', 'What could we have known then?'].map((s, i) => T(538, 74 + i * 34, s, 'd-small d-mid')).join('')}`
      }
    ],
    steppers: [{
      id: 'weeks', viewBox: '0 0 720 222', title: 'Six weeks with Tariq',
      desc: 'Seven frames along a line with a door in the middle, the decision. Three frames before it: the first doubt, the half page, the hour with Benedikta. Then the decision. Three frames after it: telling the team, the first morning, and looking back.',
      svg: `<g class="step-frame" data-caption="Step 1: Tariq hears of the plan and has a bad feeling. First the numbers, and only then the objection.">${fr(0, 'Monday, six weeks before', '"May I think about it until tomorrow?"', 'looks up last year: 650 people at the same time', 'A bad feeling is a beginning. A number is an argument.')}</g>
        <g class="step-frame" data-caption="Step 2: half a page to the person who decides. Not to the colleagues in the kitchen.">${fr(1, 'Tuesday', '"I would advise against it, because…"', 'names the risk, a proposal, and its price', 'And one sentence: what would change my mind?')}</g>
        <g class="step-frame" data-caption="Step 3: an hour with Benedikta. Tariq hears a reason that was not on the half page.">${fr(2, 'Wednesday', '"So you are afraid of something new on that day?"', 'listens, asks, writes it down', 'A new thing on the most important morning is a risk too.')}</g>
        <g class="step-frame" data-caption="Step 4: Benedikta decides for the three mornings. Tariq says one sentence with both halves in it.">${fr(3, 'Thursday: decided', '"I still see the risk. And I want this to work."', 'asks for one safeguard: a door that closes from 250 on', 'Both halves are important. Only the second one would not be believed.')}</g>
        <g class="step-frame" data-caption="Step 5: on the same day, Tariq tells the team, with the reasons of Benedikta.">${fr(4, 'Thursday afternoon', '"This is how we do it, and this is why."', 'takes over the letter, on which everything depends', 'The hardest part of the plan that you did not want: take it yourself.')}</g>
        <g class="step-frame" data-caption="Step 6: the first morning. At most 210 people at the same time. The door stays open.">${fr(5, 'the first morning', '"210. We are well below it."', 'sits next to the phone with Lev', 'Nobody says "luckily". It was planned like this.')}</g>
        <g class="step-frame" data-caption="Step 7: afterwards. Tariq says out loud that it was the better way, and what follows from it.">${fr(6, 'two weeks later', '"I had wanted to manage the crowd. You avoided it."', 'asks today: can we leave the problem out?', 'This sentence cost a little pride. It is the best one in the story.')}</g>`
    }],
    bigPicture: [
      'Not all decisions can be made in such a way that all agree. If one waits for that, nothing happens, or the most patient person wins. So many teams agree on two duties. **Before** the decision, you must say what you think. **Afterwards**, you must help. The phrase "disagree and commit" is known from Amazon, which has it among its principles, but it is older. It is mostly traced back to Scott McNealy at Sun Microsystems in the 1980s, or to Andrew Grove at Intel.',
      { figure: 'door' },
      'The first half is a **duty** too. At Amazon it says that leaders are obliged to contradict respectfully if they do not agree. Whoever is silent and says later "I had a bad feeling from the beginning" has not done their part.',
      'With this question, the interviewer listens for two things that are seldom found in one person: somebody with an opinion of their own, who does not need to win.'
    ],
    stepsIntro: [
      'First comes the disagreement, then the door, then the commitment. And at the end the question of when one must not go through this door at all.'
    ],
    steps: [
      {
        title: 'choose a decision that really meant something to you',
        body: [
          'It has to be a real difference of opinion with a price: weeks of work, users, money. "I would have preferred another library" is thin, unless much depended on it.',
          'And it must really have been decided **against** you. If you were persuaded in the end, it is a story about a conflict. If you decided yourself, somebody else committed.',
          { figure: 'arc' },
          'The best stories are those in which the decision was a good one. The second best are those in which it stays open. If it went wrong and you had been right, you can tell it, but then you need twice as much tact.'
        ]
      },
      {
        title: 'show that you disagreed in the right place',
        body: [
          'In the right place means: to the person who **decides**, before it is decided, and openly. Not in the kitchen, and not in a comment that the person will never read.',
          { figure: 'grid' },
          'What belongs into a good objection fits on half a page: what I fear, how likely, what happens then, what I propose, what this costs. And one more line that hardly anybody writes: "**What would change my mind**." It shows that you are looking for the best solution, and not for victory.',
          'Say honestly how sure you are. "I do not know. Last year it was one in five" is stronger than "it will definitely break down".'
        ]
      },
      {
        title: 'tell the reason for the other decision, so that it makes sense',
        body: [
          'This is the point where one hears whether somebody has really listened. "Benedikta did not want anything new on the one morning that counts" is a reason that everybody understands. "It was a political decision" is none.',
          'If you do not know the reason, you did not ask. Do it: "Help me to understand it, so that I can explain it to the others." Hardly anybody refuses this. And often, exactly here, you notice that you had overlooked something.',
          'Sometimes the other person simply knows more than they may say. "There is something that I may not tell you yet" can be true. Then you may ask when you will hear about it.'
        ]
      },
      {
        title: 'say both halves aloud',
        body: [
          '"I still see the risk with the first morning. But I have been heard, and now I want this to work." This is one sentence with two halves, and you need **both**. If you only say the first, everybody hears the brake. If you only say the second, nobody believes you, because yesterday you spoke in a different way.',
          'Then you may ask for one thing: a **safeguard** for the case that your fear comes true. It must be small, and must not be the old plan in disguise. A page that closes the door from 250 people on takes two days. The waiting room would have taken five weeks.',
          'And agree on a **trigger**: "If more than one in ten come on the wrong day, we talk about it again." So nobody has to keep watching you with suspicion, and you do not have to nag.'
        ]
      },
      {
        title: 'make the commitment visible',
        body: [
          { figure: 'stairs' },
          '"I committed 100 percent" is a claim. What can be **seen**? Three things from the example. Tariq told the team the reason, without a "but". Tariq took over the letter, the part on which everything depended. And Tariq sat next to the phone on the morning.',
          'The hardest test comes in the corridor. A colleague says: "You also think that this is nonsense, don’t you?" A good answer: "I had argued for something else. It was decided with a good reason, and I think it can work. What are you worried about?"',
          'Do not work on your old plan in secret either. This always comes out, and then your first half was a threat.'
        ]
      },
      {
        title: 'tell the result without a wink',
        body: [
          { figure: 'after' },
          '"At most 210 people at the same time, and my page was never shown." This is fair. A "luckily" would already be a wink: it says that it was only chance.',
          'If it went wrong, the order is: help first, then look at it together, and only if you are asked, your half page from back then. Whoever says "I told you so" may be right and loses all the same. The next time, nobody asks you any more.',
          'And then, what you think today. "I had wanted to manage the crowd. Benedikta had asked how we could avoid it." So the story ends with something that you use yourself.'
        ]
      },
      {
        title: 'know where you do not go along',
        body: [
          'The question often comes afterwards: "When would you **not** commit?" Have an answer ready. If it breaks the law. If people are in danger. If users are to be deceived, or their data used in a way that they do not know about. If you are supposed to say something that is not true.',
          'Here, other steps apply. Say it clearly and in writing. Go one level higher, openly, or to the place that exists for it, such as data protection or legal. And do not do it yourself.',
          'Between the two lies a field that one easily confuses with it: decisions that are only **bad**. Too expensive, too late, not elegant. There you commit. If you see a red line behind each of them, nobody takes the real ones seriously.',
          { stepper: 'weeks' }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'May one bring it up again?' },
      { table: { title: 'It is decided, and you still have doubts', head: ['What has happened', 'What you do'], rows: [['nothing, you only still see it differently', 'support it'], ['the agreed trigger was reached', 'bring it up at once, this was the agreement'], ['there is new information', 'bring it up, and begin with what is new'], ['you have found a better argument for the old thing', 'let it rest'], ['a colleague complains to you', 'listen, explain the reason, send them to the decider'], ['it is about law, safety, harm', 'say no, in writing, and go higher']] } },
      'The difference lies in the second word: **new** information. Not a new wording.',
      { callout: { kind: 'staff', paras: ['Some people use "disagree and commit" as a club: "You may disagree, now commit." This was not meant. It works only if the objection was really heard and could have changed something. If this never happens in your team, commitment is not the problem.'] } }
    ],
    staffIntro: 'At staff level, you are often both: you commit to decisions from above, and others commit to yours.',
    staffPoints: [
      { title: 'You are the one who decides', body: [
        'Then the first half is your work. Ask for objections by name, before you say what you think. Repeat them until the person says "yes, exactly". Then decide, and say **why** the other reason weighed less, and not only that it did. "I have heard you" without this is an empty phrase. And say what would change your mind. A story about how somebody disagreed with you and then helped you is at least as good as the one that was asked for.'
      ] },
      { title: 'Pass it on without hiding behind it', body: [
        'You have to explain a decision to your team that you had argued against. Two wrong ways: "Those up there want it like this", and to pretend that it had been your idea. Better: "I had argued for something else. The reason that was decisive is this. Now it is our plan, and I stand behind it." The team notices anyway what you think. In this way, they also learn how one deals with it.'
      ] },
      { title: 'Choose your two battles a year', body: [
        'Your objection is worth something because it is rare. If you fight for everything, people calculate you in: "They are always against it." Keep the grid in mind. Say most things once, in a friendly way, and let go. For the few that are large and can hardly be taken back, take a week, find numbers, and speak with each person alone. And when it is lost, commit all the more visibly. This is what everybody is looking at.'
      ] },
      { title: 'If it happens again and again', body: [
        'To be overruled once is normal. If it happens to you each month on questions that belong to your field, something else is wrong. Perhaps it is not clear what you may decide. Perhaps you bring your objection too late, or in a form that nobody can use. Or your picture of the goal has moved away from that of the others. Talk about **this**, and not about the last decision. And if you no longer stand behind the direction as a whole, an honest departure is also a form of respect.'
      ] }
    ],
    walks: [
      { label: 'objection.txt: before the decision (invented)', lang: 'text',
        code: `To: Benedikta        BEFORE THE DECISION, half a page

I would advise against three mornings without a waiting room.

What I fear     All come on the first morning anyway, because they
                do not read the letter.
How likely      I do not know. Last year, one in five came on the
                wrong day.
What then       650 at the same time, the shop can take 300. It
                breaks down as last year.
My proposal     a waiting room, five weeks of work for two people
What it costs   the new seating plan would have to wait
What would      if the shop could take 1,000, or if we had a way
change my mind  to stop the rush on the first morning

You decide, and I will support it. I need to know by Friday, so
that five weeks are enough.`,
        notes: [
          '"How likely: I do not know" and then a number from last year. This is honest, and useful.',
          'The promise is already in it: "You decide, and I will support it."'
        ] },
      { label: 'after.txt: after the decision (invented)', lang: 'text',
        code: `To: the whole team   AFTER THE DECISION, on the same day

We sell on three mornings, one for each region. A waiting room
would be a new thing on the most important morning of the year, and
the shop has been running for four years. That is why.

What we do now
- The letter with the regions: I am writing it, draft on Monday.
- A friendly page that closes the door from 250 people on: Lev.
- On all three mornings, two of us sit next to the phone.

We will look at the numbers together after the first morning. If
more than one in ten come on the wrong day, we will talk again.`,
        notes: [
          'Nobody can see from this message that Tariq had been against it. And yet nothing in it is untrue.',
          'The trigger stands in it, for all to see: more than one in ten.'
        ] },
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"I once argued against a decision with all my strength, lost, and
then did my best to make it work. In the end I had learnt more from
it than from many a victory."

[THE DECISION]
"I worked for an opera festival in an old brickworks. Each year, 9,000
tickets go on sale on one morning at ten. The year before, the shop
had broken down. I wanted to build a waiting room in front of the
shop: people get a number and come in one after the other. Benedikta,
who runs the festival, wanted to do without it, and to spread the
sale over three mornings, by regions."

[HOW I DISAGREED]
"I thought that was wrong, and I said so. I wrote half a page: about
650 people come at the same time, the shop can take 300, and I
feared that they would all come on the first morning anyway, no
matter what the letter says. We talked for an hour. Benedikta had a
reason that I had underestimated: a waiting room six weeks before
the sale was a new thing that nobody had tried, on the one morning
that counts. Then Benedikta decided: three mornings."

[HOW I COMMITTED]
"I said: 'I still see the risk with the first morning. But I have
been heard, and now I want this to work.' I asked for one thing: a
sign for the case that I was right. From 250 people at the same time
on, the shop shows a friendly page and lets nobody else in. We built
that in two days. I told the team why we were doing it like that,
with Benedikta's reason and without a 'but'. And I wrote the letter
about the regions myself, because everything depended on it."

[THE RESULT]
"At most 210 people came at the same time. My page was never shown.
All the tickets were sold in three days, and we had eleven
complaints instead of several hundred."

[WHAT I LEARNT]
"I had wanted to manage the crowd. Benedikta had asked how we could
avoid it. Today I ask first whether the problem can be left out,
before I build something for it."`,
        notes: [
          '350 words, two and a half minutes at 140 words a minute. If you have less time, shorten the decision.',
          'Benedikta’s reason gets two sentences, and it sounds sensible.',
          'The word "luckily" does not occur.'
        ] },
      { label: 'weak.txt: the same story with clenched teeth (invented)', lang: 'text',
        code: `"My boss once decided to spread a ticket sale over three days, which
was honestly a strange idea. I said that it was not ideal, but of
course the boss decides. So I did what I was told. It was a lot of
extra work, but luckily it went well that time. I still think that a
proper waiting room would have been the professional solution."`,
        notes: [
          '"Honestly a strange idea", "of course the boss decides", "luckily": three winks.',
          'The last sentence shows that it is not over yet.'
        ] }
    ],
    demos: [
      {
        title: 'Say it once, fight, or refuse?',
        intro: 'Set how you see a decision that goes against your opinion.',
        markup: `<div class="demo-controls"><label>If you are right, the damage is <select class="dc-harm"><option value="0">annoying</option><option value="1" selected>expensive</option><option value="2">illegal, or dangerous for people</option></select></label><label>To take it back is <select class="dc-back"><option value="0">easy</option><option value="1" selected>hard</option></select></label><label>It is <select class="dc-when"><option value="0">not decided yet</option><option value="1">already decided</option></select></label><label>Since then you have <select class="dc-new"><option value="0">nothing new</option><option value="1">new information</option><option value="2">reached the agreed sign</option></select></label></div>
          <div class="demo-stage"><p class="dc-out"></p></div><p class="demo-readout dc-read" aria-live="polite"></p>`,
        css: '.dc-out{margin:0;font-weight:700;border-left:4px solid #60a5fa;padding-left:10px}.dc-out.dc-stop{border-color:#f87171}:root[data-theme="light"] .dc-out{border-color:#1d4ed8}:root[data-theme="light"] .dc-out.dc-stop{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => +$(s).value;
          function draw() {
            const harm = v('.dc-harm'), hard = v('.dc-back'), done = v('.dc-when'), news = v('.dc-new'), out = $('.dc-out'); $('.dc-new').disabled = !done; let a, b;
            if (harm === 2) [a, b] = ['Do not go along with it.', 'Say it in writing, go one level higher or to the place that is there for it, and do not do it yourself. "Disagree and commit" does not apply here.'];
            else if (!done) [a, b] = !harm && !hard ? ['Say it once, in a friendly way.', '"I would do it differently, because… It is your decision."'] : harm && hard ? ['Fight for it, openly.', 'Half a page to the person who decides: risk, how likely, proposal, price, and what would change your mind.'] : ['Write it down in a few sentences.', harm ? 'And propose a sign at which you will talk about it again.' : 'So that it is on the table before it becomes hard to change.'];
            else if (news === 2) [a, b] = ['Bring it up today.', 'This was the agreement. "We are at 12 percent. We said that we would talk at 10."'];
            else if (news === 1) [a, b] = ['Bring it up, and begin with what is new.', '"Since Thursday we know that… Does this change anything for you?" If the answer is no, that is the end of it.'];
            else [a, b] = ['Support it, so that one can see it.', 'Explain the reason to others, and take over a part on which it depends.' + (harm && hard ? ' Ask for one small safeguard, if there is none yet.' : '')];
            out.classList.toggle('dc-stop', harm === 2); G.put(out, a); G.put($('.dc-read'), b);
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); draw();
        },
        read: 'Try "already decided" with "nothing new". This is the case that the question in the interview is about.'
      },
      {
        title: 'What do the others hear?',
        intro: 'It was decided against you. A colleague asks: "And, what do you think of it?" Choose an answer.',
        markup: `<div class="demo-stage"><div class="wh-options"></div><div class="wh-scale" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div><p class="demo-readout wh-read" aria-live="polite"></p>`,
        css: '.wh-options{display:grid;gap:6px}.wh-options button{text-align:left}.wh-scale{display:flex;gap:6px;margin-top:12px}.wh-scale i{flex:1;height:12px;border-radius:6px;border:1px solid #8791a7}.wh-scale i.wh-on{background:#34d399}:root[data-theme="light"] .wh-scale i.wh-on{background:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), O = [
            ['"Well, it was not my idea."', 1, 'They hear: do not try too hard. And tomorrow three people know that you are against it.'],
            ['"The boss wants it like that."', 1, 'They hear: nobody here knows why. You hide behind somebody.'],
            ['"I think it is great!"', 2, 'They hear: this is not true. On Tuesday you still argued against it.'],
            ['"I had argued for the waiting room. What was decisive was that nothing new should happen on that morning. I think that is a good reason, and I am writing the letter."', 5, 'They hear: one may have an opinion here, there was a reason, and now it is moving.'],
            ['"We will see. I have my half page saved."', 0, 'They hear: this person is waiting for it to go wrong.'],
            ['"It is decided, so let us do it."', 3, 'They hear: all right, but why? The reason is missing, and it would have been only one more sentence.']];
          G.put($('.wh-options'), ...O.map(([t, n, back]) => { const b = G.el('button', { type: 'button' }, t); b.addEventListener('click', () => { root.querySelectorAll('.wh-scale i').forEach((d, i) => d.classList.toggle('wh-on', i < n)); G.put($('.wh-read'), back + ' Support: ' + n + ' of 5.'); }); return b; })); G.put($('.wh-read'), 'Which one would you really say?');
        },
        read: 'The best answer hides nothing. It names the own opinion, the reason for the other one, and an action.'
      }
    ],
    mistakes: [
      { wrong: '"So I did what I was told."', right: 'Show what you did so that it worked.' },
      { wrong: 'Tell of the bad feeling that you had from the beginning, but never mentioned.', right: 'Say what you said, to whom, and when.' },
      { wrong: '"It was a political decision."', right: 'Give the reason for it, so that it makes sense.' },
      { wrong: 'The word "luckily".', right: '"At most 210 at the same time. It was planned like this."' },
      { wrong: 'A safeguard that is the old plan in disguise.', right: 'Something small: two days, and not five weeks.' },
      { wrong: 'Claim that you would support every decision.', right: 'Name the limit: law, safety, deception, harm.' },
      { wrong: 'Bring it up again each week.', right: 'Only at the agreed sign, or when there is something new.' }
    ],
    say: [
      'I contradicted before it was decided, to the person who decides, with half a page: risk, how likely, proposal, price.',
      'It was decided differently, for a reason that I had underestimated, and I can explain it.',
      'I said: I still see the risk, and I want this to work. Then I asked for one small safeguard, explained the reason to the team, and took over the most important part.',
      'It went well, and I say that. I would not go along if it were about law, safety or deceiving people.'
    ],
    follow: [
      ['And if you had been right, and it had gone wrong?', 'Then the first hour belongs to the repair, and not to the question who said what. After that we look at it together: what did we know, what did we overlook, was the trigger set correctly? If my half page helps, I bring it along as material. I would say to the person who decided: "With what we knew, it was defensible." If it was not, I say this too, alone. What I would tell in an interview is what the team changed afterwards, and not that I had been right.'],
      ['Have you ever decided something against the advice of others?', 'Take a real example, and tell it in the same shape, only from the other side. Whom did you ask? What was the strongest argument against you? Why did you decide differently all the same? What did you offer the person: a safeguard, a trigger, an explanation? And how did it turn out? If they were right in the end, that is a very good story, as long as you said it to them then: "You had warned me. Next time I will ask you earlier."'],
      ['What if you hear about the decision only when it has already been made?', 'Then I had no chance to disagree, and I say so, but not as an obstacle. First I ask about the reason. Then: "There is a point that I would have brought in. May I still do that?" Often this is possible, because it was not meant badly. If it is not, I support it and ask how I can be there earlier next time. If it happens again and again, I talk about the process, and not about the individual decision.'],
      ['How do you deal with somebody in the team who does not commit?', 'I listen first, alone: "You are still not content with it. What is it exactly?" Sometimes there is a point that nobody has heard yet, and then it belongs to the decider. If it is the old point, I say so: "This was on the table, and it weighed less, for this reason. What do you need so that you can go along?" Often it is a small part of their own, or a trigger. If somebody works against it openly after that, it is a question of cooperation, and I say so clearly.'],
      ['Is "disagree and commit" not simply obedience?', 'No, because the first half is a duty. Somebody who obeys says nothing, or only complains afterwards. The difference can be seen in whether objections have ever changed a decision here. If I have contradicted ten times in a year, and perhaps two or three plans were changed because of it, then I can support the other seven with a good conscience. If it was zero, I would ask whether it is because of my objections, or because of the place.']
    ],
    quiz: [
      ['Name the two duties: before and after the decision.', 'Before: say what you think, to the person who decides. After: help so that it works.'],
      ['Which line is missing in most objections?', '"What would change my mind."'],
      ['Why does your commitment sentence need two halves?', 'Only the doubt sounds like a brake, and only the yes is not believed.'],
      ['What makes a safeguard good?', 'It is small, and it is not the old plan in disguise.'],
      ['When may you bring up a decision again?', 'At the agreed trigger, or with new information.'],
      ['What does the word "luckily" say in the result?', 'That you still think that it was wrong.'],
      ['Name three cases in which you do not commit.', 'For example breaking the law, danger to people, deceiving users.']
    ],
    takeaways: [
      'Contradicting before it is a duty.',
      'To the decider, not in the kitchen.',
      'Tell the other reason so that it makes sense.',
      '"I see the risk, and I want it to work."',
      'One small safeguard, one trigger.',
      'Commitment is something that one can see.',
      'No "luckily", no "I told you so".',
      'Law, safety, deception: there it ends.'
    ],
    related: ['beh-conflict-peer-senior', 'staff-rfc-design-doc', 'star', 'beh-push-back-scope', 'staff-influence-without-authority'],
    staff: [
      'Ask for objections before you say your opinion.',
      'Pass on decisions with their reason, and without hiding.',
      'Keep your strength for the two large ones a year.',
      'If you are always overruled, talk about the reason for that.'
    ],
    sources: [
      ['Amazon: Leadership principles', 'https://aboutamazon.com/about-us/leadership-principles'],
      ['Amazon: 2016 letter to shareholders', 'https://www.aboutamazon.com/company-news/2016-letter-to-shareholders'],
      ['Wikipedia: Disagree and commit', 'https://en.wikipedia.org/wiki/Disagree_and_commit'],
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Harvard Program on Negotiation: Six guidelines for getting to yes', 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/six-guidelines-for-getting-to-yes/']
    ],
    portal: {
      good: [
        'Disagree BEFORE the decision, to the decider, half a page: risk, likelihood, proposal, price, "what would change my mind". Tell their reason so that it makes sense. One sentence with both halves: "I still see the risk, and I want this to work."',
        'Commitment must be visible: explain the reason to others without a "but", take over the critical part, ask for one small safeguard and a trigger. Reopen only at the trigger or with new information. No "luckily". Red lines: law, safety, deception, harm to people.'
      ],
      code: { lang: 'text', tags: ['behavioural', 'leadership', 'communication'], src: "THE STORY (2 to 3 minutes, both halves equally long)\nHEADLINE    I argued against it, lost, and then helped to make it work\nDECISION    what it was about, what I wanted, what was decided\nDISAGREED   what I said, to whom, when; their reason, told fairly\nCOMMITTED   my sentence + safeguard + what one could SEE me do\nRESULT      numbers, no \"luckily\"\nTODAY       what I had underestimated, what I ask first now\n\nTHE OBJECTION (before)\nI would advise against ..., because ...\nHow likely: ...     What then: ...\nMy proposal: ...    What it costs: ...\nWhat would change my mind: ...\nYou decide, and I will support it.\n\nTHE SENTENCE (at the door)\n\"I still see the risk with ... I have been heard, and now I want this to work.\n One request: if <sign>, we talk about it again.\"\n\nNOT WITH ME: against the law, danger to people, deceiving users, saying what is not true" }
    }
  });
})();
