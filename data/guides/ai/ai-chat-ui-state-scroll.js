(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ai-chat-ui-state-scroll', {
    schema: 3,
    id: 'ai-chat-ui-state-scroll',
    track: 'ai',
    order: 3,
    level: 'Medium',
    title: 'Building a chat interface: message state, stop, retry, regenerate and scrolling',
    concepts: ['ai', 'state', 'ux', 'react'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a chat with an AI: storing the conversation, stop and try again, scrolling properly, and the keyboard.',
    ask: ['How do you **store** the conversation?', 'Someone presses Stop and at once "Try again". How do you make sure that **late words** of the first answer do not land in the second?', 'What does "**another answer**" do with the question?', 'When does the page **scroll** by itself, and when never?'],
    plain: 'You know chats with an AI: a field at the bottom, question and answer above. It looks simple. What do you have to think of so that nothing gets mixed up and nothing jumps?',
    start: {
      know: 'You know React with a reducer, and that an answer arrives in pieces (streaming). You know a chat between people. New here is a partner that answers in pieces, and can be stopped or asked again.',
      need: 'Most difficulties disappear if the data has the right shape. So we start with this question: what does a conversation look like as an object?'
    },
    words: [
      ['Turn', 'One question with all its answers.'], ['Status', 'What an answer is doing: waiting, writing, done, stopped, failed.'], ['Reducer', 'A function: old state + action = new state.'], ['Race', 'Two things run at the same time, and the order is not certain.'], ['Follow', 'The page scrolls along while text is being added.'], ['Input method', 'A program for typing Japanese, Chinese or Hindi. In it, Enter chooses a word.'], ['memo', 'A component is only rendered again if its props have changed.'], ['Live region', 'Text that is read out when it changes.'],
      ['Citation', 'A small number in the answer that leads to the source.'],
      ['Feedback', 'What the person thinks of the answer: thumb up or down.']
    ],
    big: [
      { figure: 'shape' },
      { ordered: ['Store turns, not single messages.', 'Give each answer an id and one status.', 'Add answers, never questions.', 'Scroll along only if the person is at the bottom.', 'Respect the keyboard and the screen reader.'] }
    ],
    lesson: [
      {
        title: 'The shape of the conversation',
        body: [
          'The obvious thing is a flat list: question, answer, question, answer. But what do you do with "Another answer"? Then there are two answers to one question, and in a flat list you can no longer see what belongs together.',
          { word: ['Turn', 'So store **turns**: a question, and a list of its answers.'] },
          { lines: { title: 'a conversation', lang: 'js', rows: [
            ['[', 'The conversation is a list. Each entry is one turn: a question with its answers.'],
            ['  {', ''],
            ['    id: \'t1\',', 'Every turn needs an id. React uses it as the `key`.'],
            ['    question: \'What is a closure?\',', 'What the user typed.'],
            ['    answers: [', 'There can be several answers, because the user may press "Try again".'],
            ['      { id: \'a1\', text: \'A function that …\', status: \'done\' },', 'The first answer. `done` means that it is complete.'],
            ['      { id: \'a2\', text: \'Imagine …\', status: \'writing\' },', 'The second answer. `writing` means that text is still arriving.'],
            ['    ],', ''],
            ['    shown: 1,', 'The position of the visible answer. Counting starts at 0, so 1 is the second one.'],
            ['  },', ''],
            [']', '']
          ] } },
          { think: { q: 'The model needs the conversation so far. What do you send?', a: 'For each turn the question and only the **shown** answer. The hidden one would confuse it.' } }
        ]
      },
      {
        title: 'One status per answer',
        body: [
          { word: ['Status', 'Exactly one word: `waiting`, `writing`, `done`, `stopped`, `failed`.'] },
          'Three switches `isLoading`, `isStopped` and `hasError` would allow eight combinations. What would "is loading and is stopped" mean? With one word such a thing cannot arise.',
          { stepper: 'status' },
          { table: { title: 'What does the page show?', head: ['Status', 'Display', 'Buttons'], rows: [['`waiting`', 'three dots', 'Stop'], ['`writing`', 'the text so far', 'Stop'], ['`done`', 'the text', 'Copy, Another answer'], ['`stopped`', 'the text, "Stopped"', 'Try again'], ['`failed`', 'the text, "That did not work"', 'Try again']] } },
          { think: { q: 'Is an answer with status `failed` allowed to have text?', a: 'Yes. If it broke off in the middle, the text stays. Half an answer is better than none.' } }
        ]
      },
      {
        title: 'Late words',
        body: [
          { word: ['Race', 'Stop, and at once "Try again". The first answer still has words on the way. If the code says "add to the **last** answer", they land in the new one.'] },
          { word: ['Reducer', 'The solution: each word carries the **id of its answer**. And an answer that is closed no longer changes.'] },
          { play: { id: 'late', title: 'Try it: late words fall into nothing', js: "const isOpen = a => a.status === 'waiting' || a.status === 'writing';\n\nfunction reducer(answers, action) {\n  switch (action.type) {\n    case 'start': return [...answers, { id: action.id, text: '', status: 'waiting' }];\n    case 'text':  return answers.map(a => a.id === action.id && isOpen(a)\n      ? { ...a, text: a.text + action.add, status: 'writing' } : a);\n    case 'close': return answers.map(a => a.id === action.id && isOpen(a)\n      ? { ...a, status: action.status } : a);\n  }\n}\n\nconst actions = [\n  { type: 'start', id: 'a1' },\n  { type: 'text', id: 'a1', add: 'The first' },\n  { type: 'close', id: 'a1', status: 'stopped' },\n  { type: 'start', id: 'a2' },\n  { type: 'text', id: 'a1', add: ' LATE WORDS' },     // they were still on their way\n  { type: 'text', id: 'a2', add: 'The second' },\n  { type: 'close', id: 'a2', status: 'done' },\n];\nconsole.log(actions.reduce(reducer, []));", task: 'Remove `&& isOpen(a)` at `text`. Where do the late words land now?' } },
          { think: { q: 'We have already called `abort()`. Why are there still late words?', a: 'They may already have been received and wait to be processed. `abort()` does not undo that.' } }
        ]
      },
      {
        title: 'Try again, another answer',
        body: [
          'Both buttons do the same: they **add an answer** to the last turn. The question stays untouched.',
          'If you sent the question once more as a new message, it would be there twice, for the person and for the model.',
          { demo: 0 },
          'With two answers you show "2 of 2" and arrows for switching. That is only `shown`, nothing has to be loaded.',
          { think: { q: 'The person changes an earlier question. What happens to what comes after it?', a: 'It no longer fits. The simplest way: cut the conversation off there. More convenient: keep the old branch, so that you can go back.' } }
        ]
      },
      {
        title: 'Where does it say so? Sources',
        body: [
          '"You may send it back within 30 days." Is this true? An answer without a source must be believed. With a source you can check it with one click.',
          { word: ['Citation', 'A number in the text, `[1]`, that belongs to a statement. The source goes below or beside it.'] },
          'How does the number get into the text? Not by the model inventing addresses. It would sometimes invent some. Instead your server gives it the documents **with numbers**, and the model only writes the number:',
          { lines: { title: 'three steps', lang: 'text', rows: [
            ['Document 1: Returns. "Goods may be sent back within 30 days."', '1. The server puts found documents with numbers into the prompt.'],
            ['Answer of the model: "You have 30 days [1]."', '2. The model writes only the number.'],
            ['sources: [{ n: 1, title: "Returns", url: "/help/returns" }]', '3. The server sends the list along. Title and address come from **you**.']
          ] } },
          { play: { id: 'cite', title: 'Try it: make links out of numbers', task: 'Add `[7]` to the text. What should happen with a number without a source?', js: "const sources = new Map([[1, { title: 'Returns', url: '/help/returns' }], [2, { title: 'Shipping', url: '/help/shipping' }]]);\nfunction parts(text) {\n  return text.split(/(\\[\\d+\\])/).filter(Boolean).map(piece => {\n    const n = Number(piece.match(/^\\[(\\d+)\\]$/)?.[1]);\n    if (!n) return { text: piece };\n    const source = sources.get(n);\n    return source ? { link: n, ...source } : { text: '' };        // unknown number: leave it out\n  });\n}\nconsole.log(parts('You have 30 days [1]. Sending is free [2].'));" } },
          'In the page the number becomes a small link with a useful name: `<a href="…" aria-label="Source 1: Returns">1</a>`. A screen reader otherwise only says "link, 1".',
          'While the answer is arriving, `[1` may be at the end for a moment. Hold it back until the bracket is closed.',
          'And be honest: a source only shows where it **could** come from. Whether the document really says this, a person has to look. So make it easy: open the document at the right place, with the sentence marked.',
          { think: { q: 'The model answers without any source. What do you show?', a: '"I have found nothing about this in our help pages", or mark the answer clearly as general knowledge. Never add a source afterwards that was not used.' } }
        ]
      },
      {
        title: 'Was this helpful? Feedback',
        body: [
          'Two small thumbs below each answer. They cost little and are useful, if you know what they are for.',
          { word: ['Feedback', 'One press, and it is stored **together with everything that led to the answer**: question, answer, version of the instructions, documents used. A thumb without this is worthless.'] },
          { lines: { title: 'one report', lang: 'json', rows: [
            ['{ "answer": "a2", "turn": "t1",', 'Which answer was it? With two answers to one question this is important.'],
            ['  "value": "down",', 'Up or down.'],
            ['  "reason": "wrong",', 'Only asked after "down": wrong, unhelpful, too long, something else.'],
            ['  "promptVersion": "2027-03-01", "documents": [1] }', 'The server adds this. The page does not have to know it.']
          ] } },
          'Rules that make the difference:',
          { ordered: ['**Do not make people wait.** Colour the thumb at once, send it in the background.', 'It can be **taken back**: a second press removes it.', 'Ask for the reason only after "down", with three or four buttons and an **optional** text field.', 'The buttons have names: "Helpful", "Not helpful", with `aria-pressed`.', 'Say what is stored, if the conversation goes along with it.'] },
          { callout: { kind: 'warn', title: 'Few people press', paras: ['Usually about one in a hundred. And mostly those who are annoyed. So the share of thumbs down does not say how good the answers are. It is good for **finding** bad examples.'] } },
          'What do you do with it? Each week someone reads twenty of them. Typical ones go into the collection of test questions. So the same mistake does not come back. More honest than thumbs is what people **do**: do they copy the answer? Do they ask the same thing again? Do they call after all?',
          { think: { q: 'May you use the feedback to train a model?', a: 'Only if people know it and have agreed, depending on the country. And first remove everything private. For looking at bad examples the same care applies.' } }
        ]
      },
      {
        title: 'Scroll along, but do not pull',
        body: [
          { word: ['Follow', 'While an answer grows, the page should stay at the bottom. But as soon as someone scrolls **up** to read, it must stop at once.'] },
          { lines: { title: 'useFollow.js', lang: 'jsx', rows: [
            ['function useFollow(content) {', 'A custom hook. It gets the content, so that it notices when the text grows.'],
            ['  const box = useRef(null);', 'A ref to the box that scrolls. We need the real element to read its measurements.'],
            ['  const [follows, setFollows] = useState(true);', '`true` as long as the user is at the bottom.'],
            ['  useLayoutEffect(() => {', 'This effect runs after the page was changed, but **before** it is painted. So nothing jumps visibly.'],
            ['    if (follows) box.current.scrollTop = box.current.scrollHeight;', '`scrollHeight` is the full height of the content. Setting `scrollTop` to it goes to the very bottom.'],
            ['  }, [content, follows]);', 'Run again when new text arrives or when following is switched on.'],
            ['  function onScroll() {', 'Called whenever the box is scrolled, by the user or by our own code.'],
            ['    const { scrollTop, clientHeight, scrollHeight } = box.current;', '`scrollTop` is how far we have scrolled, and `clientHeight` is the visible height.'],
            ['    setFollows(scrollHeight - scrollTop - clientHeight < 40);', 'This is the distance to the bottom. Below 40 pixels we count it as "at the bottom".'],
            ['  }', ''],
            ['  return { box, onScroll, follows, resume: () => setFollows(true) };', 'The component gets the ref, the handler, the state, and a function for the button "To the newest".'],
            ['}', '']
          ] } },
          'If `follows` is off, a button "To the newest" appears.',
          { demo: 1 },
          { think: { q: 'Why 40 and not exactly 0?', a: 'Positions can have decimal places. And anyone who is almost at the bottom wants to be at the bottom.' } }
        ]
      },
      {
        title: 'Keyboard, speed, screen reader',
        body: [
          { word: ['Input method', 'Enter sends, Shift+Enter makes a new line. But with Japanese or Chinese, Enter also **chooses a word**. Then nothing may be sent:'] },
          { code: { label: 'in the text field', lang: 'jsx', src: "function onKeyDown(event) {\n  if (event.key !== 'Enter' || event.shiftKey) return;\n  if (event.nativeEvent.isComposing || event.keyCode === 229) return;   // a word is being chosen\n  event.preventDefault();\n  send();\n}" } },
          { word: ['memo', 'With each new word React would render all old messages as well. `memo` around a turn prevents that: only the growing one is drawn.'] },
          { word: ['Live region', 'The growing text must **not** be a live region, otherwise a screen reader stammers. One line with `role="status"` is enough: "Answer is being written", "Answer complete".'] },
          { list: ['After sending, the focus stays in the field.', 'While an answer is running, you can go on typing, but not send.', 'If sending fails, the text is still there.'] },
          { think: { q: 'Why is `memo` effective here?', a: 'The reducer creates a new object only for the turn that changes. All others are the same object as before, so `memo` skips them.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Loading older messages', body: [
        'If they are inserted above, everything jumps down. Remember `scrollHeight` before and add the difference to `scrollTop` afterwards. Some browsers do this by themselves (`overflow-anchor`), but do not rely on it.'
      ] },
      { title: 'Showing Markdown', body: [
        'Answers contain lists and code. Use a library that creates React elements, not HTML with `innerHTML`. The text comes from a model and is not trustworthy.'
      ] },
      { title: 'A second question while one is running', body: [
        'Options: wait in the field, queue it visibly, or stop the running answer. Never start two answers in one conversation, because the second would not know the first.'
      ] },
      { title: 'After reloading', body: [
        'Keep the conversation on the server. An answer that was still being written then gets the status `stopped`, with everything that was there.'
      ] }
    ],
    walk: [
      'The complete reducer for turns, and a small chat around it:',
      { code: { label: 'Chat.jsx', lang: 'jsx', src: "const isOpen = a => a.status === 'waiting' || a.status === 'writing';\nconst newAnswer = id => ({ id, text: '', status: 'waiting' });\n\nfunction changeAnswer(turns, id, change) {\n  return turns.map(turn => turn.answers.some(a => a.id === id && isOpen(a))\n    ? { ...turn, answers: turn.answers.map(a => a.id === id ? { ...a, ...change(a) } : a) }\n    : turn);                                                  // the same object: memo skips it\n}\n\nfunction reducer(turns, action) {\n  switch (action.type) {\n    case 'ask':\n      return [...turns, { id: action.id, question: action.question, answers: [newAnswer(action.id)], shown: 0 }];\n    case 'again':\n      return turns.map((turn, i) => i < turns.length - 1 ? turn\n        : { ...turn, answers: [...turn.answers, newAnswer(action.id)], shown: turn.answers.length });\n    case 'text':\n      return changeAnswer(turns, action.id, a => ({ text: a.text + action.add, status: 'writing' }));\n    case 'close':\n      return changeAnswer(turns, action.id, () => ({ status: action.status }));\n  }\n}\n\nconst Turn = memo(function Turn({ turn }) {\n  const answer = turn.answers[turn.shown];\n  return (\n    <article>\n      <h3>{turn.question}</h3>\n      <p>{answer.text || (isOpen(answer) ? '…' : '')}</p>\n      {answer.status === 'stopped' && <p>Stopped</p>}\n      {answer.status === 'failed' && <p>That did not work</p>}\n    </article>\n  );\n});\n\nfunction Chat({ ask }) {\n  const [turns, dispatch] = useReducer(reducer, []);\n  const [draft, setDraft] = useState('');\n  const running = useRef(null);\n  const last = turns.at(-1);\n  const busy = Boolean(last && last.answers.some(isOpen));\n\n  async function run(id, question) {\n    const controller = running.current = new AbortController();\n    try {\n      await ask(question, { signal: controller.signal, onText: add => dispatch({ type: 'text', id, add }) });\n      dispatch({ type: 'close', id, status: 'done' });\n    } catch {\n      dispatch({ type: 'close', id, status: controller.signal.aborted ? 'stopped' : 'failed' });\n    }\n  }\n\n  function send(event) {\n    event.preventDefault();\n    if (busy || !draft.trim()) return;\n    const id = crypto.randomUUID();\n    dispatch({ type: 'ask', id, question: draft.trim() });\n    setDraft('');\n    run(id, draft.trim());\n  }\n\n  function again() {\n    const id = crypto.randomUUID();\n    dispatch({ type: 'again', id });\n    run(id, last.question);\n  }\n\n  return (\n    <section aria-label=\"Chat\">\n      {turns.map(turn => <Turn key={turn.id} turn={turn} />)}\n      <p role=\"status\">{busy ? 'Answer is being written' : last ? 'Answer complete' : ''}</p>\n      <form onSubmit={send}>\n        <label>Your question <input value={draft} onChange={e => setDraft(e.target.value)} /></label>\n        {busy\n          ? <button type=\"button\" onClick={() => running.current.abort()}>Stop</button>\n          : <button>Send</button>}\n        {last && !busy && <button type=\"button\" onClick={again}>Another answer</button>}\n      </form>\n    </section>\n  );\n}", notes: [
        '**`changeAnswer`** changes only an open answer with the right id. Everything else stays the same object.',
        '**`ask`** is handed in: a function that reads the stream and calls `onText`. So the chat can be tested without a network.',
        '**`catch`** distinguishes: stopped by the person, or really failed.'
      ] } },
      'For a real project add: `useFollow` from step 5, the keyboard from step 6 with a `<textarea>`, and the arrows for switching between answers.'
    ],
    mistakes: [
      { wrong: 'A flat list of messages.', right: 'Turns: a question with its answers.' },
      { wrong: 'Adding new words to the last answer.', right: 'To the one with the right id, and only if it is still open.' },
      { wrong: '`isLoading`, `isStopped` and `hasError` side by side.', right: 'One status with one word.' },
      { wrong: '`scrollIntoView()` with each word.', right: 'Only if the person is at the bottom.' },
      { wrong: '`if (event.key === \'Enter\') send()`', right: 'Not while a word is being chosen (`isComposing`).' },
      { wrong: 'Letting the model write the addresses of sources.', right: 'It invents some. Give it numbered documents, and let your server make the link.' }
    ],
    say: [
      'I store turns, not messages: a question with all its answers. "Try again" and "Another answer" only add an answer, so a question never appears twice.',
      'Each answer has an id and exactly one status. New words carry the id, and a closed answer no longer changes. So late words after Stop do no harm.',
      'The page scrolls along until someone scrolls up, then a button appears. Enter sends, except while a word is being chosen. Finished turns are not drawn again, and a small status line speaks for screen readers.'
    ],
    follow: [
      ['Would you use a library?', 'Gladly, for example the AI SDK. But I check how it behaves with stop and try again, with input methods and with scrolling.'],
      ['How do you test scrolling?', 'The calculation "is at the bottom" as a pure function, the rest in a real browser, because jsdom has no layout.'],
      ['The answer also contains tables and pictures. What changes?', 'An answer then has a list of parts instead of one text, each with its own kind. Turns, ids and status stay the same.'],
      ['The conversation has 200 turns. What happens?', 'Draw only the visible ones, or use `content-visibility: auto`. And do not send everything to the model, but the last part and a summary.'],
      ['How do you show sources?', 'The server gives the model numbered documents. The model writes only `[1]`, and the server sends title and address along. Unknown numbers are left out.'],
      ['What do you store with a thumb down?', 'The answer with its question, the version of the instructions and the documents used. Otherwise nobody can find out why it was bad.']
    ],
    quiz: [
      ['What is a turn?', 'A question with all its answers.'],
      ['How many statuses does an answer have at a time?', 'Exactly one.'],
      ['How do you prevent late words in the wrong answer?', 'With the id, and because closed answers no longer change.'],
      ['What does "Another answer" add?', 'An answer, no question.'],
      ['When does the page stop scrolling along?', 'As soon as the person scrolls up.'],
      ['When does Enter not send?', 'With Shift, and while a word is being chosen.'],
      ['Does a small number of thumbs down mean that the answers are good?', 'No. Hardly anybody presses. It is only good for finding examples.']
    ],
    takeaways: [
      'Turns instead of messages.',
      'One id, one status.',
      'Closed stays closed.',
      'Follow, but never pull.',
      'Think of other languages with Enter.'
    ],
    figures: [
      {
        id: 'shape', viewBox: '0 0 360 180', title: 'One turn',
        desc: 'A question with two answers. The first was stopped, the second is shown and being written.',
        caption: 'The question is there once, the answers are attached to it.',
        svg: `${B(8, 60, 120, 56, 'f-blue', 'Question', 'once')}${A('M128 76 L176 44')}${A('M128 100 L176 134')}${B(180, 14, 172, 56, 'f-grey', 'Answer 1', 'stopped')}${B(180, 108, 172, 56, 'f-green', 'Answer 2', 'writing, shown')}`
      }
    ],
    steppers: [
      {
        id: 'status', viewBox: '0 0 360 160', title: 'The way of an answer',
        desc: 'From waiting to writing. From there to done, stopped or failed. From there no further.',
        svg: frames([[0, 'The question has been sent. Nothing has come yet.'], [1, 'The first word is there. From now on text is added.'], [2, 'The end has been reached. The answer is closed forever.'], [3, 'Or the person pressed Stop. Closed as well, the text stays.'], [4, 'Or something failed. Closed too, with "Try again".']].map(([k, t]) => [t, `${B(6, 56, 88, 44, k === 0 ? 'f-yellow' : 'f-grey', 'waiting')}${A('M94 78 H116')}${B(120, 56, 88, 44, k === 1 ? 'f-yellow' : 'f-grey', 'writing')}${A('M208 66 L250 34')}${A('M208 78 H250')}${A('M208 90 L250 122')}${B(254, 8, 98, 40, k === 2 ? 'f-green' : 'f-grey', 'done')}${B(254, 58, 98, 40, k === 3 ? 'f-yellow' : 'f-grey', 'stopped')}${B(254, 108, 98, 40, k === 4 ? 'f-red' : 'f-grey', 'failed')}`]))
      }
    ],
    demos: [
      {
        title: 'Ask, stop, ask again',
        intro: 'Start an answer, stop it, and press "Another answer".',
        markup: `<div class="demo-controls"><button type="button" class="ch-a">Ask</button><button type="button" class="ch-s">Stop</button><button type="button" class="ch-g">Another answer</button></div><div class="demo-stage"><p><b>What is a closure?</b> <span class="ch-n"></span></p><p class="ch-t"></p></div><p class="demo-readout ch-r" aria-live="polite"></p>`,
        css: '.ch-t{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s); const W = ['A closure is a function that remembers the variables of the place where it was created', 'When a function uses a value from outside, it keeps access to it, even much later']; let l = [], tm = null;
          function draw(t) { const a = l.at(-1); $('.ch-n').textContent = a ? '(' + l.length + ' of ' + l.length + ')' : ''; $('.ch-t').textContent = a ? a.text || '…' : ''; $('.ch-a').disabled = l.length > 0; $('.ch-s').disabled = !a || a.status !== 'writing'; $('.ch-g').disabled = !a || a.status === 'writing'; if (t) G.put($('.ch-r'), t); }
          function run() { const a = { text: '', status: 'writing' }, w = W[l.length % 2].split(' '); let n = 0; l.push(a); draw('Answer ' + l.length + ' is being written.'); clearInterval(tm); tm = setInterval(() => { a.text = w.slice(0, ++n).join(' '); if (n === w.length) { clearInterval(tm); a.status = 'done'; draw('Answer complete.'); } else draw(); }, 180); }
          $('.ch-a').addEventListener('click', run); $('.ch-g').addEventListener('click', run); $('.ch-s').addEventListener('click', () => { clearInterval(tm); l.at(-1).status = 'stopped'; draw('Stopped. The text stays.'); }); draw('Press "Ask".');
        },
        read: 'The question is always there only once. The answers are counted.'
      },
      {
        title: 'Follow or stay',
        intro: 'Text is added at the bottom. Scroll up in the box while it is running.',
        markup: `<div class="demo-controls"><button type="button" class="fo-b">Start</button><button type="button" class="fo-d" hidden>To the newest</button></div><div class="demo-stage"><div class="fo-x" tabindex="0" role="region" aria-label="Text"></div></div><p class="demo-readout fo-r" aria-live="polite"></p>`,
        css: '.fo-x{height:130px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px}.fo-x p{margin:0 0 6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), x = $('.fo-x'); let n = 0, tm = null, f = true;
          function add() { const p = document.createElement('p'); p.textContent = 'Line ' + ++n + ' of the answer'; x.append(p); if (f) x.scrollTop = x.scrollHeight; }
          function set(v) { if (v === f) return; f = v; $('.fo-d').hidden = f; G.put($('.fo-r'), f ? 'You are at the bottom: the page follows.' : 'You are reading further up: the page stays where it is.'); }
          x.addEventListener('scroll', () => set(x.scrollHeight - x.scrollTop - x.clientHeight < 40)); $('.fo-d').addEventListener('click', () => { x.scrollTop = x.scrollHeight; set(true); });
          $('.fo-b').addEventListener('click', () => { clearInterval(tm); let k = 0; tm = setInterval(() => { add(); if (++k === 40) clearInterval(tm); }, 400); }); for (let i = 0; i < 4; i++) add(); G.put($('.fo-r'), 'Press Start, then scroll up.');
        },
        read: 'Anyone who reads must not be pulled away. That is the most important rule for scrolling.'
      }
    ],
    prereqs: [['streaming', 'how the words arrive, and how Stop reaches the model'], ['react-basics', 'components, state and effects'], ['state-store-design', 'one place for the state, and actions that change it']],
    related: ['streaming', 'rendering-model-output-safely', 'ai-feature-basics-frontend', 'state-store-design', 'structured-output-tool-calls-gen-ui', 'design-chat-app', 'chat-ui-autoscroll-optimistic'],
    staff: [
      'Let the server hold the conversation, and the browser make the ids.',
      'Accept one open answer per conversation.',
      'Show where the memory of the model begins.',
      'Count Stop and "Another answer", without storing the texts.'
    ],
    sources: [
      ['MDN: Element.scrollHeight', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollHeight'],
      ['MDN: KeyboardEvent.isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing'],
      ['MDN: overflow-anchor', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['MDN: field-sizing', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing'],
      ['React: memo', 'https://react.dev/reference/react/memo'],
      ['React: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['W3C: ARIA role status', 'https://www.w3.org/TR/wai-aria-1.2/#status'],
      ['AI SDK: Chatbot', 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot']
    ],
    portal: {
      good: ['Store turns, not messages: a question with all its answers and which one is shown. "Try again" and "Another answer" add an answer, never a question. Each answer has an id and one status (waiting, writing, done, stopped, failed); closed ones ignore late words.', 'Follow the text only while the person is at the bottom, otherwise a button. Enter sends unless Shift, `isComposing` or keyCode 229 (Safari). `memo` per turn, one status line for screen readers, the growing text is no live region.'],
      code: { lang: 'js', tags: ['ai', 'state'], src: "const isOpen = a => a.status === 'waiting' || a.status === 'writing';\nconst newAnswer = id => ({ id, text: '', status: 'waiting' });\nconst change = (turns, id, how) => turns.map(t => t.answers.some(a => a.id === id && isOpen(a))\n  ? { ...t, answers: t.answers.map(a => a.id === id ? { ...a, ...how(a) } : a) } : t);   // closed ones never change\n\nfunction reducer(turns, x) {\n  switch (x.type) {\n    case 'ask':   return [...turns, { id: x.id, question: x.question, answers: [newAnswer(x.id)], shown: 0 }];\n    case 'again': return turns.map((t, i) => i < turns.length - 1 ? t\n      : { ...t, answers: [...t.answers, newAnswer(x.id)], shown: t.answers.length });\n    case 'text':  return change(turns, x.id, a => ({ text: a.text + x.add, status: 'writing' }));\n    case 'close': return change(turns, x.id, () => ({ status: x.status }));\n  }\n}" }
    }
  });
})();
