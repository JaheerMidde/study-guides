(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what happens, the turn with its answers, the button, what the model would get.
  const fr = (what, answers, button, bk, gets, note) => `${T(12, 20, what, 'd-warn')}${B(12, 34, 280, 30, bl, ['Why does my scarf get wider?', 'd-small'])}
    ${answers.map(([t, s, k, shown], i) => B(28, 72 + i * 34, 264, 28, k, [t, 'd-small']) + T(302, 91 + i * 34, s + (shown ? ', shown' : ''), 'd-small' + (shown ? ' d-bold' : ''))).join('')}
    ${T(470, 50, 'button', 'd-dim')}${B(540, 34, 168, 30, bk, [button, 'd-small'])}${T(470, 92, 'the model gets', 'd-dim')}${T(470, 116, gets, 'd-small')}${T(12, 194, note)}`;

  registerGuide('ai-chat-ui-state-scroll', {
    schema: 2,
    id: 'ai-chat-ui-state-scroll', track: 'ai', order: 3, level: 'Medium',
    title: 'Building a chat interface: message state, stop, retry, regenerate and scrolling',
    concepts: ['ai', 'state', 'ux', 'react'],
    verified: '2026-12-25',
    goal: '"Dropped Stitch" is a page for people who learn to knit. They ask, and an AI model answers. Tove asks why a scarf gets wider and wider, and scrolls up to read the first step again, while the answer is still growing. The page pulls Tove down with each word. Then Tove presses Stop and "Try again", and two answers write into each other. The question now stands there three times, and the model has read it three times, too. By the end of this guide you will be able to build a chat that keeps questions and answers in order, follows the text only as long as the reader wants it, lets late words fall into nothing, and does not send a half-typed Japanese word.',
    question: ['Build a chat interface for a language model, with stop, retry, another answer and scrolling.'],
    ask: [
      'How do you **store** the conversation? What belongs to a message?',
      'Somebody presses Stop and at once "Try again". How do you make sure that **late words** of the first answer do not land in the second?',
      'What does "**another answer**" do with the question?',
      'When does the page **scroll** by itself, and when never?'
    ],
    plain: 'You ask, and the answer grows. If you read further up, nothing moves. You can stop, try again, and look at earlier answers. Your half-written next question is never lost, and nothing appears twice.',
    expects: [
      'That each answer has **one state**, and not several true-or-false values.',
      'That "try again" adds an **answer** and never a second question.',
      'That words belong to an **id**. If this answer is closed, they are thrown away.',
      'That scrolling up, even a little, ends the following **at once**.',
      'That Enter does not send while somebody **chooses a word** in an input method.',
      'That finished messages are not drawn again for each word.'
    ],
    words: [
      ['Turn', 'One question with all its answers.'],
      ['Answer', 'What the model wrote, with an id and a state.'],
      ['State of an answer', '`waiting`, `writing`, `done`, `stopped` or `failed`.'],
      ['Reducer', 'A function: old state and an action go in, the new state comes out.'],
      ['Race', 'Two things run at the same time, and the order is not certain.'],
      ['Composer', 'The field at the bottom, in which the question is typed.'],
      ['Draft', 'What was typed and not sent yet.'],
      ['Input method', 'A helper for typing Japanese, Chinese or Korean. Enter chooses a word in it.'],
      ['Following', 'The page moves along, so that the newest line can be seen.'],
      ['Gap', 'How many pixels there are below the visible part.'],
      ['Scroll anchoring', 'The browser keeps what you read in its place when something changes above.'],
      ['Live region', 'A place whose changes a screen reader speaks.'],
      ['`memo`', 'React draws a component again only if its properties have changed.'],
      ['History', 'What is sent to the model with each question, because it remembers nothing.']
    ],
    prereqs: [
      ['streaming', 'how the words arrive, and how Stop reaches the model'],
      ['react-basics', 'components, state and effects'],
      ['state-store-design', 'one place for the state, and actions that change it']
    ],
    analogy: {
      title: 'two people and a long roll of paper',
      paras: [
        'Two people sit at a table with a long roll of paper between them. One writes a question, the other one writes the answer below, line by line. The roll is longer than the table. So the person who writes **pulls the paper** a little, so that the newest line is on the table. That is kind, as long as you are looking at the newest line. But if you have just pulled the paper back to read the third line, and somebody pulls it away again after each word, you will soon leave the table.',
        'And if the answer is no good, you say: "Try again." A sensible person does not write your question onto the roll a second time. They take a **new slip of paper**, write the new answer on it, and lay it over the old one. If you lift the slip, the first answer is still there. If somebody comes into the room late and calls out the end of the first answer, nobody writes it on the new slip.'
      ]
    },
    figures: [
      {
        id: 'turns', viewBox: '0 0 720 232', title: 'A list of messages, or a list of turns',
        desc: 'Left: a flat list of messages after two tries: question, half answer, question again, half answer, question again, answer. Right: one turn with one question and three answers lying on top of each other, the last one shown.',
        caption: 'On the left, "try again" is a new message, and the model reads the question **three times**. On the right, this cannot happen.',
        svg: `${T(12, 20, 'a flat list', 'd-bold')}${[['question', bl], ['half an answer', gr], ['question', bad], ['half an answer', gr], ['question', bad], ['answer', ok]].map(([t, f], i) => B(i % 2 ? 40 : 12, 32 + i * 30, 230, 25, f, [t, 'd-small'])).join('')}${T(370, 20, 'turns', 'd-bold')}<rect class="f-none d-line" x="370" y="32" width="338" height="176" rx="12"/>${B(384, 44, 300, 32, bl, ['question', 'd-small'])}${B(400, 88, 264, 32, gr, ['answer 1, stopped', 'd-small'])}${B(408, 124, 264, 32, gr, ['answer 2, failed', 'd-small'])}${B(416, 160, 264, 36, ok, ['answer 3, done: shown', 'd-small'])}`
      },
      {
        id: 'states', viewBox: '0 0 720 246', title: 'The life of one answer',
        desc: 'Waiting goes to writing with the first word. Writing goes to itself with each further word. From waiting and writing three arrows lead to done, stopped and failed. From these three no arrow leads back. Try again makes a new answer that begins at waiting.',
        caption: 'There is **no way back** out of the three states on the right. A new try is a new answer.',
        svg: `${B(12, 84, 120, 46, gr, ['waiting', 'd-bold'])}${A('M136 107 H226')}${T(181, 98, 'first word', 'd-small d-mid')}${B(230, 84, 120, 46, bl, ['writing', 'd-bold'])}<path class="d-arrow" d="M268 82 C258 42 322 42 312 80"/>${T(290, 38, 'each word', 'd-small d-mid')}${[['done', ok, 'the event "end"', 20], ['stopped', ye, 'the button Stop', 86], ['failed', bad, 'error, cut off, silence', 152]].map(([t, f, w, y]) => `${A(`M354 107 L500 ${y + 22}`)}${B(504, y, 110, 42, f, [t, 'd-bold'])}${T(560, y + 58, w, 'd-dim d-small d-mid')}`).join('')}${T(12, 236, 'Words for a closed answer are thrown away, wherever they come from.', 'd-dim')}`
      },
      {
        id: 'late', viewBox: '0 0 720 196', title: 'Stop, and at once try again',
        desc: 'A time line with two rows. Answer 1 writes and is stopped at second 2, but two more words arrive at second 2.2. Answer 2 begins at second 2.1. The late words carry the id of answer 1, which is closed, so they are thrown away and do not appear in answer 2.',
        caption: 'The late words know **whose** they are. "The last message in the list" would have taken them.',
        svg: `${T(12, 52, 'answer 1', 'd-bold')}${B(110, 32, 230, 32, bl, ['writing', 'd-small'])}${B(344, 32, 90, 32, ye, ['stopped', 'd-small'])}${T(12, 122, 'answer 2', 'd-bold')}${B(374, 102, 334, 32, ok, ['writing', 'd-small'])}<path class="d-line d-dash" d="M342 20 V150"/>${T(336, 166, 'Stop', 'd-small d-end')}${T(376, 166, 'Try again', 'd-small')}${B(470, 32, 110, 32, bad, ['two late words', 'd-small'])}${A('M584 48 H640', '-bad')}${T(646, 53, 'nowhere', 'd-small')}${T(12, 190, 'Each action carries the id of its answer.', 'd-dim')}`
      },
      {
        id: 'gap', viewBox: '0 0 720 250', title: 'Is the reader at the end?',
        desc: 'A long page with a window in it. clientHeight is the height of the window, scrollTop how much is above it, scrollHeight the height of the whole. The gap is scrollHeight minus scrollTop minus clientHeight. Rules on the right: scrolled up, even 20 pixels: do not follow. Gap of 60 or less after scrolling down: follow. The button: follow again.',
        caption: 'Two different questions: **up at all** ends the following, **nearly at the end** begins it again.',
        svg: `<rect class="f-grey" x="60" y="14" width="150" height="222" rx="6"/><rect class="f-blue" x="50" y="104" width="170" height="86" rx="6"/>${T(135, 152, 'visible', 'd-small d-mid')}${A('M222 16 V102')}${T(230, 62, 'scrollTop', S)}${T(230, 152, 'clientHeight', S)}${T(230, 218, 'gap', 'd-warn')}<path class="d-line" d="M222 192 V236"/>
          ${[['scrolls up, even 20 pixels', 'do not follow any more', bad], ['comes back near the end', 'follow again', ok], ['presses "To the newest line"', 'jump, and follow', ok], ['the text only grows', 'nothing changes', gr], ['sends a question', 'jump, and follow', ok]].map(([a, b, f], i) => `${T(344, 34 + i * 44, a, 'd-small')}${B(530, 16 + i * 44, 180, 30, f, [b, 'd-small'])}`).join('')}`
      },
      {
        id: 'enter', viewBox: '0 0 720 172', title: 'What does Enter mean?',
        desc: 'Four rows. Enter: send. Shift and Enter: a new line. Enter while choosing a word, isComposing is true: the input method takes it. The same in Safari, isComposing is false but keyCode is 229: also not send.',
        caption: 'The last line is an old habit of Safari. Without it, a Japanese question is sent **half finished**.',
        svg: `${[['Enter', 'isComposing: false, keyCode 13', 'send', ok], ['Shift + Enter', 'shiftKey: true', 'a new line', bl], ['Enter, choosing a word', 'isComposing: true', 'leave it alone', ye], ['the same in Safari', 'isComposing: false, keyCode 229', 'leave it alone', ye]].map(([k, e, r, f], i) => `${T(12, 32 + i * 40, k, 'd-bold')}${B(210, 12 + i * 40, 290, 30, gr, [e, M])}${A(`M504 ${27 + i * 40} H548`)}${B(552, 12 + i * 40, 156, 30, f, [r, 'd-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'one', viewBox: '0 0 720 208', title: 'One question, three answers',
      desc: 'Seven frames. A question is asked, the answer grows, it is stopped, tried again, a late word is dropped, the second answer is complete, another answer is asked for and the person goes back to the second one.',
      svg: `<g class="step-frame" data-caption="Step 1: Tove asks. A turn is made, with one question and one empty answer. The field is empty again.">${fr('ask', [['…', 'waiting', gr, true]], 'Stop', bad, 'the question', 'Send has become Stop, in the same place.')}</g>
        <g class="step-frame" data-caption="Step 2: the first words arrive. They carry the id of answer 1.">${fr('text', [['Perhaps you', 'writing', bl, true]], 'Stop', bad, '(is already writing)', 'Tove can type the next question meanwhile. It is not sent yet.')}</g>
        <g class="step-frame" data-caption="Step 3: Tove stops. The text stays, and there is no red error.">${fr('end, stopped', [['Perhaps you', 'stopped', ye, true]], 'Try again', ok, 'nothing', 'An answer that is closed stays closed.')}</g>
        <g class="step-frame" data-caption="Step 4: try again. A second answer is laid over the first one. The question is not touched.">${fr('again', [['Perhaps you', 'stopped', gr, false], ['…', 'waiting', gr, true]], 'Stop', bad, 'the question, once', 'The half answer is not sent along, because it is not the one that is shown.')}</g>
        <g class="step-frame" data-caption="Step 5: a late word of answer 1 arrives. Answer 1 is closed, so nothing happens.">${fr('text for answer 1', [['Perhaps you', 'stopped', gr, false], ['You add stitches', 'writing', bl, true]], 'Stop', bad, '(is already writing)', 'No timer and no flag was needed for this, only the id.')}</g>
        <g class="step-frame" data-caption="Step 6: answer 2 is complete. Below it there are two arrows and the button for another one.">${fr('end, done', [['Perhaps you', 'stopped', gr, false], ['You add stitches…', 'done', ok, true]], 'Another answer', ok, 'nothing', '"The answer is complete" is spoken once by a screen reader.')}</g>
        <g class="step-frame" data-caption="Step 7: Tove wanted another one, and goes back to answer 2. The next question will be sent with exactly this one.">${fr('show', [['Perhaps you', 'stopped', gr, false], ['You add stitches…', 'done', ok, true], ['Count each row…', 'done', gr, false]], 'Another answer', ok, 'question, answer 2, next question', 'What the person sees and what the model reads are the same.')}</g>`
    }],
    bigPicture: [
      'A chat looks simple: a list and a field. The difficulty is that three things happen **at the same time**. The model writes, the person reads somewhere else, and types the next question. Each of the faults in the story comes from mixing up two of them.',
      'So we build three small parts that know nothing of each other, and can be tested without a page. A **reducer** keeps the turns in order. A **follower** decides about scrolling. A small function answers the question whether Enter sends. The React component on top only connects them.',
      { figure: 'turns' },
      'The most important decision comes first, and it is not about React: what is one entry in the list? Most examples say "a message". We say **a turn**: one question, and all answers to it. With this, half of the rules are not needed any more, because the wrong state cannot be written down at all.'
    ],
    stepsIntro: [
      'How the words arrive is the topic of the guide on streaming. Here, `reply(messages, { signal, onText })` is simply given.'
    ],
    steps: [
      {
        title: 'give each answer one state',
        body: [
          { figure: 'states' },
          'Many first versions have `isLoading`, `isStopped` and `hasError`. With three such values, there are eight combinations, and only five make sense. What does the page show when all three are true? With one word, the question does not arise.',
          'From the state follows everything that can be seen: "Thinking…" while it waits, the button Stop while it writes, "It broke off" and "Try again" after an error. And there is one rule in the reducer that does a lot of work: **a closed answer never changes again**.'
        ]
      },
      {
        title: 'let words carry a name',
        body: [
          { figure: 'late' },
          'After Stop, a few words may still be on their way: in a buffer, in a promise that is about to run. If the code says "add this to the last message", they land in the new answer. This happens rarely, and only on slow connections, so nobody can repeat it.',
          'So each answer gets an **id** before the request starts, and each action carries it: `{ type: "text", answer: "a1", add: "…" }`. The reducer looks for this answer. If it is closed or gone, nothing happens. You often see a number for the "current run" beside the state for this. The id does the same, and is a part of the data.',
          'Also decide what happens while an answer is open. In our version, no second question can be sent, but it can be **typed**. The draft waits in the field. This is simpler than a queue, and people understand it.'
        ]
      },
      {
        title: 'add answers, never questions',
        body: [
          '"Try again" after an error and "Another answer" after a good one are the **same** action: a new, empty answer in the same turn. Only the words on the button differ. The old ones stay, and with two small buttons the person can go back.',
          'A model remembers nothing. With each question, you send the whole conversation again. So there must be one function that makes this list, and it has one rule: **the model reads what the person sees**. For each turn, the question once, and the answer that is shown. An empty answer after an error is left out.',
          'If the person changes an old question, everything after it does not fit any more. Either you cut the conversation there and say so, or you keep both as branches. The first way is enough for most apps.'
        ]
      },
      {
        title: 'follow, but never pull',
        body: [
          { figure: 'gap' },
          'The page should follow the text if the reader is at the end. The usual rule measures the **gap** at the bottom: less than 80 pixels, so follow. It has a fault that you notice at once with your own finger: if somebody scrolls up a **little**, 30 pixels, the next word pulls them back. They must be quicker than the model to escape.',
          'So we ask two questions. Has the reader moved **up**? The text only makes the box longer, and never moves it up. So a movement up is always a person, and we stop following at once, even after 20 pixels. Has the reader come back **near the end**? Then we follow again.',
          'While we do not follow, a button appears: "To the newest line". It says that something is going on below. And when the person sends a question, we jump to the end, because then they want to see it.',
          'Set `scrollTop` directly, without `smooth`. A soft movement that begins anew with each word never arrives. And call `grown()` when the **content has changed**, for example once per frame, or with a `ResizeObserver`, because a picture that loads late also makes the box longer.'
        ]
      },
      {
        title: 'respect the keyboard, in every language',
        body: [
          { figure: 'enter' },
          'Enter sends, and Shift and Enter make a new line. Then somebody types Japanese. They write how a word sounds, a small window offers signs, and **Enter chooses one**. Your page thinks: send. The question goes out with half a sentence.',
          'The event says so itself: `isComposing` is true. Safari sends the last Enter of such a choice a moment too late, with `isComposing: false`, but with the old number `keyCode` 229. So check both. In React, use the event of the browser, `event.nativeEvent`.',
          'On a phone, Enter in a chat usually makes a new line, and there is a button for sending. Let the field grow with its text: `field-sizing: content` does this in all current browsers since June 2026, with a `max-height`. For older ones, set the height by hand. And keep the draft for each conversation, so that a change of the page does not lose it.'
        ]
      },
      {
        title: 'draw only what grows',
        body: [
          'While one answer is written, the state changes up to 60 times in a second. Without care, React draws **all** turns each time, and turns all their texts into HTML again. With 40 long answers, typing in the field begins to stick.',
          'The remedy is simple, if the data is right. The reducer gives back the same objects for all turns that have not changed. So `memo` around the component for a turn is enough. We counted: with five finished turns and one that got 100 words, `memo` led to **100** drawings, and without it to **600**.',
          'One trap: a function that is new in each render, such as `onAgain={() => …}`, makes `memo` useless. In our code, the function stays the same for ever and looks into a ref. The compiler of React can do this for you, too.',
          'If the conversation has hundreds of turns, `content-visibility: auto` on finished turns saves work without a library. Only for thousands do you need a list that keeps just the visible part in the page. That makes searching in the page and scrolling harder, so do it late.'
        ]
      },
      {
        title: 'say it once, and keep the focus',
        body: [
          { stepper: 'one' },
          'The growing text is **not** a live region. A screen reader would begin again with each word. There is a small line with `role="status"`, and it says three things at most: "The answer is being written", "The answer is complete", "It broke off". The answer itself is read when the person goes there. Each question is a heading, so it is easy to jump from one to the next.',
          'When a button disappears, the focus falls to the beginning of the page. "Send" becomes "Stop" and back again, "Try again" goes away after it was pressed. So after "Try again" we put the focus into the field. After Send it stays there anyway.',
          'And the box with the messages must be reachable with the keyboard: `tabindex="0"` and a name. Otherwise, somebody without a mouse cannot scroll up at all.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What should happen when…' },
      { table: { title: 'Nine moments that are often forgotten', head: ['Moment', 'What the page does'], rows: [['an error after half an answer', 'keep the text, say "It broke off", offer "Try again"'], ['an error before the first word', 'the question stays, no empty box'], ['Stop before the first word', '"Stopped", and the question can be tried again'], ['leaving the page while it writes', 'stop the request, in the clean-up of the effect'], ['changing to another conversation', 'the answer goes on or stops, but never appears in the wrong one'], ['the same question sent twice by accident', 'not possible: while one is open, Send is Stop'], ['a very long question pasted', 'say the limit before sending, and not after it'], ['copying an answer', 'as text with its formatting signs, and say "Copied"'], ['a reload', 'the conversation is there again; an open answer is shown as "It broke off"']] } }
    ],
    staffIntro: 'A senior answer adds four things: where the truth lies, a second tab, long conversations, and what you learn from the buttons.',
    staffPoints: [
      { title: 'Where does the truth lie?', body: [
        'In the example, the browser holds the conversation and sends all of it each time. This is simple, but the server must then believe what the browser says, also an answer of the model that never existed. In a product, the **server** stores the turns. The page sends only the new question, the id of the conversation and the id of the answer that is shown. The ids come from the browser, so that a request that is sent twice makes only one turn. Then a reload and a second device work without extra effort.'
      ] },
      { title: 'A second tab, a second device', body: [
        'Somebody asks on the phone and reads on the computer. The second page must get the turn, and perhaps the growing answer as well. If the server writes the answer into a store while it streams, both can read from there. If not, the other page shows "is being written on another device" and loads the full answer at the end. What must not happen: both pages send a question at the same moment, and the turns are mixed up. Let the server accept only one open answer per conversation, and say so clearly.'
      ] },
      { title: 'When the conversation gets too long', body: [
        'A model can read only a certain length, and each question costs more than the one before, because everything is sent again. So decide what is left out: the oldest turns, or a short summary in their place. Tell the person: "Older parts are no longer read." A line in the list at the place where the memory begins is honest, and it explains why the model has forgotten the name of the scarf. The Hard guide on cost in this track goes into this.'
      ] },
      { title: 'The buttons tell you a lot', body: [
        'Count for each model and each kind of question: how often Stop is pressed and after how many seconds, how often "Another answer", and which one is shown in the end. This says more than a thumb up, because everybody does it, and not only the angry ones. If a third of all answers are stopped within three seconds, they begin badly. But take care: count the presses, and do not store the texts without asking.'
      ] }
    ],
    walks: [
      { label: 'chat.js: turns, answers, and what the model gets', lang: 'js',
        code: `// A conversation is a list of turns. A turn is ONE question and all answers to it.
// answer.status: 'waiting' | 'writing' | 'done' | 'stopped' | 'failed'
const open = answer => answer.status === 'waiting' || answer.status === 'writing';
export const busy = turns => turns.some(t => t.answers.some(open));

const answer = id => ({ id, text: '', status: 'waiting' });
const change = (turns, id, how) => turns.map(t => t.answers.some(a => a.id === id && open(a))        // a finished answer never changes
  ? { ...t, answers: t.answers.map(a => (a.id === id ? { ...a, ...how(a) } : a)) } : t);

export function chat(turns, action) {
  switch (action.type) {
    case 'ask': return busy(turns) ? turns : [...turns, { id: action.turn, question: action.question, answers: [answer(action.answer)], shown: 0 }];
    case 'again':                                                                                    // try again, or another answer
      if (busy(turns)) return turns;
      return turns.map((t, i) => (i === turns.length - 1 ? { ...t, answers: [...t.answers, answer(action.answer)], shown: t.answers.length } : t));
    case 'text': return change(turns, action.answer, a => ({ text: a.text + action.add, status: 'writing' }));
    case 'end': return change(turns, action.answer, () => ({ status: action.status }));
    case 'show': return turns.map(t => (t.id === action.turn ? { ...t, shown: action.shown } : t));
    default: return turns;
  }
}

// What the model gets: each question once, with the answer that the person sees.
export function history(turns) {
  return turns.flatMap(t => {
    const { text } = t.answers[t.shown];
    return [{ role: 'user', text: t.question }, ...(text ? [{ role: 'assistant', text }] : [])];
  });
}`,
        notes: [
          'The function `change` contains the most important word: `open(a)`. A closed answer cannot be reached.',
          'When nothing changes, the reducer gives back the same list. The component uses this to see whether an action was accepted.'
        ] },
      { label: 'follow.js: moving along, but only on request', lang: 'js',
        code: `// Follow the end of the text, but only as long as the reader wants it.
export function createFollower(box, { near = 60, onChange = () => {} } = {}) {
  let following = true, last = box.scrollTop;
  const gap = () => box.scrollHeight - box.scrollTop - box.clientHeight;
  const set = value => { if (value !== following) { following = value; onChange(value); } };

  const scrolled = () => {
    if (box.scrollTop < last - 1 && gap() > 1) set(false);              // upwards: only a person does that
    else if (gap() <= near) set(true);                                  // back at the end
    last = box.scrollTop;
  };
  box.addEventListener('scroll', scrolled, { passive: true });
  return {
    get following() { return following; },
    grown() { if (following) { box.scrollTop = box.scrollHeight; last = box.scrollTop; } },   // call it when the content has a new height
    jump() { set(true); this.grown(); },
    stop() { box.removeEventListener('scroll', scrolled); },
  };
}`,
        notes: [
          '`last` is set after each own movement, so our own scrolling is never mistaken for that of a person.',
          'The check `gap() > 1` is for the moment when the content becomes shorter. Then the browser moves the box up by itself.'
        ] },
      { label: 'keys.js: when does Enter send?', lang: 'js',
        code: `// Enter sends. Shift + Enter makes a new line. Enter that chooses a word in an input method does neither.
export const sends = event => event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229;`,
        notes: ['`keyCode` is officially out of date, but the number 229 is still the only sign for the last Enter in Safari.'] },
      { label: 'Chat.jsx: the three parts together', lang: 'jsx',
        code: `import { memo, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { busy, chat, history } from './chat.js';
import { createFollower } from './follow.js';
import { sends } from './keys.js';

const STATE = { waiting: 'Thinking…', stopped: 'Stopped.', failed: 'It broke off.' };

const Turn = memo(function Turn({ turn, last, dispatch, onAgain, onDraw }) {
  onDraw?.(turn.id);
  const answer = turn.answers[turn.shown], open = answer.status === 'waiting' || answer.status === 'writing';
  return (
    <li>
      <h3>{turn.question}</h3>
      <p style={{ whiteSpace: 'pre-wrap' }}>{answer.text}</p>
      {STATE[answer.status] && <p>{STATE[answer.status]}</p>}
      {turn.answers.length > 1 && !open && (
        <p>
          <button disabled={turn.shown === 0} onClick={() => dispatch({ type: 'show', turn: turn.id, shown: turn.shown - 1 })}>Earlier answer</button>
          {\` \${turn.shown + 1} of \${turn.answers.length} \`}
          <button disabled={turn.shown === turn.answers.length - 1} onClick={() => dispatch({ type: 'show', turn: turn.id, shown: turn.shown + 1 })}>Later answer</button>
        </p>
      )}
      {last && !open && <button onClick={onAgain}>{answer.status === 'done' ? 'Another answer' : 'Try again'}</button>}
    </li>
  );
});

// reply(messages, { signal, onText }) resolves with 'done' or 'stopped', or throws
export function Chat({ reply, onDraw }) {
  const [turns, dispatch] = useReducer(chat, []);
  const [draft, setDraft] = useState(''), [news, setNews] = useState(''), [following, setFollowing] = useState(true);
  const stop = useRef(null), box = useRef(null), follower = useRef(null), field = useRef(null);

  useEffect(() => { follower.current = createFollower(box.current, { onChange: setFollowing }); return () => { follower.current.stop(); stop.current?.abort(); }; }, []);
  useLayoutEffect(() => { follower.current?.grown(); }, [turns]);

  async function run(next, answer) {
    stop.current = new AbortController();
    setNews('The answer is being written.');
    let status;
    try { status = await reply(history(next), { signal: stop.current.signal, onText: add => dispatch({ type: 'text', answer, add }) }); } catch { status = 'failed'; }
    dispatch({ type: 'end', answer, status });
    setNews({ done: 'The answer is complete.', stopped: 'Stopped.', failed: 'The answer broke off.' }[status]);
  }
  function start(action) { const next = chat(turns, action); if (next === turns) return; dispatch(action); follower.current.jump(); run(next, action.answer); }

  const id = () => crypto.randomUUID();
  function ask() { const question = draft.trim(); if (!question || busy(turns)) return; setDraft(''); start({ type: 'ask', turn: id(), answer: id(), question }); }
  const again = useRef(null); again.current = () => { start({ type: 'again', answer: id() }); field.current.focus(); };
  const [onAgain] = useState(() => () => again.current());                // the same function for ever, so that memo works

  return (
    <section aria-label="Conversation">
      <div ref={box} style={{ overflowY: 'auto', height: 400 }} tabIndex={0} role="group" aria-label="Messages">
        <ul>{turns.map((t, i) => <Turn key={t.id} turn={t} last={i === turns.length - 1} dispatch={dispatch} onAgain={onAgain} onDraw={onDraw} />)}</ul>
      </div>
      {!following && <button onClick={() => follower.current.jump()}>To the newest line</button>}
      <p role="status">{news}</p>
      <label htmlFor="ask">Your question</label>
      <textarea id="ask" ref={field} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (sends(e.nativeEvent)) { e.preventDefault(); ask(); } }} />
      {busy(turns) ? <button onClick={() => stop.current.abort()}>Stop</button> : <button onClick={ask}>Send</button>}
    </section>
  );
}`,
        notes: [
          'React writes text as text here. If you show formatted answers, read the guide on showing the output of a model safely first.',
          'For quick models, put the painter from the guide on streaming between `onText` and `dispatch`, so that there is one action per frame.',
          'Left out: storing the conversation, and changing a question.'
        ] },
      { label: 'chat.test.jsx: with a model that writes on command', lang: 'jsx',
        code: `import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { busy, chat, history } from './chat.js';
import { createFollower } from './follow.js';
import { sends } from './keys.js';
import { Chat } from './Chat.jsx';

afterEach(cleanup);
const all = (...actions) => actions.reduce(chat, []);
const ASK = { type: 'ask', turn: 't1', answer: 'a1', question: 'Why does my scarf get wider?' }, TEXT = (answer, add) => ({ type: 'text', answer, add }), END = (answer, status) => ({ type: 'end', answer, status });

describe('turns', () => {
  test('another answer never repeats the question', () => {
    const turns = all(ASK, TEXT('a1', 'You add stitches.'), END('a1', 'done'), { type: 'again', answer: 'a2' }, TEXT('a2', 'Count each row.'), END('a2', 'done'));
    expect(turns).toHaveLength(1);
    expect(history(turns)).toEqual([{ role: 'user', text: 'Why does my scarf get wider?' }, { role: 'assistant', text: 'Count each row.' }]);
    expect(history(chat(turns, { type: 'show', turn: 't1', shown: 0 }))[1].text).toBe('You add stitches.');
  });
  test('late words of a stopped answer land nowhere', () => {
    const stopped = all(ASK, TEXT('a1', 'You '), END('a1', 'stopped'), { type: 'again', answer: 'a2' });
    const late = chat(chat(stopped, TEXT('a1', 'add stitches.')), END('a1', 'done'));
    expect(late).toEqual(stopped);
    expect(late[0].answers.map(a => [a.text, a.status])).toEqual([['You ', 'stopped'], ['', 'waiting']]);
  });
  test('while one answer is open, no second one starts', () => {
    const turns = all(ASK); expect(busy(turns)).toBe(true);
    expect(chat(turns, { ...ASK, turn: 't2' })).toBe(turns); expect(chat(turns, { type: 'again', answer: 'a9' })).toBe(turns);
  });
});

test('the box follows until the reader scrolls up', () => {
  const box = new EventTarget(); let top = 0; const max = () => box.scrollHeight - box.clientHeight;
  Object.assign(box, { scrollHeight: 400, clientHeight: 400 }); Object.defineProperty(box, 'scrollTop', { get: () => top, set: v => { top = Math.max(0, Math.min(v, max())); } });
  const move = v => { box.scrollTop = v; box.dispatchEvent(new Event('scroll')); }, grow = by => { box.scrollHeight += by; f.grown(); box.dispatchEvent(new Event('scroll')); };
  const changes = []; const f = createFollower(box, { onChange: v => changes.push(v) });
  grow(300); expect(box.scrollTop).toBe(300); grow(500); expect(box.scrollTop).toBe(800);      // a jump of 500 is no person
  move(780); expect(f.following).toBe(false); grow(200); expect(box.scrollTop).toBe(780);       // only 20 pixels up, and it stays
  move(1000); expect(f.following).toBe(true); grow(50); expect(box.scrollTop).toBe(1050);
  move(100); f.jump(); expect(box.scrollTop).toBe(1050); expect(changes).toEqual([false, true, false, true]);
});

test('Enter, with and without an input method', () => {
  const key = (extra, keyCode = 13) => sends(Object.defineProperty(new KeyboardEvent('keydown', { key: 'Enter', ...extra }), 'keyCode', { value: keyCode }));
  expect([key(), key({ shiftKey: true }), key({ isComposing: true }), key({}, 229)]).toEqual([true, false, false, false]);
});

// A model that writes when the test says so.
function pretend() {
  const calls = [];
  return { calls, reply: vi.fn((messages, { signal, onText }) => new Promise((resolve, reject) => { calls.push({ messages, say: t => act(() => onText(t)), end: () => act(async () => resolve('done')), fail: () => act(async () => reject(new Error())) }); signal.addEventListener('abort', () => resolve('stopped')); })) };
}

test('ask, stop, try again, and look at the first answer', async () => {
  const user = userEvent.setup(), model = pretend(); render(<Chat reply={model.reply} />);
  await user.type(screen.getByLabelText('Your question'), 'Why does my scarf get wider?{Enter}');
  expect(screen.getByText('Thinking…')).toBeVisible(); expect(screen.getByLabelText('Your question')).toHaveValue('');
  model.calls[0].say('Perhaps you add '); await user.type(screen.getByLabelText('Your question'), 'And now?{Enter}');
  expect(model.reply).toHaveBeenCalledOnce(); expect(screen.getByLabelText('Your question')).toHaveValue('And now?');   // the draft waits
  await user.click(screen.getByRole('button', { name: 'Stop' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Stopped.'); expect(screen.getByText('Perhaps you add')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  model.calls[0].say('LATE'); model.calls[1].say('Count each row.'); await model.calls[1].end();
  expect(model.calls[1].messages).toEqual([{ role: 'user', text: 'Why does my scarf get wider?' }]);
  expect(screen.getAllByRole('heading')).toHaveLength(1); expect(screen.queryByText(/LATE/)).toBe(null);
  await user.click(screen.getByRole('button', { name: 'Earlier answer' })); expect(screen.getByText('Perhaps you add')).toBeVisible();
});

test('finished turns are not drawn again', async () => {
  const user = userEvent.setup(), model = pretend(), drawn = []; render(<Chat reply={model.reply} onDraw={id => drawn.push(id)} />);
  for (let i = 0; i < 5; i++) { await user.type(screen.getByLabelText('Your question'), 'q' + i + '{Enter}'); model.calls[i].say('x'); await model.calls[i].end(); }
  await user.type(screen.getByLabelText('Your question'), 'long{Enter}'); drawn.length = 0;
  for (let i = 0; i < 100; i++) model.calls[5].say('word ');
  expect(drawn).toHaveLength(100); expect(new Set(drawn).size).toBe(1);
});`,
        notes: [
          'These 7 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0 on Node 24.',
          'jsdom has no layout, so the follower was tested with a pretended box. Real scrolling with a finger, a real input method and a screen reader were **not** tested here.'
        ] }
    ],
    demos: [
      {
        title: 'Try to read the first line',
        intro: 'Start the answer and scroll up in the box while it grows. Then change the way of following.',
        markup: `<div class="demo-controls"><label>The page follows <select class="cf-mode"><option value="always">always</option><option value="near">if the gap is under 80 pixels</option><option value="polite">until you scroll up</option></select></label><button type="button" class="cf-go">Write an answer</button></div>
          <div class="demo-stage"><div class="cf-box" tabindex="0" role="group" aria-label="The answer"></div><button type="button" class="cf-jump" hidden>To the newest line</button></div><p class="demo-readout cf-read" aria-live="polite"></p>`,
        css: '.cf-box{height:170px;overflow-y:auto;border:1px solid #8791a7;border-radius:10px;padding:10px 14px;overflow-anchor:none}.cf-box p{margin:0 0 8px}.cf-jump{margin-top:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.cf-box'), LINES = ['First, count the stitches in the first row.', 'Write the number down.', 'Knit one row.', 'Count again.', 'If there is one more, you have added one at the edge.', 'This happens when the wool lies in front of the needle.', 'Put the wool behind the needle before the first stitch.', 'Then knit the next row.'];
          let timer = null, following = true, last = 0, n = 0, pulled = 0;
          const gap = () => box.scrollHeight - box.scrollTop - box.clientHeight;
          function set(v) { following = v; $('.cf-jump').hidden = v; }
          box.addEventListener('scroll', () => { if ($('.cf-mode').value === 'polite') { if (box.scrollTop < last - 1 && gap() > 1) set(false); else if (gap() <= 60) set(true); } last = box.scrollTop; });
          function grow() {
            n++; const near = gap() < 80, before = gap(); box.append(G.el('p', {}, n + '. ' + LINES[(n - 1) % LINES.length]));
            const mode = $('.cf-mode').value, move = mode === 'always' || (mode === 'near' && near) || (mode === 'polite' && following);
            if (move) { if (before > 5) pulled++; box.scrollTop = box.scrollHeight; last = box.scrollTop; }
            G.put($('.cf-read'), 'Line ' + n + ' of 40. ' + (pulled ? 'You were pulled down ' + pulled + (pulled === 1 ? ' time.' : ' times.') : 'You have not been pulled down.'));
            if (n >= 40) { clearInterval(timer); timer = null; $('.cf-go').disabled = false; }
          }
          $('.cf-go').addEventListener('click', () => { G.put(box); n = pulled = last = 0; set(true); $('.cf-go').disabled = true; clearInterval(timer); timer = setInterval(grow, 350); grow(); });
          $('.cf-jump').addEventListener('click', () => { set(true); box.scrollTop = box.scrollHeight; last = box.scrollTop; box.focus(); });
          $('.cf-mode').addEventListener('change', () => set(true)); G.put($('.cf-read'), 'Nothing written yet.');
        },
        read: 'With the second way, scroll up very slowly. You are caught again and again. With the third, a small movement is enough, and you can read.'
      },
      {
        title: 'What does the model read?',
        intro: 'Ask, stop, try again. On the left the conversation is a flat list of messages, on the right a list of turns.',
        markup: `<div class="demo-controls"><button type="button" class="ch-ask">Ask</button><button type="button" class="ch-stop">Stop</button><button type="button" class="ch-late">A late word arrives</button><button type="button" class="ch-again">Try again</button><button type="button" class="ch-done">Answer completed</button><button type="button" class="ch-reset">Empty</button></div>
          <div class="demo-stage"><div class="ch-two"><div class="ch-side"><strong>flat list</strong><ol class="ch-flat"></ol></div><div class="ch-side"><strong>turns</strong><ol class="ch-turns"></ol></div></div></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.ch-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}.ch-side ol{margin:8px 0 0;padding-left:22px;display:grid;gap:5px}.ch-side li{border:1px solid #8791a7;border-radius:7px;padding:4px 9px}.ch-side li.ch-q{border-color:#60a5fa}.ch-side li.ch-bad{border-color:#f87171;border-width:2px}:root[data-theme="light"] .ch-side li.ch-q{border-color:#1d4ed8}:root[data-theme="light"] .ch-side li.ch-bad{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let flat, turns, open, asked;
          const lastTurn = () => turns[turns.length - 1];
          function draw(text) {
            const seen = new Set();
            G.put($('.ch-flat'), ...flat.map(m => { const twice = m.q && seen.has(m.text); if (m.q) seen.add(m.text); return G.el('li', { class: twice || m.mixed ? 'ch-bad' : m.q ? 'ch-q' : '' }, m.text + (twice ? ' (again)' : '')); }));
            G.put($('.ch-turns'), ...turns.flatMap(t => [G.el('li', { class: 'ch-q' }, t.q), G.el('li', {}, t.answers[t.answers.length - 1] + (t.answers.length > 1 ? ' (' + t.answers.length + ' of ' + t.answers.length + ')' : ''))]));
            $('.ch-ask').disabled = open; $('.ch-stop').disabled = $('.ch-done').disabled = !open; $('.ch-again').disabled = open || !turns.length; $('.ch-late').disabled = !turns.length;
            const a = flat.filter(m => m.q).length, b = turns.length; G.put($('.ch-read'), text + ' Questions that the model reads: ' + a + ' on the left, ' + b + ' on the right.');
          }
          function reset() { flat = []; turns = []; open = false; asked = 0; draw('Empty.'); }
          $('.ch-ask').addEventListener('click', () => { asked++; const q = 'Question ' + asked; flat.push({ q: true, text: q }, { text: '…' }); turns.push({ q, answers: ['…'] }); open = true; draw('Asked.'); });
          $('.ch-stop').addEventListener('click', () => { flat[flat.length - 1].text = 'half an answer'; lastTurn().answers[lastTurn().answers.length - 1] = 'half an answer'; open = false; draw('Stopped.'); });
          $('.ch-again').addEventListener('click', () => { flat.push({ q: true, text: lastTurn().q }, { text: '…' }); lastTurn().answers.push('…'); open = true; draw('Tried again.'); });
          $('.ch-late').addEventListener('click', () => { const l = flat[flat.length - 1]; if (lastTurn().answers.length > 1 || !open) { l.text += ' LATE'; l.mixed = true; } draw('On the left it lands in the last message. On the right it belongs to an answer that is closed.'); });
          $('.ch-done').addEventListener('click', () => { const l = flat[flat.length - 1]; l.text = l.mixed ? 'an answer with a foreign word in it' : 'a whole answer'; lastTurn().answers[lastTurn().answers.length - 1] = 'a whole answer'; open = false; draw('Complete.'); });
          $('.ch-reset').addEventListener('click', reset); reset();
        },
        read: 'Press: Ask, Stop, Try again, A late word arrives, Answer completed. Each red box is something that a turn cannot even express.'
      }
    ],
    mistakes: [
      { wrong: '`isLoading`, `isStopped` and `hasError` beside each other.', right: 'Eight combinations, five meanings. Take one word for the state.' },
      { wrong: 'New words go into the last message of the list.', right: 'After Stop and "Try again", late words land in the wrong one. Use the id of the answer.' },
      { wrong: '"Another answer" sends the question again as a new message.', right: 'The model then reads it twice, and so does the person. Add an answer to the turn.' },
      { wrong: '`scrollIntoView()` after each word.', right: 'Nobody can read further up. Stop following at the first movement upwards.' },
      { wrong: '`if (event.key === "Enter") send()`', right: 'Enter also chooses a word in Japanese. Check `isComposing` and the number 229.' },
      { wrong: 'The growing answer has `aria-live`.', right: 'A screen reader stammers. Say "complete" once in a line of its own.' },
      { wrong: 'After an error, the question is gone too.', right: 'Keep the question and the half answer, and offer "Try again".' }
    ],
    say: [
      'I do not store messages but turns: one question with all its answers. "Try again" and "Another answer" add an answer, so a question can never appear twice, for the person or for the model.',
      'Each answer has an id and one state: waiting, writing, done, stopped or failed. A closed answer never changes, so late words after Stop fall into nothing.',
      'The page follows the text until the reader scrolls up, even by a little. Then a button leads back to the newest line.',
      'Enter sends, but not while an input method is choosing a word. Finished turns are not drawn again. A small status line speaks for screen readers, and the growing text does not.'
    ],
    follow: [
      ['Would you use a library for this?', 'For a product, often yes. Libraries such as the AI SDK have a hook that does the stream, the states and the list of messages, and it saves weeks. I check three things first: can I store several answers to one question, does Stop reach my server, and can I get at the state without its components? The follower and the keys I usually write myself, because there the feeling of the app is decided. And with the knowledge of this guide, I can judge what the library does.'],
      ['What if a person wants to ask a second question while the first answer is being written?', 'In our version it waits in the field. Another way is a visible queue: "will be sent next", with a cross to take it away. A third one: sending stops the running answer. I would ask what people expect in this app. For a helper that writes for minutes, the queue is good. For short answers, waiting in the field is enough. What I would not do is start two answers in one conversation, because the second one does not know the first.'],
      ['How do you keep the place when older messages are loaded above?', 'The browser can do it: scroll anchoring keeps the visible line in its place when something is added above. Safari has known it since version 27, so in all current browsers it works. For older ones, I remember `scrollHeight` before and after, and add the difference to `scrollTop`. It works only if the box is not at the very top, so I begin to load a bit earlier.'],
      ['How do you test scrolling?', 'In two parts. The rule, whether to follow, is a small object without a page, and I give it a pretended box, as in the lab. Whether it feels right, I test in a real browser: a test lets a slow answer run, turns the mouse wheel up a little, waits, and checks that the first visible line is the same. I do this with the wheel, with the keyboard and with a finger, because they make different events.'],
      ['Where do pictures, tables or cards belong in this structure?', 'An answer then has not one text but a list of parts: text, picture, table, "is looking up the pattern". Each part has its own kind and its own state. The reducer adds to the part that is open. Everything else stays: turns, ids, closed answers. The Hard guide on structured output builds on this.']
    ],
    quiz: [
      ['After an error, somebody presses "Try again". What does the reducer do?', 'It adds a new, waiting answer to the same turn. The question stays as it is.'],
      ['A word arrives for an answer with the state `stopped`. What happens?', 'Nothing. A closed answer never changes.'],
      ['The reader scrolls up by 20 pixels. Does the page go on following?', 'No. Up is always a person, and it ends the following at once.'],
      ['When does it follow again?', 'When the reader comes back near the end, presses the button, or sends a question.'],
      ['`isComposing` is false and `keyCode` is 229. Send?', 'No. This is Safari with the last Enter of an input method.'],
      ['There are three answers, and the second one is shown. What does the model get with the next question?', 'The first question, the second answer, and the new question.'],
      ['Six turns, 100 new words in the last one, without `memo`. How many drawings of turns?', 'About 600. With `memo`, 100.']
    ],
    takeaways: [
      'A turn is one question with all its answers.',
      'One word for the state, and closed means closed.',
      'Words carry the id of their answer.',
      'The model reads what the person sees.',
      'Up, even a little, ends the following.',
      'Enter does not always mean send.',
      'Finished turns are not drawn again.',
      'Say "complete" once, and do not read out each word.'
    ],
    related: ['streaming', 'rendering-model-output-safely', 'ai-feature-basics-frontend', 'state-store-design', 'structured-output-tool-calls-gen-ui'],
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
      good: [
        'Store turns, not messages: one question with all its answers and which one is shown. Retry and regenerate add an answer, never a question. Each answer has an id and one state (waiting, writing, done, stopped, failed); closed answers ignore late words. History = question + shown answer.',
        'Follow the text until the reader scrolls up at all, resume near the end, on the button or on send. Enter sends unless Shift, `isComposing` or keyCode 229 (Safari). `memo` per turn (100 vs 600 renders), one status line for screen readers, draft waits while an answer is open.'
      ],
      code: { lang: 'js', tags: ['ai', 'state'], src: "const open = a => a.status === 'waiting' || a.status === 'writing';\nconst busy = turns => turns.some(t => t.answers.some(open));\nconst fresh = id => ({ id, text: '', status: 'waiting' });\nconst change = (turns, id, how) => turns.map(t => t.answers.some(a => a.id === id && open(a))   // closed answers never change\n  ? { ...t, answers: t.answers.map(a => (a.id === id ? { ...a, ...how(a) } : a)) } : t);\n\nfunction chat(turns, x) {\n  if (x.type === 'ask') return busy(turns) ? turns : [...turns, { id: x.turn, question: x.question, answers: [fresh(x.answer)], shown: 0 }];\n  if (x.type === 'again') return busy(turns) ? turns : turns.map((t, i) => i < turns.length - 1 ? t : { ...t, answers: [...t.answers, fresh(x.answer)], shown: t.answers.length });\n  if (x.type === 'text') return change(turns, x.answer, a => ({ text: a.text + x.add, status: 'writing' }));\n  if (x.type === 'end') return change(turns, x.answer, () => ({ status: x.status }));            // done, stopped, failed\n  if (x.type === 'show') return turns.map(t => (t.id === x.turn ? { ...t, shown: x.shown } : t));   // go back to an earlier answer\n  return turns;\n}\n// the model reads what the person sees\nconst history = turns => turns.flatMap(t => [{ role: 'user', text: t.question },\n  ...(t.answers[t.shown].text ? [{ role: 'assistant', text: t.answers[t.shown].text }] : [])]);\n\nconst sends = e => e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229;\n\n// scrolling: up at all = a person, stop following; near the end = follow again\nlet following = true, last = 0;\nconst gap = box => box.scrollHeight - box.scrollTop - box.clientHeight;\nconst onScroll = box => { if (box.scrollTop < last - 1 && gap(box) > 1) following = false; else if (gap(box) <= 60) following = true; last = box.scrollTop; };\nconst grown = box => { if (following) { box.scrollTop = box.scrollHeight; last = box.scrollTop; } };" }
    }
  });
})();
