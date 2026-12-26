(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the day, what we know, what we guess, the sentence of the problem, a note.
  const fr = (when, know, guess, sentence, note) => `${T(12, 22, when, 'd-warn')}${T(12, 54, 'we know', S)}${know ? B(110, 38, know * 60 - 6, 26, ok) : ''}${T(12, 92, 'we only guess', S)}${guess ? B(110, 76, guess * 60 - 6, 26, ye) : ''}${B(12, 116, 696, 36, bl, [sentence, 'd-small'])}${T(12, 182, note)}`;

  registerGuide('beh-ambiguous-problem', {
    schema: 2,
    id: 'beh-ambiguous-problem', track: 'behavioural', order: 11, level: 'Medium',
    title: 'Tell me about owning an ambiguous problem with no clear spec',
    concepts: ['ownership', 'problem solving', 'communication'],
    verified: '2026-12-26',
    goal: 'Teodor runs an orchard where people pick their own apples. "The website is confusing," says the message to Orla, an invented developer, "do as you think best." Not a word more. By the end of this guide you will be able to tell such a story: how you made one clear sentence out of three vague ones, how you tested the most dangerous guess in one week without a program, how you noticed that you were right, and what you threw away on the way there.',
    question: ['Tell me about a time you worked on something with no clear requirements.'],
    ask: [
      'How did you decide what to do **first**?',
      'How did you know that it was the **right** problem?',
      'How did you get the others to **agree**?',
      'What **changed** along the way?'
    ],
    plain: 'Somebody says: "It hurts, do something." You do not ask what you should build. You go and look where it hurts, and try the smallest thing that might help.',
    expects: [
      'That you do **something** without waiting for a complete description.',
      'That you do not build your first idea at once.',
      'That you spoke with the people who have the problem, and not only with those who report it.',
      'One clear sentence: who has which problem, where, and how do you know?',
      'A small test of the **most dangerous** guess, in days and not in months.',
      'That you changed your plan because of something that you learned.'
    ],
    words: [
      ['Ambiguous', 'Unclear, and to be understood in several ways.'],
      ['Specification', 'The description of what is to be built.'],
      ['Problem sentence', 'Who has which problem, where, and how do we know?'],
      ['Request', 'What somebody asks for. Often a solution, and not the problem.'],
      ['Assumption', 'Something that you believe and have not checked.'],
      ['Hypothesis', 'An assumption that can turn out to be wrong, so one can test it.'],
      ['Spike', 'A short trial with a fixed end, to learn something.'],
      ['By hand first', 'A person does what the program would do later.'],
      ['Success number', 'By this one can see whether it helped.'],
      ['Non-goal', 'What we leave out on purpose, written down.'],
      ['One-pager', 'Problem, goal, plan and doubts on one page.'],
      ['Sample', 'The part of the people that you did ask.'],
      ['Changing course', 'Another plan because of new knowledge.'],
      ['Ownership', 'Staying until it no longer hurts, and not only until it is built.']
    ],
    prereqs: [
      ['star', 'the shape of a story'],
      ['beh-incomplete-data-decision', 'deciding without knowing everything'],
      ['beh-push-back-scope', 'agreeing on what is left out']
    ],
    analogy: {
      title: '"doctor, my shoes are wrong"',
      paras: [
        'A person comes into a shoe shop: "I need softer shoes." The seller could bring softer shoes. It would even be friendly. But a good one asks: when does it hurt? "In the evening." Where? "Here, at the side." And since when? "Since I began to work standing up." Then the seller does not bring softer shoes, but **wider** ones, and says: "Take them home for a week, and walk only on the carpet."',
        'The person had asked for something real, because it did hurt. Only the solution was guessed. It is not the task of the customer to know which shoe it has to be. And it is not a mistake to ask "why". But whoever asks thirty questions before bringing the first shoe will lose the customer too.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 226', title: 'From the wish to the problem',
        desc: 'Three layers. Above, what was said: the website is confusing, make it nicer. In the middle, what was behind it: people complain. Below, what was really there: families drive forty minutes and find empty trees. An arrow leads downwards with the questions: who says it, when does it hurt, what did you expect.',
        caption: 'The request is not wrong. It is only the **top layer**.',
        svg: `${B(12, 12, 440, 52, ye, ['said', S], ['"make the website nicer"', 'd-bold'])}${B(12, 84, 440, 52, gr, ['behind it', S], ['people complain', 'd-bold'])}${B(12, 156, 440, 56, ok, ['really there', S], ['forty minutes by car, and empty trees', 'd-bold'])}${A('M232 66 V80')}${A('M232 138 V152')}${T(480, 78, 'who says it, and to whom?', 'd-small')}${T(480, 150, 'in which moment does it hurt?', 'd-small')}${T(480, 42, 'here, most people begin to build', S)}${T(480, 190, 'here it is worth building', 'd-small')}`
      },
      {
        id: 'gate', viewBox: '0 0 720 212', title: 'One Saturday at the gate',
        desc: 'A bar for 100 groups of visitors: 69 content, 31 disappointed. Under it the 31 broken down: 22 the sort was already picked, 4 the design of the website, 5 other things.',
        caption: 'The message was about the design. **Four** out of a hundred spoke of it.',
        svg: `${T(12, 24, '100 groups on their way out', S)}${B(12, 34, 480, 44, gr, ['69 content', 'd-bold'])}${B(496, 34, 212, 44, bad, ['31 disappointed', 'd-bold'])}<path class="d-line d-dash" d="M496 82 L12 116 M708 82 V116"/>${B(12, 118, 490, 44, bad, ['22: "the sort we came for was gone"', 'd-bold'])}${B(506, 118, 86, 44, ye, ['4: design', 'd-small'])}${B(596, 118, 112, 44, gr, ['5: other', 'd-small'])}${T(12, 194, 'the question was: "What was different from what you had expected?"', S)}`
      },
      {
        id: 'risk', viewBox: '0 0 720 262', title: 'Which guess is tested first?',
        desc: 'A field with two axes. To the right: how bad would it be if it were wrong. Upwards: how unsure are we. Top right: somebody writes it down each morning. In the middle right: people look on the way there. Bottom right: we can build a form. Top left: people want a map.',
        caption: 'At the top right is the guess that can ruin everything. **There** you begin, and not with the one that is the most fun.',
        svg: `<path class="d-line" d="M60 20 V216 H708"/>${T(60, 14, 'how unsure', S)}${T(708, 236, 'how bad, if it is wrong', S + ' d-end')}${B(440, 32, 262, 48, bad, ['somebody writes it down', 'd-small'], ['each morning', 'd-small'])}${B(376, 94, 262, 42, ye, ['people look on the way there', 'd-small'])}${B(404, 164, 262, 42, ok, ['we can build a small form', 'd-small'])}${B(84, 40, 200, 42, gr, ['people want a map', 'd-small'])}${T(84, 104, 'unsure, but harmless', S)}${T(12, 256, 'And if two are equal: the one that can be tested in a day.', 'd-dim')}`
      },
      {
        id: 'chance', viewBox: '0 0 720 218', title: 'Did it help, or was it chance?',
        desc: 'Four ranges on a line from 0 to 60 percent. With 100 groups: before 23 to 41, afterwards 5 to 16, they do not touch. With only 10 groups: before 11 to 60, afterwards 2 to 40, they overlap widely.',
        caption: 'With **ten** people you hear the reason. For a **number**, you need more.',
        svg: `${[[60, 'before: 31 of 100', 23, 41, bad], [88, 'after: 9 of 100', 5, 16, ok], [142, 'before: 3 of 10', 11, 60, bad], [170, 'after: 1 of 10', 2, 40, ok]].map(([y, t, a, b, f]) => T(12, y + 14, t, 'd-small') + B(170 + a * 8.8, y, (b - a) * 8.8, 20, f)).join('')}${[0, 20, 40, 60].map(n => `<path class="d-line d-dash" d="M${170 + n * 8.8} 36 V196"/>` + T(170 + n * 8.8, 28, n + ' %', S + ' d-mid')).join('')}${T(12, 212, 'somewhere in this range the true value lies, in about 95 of 100 cases', S)}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'The way out of the fog takes up most of it',
        desc: 'A bar divided by the words of the example: headline 26, the fog 54, made clear 56, decided 56, smallest test 46, what changed 42, today 19. Together 299 words, about two minutes and ten seconds.',
        caption: 'Not a word about technology. If somebody wants it, they will ask.',
        svg: `${[['headline', 26, gr], ['the fog', 54, gr], ['made clear', 56, bl], ['decided', 56, ok], ['test', 46, ok], ['changed', 42, ye], ['today', 19, gr]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.28; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid'), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '299 words, about two minutes and ten seconds', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'fog', viewBox: '0 0 720 196', title: 'How three vague sentences become a small form',
      desc: 'Seven frames. A bar shows what is known, and it grows; a second shows what is only guessed, and it shrinks. Below, the problem as it reads at that time: from the website is confusing, to families find empty trees, to a form with three states.',
      svg: `<g class="step-frame" data-caption="Step 1: the message. Nearly everything in it is a guess, and it does not say so.">${fr('Wednesday, 2 September', 1, 8, '"The website is confusing. Do as you think best."', 'Orla could begin at once, and would be praised for it.')}</g>
        <g class="step-frame" data-caption="Step 2: five minutes on the telephone. Who complains, when, and in which words?">${fr('the same day', 2, 8, '"People are annoyed. Mostly at the till, when they are leaving."', 'So it hurts at the till, and not in front of the screen. Go there.')}</g>
        <g class="step-frame" data-caption="Step 3: a Saturday at the gate, with one open question for everybody.">${fr('Saturday, 5 September', 5, 5, '31 of 100 disappointed, 22 of them because of empty trees', 'Orla did not ask: "How do you like our website?"')}</g>
        <g class="step-frame" data-caption="Step 4: one page together with Teodor. The new design is on the list of what is left out.">${fr('Tuesday, 8 September', 6, 4, 'Families drive for forty minutes, and only then learn what is ripe.', 'Teodor changed two words in it. Then it was a shared page.')}</g>
        <g class="step-frame" data-caption="Step 5: the smallest test. A text message at eight, typed in by hand. Nothing is built.">${fr('from Wednesday', 7, 3, '"Good morning. Red ones plenty, early ones gone."', 'Would somebody really do it each morning? This was the dangerous guess.')}</g>
        <g class="step-frame" data-caption="Step 6: the second Saturday. The same question at the same gate, so the numbers can be compared.">${fr('Saturday, 12 September', 8, 2, '9 of 100 disappointed', 'And something new: "Will there still be some at three o’clock?"')}</g>
        <g class="step-frame" data-caption="Step 7: only now something is built, and it is small. The map falls away.">${fr('end of September', 9, 1, 'one form, three states: plenty, a few, gone', 'The map would have taken eight days. Nobody had asked for it.')}</g>`
    }],
    bigPicture: [
      'If somebody gives you a finished description, somebody else has already done half of the thinking. The interesting question is what you do when it is **missing**. Two reactions are frequent, and both feel sensible. Some wait: "I need clear requirements." Others begin at once with their first idea.',
      'The third one looks like nothing for a few days, but it is work: you make the uncertainty smaller. First by going to where it hurts. Then by testing one guess, for as little money as possible.',
      { figure: 'layers' },
      'A request is mostly a **solution** that somebody has already thought of for a problem that they do not name. This is no ill will. The website was the only thing for which Teodor knew somebody who could change it.'
    ],
    stepsIntro: [
      'The story goes from the fog to a clear sentence, and from the clear sentence to a small thing. Seven steps, and in the sixth something may break.'
    ],
    steps: [
      {
        title: 'quote the vague request',
        body: [
          'Begin with the real words: "People complain, the site is confusing, do as you think best." With this, the interviewer stands in the same fog as you did, and is curious how you get out.',
          'Say in one sentence what was missing. "No goal, no date, no number." And what would have been the easy way: "I could have drawn a new home page at once. I would even have been praised for it." This is a strong sentence. It shows that you withstood something.',
          'Do not complain about the person. "The requirements were not clear, **as always**" already tells the listener how you will one day talk about them.'
        ]
      },
      {
        title: 'go to where it hurts',
        body: [
          'Not to the person who reports it, but to those who have it. Orla stood at the gate. In your case it can be the support inbox, a telephone call, or an hour beside somebody who works with your program.',
          { figure: 'gate' },
          'The question decides what you hear. "Do you like our website?" gets a polite yes. "What was different from what you had expected?" gets a story. Ask about something that has **happened**, and not about what people would like to have.',
          'Five talks are often enough to hear the reason. But for a number they are not enough. More about this in step 6.'
        ]
      },
      {
        title: 'say the problem in one sentence',
        body: [
          'Who, where, what, and how do we know. "Families drive for forty minutes, and only at the tree do they learn what is ripe. 22 of 100 groups said so on Saturday."',
          'This is the turning point of your story, so say it slowly. You notice that the sentence is good when no solution stands in it. "There is no form for what is ripe" would be a solution in disguise.',
          'And you notice it when somebody can say "no, that is not so". Nobody can object to "The user experience should be improved". That is why it is of no help.'
        ]
      },
      {
        title: 'agree on one page',
        body: [
          'People do not react well to "What do you want?", but very well to something that is already there and slightly wrong. So write one page and let it be corrected. If Teodor changes two words, the page belongs to **both** of you.',
          'Four things have to be on it: the problem, the goal as a number, what we do **not** do now, and by what we would notice that we were wrong. The last line is the rarest one. It takes the quarrel out of things, because it was agreed on before anybody was in love with the solution.',
          'And who decides, and until when. "Do as you think best" does not mean that nobody wants to be asked.'
        ]
      },
      {
        title: 'test the most dangerous guess first',
        body: [
          { figure: 'risk' },
          'Write down what you believe. Three to five sentences are enough. Then two questions for each: how bad would it be if it were wrong, and how sure are we? At the top is the guess that is bad **and** unsure.',
          'Here it was no technical one. Anybody can build a form. But will somebody stand among the trees at eight every morning and look? If not, the form would show old news on the third day, and that is worse than nothing.',
          'So the test was a text message, for one week, and Orla typed it in by hand. Such a test costs an hour in all. It also shows you what the form really needs: Teodor never wrote numbers, but always "plenty", "a few" or "gone".'
        ]
      },
      {
        title: 'measure in the same way as before',
        body: [
          'The same gate, the same weekday, the same question. If you ask differently the second time, you do not know what has changed: the matter or the question.',
          { figure: 'chance' },
          'Be honest about how much a number says. Out of 100 groups, 31 and then 9 is clear. If you had asked only ten, 3 and then 1, it could easily have been chance. Then say: "It looked better, but I could not have sworn to it."',
          'And even a clear number does not prove the cause. Perhaps there was simply more on the trees on the second Saturday. Orla had asked Teodor: it was about the same. Such a half sentence shows that you thought of it.'
        ]
      },
      {
        title: 'tell what you threw away',
        body: [
          { stepper: 'fog' },
          'In a good story, something falls away: a plan, a favourite idea, an assumption. "I had planned a map of all the trees. Nobody asked for it." It costs you nothing, and it is the best proof that you listened.',
          { figure: 'arc' },
          'And say that you stayed. "It is still in use" or "I looked again four weeks later" shows the difference between somebody who solves tasks and somebody who solves problems.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Five sentences for the first conversation' },
      { table: { title: 'Instead of "What are the requirements?"', head: ['You want to know', 'Ask'], rows: [['when it hurts', '"Tell me about the last time it happened."'], ['who has it', '"Who noticed it first? May I talk to them?"'], ['how bad it is', '"What do you do about it today?"'], ['when it is good', '"By what would you notice in a month that it is solved?"'], ['what is fixed', '"Is there something that must not change?"'], ['who decides', '"If we have two good ways, who chooses?"']], note: '"What do you do about it today?" is the most valuable one. If the answer is "nothing", it does not hurt much.' } },
      'Do not ask all of them one after the other. Two or three, and then listen.',
      { callout: { kind: 'staff', paras: ['Interviewers like to try it out live: "Our customers say the app is slow. What do you do?" This is no question about speed. Say first what you would ask, and whom, then which guess you would test. If you begin with "I would use a cache", you have built the new home page.'] } }
    ],
    staffIntro: 'With more responsibility, the fog becomes bigger. It is no longer "make the website nicer" but "why do customers leave us?". And you should not sit in it alone.',
    staffPoints: [
      { title: 'First ask whether it is worth it at all', body: [
        'Not each unclear problem deserves to be solved. After two days you may come back and say: "I looked at it. It concerns eleven people a month, and they have a good way around it. I would leave it." That is a result, and a cheap one. Many do not dare to say it, because it looks as if they had done nothing. Say what you had looked at, and what would have to happen for it to become worth it.'
      ] },
      { title: 'Set yourself an end for not knowing', body: [
        'Looking around can become a hiding place. So say beforehand: "I will take until Friday. Then I will come with one sentence, or with the news that I did not find one." It calms the others, because they see that something is going on. And it forces you to decide with what you have. Three quarters of the knowledge on Friday is often worth more than all of it in four weeks.'
      ] },
      { title: 'Give the problem to others, and not the solution', body: [
        'If you have cleared up the fog, it is tempting to hand out finished tasks: "Build a form with three states." Then your team gets no practice in what you have just done. Pass on the sentence, the numbers and the page, and one open question: "How could we find out whether somebody writes it down each morning?" Somebody will have a smaller idea than yours. In the interview, this is a good end: "The form was not my idea."'
      ] },
      { title: 'Take care of who can speak at the gate', body: [
        'At the gate you meet those who came. You do not meet the ones who gave up on the website because they cannot see it, or who have never heard of the orchard. Those who complain loudly are not always those who have it worst. So ask: who is missing here? One telephone call with somebody who uses a screen reader, or who does not speak the language well, sometimes changes the sentence again.'
      ] }
    ],
    walks: [
      { label: 'request.txt: everything that Orla had (invented)', lang: 'text',
        code: `From: Teodor
To: Orla
Subject: website

Hi Orla, people keep complaining about our website. It is confusing.
Could you make it nicer before the season gets going? Do as you think
best. Thanks!`,
        notes: [
          'A complaint, a guess about the cause, a solution, and trust. No goal and no number.',
          '"Before the season gets going" is the only hint of a date. Ask about it.'
        ] },
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"I was asked to make a website nicer. After two days of asking I knew
that the website was not the problem, but the empty trees."

[THE FOG]
"It was for an orchard where people pick their own apples. Teodor, who
runs it, wrote me three sentences: people complain, the site is
confusing, do as you think best. No goal, no date, no number. I could
have drawn a new home page at once. I would even have been praised for
it."

[HOW I MADE IT CLEAR]
"In place of that I stood at the gate for one Saturday and asked
people who were leaving: what was different from what you had
expected? Of 100 groups, 31 went home disappointed. Only 4 of them
spoke of the design. 22 said: the sort we came for was already picked.
The site only said 'open'."

[WHAT I DECIDED]
"So I wrote one sentence: families drive for forty minutes, and only
at the tree do they learn what is ripe. Teodor and I agreed on one
page: goal, what we will not do, and how we notice it if we are wrong.
A new design was on the list of what we will not do."

[THE SMALLEST TEST]
"The riskiest guess was not technical. It was: will somebody really
write it down every morning at eight? So for one week, Teodor sent me
a text message, and I typed it in by hand. No program. On the second
Saturday, 9 of 100 were disappointed."

[WHAT CHANGED]
"I had planned a map of all the trees. Nobody asked for it. But many
asked: will there still be some at three o'clock? So we built a small
form with three states: plenty, a few, gone. It is still in use."

[WHAT I DO TODAY]
"When somebody asks me for a solution, I first go and look for the
moment in which it hurts."`,
        notes: [
          '299 words, about two minutes and ten seconds at 140 words a minute.',
          'Three numbers are enough: 31, 22 and 9. The listener can keep them.',
          'The test was a text message. This is what people remember afterwards.'
        ] },
      { label: 'weak.txt: out of the fog with closed eyes (invented)', lang: 'text',
        code: `"The requirements were not clear, as always. So I set up a few
meetings, but nobody really knew what they wanted. In the end I just
decided it myself and built a new design with a modern framework.
Everybody liked it. So I am good at working independently."`,
        notes: [
          '"I just decided it myself" sounds like courage. But nobody was asked who has the problem.',
          '"Everybody liked it" is no result. Were fewer people disappointed?'
        ] },
      { label: 'page.txt: the one page for Teodor (invented)', lang: 'text',
        code: `ONE PAGE: WHAT IS RIPE TODAY?                    Orla and Teodor, 8 September

Problem    Families drive for about forty minutes, and only at the
           tree do they learn that the sort they came for is gone.
We know it because
           31 of 100 groups went home disappointed on 5 September.
           22 of these because of it, 4 because of the design.
Goal       fewer than 15 of 100, on a normal Saturday in September
Not now    new design, map of the trees, online shop
We guess   1. somebody will write it down each morning   (not tested)
           2. people look at the site on the way there   (not tested)
           3. they are content if they know it before    (some said so)
First test one week by hand: text message at eight, typed in by Orla
We were wrong if
           after the test, still more than 25 of 100 are disappointed
Decides    Teodor, on 14 September`,
        notes: [
          'Behind each guess it says whether it has been tested. So nobody mistakes it for knowledge.',
          '"We were wrong if" has a number that was fixed before the test.'
        ] },
      { label: 'first.js: which guess first, and how much does a number say?', lang: 'js',
        code: `// Which guess do we test first? The one that could ruin the most, for the least work.
export function order(guesses) {
  return guesses
    .map(g => ({ ...g, score: g.harm * (1 - g.sure) / Math.max(g.days, 0.5) }))
    .sort((a, b) => b.score - a.score);
}

// "9 of 100": between what and what could it lie, if we asked everybody? (Wilson, 95 percent)
export function range(hits, asked) {
  if (!(asked > 0) || hits < 0 || hits > asked) throw new RangeError('hits must be between 0 and asked');
  const z = 1.96, p = hits / asked, n = 1 + z * z / asked;
  const mid = (p + z * z / (2 * asked)) / n;
  const half = (z / n) * Math.sqrt(p * (1 - p) / asked + z * z / (4 * asked * asked));
  return [Math.round(Math.max(0, mid - half) * 100), Math.round(Math.min(1, mid + half) * 100)];
}

// Do the two ranges not even touch? Then it is hardly chance (but it can still have another cause).
export const clearly = (a, b) => range(...a)[0] > range(...b)[1] || range(...b)[0] > range(...a)[1];`,
        notes: [
          'The order is only a help for thinking. The values for harm and sure are estimated, and one may argue about them. That is what they are for.',
          'range uses the Wilson formula. It also works with few people and close to 0.'
        ] },
      { label: 'run.js, and what it printed', lang: 'text',
        code: ` 6.00 somebody writes it down each morning
 3.20 people look at the site on the way
 0.26 people want a map of the trees
 0.06 we can build a small form
31 of 100: somewhere from 23 to 41 percent
9 of 100: somewhere from 5 to 16 percent
3 of 10: somewhere from 11 to 60 percent
1 of 10: somewhere from 2 to 40 percent
31/100 and 9/100 clearly different? true
 3/10  and 1/10  clearly different? false`,
        notes: [
          'The form is at the bottom, because everybody was sure that it can be built. Most teams would have begun with it.',
          'Seven tests passed with Vitest 5.1.2 on Node 24. One of them invents 4,000 Saturdays and counts how often the true value lies in the range.'
        ] }
    ],
    demos: [
      {
        title: 'Five days in the fog',
        intro: '"The website is confusing, do as you think best." You have five days until you talk to Teodor. Choose what you do.',
        markup: `<div class="demo-stage"><fieldset class="fg-set"><legend>What do you do?</legend><div class="fg-rows"></div></fieldset><ul class="fg-know"></ul></div><p class="demo-readout fg-read" aria-live="polite"></p>`,
        css: '.fg-set{border:1px solid #8791a7;border-radius:8px}.fg-rows{display:grid;gap:4px}.fg-rows label{display:flex;gap:8px;align-items:center;min-height:28px}.fg-know{margin:10px 0 0;padding-left:20px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const T = [['Draw a new home page', 4, 'You have a beautiful picture, and Teodor loves it.', ''], ['Telephone Teodor: who complains, and when?', 0.5, 'It hurts at the till, when people are leaving.', 'where'], ['Stand at the gate on Saturday', 1, '22 of 100 say: the sort we came for was gone.', 'why'], ['Send everybody a form with 20 questions', 2, 'Eleven answers. Nine find the website "quite good".', ''], ['Look at how often each page is opened', 0.5, 'Most people open "opening times" and nothing else.', 'hint'], ['Write one page for Teodor', 0.5, 'You both know what you are talking about.', 'page'], ['One week of text messages, by hand', 1, 'Teodor writes every morning, and always one of three words.', 'test'], ['Ask in a meeting what everybody would like to have', 1, 'Fourteen wishes. One of them is a map with a tractor on it.', '']];
          const box = T.map(([n, d]) => { const i = G.el('input', { type: 'checkbox' }); i.addEventListener('change', draw); return i; });
          G.put($('.fg-rows'), ...T.map(([n, d], i) => G.el('label', {}, box[i], G.el('span', {}, n + ' (' + (d === 0.5 ? 'half a day' : d === 1 ? '1 day' : d + ' days') + ')'))));
          function draw() {
            const on = T.filter((t, i) => box[i].checked), days = on.reduce((n, t) => n + t[1], 0), has = k => on.some(t => t[3] === k);
            G.put($('.fg-know'), ...on.map(t => G.el('li', {}, t[2])));
            G.put($('.fg-read'), days + ' of 5 days. ' + (!on.length ? 'You know nothing yet, except that people complain.' : days > 5 ? 'Too much. Friday comes sooner than you think.' : !has('why') ? 'You still do not know why people are annoyed' + (on.some(t => t[1] === 4) ? ', but it looks nice.' : '.') : !has('test') ? 'You know the reason. But will somebody write it down each morning?' : !has('page') ? 'You know the reason, and the test worked. Only Teodor has not seen it in writing yet.' : 'You have a reason, a tested guess and a shared page. ' + (5 - days) + ' days are left, and nothing has been built.'));
          }
          draw();
        },
        read: 'The list shows what you would learn from it. Look for the smallest choice with which you know the reason and have tested the guess. All answers are invented.'
      },
      {
        title: 'Did it help, or was it chance?',
        intro: 'You ask people before and after. Change how many you ask.',
        markup: `<div class="demo-controls"><label>Asked each time <input type="number" class="ch-n" value="10" min="1" max="2000"></label><label>Disappointed before <input type="number" class="ch-a" value="3" min="0"></label><label>afterwards <input type="number" class="ch-b" value="1" min="0"></label></div>
          <div class="demo-stage"><div class="ch-bars" aria-hidden="true"><div class="ch-row"><span>before</span><div class="ch-line"><div class="ch-bar ch-one"></div></div></div><div class="ch-row"><span>after</span><div class="ch-line"><div class="ch-bar ch-two"></div></div></div></div></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.ch-n,.ch-a,.ch-b{width:5.5em}.ch-bars{display:grid;gap:8px}.ch-row{display:grid;grid-template-columns:4em 1fr;gap:8px;align-items:center}.ch-line{position:relative;height:22px;border:1px dashed #8791a7;border-radius:6px}.ch-bar{position:absolute;top:0;bottom:0;border-radius:5px}.ch-one{background:#f87171}.ch-two{background:#34d399}:root[data-theme="light"] .ch-one{background:#b91c1c}:root[data-theme="light"] .ch-two{background:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), z = 1.96;
          const range = (k, n) => { const p = k / n, d = 1 + z * z / n, m = (p + z * z / (2 * n)) / d, h = (z / d) * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.round(Math.max(0, m - h) * 100), Math.round(Math.min(1, m + h) * 100)]; };
          function draw() {
            const n = +$('.ch-n').value, a = +$('.ch-a').value, b = +$('.ch-b').value, whole = [n, a, b].every(Number.isInteger);
            if (!whole || n < 1 || a < 0 || b < 0 || a > n || b > n) { G.put($('.ch-read'), 'Please whole numbers, and not more disappointed people than you asked.'); return; }
            const A = range(a, n), Z = range(b, n);
            [['.ch-one', A], ['.ch-two', Z]].forEach(([s, r]) => { $(s).style.left = r[0] + '%'; $(s).style.width = Math.max(r[1] - r[0], 1) + '%'; });
            const apart = A[0] > Z[1] || Z[0] > A[1];
            G.put($('.ch-read'), 'Before somewhere from ' + A.join(' to ') + ' percent, afterwards from ' + Z.join(' to ') + '. ' + (apart ? (b < a ? 'The ranges do not touch: it is hardly chance.' : 'The ranges do not touch: it has become worse.') : 'The ranges overlap: from this alone you cannot tell.'));
          }
          ['.ch-n', '.ch-a', '.ch-b'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Enter 100, 31 and 9, as at the orchard. Then 100, 31 and 24. If the ranges overlap a little, there may still be something in it; for that there are more exact calculations.'
      }
    ],
    mistakes: [
      { wrong: 'Waiting for clear requirements.', right: 'Making them clear yourself. That is the task.' },
      { wrong: 'Building the first idea.', right: 'First go to where it hurts.' },
      { wrong: '"Do you like our website?"', right: '"What was different from what you had expected?"' },
      { wrong: 'Testing first what you can do well.', right: 'First the guess that is bad and unsure.' },
      { wrong: 'Letting nobody know until you are finished.', right: 'One page early, so that somebody can correct it.' },
      { wrong: '"Everybody liked it."', right: 'The same question before and after, with a number.' },
      { wrong: 'Hiding that the plan changed.', right: 'It is the best part. Say what you threw away.' }
    ],
    say: [
      'I was asked for a nicer website. After one Saturday at the gate I knew: 22 of 100 groups had found empty trees, and 4 spoke of the design.',
      'I put it into one sentence and on one page, with a goal, with what we leave out, and with how we would notice that we were wrong.',
      'The dangerous guess was whether somebody writes it down each morning. We tested it for a week with text messages, without building anything.',
      'Afterwards it was 9 of 100. The map that I had planned was never built, because nobody had asked for it.'
    ],
    follow: [
      ['What do you do if you cannot talk to the users?', 'Then I look for the trace that they leave: messages to support, searches without a result, the place where they stop, and colleagues who talk to them every day. The people at the till know more than any statistics. I also say openly that my sentence is weaker now: "This is a guess, I have not heard it from anybody." And I make the first step smaller, so that it is cheap if the guess is wrong.'],
      ['How do you know when you have asked enough?', 'When I can say beforehand what the next person will tell me. This is often the case after five to eight talks, if they are similar people. And I set a day at the start, because one can always ask one more. If after that I still have two explanations, I do not go on asking, but look for a small test in which the two would turn out differently.'],
      ['Your boss is sure that it is the design. What do you do?', 'I do not say that this is wrong. I say: "That can be. Four people said so too. And 22 said something else." I take a boss with me to the gate for an hour, if it is possible, because one sentence from a disappointed family does more than my table. If the design is still wanted, that is a decision that a boss may make. Then I only ask that we write down what we expect from it.'],
      ['What if the test had failed?', 'Then I would have lost a week and saved a month. The page said what comes then: with more than 25 out of 100 we would have been wrong. I would have gone back to the 22 and looked for another way, for example a notice by telephone, or keeping one row of each sort for the afternoon. I say this so clearly because a test in which only one result is allowed is no test.'],
      ['How do you do this when several teams are involved?', 'The same page, but earlier and with more names on it. In an unclear matter, each team sees its own part, and all of them are right. So I first collect the sentences: "How would you describe the problem?" If five people say five different things, that is the first finding, and we talk about it before anybody builds. Then one person is needed who decides. If nobody is named, I ask for it before I ask for people.']
    ],
    quiz: [
      ['What is the difference between a request and a problem?', 'A request is mostly already a solution. The problem says who is hurt, where, and how we know it.'],
      ['Which question did Orla ask at the gate?', '"What was different from what you had expected?"'],
      ['By what do you notice that the problem sentence is good?', 'There is no solution in it, and somebody could object to it.'],
      ['Which guess do you test first?', 'The one that would be bad if it were wrong and of which you are not sure, and of these the cheapest.'],
      ['Why was the test done with text messages?', 'Because the dangerous guess was about people and not about technology, and so nothing had to be built.'],
      ['3 of 10 before, 1 of 10 afterwards. Did it help?', 'You cannot tell from this. The ranges, 11 to 60 and 2 to 40 percent, overlap widely.'],
      ['Which line on the page is the rarest one?', 'By what we would notice that we were wrong, with a number fixed beforehand.']
    ],
    takeaways: [
      'A request is mostly a solution.',
      'Go to where it hurts.',
      'Ask about what has happened.',
      'One sentence, without a solution in it.',
      'One page, early and correctable.',
      'The dangerous guess first.',
      'By hand, before you build.',
      'Say what you threw away.'
    ],
    related: ['beh-incomplete-data-decision', 'beh-push-back-scope', 'staff-rfc-design-doc', 'star', 'beh-quality-vs-speed'],
    staff: [
      'Say so when a problem is not worth solving.',
      'Set yourself an end for looking around.',
      'Pass on the problem, and not the solution.',
      'Ask who is missing at the gate.'
    ],
    sources: [
      ['GOV.UK Service Manual: Learning about users and their needs', 'https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs'],
      ['GOV.UK Service Manual: How the discovery phase works', 'https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works'],
      ['GOV.UK Service Manual: How the alpha phase works', 'https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works'],
      ['NIST: Confidence intervals for a proportion (Wilson)', 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Amazon: Leadership principles', 'https://www.aboutamazon.com/about-us/leadership-principles']
    ],
    portal: {
      good: [
        'A vague request is usually a guessed solution. Go to where it hurts, ask "what was different from what you expected?", write one sentence without a solution in it, agree on one page (problem, goal as a number, not now, "we were wrong if", who decides).',
        'Test the guess that is bad if wrong and unsure, by hand and in days, before building. Measure with the same question before and after; 31→9 of 100 is clear, 3→1 of 10 is not. Tell what you threw away.'
      ],
      code: { lang: 'js', tags: ['ownership', 'problem solving', 'behavioural'], src: "// Which guess first? harm 0-10 if it is wrong, sure 0-1, days to test it\nconst order = gs => gs.map(g => ({ ...g, score: g.harm * (1 - g.sure) / Math.max(g.days, 0.5) }))\n                      .sort((a, b) => b.score - a.score);\n\n// \"9 of 100\": where could the true value lie? (Wilson, 95 percent)\nfunction range(hits, asked) {\n  const z = 1.96, p = hits / asked, n = 1 + z * z / asked;\n  const mid = (p + z * z / (2 * asked)) / n;\n  const half = (z / n) * Math.sqrt(p * (1 - p) / asked + z * z / (4 * asked * asked));\n  return [mid - half, mid + half].map(x => Math.round(Math.min(1, Math.max(0, x)) * 100));\n}\n// range(31, 100) -> [23, 41]   range(9, 100) -> [5, 16]   range(3, 10) -> [11, 60]\n\n/* ONE PAGE   Problem: who, where, what / We know it because / Goal: a number / Not now /\n              We guess: ... (tested?) / First test / We were wrong if / Decides: name, day\n   THE STORY  headline / the vague words / went to where it hurts / one sentence, one page /\n              smallest test / what changed and what I threw away / habit today */" }
    }
  });
})();
