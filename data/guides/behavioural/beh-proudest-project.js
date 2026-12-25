(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: a clock line of 130 seconds, what is said, what the listener thinks.
  const X = s => 12 + s * 5.35;
  const fr = (from, to, part, says, hears, c = bl) => `<path class="d-line" d="M12 40 H708"/>${[0, 30, 60, 90, 120].map(s => T(X(s), 70, s + ' s', S)).join('')}${B(X(from), 28, Math.max(30, (to - from) * 5.35), 24, c)}${T(12, 16, part, 'd-warn')}${T(12, 100, 'you', 'd-dim')}${B(80, 80, 628, 34, bl, [says, 'd-small'])}${T(12, 144, 'listener', 'd-dim')}${B(80, 124, 628, 34, gr, [hears, 'd-small'])}`;

  registerGuide('beh-proudest-project', {
    schema: 2,
    id: 'beh-proudest-project', track: 'behavioural', order: 3, level: 'Medium',
    title: 'Your proudest project: impact and metrics',
    concepts: ['behavioural', 'communication', 'leadership'],
    verified: '2026-12-25',
    goal: '"Which project are you most proud of?" It sounds like a present, and many people answer with a list of technologies. By the end of this guide you will be able to choose the right project, tell in two minutes why it mattered, what **you** decided and what came of it, use numbers that you can defend, and stand firm when somebody digs deeper. The example belongs to Yusra, an invented developer who built a drawing tool for people who repair old mosaic floors. So you see each sentence without borrowing a life.',
    question: ['Tell me about the project you are most proud of. What was hard, and how did you measure success?'],
    ask: [
      '**Which** of your projects do you take?',
      'What was the hardest **decision**, and what did you not do?',
      'How do you know that it **worked**?',
      'What would you do differently **today**?'
    ],
    plain: 'You talk for two minutes about something that you really know. The other person understands why it mattered, even without knowing your field, and wants to hear more.',
    expects: [
      'That there is a **person** with a problem in it, and not only a technology.',
      'That **you** made a difficult decision, with a road not taken.',
      'That the numbers are true, and that you say how sure you are.',
      'That you give others their share.',
      'That you can go deeper at each point: how, why, what went wrong.',
      'That you look back honestly.'
    ],
    words: [
      ['Impact', 'What is different afterwards, for people and not for the code.'],
      ['Metric', 'A number that shows the difference.'],
      ['Baseline', 'The number before you began.'],
      ['Headline', 'The first sentence. It says what it is about and what came of it.'],
      ['Trade-off', 'What you gave up in order to get something else.'],
      ['Scope', 'How large your own part was.'],
      ['Hindsight', 'What you know now and did not know then.'],
      ['Follow-up', 'The question after your answer. Here the real interview begins.'],
      ['Proxy', 'A number that stands for another one that you cannot measure.'],
      ['Adoption', 'How many people really use it.'],
      ['Confidential', 'What you may not say, because it belongs to the company.'],
      ['Relative number', '"A third less" instead of the exact sum.'],
      ['Deep dive', 'Twenty minutes about one project, with drawing.'],
      ['STAR', 'Situation, task, action, result: the usual shape of a story.']
    ],
    prereqs: [
      ['star', 'the shape of a two-minute story'],
      ['beh-tell-me-about-yourself', 'the opening of the interview'],
      ['staff-rfc-design-doc', 'comparing options, with the price of each']
    ],
    analogy: {
      title: 'showing one photo of a journey',
      paras: [
        'You come back from a long journey, and somebody asks how it was. You can read out the **list**: eleven cities, three trains, one ferry, a camera with 40 megapixels. After the fourth city, nobody is listening. Or you show **one photo** and say: "Here the bridge was closed, and the last bus was gone. We had to choose between a night in the station and walking 14 kilometres." Now everybody wants to know what you did.',
        'The good photo is not the most beautiful one. It is the one behind which something **happened**, and in which you stood yourself. And when somebody asks about the bridge, the shoes or the time, you do not have to invent anything. You were there.'
      ]
    },
    figures: [
      {
        id: 'behind', viewBox: '0 0 720 208', title: 'What they ask, and what they listen for',
        desc: 'The question which project are you proud of leads to four things that are listened for: what do you find important, how large was your part, how do you decide when it is difficult, and do you check whether it worked.',
        caption: 'Your answer shows what **you** call success. If it is only "we used the newest tools", that is the answer.',
        svg: `${B(12, 76, 200, 56, bl, ['"Which project are', 'd-small'], ['you proud of?"', 'd-small'])}${[['What do you find important?', 'a person, or a tool'], ['How large was your part?', '"mine was…"'], ['How do you decide?', 'the road not taken'], ['Do you check whether it worked?', 'before and after']].map(([a, b], i) => `${A(`M218 104 C260 104 250 ${32 + i * 48} 292 ${32 + i * 48}`)}${B(300, 13 + i * 48, 408, 38, ye)}${T(314, 37 + i * 48, a, 'd-small d-bold')}${T(694, 37 + i * 48, b, S + ' d-end')}`).join('')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 236', title: 'Three projects of Yusra, and only one of them fits',
        desc: 'A table with three projects and five tests. The new start page: large, but own part small, no hard decision. The clean build script: own part large, but nobody outside noticed, result unknown. The drawing tool: a person had a problem, own part clear, hard decision, numbers known, can be drawn.',
        caption: 'The **largest** project is seldom the best one. What counts is how much of it was yours to decide.',
        svg: `${['new start page', 'build script', 'drawing tool'].map((s, i) => T(306 + i * 164, 22, s, 'd-small d-bold d-mid')).join('')}${[['somebody had a problem', [0, 1, 2]], ['my part is clear', [0, 2, 2]], ['a hard decision', [0, 1, 2]], ['I know the result', [2, 0, 2]], ['I can draw it', [1, 2, 2]]].map(([n, v], r) => `${T(12, 56 + r * 40, n, 'd-small')}${v.map((k, i) => B(228 + i * 164, 35 + r * 40, 156, 32, [bad, ye, ok][k], [['no', 'a little', 'yes'][k], 'd-small'])).join('')}`).join('')}`
      },
      {
        id: 'arc', viewBox: '0 0 720 170', title: 'Where the two minutes go',
        desc: 'A bar divided by words: headline 38, why it mattered 54, my part 21, the hard decision 96, the result 36, looking back 40, handing over 11. Together 296 words, about 127 seconds.',
        caption: 'Counted in the example below. A third belongs to the **decision**. The technology is a half sentence.',
        svg: `${[['headline', 38, gr], ['why it mattered', 54, bl], ['mine', 21, gr], ['the hard decision', 96, ye], ['result', 36, ok], ['looking back', 40, bl], ['', 11, gr]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.3; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + (t ? T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid') : ''), x + w]; }, ['', 19])[0]}${T(12, 22, 'words for each part', S)}${T(12, 160, '296 words, a little over two minutes at a calm pace', 'd-dim')}`
      },
      {
        id: 'chain', viewBox: '0 0 720 190', title: 'From your work to the effect',
        desc: 'A chain of four boxes: drawing in pieces, opens in 3 seconds instead of 38, nine teams instead of three draw every day, two days less typing for each floor. Under each the certainty: my work; measured; counted, but another cause helped; told by three teams.',
        caption: 'Further to the right it becomes more **important**, and less sure. Say both.',
        svg: `${[['drawing', 'in pieces', bl, 'my work'], ['38 s', 'becomes 3 s', ok, 'measured'], ['3 teams', 'become 9', ok, 'counted, had help'], ['2 days less', 'for each floor', ye, 'three teams say so']].map(([a, b, f, c], i) => `${B(12 + i * 180, 40, 156, 66, f, [a, 'd-bold'], [b, 'd-small'])}${i < 3 ? A(`M${171 + i * 180} 73 H${188 + i * 180}`) : ''}${T(90 + i * 180, 130, c, S + ' d-mid')}`).join('')}${T(12, 22, 'for the code', S)}${T(696, 22, 'for people', S + ' d-end')}${T(12, 176, '"Faster" is the second box. Most answers stop there.', 'd-warn')}`
      },
      {
        id: 'deep', viewBox: '0 0 720 210', title: 'Three floors down',
        desc: 'Three levels of depth. First: what you tell, two minutes. Second: why like that and not otherwise, what the others did, what went wrong. Third: draw it, how large are the pieces, what happens without a signal. Prepare the second completely, and the third for two or three points.',
        caption: 'If you cannot go down to the second floor, take another project. It was not **yours**.',
        svg: `${[['what you tell', 'two minutes', 660, bl], ['"Why not a finished library? What did the others do? What went wrong?"', 'you know the answers', 590, ye], ['"Draw it. How large is a piece? What if the signal is gone?"', 'for two or three points', 500, ok]].map(([a, b, w, f], i) => `${B(360 - w / 2, 14 + i * 64, w, 52, f, [a, 'd-small d-bold'], [b, S])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'talk', viewBox: '0 0 720 170', title: 'The answer of Yusra, with a clock',
      desc: 'Seven frames. A line shows the seconds from 0 to 127. Each frame marks one part, a sentence that is said, and what the listener thinks: headline, why it mattered, my part, the options, the week of trying, the result, and looking back.',
      svg: `<g class="step-frame" data-caption="Step 1: the headline. The end comes first, so the listener knows what to look out for.">${fr(0, 16, 'the headline', '"…nearly nobody used it. A year later, nine of eleven teams did."', 'What did you change?')}</g>
        <g class="step-frame" data-caption="Step 2: a person with a problem, and a number for before. No technology has been named yet.">${fr(16, 39, 'why it mattered', '"38 seconds to open. So most of them drew on paper."', 'I would have used paper too.')}</g>
        <g class="step-frame" data-caption="Step 3: one sentence about the share of each person. It answers a question before it is asked.">${fr(39, 48, 'what was mine', '"The drawing part and the plan for it were mine."', 'Good. So I can ask about that part.', gr)}</g>
        <g class="step-frame" data-caption="Step 4: three ways, each with a good reason and a price. The listener begins to choose too.">${fr(48, 70, 'the hard decision: three ways', '"New tablets, only a part of the floor, or drawing in pieces."', 'I would have bought new tablets…', ye)}</g>
        <g class="step-frame" data-caption="Step 5: how the choice was made. A week of trying it out, with the worst case, before the big promise.">${fr(70, 89, 'the hard decision: how', '"One week, rough, with the largest floor. Four seconds."', 'This person tests before promising.', ye)}</g>
        <g class="step-frame" data-caption="Step 6: the result, with its limits. Two teams still use paper, and Yusra says why.">${fr(89, 105, 'the result', '"From three teams to nine. Two still draw on paper."', 'I believe these numbers.', ok)}</g>
        <g class="step-frame" data-caption="Step 7: one thing to do differently, and a habit that has come of it. Then the offer to draw.">${fr(105, 127, 'looking back, handing over', '"All my buttons were too small. Today I go there in week one."', 'Please draw it for me.')}</g>`
    }],
    bigPicture: [
      'The question asks for a project, but it means **you**. From the choice alone, the other person hears what you find important. From the way you tell it, they hear whether you decide or only carry out, and whether you look afterwards at what became of it.',
      { figure: 'behind' },
      'Proud does not mean large. A tool that nine teams use every day is a better answer than a famous platform on which you changed three buttons. And it may well be something small and tidy, as long as something difficult happened in it.',
      'The shape of the story is the usual one, and the guide on STAR shows it. Here it is about what is **special** with this question: the choice, the hard decision, the numbers, and the depth.'
    ],
    stepsIntro: [
      'First choose, then build the story from its middle. The middle is the decision.'
    ],
    steps: [
      {
        title: 'choose with five questions',
        body: [
          { figure: 'choose' },
          'Write down three or four projects from the last three years. For each, ask: did **somebody** have a problem? Is **my part** clear? Was there a decision that I found **hard**? Do I know what **came of it**? Can I **draw** it?',
          'Two traps. The most famous project, in which you had a small part: at the second question, it becomes thin. And the technically most beautiful one, which nobody outside of the team has noticed. If you love it, tell it to the specialists in a later round.',
          'Look at the job advert too. If they look for somebody who works with other teams, take the one with the other teams. The project does not have to be a success from beginning to end. But this question is not the place for the one that failed.'
        ]
      },
      {
        title: 'begin with a person and not with a stack',
        body: [
          'First the headline: what it is, and what came of it. "A drawing tool for people who repair old floors. Nearly nobody used it, and a year later nine of eleven teams did." Whoever knows the end listens to the middle in a different way.',
          'Then the problem, so that somebody without your knowledge understands it. Yusra needs four sentences: ninety thousand stones, 38 seconds, paper, two days of typing. After 30 seconds, everybody in the room knows why it mattered. React has not been mentioned yet.',
          'The test: tell it to a friend who does something entirely different. If the friend asks "and why was that bad?", a sentence is missing.'
        ]
      },
      {
        title: 'put the hard decision in the middle',
        body: [
          'This is the part that decides, so it gets the most time. Name the **two or three ways**, and for each the reason that speaks for it. "New tablets: quick, but expensive, and the floors get bigger." If the other ways were obviously silly, it was not a hard decision.',
          'Then say **how** you decided. Yusra did not guess, but took a week and tried it with the largest floor. This is a sentence about how somebody works, and it stays in the memory.',
          'And say the **price**. "We left out comments and printing." A story in which everything was possible is not believed.',
          { figure: 'arc' }
        ]
      },
      {
        title: 'use numbers that you can defend',
        body: [
          { figure: 'chain' },
          'A good number has a **before**, an **after**, and an origin. "From 38 seconds to 3, with a stopwatch, on their oldest tablet." If you are asked how you measured it, you have an answer.',
          'Then go one box further to the right: what did it change for people? Here it becomes less certain, so say how sure you are. "The new head also asked everybody to use it. That helped. But they had been asked before." Honesty like this makes the other numbers stronger.',
          'You have **no** numbers? Then use what you do know. How many people use it. What is no longer necessary. How often something broke before and after. Or what somebody said, word for word. And if you do not know the result, say that too, and what you would measure today. But never invent one. The next question is "how did you measure this?"',
          'If numbers are **secret**, use relative ones: "about a third fewer". And say that you may not give the exact sum. Interviewers respect this. They would not want you to talk about their own secrets either.'
        ]
      },
      {
        title: 'say "I" for your part, and names for the others',
        body: [
          'In your head it was "we", and that is a good attitude. But the other person can only employ you. So say **once** clearly who did what: "Elio did the server, Hanne the design. The drawing part was mine." After that, "I" is not vain any more, it is exact.',
          'Give others their share, and gladly. "Without the squares that Elio cut, none of it would have worked." This does not make you smaller. Somebody who has done everything alone is either lying or difficult to work with.'
        ]
      },
      {
        title: 'look back with one real thing',
        body: [
          '"What would you do differently?" comes nearly always. So put it in yourself, short. It needs something that has really gone wrong, and a **habit** that you have today because of it. "I sat next to a team only in week five. Today I do that in the first week."',
          'These do not count: "I would have started testing earlier", without an example. "I was too much of a perfectionist." And: "Nothing, all went well." The last one says that you did not look.',
          { stepper: 'talk' }
        ]
      },
      {
        title: 'prepare the floors below',
        body: [
          { figure: 'deep' },
          'After your two minutes, the questions come, and they often take ten. Write down the five that you like **least**, and answer them aloud. Why not a finished library? What was the worst moment? What did the others do? What would the critics of the project say?',
          'Practise the drawing. Four boxes and three arrows, in one minute, with a pen or on an online board. Begin with the way of the user, not with the servers.',
          'And learn the **points**, not the sentences. Write one card with eight lines. If you learn it by heart, it sounds like it, and the first question in between throws you off.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What you have, and how you say it' },
      { table: { title: 'Numbers, from strong to none', head: ['What you have', 'How you say it'], rows: [['measured before and after', '"From 38 seconds to 3, on their oldest tablet."'], ['only afterwards', '"Now it takes 3. Before, I only know that they went for a coffee."'], ['an estimate by users', '"Three teams told me about two days for each floor."'], ['the number is secret', '"About a third fewer. I may not name the sum."'], ['several causes', '"The new head helped too. My part is that they stayed."'], ['nothing at all', '"We did not measure it. Today I would count X on the first day."']] } },
      'The last line is not a shame. It is worse to invent a number, and it is also not necessary.',
      { callout: { kind: 'staff', paras: ['For a senior position, one more sentence is worth it: what became of it **without you**. "Hanne’s team maintains it today, and they have added the printing themselves." A thing that lives on is a stronger result than each percentage.'] } }
    ],
    staffIntro: 'With more experience, the same question is listened to in a different way. It is less about how well you have built, and more about how you chose what to build.',
    staffPoints: [
      { title: 'Show why it was this, and not something else', body: [
        'A senior person does not only solve the problem that is given to them. Say how you came to it. "The task was to make it prettier. After a day with the teams, I proposed to make it quicker first." And say what was **not** done in this time because of it. This shows that you know what your time costs, and that somebody agreed to it.'
      ] },
      { title: 'Tell how you moved others', body: [
        'The larger the project, the more the difficult part lies with people: a team that did not want to, a head who believed in something else, a date that was already promised. Choose one of these moments and tell it exactly, with what was said. "I persuaded all stakeholders" is a gap. "The head wanted new tablets. I laid the price for 40 of them next to one week of my time" is a scene.'
      ] },
      { title: 'Have a second one ready, for another ear', body: [
        'The person from human resources, the future colleague and the head of department listen for different things. The story may stay the same, but the weight shifts: more about the people for one, more about the pieces of the floor for the other. And several people will compare notes afterwards. If you tell the same story to all of them, they know only one thing about you. So have a second project ready that shows another side.'
      ] },
      { title: 'Protect what is not yours', body: [
        'What does a stranger learn from your story about your present company? Plans that are not public, names of customers, exact sales, security holes: all this stays out, even if somebody asks in a friendly way. "I may not say that, but the relation was about three to one" is a complete answer. How you deal with the secrets of others is part of the test, even where nobody says so.'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"The project I am proudest of is a drawing tool for people who
repair old mosaic floors. When I took it over, nearly nobody used
it. A year later, nine of our eleven teams used it every day."

[WHY IT MATTERED]
"Before they repair a floor, they have to mark which stones are
missing. That is up to ninety thousand stones. Our tool needed 38
seconds to open such a floor on their tablets. So most of them drew
on paper, and somebody typed it in afterwards. That cost about two
days for each floor."

[WHAT WAS MINE]
"We were three people. Elio did the server, Hanne the design. The
drawing part and the plan for it were mine."

[THE HARD DECISION]
"There were three ways. New tablets for everybody: quick, but
expensive, and the floors get bigger. Showing only a part of the
floor: easy, but they told us that they need to see the pattern as
a whole. Or drawing the floor in pieces, like a map. That was the
most work, and I had never built it. So I took one week for a rough
version, with the largest floor we had. It opened in four seconds.
With that, I asked for eight weeks, and I said what we would leave
out: comments and printing."

[RESULT]
"In the end it was three seconds. Daily use went from three teams to
nine. Two still draw on paper, because their cellars are too damp
for a tablet. Typing in has gone, for the others."

[LOOKING BACK]
"What I would do differently: I first sat next to a team in week
five. After one hour I knew that they wear gloves, and that all my
buttons were too small. Today I do that in the first week."

[HANDING OVER]
"I can draw how the pieces are loaded, if you like."`,
        notes: [
          '296 words. At 140 words a minute, this is about 127 seconds.',
          'The words in brackets are not spoken. They only show the parts.',
          'Look for the technology: "in pieces, like a map". That is all, until somebody asks.'
        ] },
      { label: 'weak.txt: the same project, told badly (invented)', lang: 'text',
        code: `"I'm most proud of a big project with React, TypeScript, WebGL,
Node and Kubernetes. It was a really complex platform. We
rebuilt the whole frontend, we used the latest technologies and
we worked really hard. There were a lot of challenges but we
managed everything. We improved the performance massively, and
everybody was very happy with it. It was a great team effort and
I learnt a lot."`,
        notes: [
          'Nothing in it is false. But it fits each project in the world.',
          'Who had a problem? What did this person decide? What is "massively"?'
        ] },
      { label: 'numbers.txt: where each number comes from (invented)', lang: 'text',
        code: `NUMBER              WHERE IT COMES FROM            HOW SURE
38 s to open        a stopwatch, the largest       sure, 5 tries,
                    floor, their oldest tablet     same tablet
3 s to open         the same                       sure
3 to 9 teams        logins on at least 4 days      sure, but one team
                    of a week                      was new
2 days for typing   three teams told me            roughly
for each floor
happier teams       nobody asked them              do not say it

WHAT ELSE HAPPENED IN THAT YEAR
A new head of the workshop asked everybody to use the tool.
So I say: "This helped too. But they had been asked before, and
went back to paper after a week."`,
        notes: [
          'Make such a sheet for yourself. It takes half an hour and saves you in the third question.',
          '"Happier teams" was crossed out. Nobody had asked them.'
        ] },
      { label: 'deeper.txt: four questions afterwards (invented)', lang: 'text',
        code: `"HOW DID IT WORK?"
"The floor is cut into squares, at three sizes. The tablet loads
only the squares that you see. I can draw it."

"WHY NOT A LIBRARY FOR MAPS?"
"I tried one in the first week. It could show the floor, but
marking a single stone with a finger was too slow. We took over its
idea, and wrote the marking ourselves."

"WHAT WAS THE WORST MOMENT?"
"In week six, marks were lost when the signal broke off. I had not
thought of cellars. We saved on the tablet first after that, and
moved the start by ten days."

"WHAT DID THE OTHERS DO?"
"Elio cut the floors into squares on the server. Without that,
none of it would have worked."`,
        notes: [
          'Each answer has two to four sentences, and then a stop.',
          'The worst moment is told calmly: what, why, what then, what it cost.'
        ] }
    ],
    demos: [
      {
        title: 'Which project do you take?',
        intro: 'Think of two of your projects, and set each line honestly. Nothing is stored or sent.',
        markup: `<div class="demo-stage"><div class="pp-grid"></div></div><p class="demo-readout pp-read" aria-live="polite"></p>`,
        css: '.pp-grid{display:grid;grid-template-columns:minmax(120px,1.4fr) 1fr 1fr;gap:8px;align-items:center}.pp-grid select{width:100%}.pp-grid b{font-size:.95em}',
        js(root, G) {
          const $ = s => root.querySelector(s), Q = [['Somebody had a real problem', 2], ['My own part is clear', 3], ['There was a hard decision', 3], ['I know what came of it', 2], ['I can draw it and answer questions', 2]], HELP = ['Who suffered? Without a person, it stays a list of tools.', 'Your part is not clear. At the second question it becomes thin.', 'Without a hard decision, there is nothing to tell in the middle.', 'Find out the result. Ask somebody who still works there.', 'Practise the drawing, or take another one.'], all = [[], []];
          const cells = [G.el('span', {}, ''), G.el('b', {}, 'Project 1'), G.el('b', {}, 'Project 2')];
          Q.forEach(([t], i) => { cells.push(G.el('span', {}, t)); [0, 1].forEach(p => { const s = G.el('select', { 'aria-label': t + ', project ' + (p + 1) }, G.el('option', { value: '0' }, 'no'), G.el('option', { value: '1' }, 'a little'), G.el('option', { value: '2' }, 'yes')); s.value = p ? '1' : i === 1 || i === 2 ? '0' : '2'; s.addEventListener('change', draw); all[p][i] = s; cells.push(s); }); });
          G.put($('.pp-grid'), ...cells);
          function draw() {
            const pts = all.map(col => col.reduce((n, s, i) => n + s.value * Q[i][1], 0)), max = Q.reduce((n, q) => n + q[1] * 2, 0), p = pts[1] > pts[0] ? 1 : 0, gap = all[p].map((s, i) => [(2 - s.value) * Q[i][1], i]).sort((a, b) => b[0] - a[0])[0];
            const blocked = all[p][1].value === '0' || all[p][2].value === '0';
            G.put($('.pp-read'), 'Project 1: ' + pts[0] + ', project 2: ' + pts[1] + ' of ' + max + '. ' + (pts[0] === pts[1] ? 'Both are equal, so take the more recent one. ' : 'Take project ' + (p + 1) + '. ') + (gap[0] ? (blocked ? 'But look for a third one, if you can. ' : 'Work on this: ') + HELP[gap[1]] : 'It has everything. Practise it aloud.'));
          }
          draw();
        },
        read: 'Your own part and the hard decision count one and a half times as much here. This weighting is our opinion, and not a standard.'
      },
      {
        title: 'How strongly may you say it?',
        intro: 'Enter a number before and after. The demo builds a sentence that you can defend.',
        markup: `<div class="demo-controls"><label>What <input type="text" class="pn-what" value="opening the largest floor" size="24"></label><label>Before <input type="number" class="pn-a" value="38" min="0"></label><label>After <input type="number" class="pn-b" value="3" min="0"></label><label>Unit <input type="text" class="pn-unit" value="seconds" size="9"></label><label>From where <select class="pn-src"><option value="m">measured</option><option value="e">estimated by users</option><option value="g">my own guess</option></select></label><label><input type="checkbox" class="pn-other"> something else helped too</label><label><input type="checkbox" class="pn-secret"> the numbers are secret</label></div>
          <div class="demo-stage"><blockquote class="pn-out"></blockquote></div><p class="demo-readout pn-read" aria-live="polite"></p>`,
        css: '.pn-out{margin:0;border-left:4px solid #34d399;padding:4px 0 4px 12px;font-size:1.1em}.pn-out.pn-weak{border-color:#fbbf24}:root[data-theme="light"] .pn-out{border-color:#047857}:root[data-theme="light"] .pn-out.pn-weak{border-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function rel(a, b) { const less = b < a, r = less ? a / b : b / a; if (b === 0) return 'to zero'; if (r >= 3) return less ? 'to about ' + (r >= 9.5 ? 'a tenth or less' : 'one ' + ({ 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth' })[Math.round(r)]) + ' of it' : 'to about ' + Math.round(r) + ' times as much'; const p = Math.round(Math.abs(a - b) / a * 100 / 5) * 5; return 'by about ' + p + ' percent, ' + (less ? 'down' : 'up'); }
          function draw() {
            const what = $('.pn-what').value.trim() || 'it', a = +$('.pn-a').value, b = +$('.pn-b').value, u = $('.pn-unit').value.trim(), src = $('.pn-src').value, other = $('.pn-other').checked, secret = $('.pn-secret').checked, out = $('.pn-out');
            const wrong = !$('.pn-a').value || !$('.pn-b').value || !(a > 0) || b < 0; if (wrong || a === b) { G.put(out, '…'); G.put($('.pn-read'), wrong ? 'Two numbers are needed, and the one before must be larger than zero.' : 'Nothing has changed. Then this is not your number.'); return; }
            const start = what[0].toUpperCase() + what.slice(1);
            let s = src === 'g' ? 'We never measured ' + what + '. Today I would write it down on the first day.' : start + ': ' + (secret ? rel(a, b) + '. I may not give the exact numbers' : 'from ' + a + ' to ' + b + (u ? ' ' + u : '')) + (src === 'e' ? ', as the users estimate it.' : '.');
            if (src !== 'g' && other) s += ' Something else helped too, and I can say what.';
            out.classList.toggle('pn-weak', src !== 'm' || other); G.put(out, '"' + s + '"');
            G.put($('.pn-read'), src === 'g' ? 'A guess is not a number. Say what you saw instead.' : (src === 'm' ? 'Strong. Be ready for: "How did you measure it?"' : 'Fine, as long as you say who estimated it.') + (other ? ' Prepare one sentence about the other cause.' : ''));
          }
          root.querySelectorAll('input,select').forEach(i => i.addEventListener(i.type === 'checkbox' || i.tagName === 'SELECT' ? 'change' : 'input', draw)); draw();
        },
        read: 'The sentence becomes longer when you are less sure. That is right. Nobody is annoyed by "as the teams told me".'
      }
    ],
    mistakes: [
      { wrong: 'A list of technologies.', right: 'A person with a problem, and one number for before.' },
      { wrong: 'The most famous project, with a small part of your own.', right: 'A smaller one in which you decided something.' },
      { wrong: '"We improved the performance massively."', right: '"From 38 seconds to 3, on their oldest tablet."' },
      { wrong: 'A story without any obstacle.', right: 'Two or three ways, each with a price, and how you chose.' },
      { wrong: '"We", from beginning to end.', right: 'Say once who did what, and then "I" for your part.' },
      { wrong: 'Invent a percentage, because everybody says so.', right: 'Say what you know, how, and what you would measure today.' },
      { wrong: 'Learn the two minutes by heart.', right: 'Eight points on a card, and the five questions that you like least.' }
    ],
    say: [
      'I choose a project in which somebody had a real problem, my part is clear, and I had to decide something difficult.',
      'I begin with the result and the person, not with the technology. Most of the time goes to the decision: the ways, their price, and how I found out.',
      'For each number I know where it comes from, and I say what else helped. If it is secret, I give a relation.',
      'At the end stands one thing that I do differently today. Then I offer to draw it.'
    ],
    follow: [
      ['What if my best project was only for my own team, such as a tool or a build?', 'That is a real project with real users, they only sit next to you. Tell it in the same way: who lost how much time, how often. "Twelve people waited 11 minutes, six times a day" is a problem that everybody understands. Then say what they did with the time. Avoid talking only about the elegance of the solution. And for the first round, with somebody who does not write code, have a comparison ready: "like a printer that jams six times a day".'],
      ['I am at the beginning and have no large project. What do I take?', 'Something from your studies, an internship, a club or a small job of your own, as long as somebody really used it. A page for the shifts of a sports club, with 30 users, is better than a copy of a famous shop that nobody ever opened. Say plainly how large it was. What is looked for at the beginning is care, curiosity, and whether you notice what your users do. The hard decision may be small: "I took out half of the functions, because nobody found the button."'],
      ['The project was stopped in the end. Can I still be proud of it?', 'Yes, if you can say what remained. Perhaps a part of it lives on, perhaps it became clear cheaply that the idea does not work. Say it early, and not only when asked: "It was closed after a year, because the company left this market. Until then, 400 people used it every day." Then it is a fact and not a confession. If the end is the most interesting part, it fits better to the question about a failure.'],
      ['How do I answer if somebody says "that does not sound difficult"?', 'Calmly, because it may be meant as a test or as honest curiosity. "From outside it looks like that. The difficult part was that they wear gloves and have no signal." One concrete detail is enough. Do not defend yourself for a long time, and do not make it larger than it was. If the person is right, you can also say: "Technically it was simple. The difficult part was finding out what they needed."'],
      ['May I use an AI tool to write my story?', 'For asking you questions, yes: "Which sentence is unclear? What would you ask next?" This is good practice. But if it writes the story, it sounds like all the others, and it likes to put in numbers that you never had. At the second question, you stand there alone. Also look at what you paste in: details about your company do not belong into a tool that the company has not allowed.']
    ],
    quiz: [
      ['A famous platform with a small part of yours, or a small tool that you planned. Which one do you take?', 'The small tool, because you can answer the second question.'],
      ['What belongs into the first 30 seconds?', 'The result, and a person with a problem. No technology yet.'],
      ['When is a decision hard enough for the story?', 'When there were at least two ways that a sensible person could have chosen.'],
      ['Usage went up from 3 to 9 teams, but a new head also asked for it. What do you say?', 'Both. The head helped, and here is what my part was.'],
      ['The exact numbers are secret. What do you do?', 'Give a relation, such as "about a third fewer", and say that you may not name the sum.'],
      ['Why is "I would have tested earlier" weak?', 'It has no example, and no habit that has come of it.'],
      ['What do you prepare for the time after the two minutes?', 'The five questions that you like least, and a drawing.']
    ],
    takeaways: [
      'One photo, not the whole journey.',
      'Your own part beats the famous name.',
      'The end first, then the person.',
      'The decision is the middle.',
      'Each number has a before and an origin.',
      'Honest limits make it stronger.',
      'One thing that you do differently today.',
      'The interview begins after your answer.'
    ],
    related: ['star', 'beh-tell-me-about-yourself', 'beh-failed-missed-deadline', 'staff-influence-without-authority', 'beh-quality-vs-speed'],
    staff: [
      'Say why you worked on this and not on something else.',
      'Tell one scene with a person who did not want to.',
      'Have a second project ready for the next interviewer.',
      'End with what lives on without you.'
    ],
    sources: [
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide'],
      ['targetjobs: What is your most significant achievement?', 'https://targetjobs.co.uk/careers-advice/interviews-and-assessment-centres/what-your-most-significant-achievement-tricky-graduate-interview-question'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['MIT Career Advising: Using the STAR method', 'https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],
      ['Inc.: The X-Y-Z formula for results, from Google recruiters', 'https://www.inc.com/bill-murphy-jr/google-recruiters-say-these-5-resume-tips-including-x-y-z-formula-will-improve-your-odds-of-getting-hired-at-google.html'],
      ['Amazon: Three tips for a job interview', 'https://aboutamazon.com/news/workplace/amazon-interview-best-tips']
    ],
    portal: {
      good: [
        'Pick by: a person had a problem, your part is clear, a hard decision, known result, you can draw it. Open with the result and the person, give a third of the time to the decision (2 to 3 real ways, their price, how you chose), say once who did what.',
        'Every number: before, after, origin, what else helped. Secret: use a relation. None: say what you saw and what you would measure now. One honest hindsight with the habit that came of it. Prepare the five worst follow-ups and a one-minute drawing.'
      ],
      code: { lang: 'text', tags: ['behavioural', 'communication'], src: "MY CARD (points, not sentences; about 2 minutes, 280 words)\nHEADLINE     what it is, for whom, what came of it          15 s\nWHY          who had which problem, number for BEFORE       25 s\nMINE         \"X did ..., Y did ..., mine was ...\"            10 s\nDECISION     way 1 / way 2 / way 3, reason and price each   40 s\n             how I found out, what we left out\nRESULT       before -> after, for people, what else helped  15 s\nTODAY        one thing I do differently since then          15 s\nOFFER        \"I can draw it, if you like.\"\n\nNUMBERS      number | where from | how sure\nTHE FIVE WORST QUESTIONS\n1 why not the simpler way?   2 what was the worst moment?   3 what did the others do?\n4 how did you measure it?    5 what would a critic say?" }
    }
  });
})();
