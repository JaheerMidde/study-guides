(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four stations, the active one coloured, what is there right now below it.
  const st = [['Evander', 14], ['our server', 193], ['the model', 372], ['the log', 551]];
  const fr = (at, what, got, line, c = 'f-yellow', k = 'd-dim', kw = R) => `${st.map(([n, x], i) => `${B(x, 14, 155, 42, i === at ? c : 'f-grey', [n, i === at ? 'd-bold d-small' : R])}${i < 3 ? A(`M${x + 155} 35 H${x + 175}`) : ''}`).join('')}${B(14, 74, 692, 46, c, [what, kw])}${T(14, 146, got, R)}${T(360, 176, line, k + ' d-small d-mid')}`;

  registerGuide('ai-latency-cost-a11y-eval', {
    schema: 2,
    id: 'ai-latency-cost-a11y-eval', track: 'ai', order: 6, level: 'Hard',
    title: 'Making AI features fast, affordable, accessible and trustworthy: latency, cost, a11y and evaluation',
    concepts: ['ai', 'performance', 'accessibility', 'observability'],
    verified: '2026-12-26',
    goal: 'The Tidewater Museum has a guide on its website whom one can ask anything. Everybody loves it on the first day. On day thirty, Bartholomew, the director, has the bill on the desk. Evander, who cannot see and uses a screen reader, writes that the page chatters without a break. And Gideon has improved the instructions, "it feels better now", but since then the guide sends people to the wrong room. By the end of this guide you will be able to say in numbers how fast, how dear and how good such a feature is, and to change it without guessing.',
    question: ['Your AI feature works in the demonstration. How do you make sure that it is fast enough, does not ruin you, can be used by everybody, and does not get worse the next time somebody changes something?'],
    ask: [
      'Each question of a long conversation costs **more** than the one before. Why?',
      'The average wait is one second. Why do people complain **all the same**?',
      'What does a screen reader do with text that arrives **piece by piece**?',
      'The new version got 18 out of 20 right, the old one 16. Is it **better**?'
    ],
    plain: 'Something that guesses answers is slow, costs money for each word, and is never quite the same. How do you find out whether it is good, and how do you keep it that way?',
    expects: [
      'That you measure what a person **waits** for, not only the average.',
      'That you count the costs per **solved** question.',
      'That you know how a **prompt cache** recognises something, and what breaks it.',
      'That a screen reader hears **two sentences** and not sixty pieces.',
      'That you compare versions with a **collection of questions**, and can tell luck from progress.'
    ],
    words: [
      ['Token', 'A piece of a word. You pay per token, for reading and, more dearly, for writing.'],
      ['Time to the first word', 'How long until something readable appears. Often called TTFT, time to first token.'],
      ['p95', 'The wait that 95 out of 100 people do not exceed.'],
      ['Prompt cache', 'The provider remembers the beginning of your text, and reads it more cheaply the next time.'],
      ['Beginning', 'Everything from the first character on that is exactly the same as last time. Also called prefix.'],
      ['Status area', 'An element with `role="status"`. A screen reader reads out what changes in it.'],
      ['Collection of questions', 'Real questions with a rule for each that says what a right answer must contain. Also called eval set.'],
      ['Trial', 'Asking all of these questions and counting. Also called eval.'],
      ['Must-question', 'One that may never go wrong, such as "Where is the emergency exit?".'],
      ['Judge', 'A model that grades the answers of another one.'],
      ['Desk', 'In this story: a person who helps if the guide does not know.']
    ],
    prereqs: [['ai-feature-basics-frontend', 'how a question gets to a model and back'], ['ai-chat-ui-state-scroll', 'the chat, its states, and Stop'], ['streaming', 'how text arrives piece by piece']],
    analogy: {
      title: 'a guide who is paid by the word',
      paras: [
        'Imagine a museum guide who has no memory at all. Before each of your questions, somebody has to read to them the whole catalogue and everything you have talked about so far. They are paid for listening, and five times as much for talking. So the tenth question of a visitor is much dearer than the first, although it is just as short.',
        'You can save a lot. If the reading always begins with the same pages, they know them by now, and take almost nothing for it. But if you put a slip with the time on top of the catalogue, they start again from the beginning each time. And whether they are a **good** guide you do not find out by listening to one tour. You ask fifty questions to which you know the answers. The same fifty each time.'
      ]
    },
    figures: [
      {
        id: 'bill', viewBox: '0 0 720 214', title: 'What ten questions cost',
        desc: 'Without a prompt cache: 36 cents. With a cache: 12 cents. With a cache, but the time at the very front: 44 cents. With a cache and answers half as long: 8 cents.',
        caption: 'Worked out with the price list for Claude Opus 5.6, read on 26 December 2026: 6,000 tokens of catalogue, 40 per question, 300 per answer. Prices change; the relations stay similar.',
        svg: `${[['no cache', 36.3, 'f-yellow'], ['with a cache', 11.9, 'f-green'], ['cache, but the time in front', 43.9, 'f-red'], ['cache, answers half as long', 8.1, 'f-green']].map(([t, n, c], i) => `${T(14, 34 + i * 44, t, R)}<rect class="${c}" x="240" y="${16 + i * 44}" width="${n * 8.6}" height="28" rx="4"/>${T(252 + n * 8.6, 35 + i * 44, Math.round(n) + ' cents', 'd-bold d-small')}`).join('')}${T(240, 200, 'one conversation with ten questions', S)}`
      },
      {
        id: 'front', viewBox: '0 0 720 196', title: 'What the cache recognises',
        desc: 'Request 4 and request 5. Above: catalogue, three questions with answers, all the same as before and read cheaply, only the new question is new. Below: the time stands at the very front, 14:02 instead of 14:01. From there on everything counts as new.',
        caption: 'It compares from the first character on, and stops at the first difference. Whatever changes belongs at the end.',
        svg: `${T(14, 24, 'good: what changes stands at the end', R)}${B(14, 34, 250, 40, 'f-green', ['catalogue', R])}${B(268, 34, 250, 40, 'f-green', ['conversation so far', R])}${B(522, 34, 184, 40, 'f-yellow', ['new question', R])}${T(266, 94, 'the same as last time: cheap', 'd-good d-small d-mid')}${T(14, 126, 'bad: the time stands in front', R)}${B(14, 136, 70, 40, 'f-red', ['14:02', M])}${B(88, 136, 210, 40, 'f-yellow', ['catalogue', R])}${B(302, 136, 216, 40, 'f-yellow', ['conversation so far', R])}${B(522, 136, 184, 40, 'f-yellow', ['new question', R])}`
      },
      {
        id: 'wait', viewBox: '0 0 720 190', title: 'What a person waits for',
        desc: 'A time line. Press at 0. First word at 0.4 seconds. Then a gap of 2 seconds in the middle. Last word at 2.5 seconds. Below: of 100 people, 94 waited 0.6 seconds and 6 waited 9 seconds. The average is 1.1 seconds, and p95 is 9 seconds.',
        caption: 'Measure three things: the first word, the longest gap, the end. And look at the slow ones, not at the average.',
        svg: `<line class="d-line" x1="40" y1="60" x2="680" y2="60"/>${[[40, 'press', '0 s'], [142, 'first word', '0.4 s'], [680, 'last word', '2.5 s']].map(([x, a, b], i) => `<circle class="f-blue" cx="${x}" cy="60" r="7"/>${T(x, 40, a, R + (i === 2 ? ' d-end' : ' d-mid'))}${T(x, 86, b, S + (i === 2 ? ' d-end' : ' d-mid'))}`).join('')}${B(166, 48, 490, 24, 'f-orange', ['nothing for 2 seconds', R])}${B(14, 110, 560, 34, 'f-green', ['94 people: 0.6 s', R])}${B(578, 110, 128, 34, 'f-red', ['6 people: 9 s', R])}${T(360, 174, 'average 1.1 s, half of them at most 0.6 s, p95 9 s', 'd-dim d-small d-mid')}`
      },
      {
        id: 'said', viewBox: '0 0 720 186', title: 'What Evander hears',
        desc: 'Above: the answer itself is announced, 60 pieces lead to 60 announcements, which interrupt or pile up. Below: a separate status area says two sentences: The guide is writing an answer. The answer is ready. The answer is not announced, and can be read at leisure.',
        caption: 'Counted in the test: 60 pieces of text, two changes in the status area. How it sounds you must listen to yourself.',
        svg: `${T(14, 26, 'aria-live on the answer', M)}${Array.from({ length: 20 }, (_, i) => `<rect class="f-red" x="${14 + i * 34.7}" y="38" width="28" height="26" rx="3"/>`).join('')}${T(706, 84, '60 announcements', 'd-bad d-small d-end')}${T(14, 116, 'role="status" next to it', M)}${B(14, 128, 250, 36, 'f-green', ['"The guide is writing"', R])}${B(456, 128, 250, 36, 'f-green', ['"The answer is ready"', R])}${T(360, 151, 'quiet', S + ' d-mid')}`
      },
      {
        id: 'dice', viewBox: '0 0 720 222', title: 'Better, or only lucky?',
        desc: 'Two versions that are equally good, each right in 80 of 100 cases. With 20 questions, the new one looks at least 10 points better in 27 of 100 trials. With 100 questions in 5, with 400 in none. And if the new one is really 10 points worse, this is noticed with 20 questions in 5 of 100 trials, with 100 in 31, with 400 in 90.',
        caption: 'Played through 20,000 times each, with a random generator. No model took part.',
        svg: `${T(14, 26, 'questions', S)}${T(300, 26, 'equally good, looks 10 points better', S + ' d-mid')}${T(580, 26, '10 points worse, and it is noticed', S + ' d-mid')}${[['20', 27, 5], ['100', 5, 31], ['400', 0, 90]].map(([n, a, b], i) => `${T(30, 64 + i * 50, n, 'd-bold')}<rect class="f-red" x="190" y="${44 + i * 50}" width="${Math.max(3, a * 2)}" height="28" rx="4"/>${T(202 + Math.max(3, a * 2), 63 + i * 50, a + ' %', R)}<rect class="f-green" x="460" y="${44 + i * 50}" width="${b * 2}" height="28" rx="4"/>${T(472 + b * 2, 63 + i * 50, b + ' %', R)}`).join('')}${T(360, 206, 'with 20 questions one finds disasters, not improvements', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 190', title: 'One question, and where time and money go',
      desc: 'Seven frames with the stations Evander, our server, the model and the log. 1: press. 2: prepared answer? 3: which model. 4: the beginning from the cache. 5: first word. 6: finished with sources. 7: note in the log.',
      svg: `<g class="step-frame" data-caption="Step 1: Evander asks where the ship is. At once the status area says: The guide is writing an answer. The button is now called Stop, and it is still the same button, so the focus stays on it.">${fr(0, 'Where is the ship?', '&quot;The guide is writing an answer.&quot;', 'something must happen at once, even before the first word', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 2: the server looks whether there is a prepared answer to this. Opening hours, prices, toilets: somebody has written these once, and nobody needs a model for them.">${fr(1, 'prepared? no, go on', 'opening hours would be finished here, for 0 cents', 'the fastest request is the one you do not send', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 3: the server picks the model. For questions about rooms the small one passes the collection of questions, so it gets them. The large one takes the difficult ones.">${fr(1, 'question about a room: the small model', 'decided by the trial, not by a feeling', 'and only if the small one has proved itself', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: the text for the model begins with the catalogue, exactly as with the last visitor. The provider recognises the beginning. It reads it faster and at a fraction of the price.">${fr(2, 'catalogue (cached) + conversation + question', 'the time of day stands at the end, if at all', 'one changed character in front, and all of this is lost', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 5: the first word appears after 0.4 seconds. This is the moment that people feel. The rest may take longer, as long as it goes on.">${fr(2, '&quot;The ship is in ...&quot;', 'first word: 0.4 s', 'some models think first; then the first word comes later', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: finished. The status area says: The answer is ready. Evander jumps to the answer and reads it at leisure. Below it is the source: Room 4.">${fr(0, 'The ship is in room 4, on the ground floor. From: Room 4', '&quot;The answer is ready.&quot;', 'with the source, one can check it', 'f-blue', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: one line goes into the log: first word, longest gap, total, tokens, version of the instructions, and later whether Evander asked at the desk after all. Without the question itself, unless you really need it.">${fr(3, 'first 0.4 s, total 2.5 s, cached 6,000, version 12', 'later: solved, yes or no', 'four numbers per answer are enough to begin with', 'f-green')}</g>`
    }],
    bigPicture: [
      'An ordinary feature is finished when it works. This one has three properties that are unusual. It is slow, one feels each second. It costs something each time. And the same question may get another answer tomorrow. So "it works" is not a sentence one can say about it. One can only say: "It is right in 88 of 100 cases, the first word comes after 0.4 seconds, and a solved question costs 2 cents."',
      { stepper: 'way' },
      'The four subjects in the title belong together. Shorter answers are faster, cheaper, and pleasanter for a screen reader. A smaller model is cheaper too, but whether it is good enough you know only if you test. So begin with testing. Without it, each saving is a bet.'
    ],
    stepsIntro: ['Gideon repairs the guide of the museum. The code has eleven tests, with real React 19.3 in an artificial page. The costs are worked out with the public price list, not with a real bill. No language model was asked, and no screen reader listened. Where a number is played through or invented, it says so.'],
    steps: [
      {
        title: 'measure what people feel',
        body: [
          { figure: 'wait' },
          '`timed` sits between the source and the page, lets each piece through, and notes three times: the first word, the longest gap, the end. In addition how it ended: finished, stopped, or failed. A gap in the middle is worse than a slow end, because one thinks that something is broken.',
          'Then do not look at the average. In the example it is 1.1 seconds, and nobody waited 1.1 seconds. Most waited 0.6, and six waited nine. Those six write the reviews. So look at the middle (p50) and at p95.',
          'Some models think before they write. Then the first token is not yet a word that somebody can read. Measure up to the first **visible** word.'
        ]
      },
      {
        title: 'send less, and let it write less',
        body: [
          'The model has no memory. Each question sends along everything that was said before. In a conversation with ten questions of 40 tokens each, Gideon sent 400 tokens of questions and 75,300 tokens of everything else.',
          'So ask with each block: does the answer need it? The whole catalogue for a question about the toilets, no. After a long conversation, a summary often does instead of all the words. And whatever a computer can simply look up needs no model. Opening hours are a prepared answer.',
          'Writing costs five times as much as reading with these prices, and it takes the most time. "Answer in two sentences" helps on both counts. A hard limit such as `max_tokens` is something else: it cuts off in the middle of the word. Set it as an emergency brake, not as a way of asking for brevity.'
        ]
      },
      {
        title: 'keep the beginning the same',
        body: [
          { figure: 'bill' },
          'The provider can remember the beginning of your text. Reading it again then costs a twentieth with this model, and writing it down once costs a quarter more. In the example, 36 cents become 12.',
          { figure: 'front' },
          'But "the same" means: character by character, from the start. Gideon had put the time into the first line, so that the guide would know whether the museum is open. With this, the cache never recognised anything, and because of the surcharge for writing it down, it was even dearer than without. The same line at the end: 12 cents.',
          'Typical culprits are a date, the name of the visitor, a number per request, or a list whose order changes. Nobody notices, because everything works. So write the numbers that the provider sends along into the log, and raise the alarm if hardly anything is read from the cache. Such a cache is also forgotten after a few minutes, five by default at Claude. With one question per hour it does not help.'
        ]
      },
      {
        title: 'take the smaller model where it is good enough',
        body: [
          'The small model costs 0.3 cents for the same conversation instead of 12, and it usually answers faster. So always take it? Suppose it solves 70 of 100 conversations, and the large one 90. Whoever gets no help asks at the desk, and that costs the museum 50 cents. Then a **solved** conversation costs 22 cents with the small one, and 19 with the large one.',
          'The 70, the 90 and the 50 cents are invented. The calculation is the point: `perSolved` includes what a wrong answer costs.',
          'Often the best thing is a division: rooms and prices go to the small one, "compare these two paintings" goes to the large one. How do you know who can do what? From step seven.'
        ]
      },
      {
        title: 'let Stop mean stop',
        body: [
          'If Evander presses Stop or leaves the page, the model must stop writing too. Otherwise you pay for words that nobody reads. The signal has to go the whole way: from the button through your server to the provider. In many projects it ends at the server, because nobody has passed it on.',
          'Test this with the log of the provider: ask for a long answer, stop after a second, and look how many tokens were charged.',
          'The button itself was wrong in my first version. If the source did not react to the signal, nothing happened when one pressed, and a late piece could still appear afterwards. Now Stop takes effect on the page at once, and whatever arrives later is thrown away.'
        ]
      },
      {
        title: 'speak calmly',
        body: [
          { figure: 'said' },
          'It is tempting to put `aria-live="polite"` on the answer. Then the screen reader reads out each change, in splinters, or in a queue that goes on for minutes. So the answer itself gets no `aria-live`. Next to it stands a small area with `role="status"`, and it says what has changed: writing, ready, stopped, failed. If it takes longer than ten seconds, "Still writing." That is all.',
          'Then the focus. Many pages have a Stop button that disappears at the end, and an Ask button that appears in its place. If the focus was on Stop, it is nowhere now, and Evander starts again at the top of the page. In the test this happened with two buttons. With **one** button that changes its name, the focus stayed.',
          { callout: { kind: 'warn', paras: ['The tests count changes and look at the focus. They do not hear anything. Before you publish, sit down with NVDA or VoiceOver, close your eyes and ask three questions. Ten minutes of this find more than any tool. And respect `prefers-reduced-motion`: no blinking cursor, no letters flying in.'] } }
        ]
      },
      {
        title: 'test before you change anything',
        body: [
          'Write down questions that people have really asked, and for each one what must be in the answer. "Where is the ship?" must contain "room 4". Many of these rules are simple code. Ask each question three times, because the answer is not always the same. If one of three is wrong, the question counts as not solved.',
          { figure: 'dice' },
          'Then the question of luck. 16 of 20 before, 18 of 20 now: that looks like progress. But two versions that are **equally** good show such a difference in more than a quarter of all trials. `compare` works out how probable the difference is by chance, and says honestly "cannot tell". The remedy is more questions, not more confidence.',
          'Must-questions are different. For the emergency exit there is no average. One wrong answer, and the version does not go out, no matter how good the rest is.',
          { table: { title: 'What you look at', head: ['Question', 'Number', 'Raise the alarm if'], rows: [
            ['Is it fast?', 'First word, p95', 'it doubles within a week'],
            ['Is it dear?', 'Cents per solved question', 'cached share drops'],
            ['Is it usable?', 'Stops and failures', 'more than usual'],
            ['Is it good?', 'Trial with the collection', 'one must-question fails'],
            ['Does it help?', 'Asked again, asked at the desk', 'it rises after a change'],
            ['Is it trusted?', 'Source opened, answer corrected', 'corrections rise']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, do not list techniques. Say: "First I would want a collection of questions, because otherwise I do not know what a saving costs me in quality." Then fast, cheap, calm, each with one number and one trap.',
      'The time in the first line is a good story, since it shows that you have looked at a bill. And with accessibility, say that you have listened. Hardly anybody does.'
    ],
    staffIntro: 'A staff-level answer adds four things: a model as a judge and how far one may trust it, answers for several people from one cache, who may spend how much, and how one rolls out a change of model.',
    staffPoints: [
      { title: 'A judge has to be judged too', body: [
        'Not everything can be checked with "contains room 4". Is the answer friendly? Is it true to the catalogue? For this one asks a second model with a clear rule and a yes or no. Known weaknesses: judges prefer long answers, those that stand first, and those by themselves. So let people grade 100 answers, and compare.',
        'But look at the right number. If 85 of 100 answers are good, then a judge that **always** says yes agrees with the people in 85 per cent of cases. And it has not found a single one of the 15 wrong ones. `judgeCheck` therefore reports both.',
        { callout: { kind: 'staff', paras: ['The collection of questions is worth more than the instructions. Models and instructions are replaced every few months. The 400 questions with their rules are what your company knows about its customers. Keep them in the repository, let the people at the desk add to them, and put each complaint in as a new question.'] } }
      ] },
      { title: 'Sharing answers, but not with everybody', body: [
        'If 50 people a day ask when the museum opens, one can keep the answer. The danger is in the key. If it contains only the question, then a member asks "Which tours have I booked?", and the next person gets their answer. So into the key go: who may see this, which language, which version of the catalogue and of the instructions. The rule is simple: only answers that contain **nothing** about a person go into the shared drawer. All others are not kept, or only for that one person. Be careful with keys that also match "similar" questions: "Is it open today?" and "Is it open on Monday?" are very similar.'
      ] },
      { title: 'A limit for spending', body: [
        'With an ordinary page, a visitor costs almost nothing. Here a script that asks a question each second is a bill. So: a limit per person and hour, a limit per answer, a limit per day for the whole feature, and an alarm at half of it. Decide beforehand what happens at the limit. "The guide is having a break, here is the plan of the house" is a decision by the director, and not one that should fall at three in the morning.'
      ] },
      { title: 'Changing the model like a database', body: [
        'A new model comes out, cheaper and faster. Changing one line is quickly done, and still it is one of the largest changes there are: every answer is a different one afterwards. So: first the trial with the collection. Then a few per cent of the visitors, with the version in the log. Compare how often people ask again or go to the desk. Thumbs down is pressed by hardly anybody, but asking the same thing in other words is a clear sign. Keep the way back open, and name the version of the model exactly, so that it does not change without you.'
      ] }
    ],
    walks: [
      { label: 'bill.js: what a conversation costs', lang: 'js',
        code: `// What a conversation costs. Each request is a list of blocks: { text, tokens }.
// A provider with a prompt cache only recognises what is the same FROM THE BEGINNING.
function sameStart(before = [], now) {
  let n = 0;
  while (n < now.length && before[n]?.text === now[n].text) n++;
  return n;
}
const sum = blocks => blocks.reduce((n, b) => n + b.tokens, 0);

export function bill(requests, price, { cache = true } = {}) {
  const used = { fresh: 0, written: 0, read: 0, out: 0 };
  requests.forEach(({ blocks, answer }, i) => {
    const same = cache ? sameStart(requests[i - 1]?.blocks, blocks) : 0;
    used.read += sum(blocks.slice(0, same));
    used[cache ? 'written' : 'fresh'] += sum(blocks.slice(same));
    used.out += answer;
  });
  const dollars = Object.keys(used).reduce((d, k) => d + used[k] * price[k], 0) / 1e6;
  return { ...used, dollars };
}

// A question that was not solved is not cheap: somebody has to help.
export const perSolved = ({ dollars, solved, help }) => (dollars + (1 - solved) * help) / solved;`,
        notes: [
          '`price` is a table such as `{ fresh: 4, written: 5, read: 0.2, out: 20 }`, in dollars per million tokens. Fetch it from the price list, and write the date next to it.',
          'A simplification: a real cache works with marks, needs a certain minimum length, and forgets after a time.'
        ] },
      { label: 'timing.js: the three times', lang: 'js',
        code: `// Lets the pieces through and notes what the person has to wait for.
export async function* timed(pieces, report, now = () => performance.now()) {
  const start = now();
  let first = null, last = start, longestGap = 0, end = 'stopped';
  try {
    for await (const piece of pieces) {
      const t = now();
      if (first === null) first = t - start;
      else longestGap = Math.max(longestGap, t - last);
      last = t;
      yield piece;
    }
    end = 'done';
  } catch (e) {
    end = e.name === 'AbortError' ? 'stopped' : 'failed';
    throw e;
  } finally {
    report({ first, total: now() - start, longestGap, end });
  }
}

// share 0.95: 95 of 100 people waited at most this long.
export function atMost(times, share) {
  const sorted = [...times].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(share * sorted.length) - 1)];
}`,
        notes: [
          '`now` can be handed in, so that the test does not have to wait.',
          'If the reader leaves the loop early, `finally` still runs, and `end` remains "stopped".'
        ] },
      { label: 'AskGuide.js: calm, and one button', lang: 'js',
        code: `import { createElement as h, useEffect, useRef, useState } from 'react';

const say = { idle: '', running: 'The guide is writing an answer.', slow: 'Still writing.',
  done: 'The answer is ready.', stopped: 'Stopped. The answer is not complete.', failed: 'That did not work. Please try again.' };

export function AskGuide({ ask, slowAfter = 10_000 }) {
  const [state, setState] = useState('idle'), [answer, setAnswer] = useState({ text: '', sources: [] });
  const stop = useRef(null), field = useRef(null);
  const running = state === 'running' || state === 'slow';
  useEffect(() => () => stop.current?.abort(), []);        // leaving the page also stops it

  async function start() {
    const mine = stop.current = new AbortController();
    const show = next => { if (!mine.signal.aborted) next(); };   // stopped means: nothing more appears
    const slow = setTimeout(() => show(() => setState('slow')), slowAfter);
    setState('running'); setAnswer({ text: '', sources: [] });
    try {
      for await (const { text = '', sources = [] } of ask(field.current.value, mine.signal)) {
        show(() => setAnswer(a => ({ text: a.text + text, sources: [...a.sources, ...sources] })));
        if (mine.signal.aborted) break;
      }
      show(() => setState('done'));
    } catch { show(() => setState('failed')); }
    finally { clearTimeout(slow); }
  }
  function stopNow() { stop.current.abort(); setState('stopped'); }

  return h('section', { 'aria-label': 'Ask the guide' },
    h('label', null, 'Your question ', h('input', { ref: field })),
    // ONE button that changes its name. Two that swap places would lose the focus.
    h('button', { onClick: () => running ? stopNow() : start() }, running ? 'Stop' : 'Ask'),
    h('p', { role: 'status' }, say[state]),                // short, and only when something changes
    answer.text && h('article', { 'aria-label': 'Answer' },  // no aria-live here
      h('p', null, answer.text),
      state === 'done' && h('p', null, answer.sources.length
        ? ['From: ', ...answer.sources.map(s => h('a', { key: s.href, href: s.href }, s.name))]
        : 'I found nothing about this in the catalogue. Please ask at the desk.')));
}`,
        notes: [
          'Do not put the text into the status area, not even at the end. A long answer cannot be paused there.',
          'If there is no source, the page says so, and names a person who can help.'
        ] },
      { label: 'trial.js: better, worse, or luck', lang: 'js',
        code: `// Asks every question several times and keeps what was wrong.
export async function trial(cases, answer, times = 3) {
  return Promise.all(cases.map(async c => {
    const wrong = [];
    for (let i = 0; i < times; i++) {
      const text = await answer(c.question);
      for (const [name, ok] of Object.entries(c.checks)) if (!ok(text)) wrong.push(name);
    }
    return { question: c.question, must: !!c.must, good: wrong.length === 0, wrong: [...new Set(wrong)] };
  }));
}

// How likely is a difference at least this large if both are equally good? (sign test)
export function byChance(better, worse) {
  const n = better + worse, k = Math.min(better, worse);
  let p = 0, c = 1;
  for (let i = 0; i <= k; i++) { p += c; c = c * (n - i) / (i + 1); }
  return Math.min(1, 2 * p / 2 ** n);
}

export function compare(before, after) {
  const fixed = after.filter((a, i) => a.good && !before[i].good);
  const broke = after.filter((a, i) => !a.good && before[i].good);
  const forbidden = after.filter(a => a.must && !a.good);
  const chance = byChance(fixed.length, broke.length);
  const verdict = forbidden.length ? 'stop'
    : chance >= 0.05 ? 'cannot tell'
    : fixed.length > broke.length ? 'better' : 'worse';
  return { verdict, chance, fixed, broke, forbidden };
}

// A model that grades: does it find what people found to be wrong?
export function judgeCheck(judge, people) {
  const wrong = people.flatMap((ok, i) => ok ? [] : [i]);
  return {
    agrees: people.filter((ok, i) => ok === judge[i]).length / people.length,
    foundOfTheWrong: wrong.filter(i => !judge[i]).length / wrong.length
  };
}`,
        notes: [
          '`byChance` counts only the questions where the two versions differ. All others say nothing about which one is better.',
          'Five against zero is still "cannot tell" (6 per cent). From six against zero on it is a result.'
        ] }
    ],
    demos: [
      {
        title: 'The bill',
        intro: 'A conversation with the museum guide: 6,000 tokens of catalogue, 40 per question. Prices for Claude Opus 5.6 and Haiku 5.5 as of 26 December 2026.',
        markup: `<div class="demo-controls"><label>Questions <input type="range" class="bi-n" min="1" max="20" value="10"></label><label>Answer <select class="bi-a"><option value="150">150 tokens</option><option value="300" selected>300 tokens</option><option value="600">600 tokens</option></select></label><label>Model <select class="bi-m"><option value="big">large</option><option value="small">small</option></select></label><label><input type="checkbox" class="bi-c" checked> prompt cache</label><label><input type="checkbox" class="bi-t"> time in the first line</label></div>
          <div class="demo-stage"><p class="bi-bar"></p></div><p class="demo-readout bi-read" aria-live="polite"></p>`,
        css: '.bi-bar{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), price = { big: { fresh: 4, written: 5, read: .2, out: 20 }, small: { fresh: .1, written: .125, read: .01, out: .5 } };
          function cost(n, answer, p, cache, stamp) { let fresh = 0, written = 0, read = 0, old = 0; for (let i = 0; i < n; i++) { const all = 6000 + 40 * (i + 1) + answer * i + (stamp ? 10 : 0); if (!cache) fresh += all; else { const same = stamp ? 0 : old; read += same; written += all - same; } old = all; } return { reading: (fresh * p.fresh + written * p.written + read * p.read) / 1e4, writing: n * answer * p.out / 1e4 }; }
          function show() { const n = +$('.bi-n').value, a = +$('.bi-a').value, m = $('.bi-m').value, c = cost(n, a, price[m], $('.bi-c').checked, $('.bi-t').checked), f = x => x < 1 ? x.toFixed(2) : x.toFixed(1), total = c.reading + c.writing; G.put($('.bi-bar'), `reading  ${f(c.reading)} cents\nwriting  ${f(c.writing)} cents`); G.put($('.bi-read'), `${n} question${n === 1 ? '' : 's'}: ${f(total)} cents.${$('.bi-c').checked && $('.bi-t').checked ? ' The cache recognises nothing, because the time is in front.' : ''}`); }
          for (const s of ['.bi-n', '.bi-a', '.bi-m', '.bi-c', '.bi-t']) $(s).addEventListener('input', show); show();
        },
        read: 'Put the time into the first line. Then take the cache away as well: it gets cheaper. Now set everything right again, and halve the answers.'
      },
      {
        title: 'Better, or luck?',
        intro: 'Press the button. Each time, both versions answer all the questions anew. Would you publish the new one?',
        markup: `<div class="demo-controls"><label>Questions <select class="lu-n"><option>20</option><option>100</option><option>400</option></select></label><label>In truth, the new one is <select class="lu-t"><option value="0.8">equally good</option><option value="0.7">10 points worse</option></select></label><button type="button" class="demo-button lu-go">Run a trial</button></div>
          <div class="demo-stage"><p class="lu-out">No trial yet.</p></div><p class="demo-readout lu-read" aria-live="polite"></p>`,
        css: '.lu-out{margin:0;font-size:15px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let seed = 11, runs = 0, fooled = 0;
          const roll = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
          function chance(a, b) { const n = a + b, k = Math.min(a, b); let p = 0, c = .5 ** n; for (let i = 0; i <= k; i++) { p += c; c = c * (n - i) / (i + 1); } return Math.min(1, 2 * p); }
          function go() { const n = +$('.lu-n').value, q = +$('.lu-t').value; let old = 0, now = 0, up = 0, down = 0; for (let i = 0; i < n; i++) { const x = roll() < .8, y = roll() < q; old += x; now += y; up += y && !x; down += x && !y; } runs++; fooled += now > old; const p = chance(up, down); G.put($('.lu-out'), `Old: ${old} of ${n} right. New: ${now} of ${n} right.`); G.put($('.lu-read'), `${p >= .05 ? 'Cannot tell: by luck alone, this happens' : 'A real difference: by luck alone, this happens only'} in ${Math.round(p * 100)} of 100 trials. ${now > old ? 'It LOOKS better.' : now < old ? 'It looks worse.' : 'It looks the same.'} So far it looked better in ${fooled} of ${runs}.`); }
          function fresh() { runs = fooled = 0; G.put($('.lu-out'), 'No trial yet.'); G.put($('.lu-read'), ''); }
          $('.lu-go').addEventListener('click', go); for (const s of ['.lu-n', '.lu-t']) $(s).addEventListener('change', fresh);
        },
        read: 'Choose 20 questions and "10 points worse", and press ten times. Now and then the worse version looks better. With 400 questions, hardly ever.'
      }
    ],
    mistakes: [
      { wrong: '"On average it takes one second."', right: 'Look at the first visible word, and at the slowest five in a hundred.' },
      { wrong: 'Date, name or a number in the first line of the text.', right: 'What changes belongs at the end. Otherwise the cache recognises nothing.' },
      { wrong: 'Comparing the price per request.', right: 'The price per solved question, with the cost of a wrong answer.' },
      { wrong: 'Using `max_tokens` to get short answers.', right: 'It cuts off. Ask for two sentences, and keep the limit as a brake.' },
      { wrong: '`aria-live` on the answer that is arriving.', right: 'A status area of its own, which says two sentences.' },
      { wrong: 'A Stop button that disappears.', right: 'One button that changes its name. The focus stays.' },
      { wrong: '"I tried it with three questions, it is better now."', right: 'The same collection for both versions, and the question whether it was luck.' }
    ],
    say: [
      'I begin with a collection of real questions, each with a rule for what a right answer contains. Without it I do not know what a faster or cheaper version costs me in quality.',
      'For speed I measure the first visible word, the longest gap and the end, and I look at p95. For cost I count per solved question. The model has no memory, so each question sends the entire conversation. A prompt cache helps a lot, as long as the beginning stays the same character by character.',
      'For a screen reader, the answer has no `aria-live`. Next to it is a status area that says "writing" and "ready". Stop and Ask are the same button, so that the focus is not lost. And Stop goes all the way to the provider.',
      'Before a change I run the collection, several times per question, and work out whether the difference could be luck. Some questions must never fail. Then a few per cent of the visitors, and I watch whether they ask again.'
    ],
    follow: [
      ['How many questions does a collection need?', 'Start with 20 to 30 today, rather than with 400 in three months. With 20 you find disasters: the guide suddenly answers in the wrong language, or invents rooms. You do not find out with it whether something is five points better. For that you need a few hundred. They grow by themselves if you add each complaint and each surprising question. Also put in questions that should **not** be answered. And keep a part of them aside which nobody looks at while improving, or else you only learn these questions by heart.'],
      ['Is the first word everything? What if the answer takes 20 seconds?', 'The first word shows that something is happening. It does not replace a quick answer. Whoever reads along does not mind if the writing is as fast as reading. Whoever waits for a finished table has nothing from the first word. So ask what the person wants to do with it. For a long job, such as a report, do not show a cursor for a minute: say what it is working on, let the person go away, and tell them when it is ready.'],
      ['How do you show that an answer may be wrong?', 'Not with one sentence at the bottom that nobody reads after the second day. Show where it comes from, next to the claim: "Room 4", as a link. Check beforehand that the source exists, since a model can invent one. If nothing was found, say that, and name the desk. Make correcting easy: edit, undo, ask again. Where a mistake is expensive, such as in a contract, show a draft that somebody has to approve.'],
      ['Does a smaller model not simply give worse answers?', 'With hard questions, often. But a large part of the work is not hard: which of eight subjects is this about? What is the date in this sentence? Here the small one is as good, and you notice the difference only in time and on the bill. Before you build a division, try the simple thing: many models have a setting for how much they think. The same large model with little thinking is sometimes sufficient, and you have only one model to test.'],
      ['What do you write into the log, and what not?', 'Always: version of the instructions and of the model, first word, longest gap, total, tokens read, cached and written, how it ended. Afterwards: whether the person asked again within a minute. The words themselves are another matter. People type in names and illnesses without being asked. So store texts only with a reason, for a short time, with names removed, and say so on the page.']
    ],
    quiz: [
      ['Why is the tenth question dearer than the first?', 'The model has no memory. The whole conversation so far is sent along and paid for.'],
      ['The time stands in the first line. What does that do to the prompt cache?', 'It compares from the beginning, finds a difference at once, and recognises nothing.'],
      ['94 people wait 0.6 seconds, 6 wait 9. What is p95?', 'Nine seconds. The average of 1.1 hides this.'],
      ['Why can the cheaper model be the dearer one?', 'If it solves fewer questions, the help afterwards costs more than was saved.'],
      ['What does the status area say during an answer?', '"Writing" and "ready", perhaps "still writing". Not the answer.'],
      ['16 of 20 before, 18 of 20 now. What do you say?', 'Cannot tell. Equally good versions show this in more than a quarter of trials.'],
      ['A judge agrees with people in 85 per cent of cases. Is it good?', 'Perhaps not. If 85 per cent of the answers are right, always saying yes achieves the same.']
    ],
    takeaways: [
      'Measure the first visible word and p95.',
      'Count cents per solved question.',
      'Send less, write less.',
      'The beginning stays the same, the changing part goes to the end.',
      'Stop goes all the way to the provider.',
      'Two sentences for the screen reader, one button for the focus.',
      'The same questions before and after each change.',
      'Few questions find disasters, not improvements.'
    ],
    related: ['ai-chat-ui-state-scroll', 'streaming', 'rendering-model-output-safely', 'structured-output-tool-calls-gen-ui', 'ai-feature-basics-frontend'],
    staff: [
      'The collection of questions outlives every model.',
      'Compare a judge with people, above all on the wrong answers.',
      'Shared answers only if nothing about a person is in them.',
      'A new model is a rollout: trial, a few per cent, a way back.'
    ],
    sources: [
      ['Claude: Pricing', 'https://platform.claude.com/docs/en/about-claude/pricing'],
      ['Claude: Prompt caching', 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching'],
      ['Claude: Reducing latency', 'https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency'],
      ['Claude: Define success criteria and build evaluations', 'https://platform.claude.com/docs/en/test-and-evaluate/develop-tests'],
      ['Zheng and others: Judging LLM-as-a-Judge', 'https://arxiv.org/abs/2306.05685'],
      ['W3C: Understanding status messages (WCAG 4.1.3)', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
      ['W3C: ARIA22, using role=status', 'https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22']
    ],
    portal: {
      good: [
        '**Fast**: measure first visible word, longest gap, end, and look at p95. **Cheap**: the model has no memory, so each question sends the whole conversation; prompt cache = same **prefix** character by character (no date in front!), ask for short answers, abort all the way upstream, smaller model where it passes the trial. Count cents per **solved** question.',
        '**Calm**: no `aria-live` on the arriving answer; a `role="status"` says "writing" / "ready"; one Ask/Stop button keeps the focus. **Good**: a collection of real questions with rules, each asked several times, must-questions never fail, and a sign test tells progress from luck (20 questions find disasters only). Compare an LLM judge with people on the wrong answers.'
      ],
      code: { lang: 'js', tags: ['ai', 'latency', 'cost', 'a11y', 'evals'], src: "function AskGuide({ ask }) {\n  const [state, setState] = useState('idle'), [text, setText] = useState('');\n  const stop = useRef(null), running = state === 'running';\n  async function start(question) {\n    const mine = stop.current = new AbortController(), t0 = performance.now();\n    setState('running'); setText('');\n    try {\n      let first;\n      for await (const piece of ask(question, mine.signal)) {   // signal goes to the provider\n        if (mine.signal.aborted) return;\n        first ??= performance.now() - t0;                        // what people feel\n        setText(t => t + piece);\n      }\n      setState('done'); log({ first, total: performance.now() - t0 });\n    } catch { if (!mine.signal.aborted) setState('failed'); }\n  }\n  const say = { running: 'Writing an answer.', done: 'The answer is ready.', stopped: 'Stopped.', failed: 'That did not work.' };\n  return <>\n    <button onClick={() => running ? (stop.current.abort(), setState('stopped')) : start(q)}>\n      {running ? 'Stop' : 'Ask'}</button>          {/* one button: the focus stays */}\n    <p role=\"status\">{say[state]}</p>              {/* two sentences */}\n    <article>{text}</article>                      {/* no aria-live */}\n  </>;\n}" }
    }
  });
})();
