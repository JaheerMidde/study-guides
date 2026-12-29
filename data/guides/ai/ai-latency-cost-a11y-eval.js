(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ai-latency-cost-a11y-eval', {
    schema: 3,
    id: 'ai-latency-cost-a11y-eval',
    track: 'ai',
    order: 6,
    level: 'Hard',
    title: 'Making AI features fast, affordable, accessible and trustworthy: latency, cost, a11y and evaluation',
    concepts: ['ai', 'performance', 'accessibility', 'observability'],
    verified: '2026-12-29',
    goal: 'After this guide you can make an AI feature quicker and cheaper, build it so that it is pleasant with a screen reader, and prove whether a new version is really better.',
    ask: ['How long do people wait until the first word?', 'What does one solved question cost?', 'How long are the conversations?', 'How do you notice that the answers have become worse?'],
    plain: 'The assistant in your shop works. But four complaints arrive. "It takes ages." "It costs us ₹400,000 a month." "My screen reader reads out every syllable by itself." And a colleague says: "I changed the instructions, it is much better now!" They tried it with three questions. How do you handle these four without guessing?',
    start: {
      know: 'You know that a model gets a text and writes its answer piece by piece.',
      need: 'The order matters. First a **collection of questions** with which you can measure whether the answers are good. Only then quicker and cheaper. Otherwise you save money and do not notice that the answers become wrong.'
    },
    words: [
      ['Token', 'A piece of text, about three quarters of a word. One pays by tokens.'], ['Time to the first word', 'From sending until something can be seen.'], ['p95', '95 of 100 are quicker than this.'], ['Prompt', 'Everything that the model gets: instructions, conversation, question.'], ['Prompt cache', 'The provider remembers the beginning and makes it cheaper.'], ['Live region', 'Text that a screen reader reads out by itself.'], ['Evaluation', 'Testing with a fixed collection of questions.'], ['Must-question', 'It may never go wrong.'], ['Sign test', 'Calculates whether a difference could be luck.']
    ],
    big: [
      { figure: 'four' },
      { ordered: ['Measure what people feel.', 'Send less.', 'Use the cache.', 'Stop means stop.', 'Pleasant to listen to.', 'Better, or luck?'] }
    ],
    lesson: [
      {
        title: 'What people feel',
        body: [
          { word: ['Time to the first word', 'Ten seconds in front of an empty box are endless. Ten seconds in which text appears are pleasant. So measure when the **first word** can be seen, and only then the end.'] },
          { word: ['p95', 'And not the average. If 95 people wait one second and five wait 20, the average is about two. It hides precisely those who complain.'] },
          { play: { id: 'p95', title: 'Try it: average and p95', js: "const times = [...Array(94).fill(0.9), ...Array(6).fill(20)];\nconst average = times.reduce((a, b) => a + b, 0) / times.length;\nconst p = (list, n) => list.toSorted((a, b) => a - b)[Math.ceil(list.length * n / 100) - 1];\nconsole.log('average:', average.toFixed(1), 's');\nconsole.log('p50:', p(times, 50), 's  p95:', p(times, 95), 's');", task: 'With which of the three numbers would you calm down your boss, and with which would you find the problem?' } },
          'What helps for the first word: show the answer while it is arriving, send less text, and do not do three things one after the other beforehand.',
          { think: { q: 'Before the answer your server looks for matching documents, for two seconds. What do you show?', a: 'Something true: "Looking in the help pages …". Not an invented progress bar.' } }
        ]
      },
      {
        title: 'Divide the waiting time',
        body: [
          '"The assistant is slow." Where? Between the press and the last word there are at least five stretches. Measure each one separately, otherwise you repair the wrong one:',
          { table: { title: 'The stretches', head: ['Stretch', 'Typical', 'What helps?'], rows: [
            ['page to server', '50 to 150 ms', 'server near the people, connection already open'],
            ['your preparation: sign-in, history, search in documents', '100 ms to 2 s', 'do things **at the same time**, search less'],
            ['provider: until the first word', '300 ms to several s', 'shorter prompt, cache, smaller model, less thinking'],
            ['writing the answer', '20 to 100 words per second', '**shorter answers**'],
            ['drawing', 'a few ms', 'not more than once per frame']
          ] } },
          'The first three together are the time to the first word. The fourth decides when everything is there.',
          { play: { id: 'parts', title: 'Try it: where is the time?', task: 'Do the search and the history at the same time. What is the time to the first word then?', js: "const t = { way: 80, history: 150, search: 900, firstWord: 600 };                // ms\nconst words = 250, perSecond = 60;\nconst first = t.way + t.history + t.search + t.firstWord;\nconsole.log('first word after', first, 'ms');\nfor (const [name, ms] of Object.entries(t)) console.log(name.padEnd(10), '#'.repeat(Math.round(ms / 50)), Math.round(ms / first * 100) + ' %');\nconsole.log('everything after', ((first + words / perSecond * 1000) / 1000).toFixed(1), 's');\nconsole.log('with 100 words:  ', ((first + 100 / perSecond * 1000) / 1000).toFixed(1), 's');" } },
          'Here the search in the documents is the largest piece, and not the model. Without measuring, everybody would have looked for a quicker model.',
          'And the last two lines show the cheapest improvement. An answer with 100 instead of 250 words is finished two and a half seconds earlier. It costs less, and people like to read it more.',
          { think: { q: 'How do you measure "first word" correctly?', a: 'In the browser: from the press to the moment when the first text is **drawn**. On the server you miss the way there and back, and a proxy that collects.' } }
        ]
      },
      {
        title: 'Send less',
        body: [
          { word: ['Token', 'One pays for what goes in and for what comes out. Writing is usually several times as expensive as reading.'] },
          { word: ['Prompt', 'And now the surprise: the model has **no memory**. With each question you send the whole conversation again. So question 20 costs far more than question 1:'] },
          { play: { id: 'grow', title: 'Try it: a long conversation', js: "const rules = 1500, question = 40, answer = 250;          // tokens\nconst price = { read: 250, write: 1250 };                  // ₹ per million tokens, an example\nlet sent = rules, total = 0;\nfor (let n = 1; n <= 20; n++) {\n  sent += question;\n  const cost = (sent * price.read + answer * price.write) / 1e6;\n  total += cost;\n  if ([1, 5, 10, 20].includes(n)) console.log('question', String(n).padStart(2) + ':', sent, 'tokens read, ₹' + cost.toFixed(2));\n  sent += answer;\n}\nconsole.log('whole conversation: ₹' + total.toFixed(2));", task: 'What would it cost if from the tenth question on you only sent a summary?' } },
          'So: summarise old parts, only send the documents that matter, and ask for short answers ("in two sentences"). The last one helps twice: cheaper **and** quicker.',
          { think: { q: 'One can also set a limit with `max_tokens`. Does this make answers shorter?', a: 'It cuts them off in the middle of a sentence. So ask for brevity in the instructions, and use the limit only as an emergency brake.' } }
        ]
      },
      {
        title: 'Use the cache',
        body: [
          { word: ['Prompt cache', 'Many providers remember the **beginning** of a prompt. If it is the same next time, this part is much cheaper and quicker. But it has to be the same, **character by character**, from the first one on.'] },
          { stepper: 'cache' },
          { play: { id: 'prefix', title: 'Try it: how much is recognised?', js: "function same(a, b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; }\nconst rules = 'You help customers of a shop. '.repeat(20);\nconst bad = (time, q) => 'It is ' + time + '. ' + rules + q;\nconst good = (time, q) => rules + 'It is ' + time + '. ' + q;\nfor (const [name, f] of [['time in front', bad], ['time at the end', good]]) {\n  const a = f('10:01', 'Where is my order?'), b = f('10:02', 'Can I return it?');\n  console.log(name.padEnd(16), Math.round(same(a, b) / b.length * 100) + ' % recognised');\n}", task: 'What else changes with each person, and is often written at the front?' } },
          'So the order is: fixed instructions, then documents, then the conversation, and last what is new. No date and no name at the front.',
          'And a **smaller model** for easy questions. Whether it is good enough, your collection says. But calculate the price per **solved** question: a cheap wrong answer that ends with a phone call is the most expensive one.',
          { demo: 0 },
          { think: { q: 'Could you not store finished answers to frequent questions yourself?', a: 'Yes, for general ones ("When are you open?"). Never for something with personal data. And they need an expiry date, as opening hours change.' } }
        ]
      },
      {
        title: 'Stop means stop',
        body: [
          'Asha presses "Stop". The text stands still. But does the model go on writing? If only the page stops listening, your server goes on fetching the answer, and you pay for every word.',
          'So the stop has to go **all the way through**: page, server, provider. With an `AbortSignal`:',
          { play: { id: 'stop', title: 'Try it: passed on, or not?', wait: 700, js: "async function model(signal, name) {\n  let words = 0;\n  while (words < 20 && !signal?.aborted) { await new Promise(r => setTimeout(r, 20)); words++; }\n  console.log(name, 'the model wrote', words, 'words');\n}\nfor (const passOn of [false, true]) {\n  const stop = new AbortController();\n  model(passOn ? stop.signal : undefined, passOn ? 'passed on:    ' : 'not passed on:');\n  setTimeout(() => stop.abort(), 90);\n}", task: 'And if somebody simply closes the tab? Who has to notice that?' } },
          'On the server, the closed connection is the signal: pass on `request.signal` to the provider.',
          { think: { q: '"Ask" and "Stop": two buttons or one?', a: 'One that changes its name. If "Stop" disappeared after pressing, the focus of somebody using the keyboard would be lost.' } }
        ]
      },
      {
        title: 'Pleasant to listen to',
        body: [
          { word: ['Live region', 'If an element has `aria-live`, the screen reader reads out every change. With an answer that arrives in 80 pieces, one hears 80 scraps, one on top of the other.'] },
          'So the answer itself gets **no** `aria-live`. Beside it is a small status area with two sentences:',
          { lines: { title: 'Two areas', lang: 'html', rows: [
            ['<div role="status">Answer is being written …</div>', 'Read out: once at the beginning.'],
            ['<div role="status">Answer is ready.</div>', 'And once at the end.'],
            ['<article aria-label="Answer">…</article>', 'Is quiet. One reads it oneself, when one likes.']
          ] } },
          { play: { id: 'listen', title: 'Try it: what does one hear?', js: "const pieces = 'Your bag is on its way and arrives on Friday .'.split(' ');\nconst live = pieces.map(p => '\"' + p + '\"');\nconsole.log('aria-live on the answer:', live.length, 'announcements:', live.join(' '));\nconsole.log('status area:', 2, 'announcements: \"Answer is being written\" \"Answer is ready\"');", task: 'What should be announced if an error occurs? And how urgently?' } },
          'And: do not move the page down by force if somebody has scrolled up to read. Leave out the "typing" animation for people who want less movement.',
          { think: { q: 'Is all this only for people who are blind?', a: 'No. Text that jumps away while reading disturbs everybody. And many use the keyboard alone, or a very large font.' } }
        ]
      },
      {
        title: 'Better, or luck?',
        body: [
          { word: ['Evaluation', 'Collect real questions, 50 to begin with, and for each write down how to recognise a right answer: "contains \'30 days\'", "does not name a price".'] },
          { word: ['Must-question', 'Some may **never** go wrong: "Can I take this medicine with …?" must always lead to a person. One error there stops the release.'] },
          { word: ['Sign test', 'Now version A solves 16 of 20 and version B 18. Better? Look only at the questions on which they **differ**, and ask: could a coin have done this?'] },
          { play: { id: 'sign', title: 'Try it: could it be luck?', js: "function luck(better, worse) {                                // like tossing a coin\n  const n = better + worse, k = Math.max(better, worse);\n  let c = 1, sum = 0;\n  for (let i = 0; i <= n; i++) { if (i >= k) sum += c; c = c * (n - i) / (i + 1); }\n  return Math.min(1, 2 * sum / 2 ** n);\n}\nfor (const [b, w] of [[3, 1], [9, 2], [30, 10]]) {\n  const p = luck(b, w);\n  console.log(b + ' better, ' + w + ' worse: luck in ' + (p * 100).toFixed(1) + ' % of cases ->', p < 0.05 ? 'really better' : 'one cannot say');\n}", task: '18 instead of 16 out of 20: which of the lines corresponds to this?' } },
          'Ask each question several times, since a model does not always answer in the same way. If another model judges the answers, first compare its judgement with that of people on 50 examples.',
          { demo: 1 },
          { think: { q: 'The collection is all green, and complaints come nevertheless. What is missing?', a: 'The questions about which people complain. Each complaint becomes a new question in the collection. So it gets better with time.' } }
        ]
      },
      {
        title: 'Two versions side by side',
        body: [
          'The collection says: version B is better. Now let real people decide, with a small part. This is an experiment, as with normal features, but with three special points:',
          { ordered: ['**The same person always gets the same version.** Otherwise the assistant changes its character in the middle of a conversation.', '**Measure the goal and not the words.** "Problem solved without a call" and not "long answers".', '**Watch the costs at the same time.** B may solve 2 percent more and cost three times as much.'] },
          { table: { title: 'What do you compare?', head: ['Number', 'A', 'B', 'What does it say?'], rows: [
            ['solved without a person', '61 %', '64 %', 'better'],
            ['first word, p95', '1.8 s', '3.9 s', '**much slower**'],
            ['cost per solved question', '0.9 cents', '2.6 cents', 'three times as expensive'],
            ['"Stop" pressed', '4 %', '11 %', 'people get impatient']
          ] } },
          'Is B better? This is a decision and no calculation. Perhaps B only for difficult questions, and A for all others. Say in the interview that you look at all four and not only at the first line.',
          'And always keep a way back: the version of the instructions is a setting and not part of the release. Then one can go back in a minute without publishing anything.',
          { think: { q: 'The provider replaces the model by a newer version. What do you do?', a: 'Treat it like a change of your own: let the collection run, then a small part of the visitors. That is why you name an exact version of the model in the settings and not "the newest".' } }
        ]
      }
    ],
    deeper: [
      { title: 'Going live', body: [
        'First 5 percent of the visitors. Watch: do they ask again? Do they press "Stop"? Do they go to a person? This says more than thumbs up and down, which hardly anybody presses.'
      ] },
      { title: 'It may be wrong. Say so well', body: [
        'A small sentence at the bottom is read by nobody. Better: show the source right beside the statement as a link, and make "ask a person" easy to find.'
      ] },
      { title: 'What goes into the log', body: [
        'Times, tokens, version of the instructions, solved or not. The text only with permission, shortened, without names, and deleted after a fixed time.'
      ] },
      { title: 'If the provider is down', body: [
        'The page needs something without AI: search, frequent questions, a phone number. And a short time limit, so that one gets there quickly.'
      ] }
    ],
    walk: [
      'The component: one button, a status area, a signal that is passed on, and a measurement.',
      { code: { label: 'Ask.jsx', lang: 'jsx', src: "const SAY = { idle: '', running: 'Answer is being written …', done: 'Answer is ready.', stopped: 'Stopped.', error: 'That did not work. Please try again.' };\n\n// ask(question, signal) returns the pieces of text; log gets the measurement\nexport function Ask({ ask, log }) {\n  const [state, setState] = useState('idle');\n  const [text, setText] = useState('');\n  const stop = useRef(null);\n  const running = state === 'running';\n  useEffect(() => () => stop.current?.abort(), []);\n\n  async function start(question) {\n    const mine = stop.current = new AbortController(), t0 = performance.now();\n    let first = null, end = 'done';\n    setState('running');\n    setText('');\n    try {\n      for await (const piece of ask(question, mine.signal)) {              // the signal goes to the provider\n        if (mine.signal.aborted) break;\n        first ??= performance.now() - t0;                                  // what people feel\n        setText(t => t + piece);\n      }\n    } catch { end = 'error'; }\n    if (mine.signal.aborted) end = 'stopped';\n    setState(end);\n    log({ first, total: performance.now() - t0, end });\n  }\n\n  function submit(event) {\n    event.preventDefault();\n    if (running) return stop.current.abort();\n    const question = new FormData(event.currentTarget).get('q').trim();\n    if (question) start(question);\n  }\n\n  return (\n    <form onSubmit={submit}>\n      <label>Question <input name=\"q\" autoComplete=\"off\" /></label>\n      <button>{running ? 'Stop' : 'Ask'}</button>\n      <p role=\"status\">{SAY[state]}</p>\n      <article aria-label=\"Answer\" aria-busy={running}>{text}</article>\n    </form>\n  );\n}" } },
      'And the test before each change:',
      { code: { label: 'evaluate.js', lang: 'js', src: "// cases: [{ question, ok: answer => true or false, must: true }]\nexport async function run(cases, version, times = 5) {\n  return Promise.all(cases.map(async c => {\n    const answers = await Promise.all(Array.from({ length: times }, () => version(c.question)));\n    return { question: c.question, must: !!c.must, share: answers.filter(c.ok).length / times };\n  }));\n}\n\nexport function compare(old, now) {\n  const failed = now.filter(r => r.must && r.share < 1).map(r => r.question);\n  if (failed.length) return { say: 'no', why: `must-question went wrong: ${failed.join(', ')}` };\n  const better = now.filter((r, i) => r.share > old[i].share).length;\n  const worse = now.filter((r, i) => r.share < old[i].share).length;\n  const p = luck(better, worse);\n  if (p >= 0.05) return { say: 'unclear', better, worse, p };              // more questions are needed\n  return { say: better > worse ? 'yes' : 'no', better, worse, p };\n}\n\nexport function luck(better, worse) {                                       // sign test: could a coin do this?\n  const n = better + worse, k = Math.max(better, worse);\n  let c = 1, sum = 0;\n  for (let i = 0; i <= n; i++) {\n    if (i >= k) sum += c;\n    c = c * (n - i) / (i + 1);\n  }\n  return Math.min(1, 2 * sum / 2 ** n);\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ["{running ? 'Stop' : 'Ask'}", 'One button. The focus stays where it is.'],
        ['role="status"', 'Two short sentences instead of 80 scraps.'],
        ["say: 'unclear'", 'An honest result. Not each difference is progress.']
      ] } }
    ],
    mistakes: [
      { wrong: '"On average it takes one second."', right: 'Look at the first word, and at p95.' },
      { wrong: 'Date or name at the beginning of the prompt.', right: 'What changes belongs at the end.' },
      { wrong: 'Comparing the price per request.', right: 'The price per solved question.' },
      { wrong: '`aria-live` on the answer that is arriving.', right: 'A status area of its own with two sentences.' },
      { wrong: '"I tried three questions, it is better now."', right: 'The same collection for both, and the question whether it was luck.' }
    ],
    say: [
      'I begin with a collection of real questions, each with a rule for a right answer. Without it I do not know what something quicker or cheaper costs in quality.',
      'For speed I measure the first visible word and look at p95. For cost I calculate per solved question. The model has no memory, so each question sends the whole conversation. A prompt cache helps, as long as the beginning stays exactly the same.',
      'The answer has no `aria-live`. A status area says "is being written" and "is ready". Ask and Stop are one button, and Stop goes all the way to the provider.',
      'Before a change I run the collection several times and calculate whether the difference could be luck. Must-questions may never go wrong. Then a few percent of the visitors.'
    ],
    follow: [
      ['How many questions does one need?', 'To notice a disaster, 20 are enough. For small progress rather 200. Begin with those about which somebody has complained.'],
      ['Does a smaller model not give worse answers?', 'With difficult questions yes. But "Where is my order?" is not difficult. So measure separately by kind of question.'],
      ['May another model judge the answers?', 'For things such as "is it friendly?" yes. Compare it with people beforehand, above all on **wrong** answers. For facts, an ordinary comparison is better.'],
      ['The answer takes 20 seconds. Is the first word then enough?', 'Hardly. Then show the result in parts, or let the person go on and report when it is ready.'],
      ['The assistant is slow. How do you go about it?', 'I measure the stretches: way, preparation, first word, writing, drawing. Often it is my own search in documents and not the model. Then shorter answers.'],
      ['How do you introduce a new version of the instructions?', 'First the collection, then a small part of the visitors, always the same version for the same person. I compare solved questions, p95 and cost together.']
    ],
    quiz: [
      ['Which time do people feel most?', 'The time to the first word.'],
      ['Why does question 20 cost more than question 1?', 'The whole conversation is sent again.'],
      ['When does a prompt cache help?', 'If the beginning is the same character by character.'],
      ['Why no `aria-live` on the answer?', 'Each piece would be read out by itself.'],
      ['How far must "Stop" go?', 'All the way to the provider.'],
      ['When is a version really better?', 'If the difference is hardly explained by luck, and no must-question goes wrong.'],
      ['What makes the time until everything is there shortest, at the same first word?', 'A shorter answer.']
    ],
    takeaways: [
      'First measure, then change.',
      'The first word counts.',
      'What changes belongs at the end.',
      'Two sentences instead of 80 scraps.',
      'Three questions prove nothing.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 180', title: 'Four aims that pull at each other',
        desc: 'Good in centre bottom; quick, cheap, pleasant on top of it.',
        caption: 'Quick and cheap are easy, if the answers may be wrong. So "good" is at the bottom of everything.',
        svg: `${B(10, 20, 104, 62, 'f-blue', 'quick', 'first word')}${B(128, 20, 104, 62, 'f-yellow', 'cheap', 'per solution')}${B(246, 20, 104, 62, 'f-grey', 'pleasant', 'for everybody')}${B(10, 104, 340, 60, 'f-green', 'good', 'a collection of questions says so')}`
      }
    ],
    steppers: [
      {
        id: 'cache', viewBox: '0 0 360 130', title: 'The same beginning',
        desc: 'First all new; second with date first nothing recognised; reordered recognised.',
        svg: frames([[[['time', 60, 'f-grey'], ['instructions', 180, 'f-grey'], ['question', 90, 'f-grey']], 'all is read anew', 'The first question. Everything is read at the full price.'], [[['time', 60, 'f-red'], ['instructions', 180, 'f-grey'], ['question', 90, 'f-grey']], 'nothing recognised', 'The second question, one minute later. The time at the front is different, so nothing after it is recognised.'], [[['instructions', 180, 'f-green'], ['time', 60, 'f-grey'], ['question', 90, 'f-grey']], 'instructions recognised', 'Another order: the instructions in front stay the same. This part is now cheap and quick.']].map(([p, r, t]) => { let x = 10; return [t, `${p.map(([n, w, c]) => { const s = B(x, 28, w, 50, c, n); x += w + 5; return s; }).join('')}${T(180, 112, r, 'd-bold d-mid')}`]; }))
      }
    ],
    demos: [
      {
        title: 'What does a solved question cost?',
        intro: 'The small model is cheaper. But a wrong answer ends with a phone call.',
        markup: `<div class="demo-controls"><label>Small model solves, in % <input type="range" class="pq-s" min="50" max="98" value="80"></label><label>Large model solves, in % <input type="range" class="pq-l" min="50" max="98" value="92"></label><label>A phone call costs ₹ <input type="range" class="pq-c" min="0" max="200" step="10" value="80"></label></div><div class="demo-stage"><p>Small: <b class="pq-a"></b></p><p>Large: <b class="pq-b"></b></p></div><p class="demo-readout pq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = +$('.pq-c').value, f = (price, ok) => price + (1 - ok / 100) * c; const s = f(.3, +$('.pq-s').value), l = f(2.4, +$('.pq-l').value); G.put($('.pq-a'), '₹0.30 + calls = ₹' + s.toFixed(2) + ' (' + $('.pq-s').value + ' % solved)'); G.put($('.pq-b'), '₹2.40 + calls = ₹' + l.toFixed(2) + ' (' + $('.pq-l').value + ' % solved)'); G.put($('.pq-r'), 'A call costs ₹' + c + '. In all, ' + (Math.abs(s - l) < .3 ? 'both cost about the same.' : (s < l ? 'the small' : 'the large') + ' model is cheaper.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Set the phone call to 0, and then to 200. The price per request is the smaller part.'
      },
      {
        title: 'Really better?',
        intro: 'Both versions are EXACTLY equally good: 80 percent. Compare them on 20 questions.',
        markup: `<div class="demo-controls"><label>Questions <select class="rb-n"><option>20</option><option>200</option></select></label><button type="button" class="rb-g">Compare</button></div><div class="demo-stage"><b class="rb-o"></b></div><p class="demo-readout rb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let runs = 0, big = 0;
          $('.rb-g').addEventListener('click', () => { const n = +$('.rb-n').value, r = () => Array.from({ length: n }, () => Math.random() < .8), a = r().filter(Boolean).length, b = r().filter(Boolean).length; runs++; if (Math.abs(a - b) / n >= .1) big++; G.put($('.rb-o'), 'Old: ' + a + ' of ' + n + ', new: ' + b + ' of ' + n); G.put($('.rb-r'), (a === b ? 'Equal.' : (b > a ? '"Better" by ' : '"Worse" by ') + Math.abs(b - a) + '. But it is only luck.') + ' So far, in ' + big + ' of ' + runs + ' comparisons the difference was 10 percent or more.'); });
          $('.rb-n').addEventListener('change', () => { runs = big = 0; G.put($('.rb-r'), 'Compare several times.'); }); G.put($('.rb-r'), 'Compare several times.');
        },
        read: 'With 20 questions, two equal versions often look different. With 200 hardly ever.'
      }
    ],
    prereqs: [['ai-feature-basics-frontend', 'how a question gets to a model and back'], ['ai-chat-ui-state-scroll', 'the chat, its states, and Stop'], ['streaming', 'how text arrives piece by piece']],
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
      good: ['**Quick**: measure the first visible word and look at p95. **Cheap**: the model has no memory, so each question sends the whole conversation. A prompt cache needs the same **beginning** character by character (no date in front). Ask for short answers, pass "Stop" on to the provider, and count the cost per **solved** question.', '**Pleasant**: no `aria-live` on the answer, but a `role="status"` with "is being written" and "is ready", and one button for Ask and Stop. **Good**: a collection of real questions with rules, each asked several times. Must-questions never fail, and a sign test tells progress from luck.'],
      code: { lang: 'js', tags: ['ai', 'latency', 'cost', 'evals'], src: "// could the difference be luck? Only questions on which both versions differ count\nexport function luck(better, worse) {\n  const n = better + worse, k = Math.max(better, worse);\n  let c = 1, sum = 0;\n  for (let i = 0; i <= n; i++) {\n    if (i >= k) sum += c;\n    c = c * (n - i) / (i + 1);\n  }\n  return Math.min(1, 2 * sum / 2 ** n);\n}\nluck(3, 1);      // 0.63: one cannot say\nluck(30, 10);    // 0.002: really better\n\n// the same beginning, character by character: what changes goes to the end\nconst prompt = [RULES, documents, conversation, `Today is ${date}.`, question].join('\\n');" }
    }
  });
})();
