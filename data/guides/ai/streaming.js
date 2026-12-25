(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what arrives, what is kept, which event goes out, what the page shows.
  const fr = (piece, rest, rk, out, ok2, page, pk, note) => `${T(12, 32, 'arrives', 'd-dim')}${B(90, 14, 618, 30, bl, [piece, M])}
    ${T(12, 74, 'kept', 'd-dim')}${B(90, 56, 290, 30, rk, [rest, M])}${T(396, 74, 'event', 'd-dim')}${B(452, 56, 256, 30, ok2, [out, M])}${T(12, 116, 'page', 'd-dim')}${B(90, 98, 618, 30, pk, [page, 'd-small'])}${T(12, 156, note)}`;

  registerGuide('streaming', {
    schema: 2,
    id: 'streaming', track: 'ai', order: 2, level: 'Medium',
    title: 'How do you stream a model’s reply into the page?',
    concepts: ['ai', 'async', 'networking', 'security'],
    verified: '2026-12-25',
    goal: '"The Long Blanket" writes bedtime stories. Zofia types "a bear who cannot sleep, five minutes", and an AI model writes. This takes 14 seconds, and for 14 seconds there is only a turning circle. The child gives up before the bear appears. So the team shows the story word by word. Now the first word comes after half a second, but on some evenings there are strange signs in place of letters, the page stops with "Unexpected end of JSON input", and after "Stop" the model goes on writing, and costs money. By the end of this guide you will be able to read a stream of text correctly, wherever it is cut, to draw it without making the page slow, to stop it all the way to the model, and to tell a finished story from one that broke off.',
    question: ['How do you show the answer of a language model while it is being written?'],
    ask: [
      'Why do you stream at all? Is the whole reply **finished earlier**?',
      'What can go wrong when a reply arrives in **pieces**?',
      'Why `fetch`, and not `EventSource`?',
      'How does **Stop** work, from the button to the model?',
      'The connection ends in the middle. How do you **notice** it, and what do you show?'
    ],
    plain: 'You begin to read after half a second, while the rest is still being written. You can stop at any time. If something breaks, the text that is already there stays, and the page says honestly that the end is missing.',
    expects: [
      'That streaming makes the **waiting** shorter, and not the work.',
      'That a piece from the network is **no message**: it can end in the middle of a line, and in the middle of a letter.',
      'That you check the status **before** reading, and that later errors come inside of the stream.',
      'That the page is drawn once per frame, and not once per word.',
      'That Stop closes the connection, and that the **server** then stops the model.',
      'That the end must be **said**. A stream that simply ends has broken off.'
    ],
    words: [
      ['Token', 'A piece of a word. Models write token by token.'],
      ['Stream', 'Data that you can use before all of it has arrived.'],
      ['Chunk, piece', 'What the network gives you at once. Its size means nothing.'],
      ['Time to first token', 'How long until the first word is there.'],
      ['Server-sent events (SSE)', 'A simple form for text streams: lines with `data:`, and an empty line after each event.'],
      ['`EventSource`', 'The tool of the browser for SSE. It only makes GET requests.'],
      ['`ReadableStream`', 'The body of an answer as a stream. You read piece after piece.'],
      ['`TextDecoderStream`', 'It turns bytes into text, and waits when a letter is not complete.'],
      ['`TransformStream`', 'A station in the middle: something goes in, something else comes out.'],
      ['Buffer', 'A place for what has arrived but is not complete yet.'],
      ['`AbortController`', 'The tool to stop a request.'],
      ['Upstream', 'The direction from your server to the model.'],
      ['Sign of life', 'An empty line from the server, so that nobody thinks that the connection is dead.'],
      ['Proxy', 'A server in between, for example a CDN. Some of them collect a stream before they send it on.']
    ],
    prereqs: [
      ['ai-feature-basics-frontend', 'what a token is, and why the key stays on the server'],
      ['async-js', 'promises, `await` and loops'],
      ['frontend-api-client', 'status codes, errors and stopping a request']
    ],
    analogy: {
      title: 'the paper strips under the door',
      paras: [
        'Behind a closed door somebody writes a story on a long strip of paper, and pushes it through under the door. You sit on the other side and read aloud. That is lovely, because you can begin at once. But the strip does not come through nicely, sentence by sentence. It is **torn anywhere**: in the middle of a sentence, in the middle of a word, once even through the letter B.',
        'If you read each piece aloud as it is, you say nonsense. So you keep the **last torn piece** in your hand, wait for the next one, hold both together, and only then read. If you want no more, it is not enough to go away from the door: you must **knock**, so that the person inside stops writing. And one more thing. If no paper comes any more, is the story over, or has the person fallen asleep? You only know if there is a strip at the end that says "**The End**".'
      ]
    },
    figures: [
      {
        id: 'wait', viewBox: '0 0 720 200', title: 'The same 14 seconds',
        desc: 'Two bars of 14 seconds. Above, without streaming: 14 seconds of waiting, then everything. Below, with streaming: half a second of waiting, then text grows until second 14. A mark at 5 seconds: Zofia could stop here, because the story is about the wrong bear.',
        caption: 'The model does not write faster. But **reading begins** after half a second, and a wrong story can be stopped after five.',
        svg: `${T(12, 48, 'all at once', 'd-bold')}${B(130, 28, 560, 34, bad, ['14 seconds of nothing', 'd-small'])}${A('M690 45 H710')}${T(12, 108, 'streamed', 'd-bold')}${B(130, 88, 22, 34, bad)}${B(154, 88, 536, 34, ok, ['reading', 'd-small'])}<path class="d-line d-dash" d="M330 80 V146"/>${T(336, 142, 'after 5 s: "No, a brown bear!" and Stop', 'd-small')}${[0, 7, 14].map(s => T(130 + s * 40, 178, s + ' s', S + (s ? ' d-mid' : ''))).join('')}`
      },
      {
        id: 'cuts', viewBox: '0 0 720 220', title: 'Three places where a piece can be cut',
        desc: 'An event with two lines and an empty line. Cut one goes through the two bytes of the letter ä: half a letter. Cut two goes through the JSON text: half a message. Cut three lies between the two line ends: half an end. A fourth case: two whole events in one piece.',
        caption: 'The network cuts by **size**, and knows nothing of letters, lines or messages.',
        svg: `${B(12, 24, 200, 36, bl, ['event: text\\n', M])}${B(212, 24, 340, 36, bl, ['data: {"add":"the bear Bärli slept"}\\n', M])}${B(552, 24, 60, 36, bl, ['\\n', M])}${[[419, '1', 'half a letter', 'TextDecoderStream waits'], [322, '2', 'half a message', 'keep the rest, wait for the line'], [552, '3', 'half an end', 'only an empty line ends an event']].map(([x, n, a, b], i) => `<path class="d-line d-dash" d="M${x} 14 V${76}"/>${T(x, 92, n, 'd-warn d-mid')}${T(12, 124 + i * 28, n, 'd-warn')}${T(34, 124 + i * 28, a, 'd-bold')}${T(180, 124 + i * 28, b)}`).join('')}${T(12, 212, 'And sometimes three whole messages come in one piece.', 'd-dim')}`
      },
      {
        id: 'pipe', viewBox: '0 0 720 186', title: 'From bytes to a page',
        desc: 'Five stations in a row: res.body with bytes, TextDecoderStream with whole letters, eventStream with whole events, the text so far, and the page, drawn once per frame. Below the stations, what each one may hold back: half a letter, half a line, nothing, the new words of this frame.',
        caption: 'Each station **holds back** what is not complete, and gives on only whole things.',
        svg: `${[['res.body', 'bytes', gr], ['TextDecoderStream', 'whole letters', bl], ['eventStream()', 'whole events', bl], ['text so far', 'one long text', ye], ['page', '60 times a second', ok]].reduce(([o, x], [a, b, f], i) => { const w = [96, 164, 140, 122, 122][i]; return [o + B(x, 24, w, 56, f, [a, i < 3 ? M : 'd-bold'], [b, S]) + (i < 4 ? A(`M${x + w + 1} 52 H${x + w + 10}`) : '') + T(x + w / 2, 116, ['', 'keeps half a letter', 'keeps half a line', '', 'waits for the frame'][i], 'd-small d-mid'), x + w + 13]; }, ['', 12])[0]}${T(12, 164, 'If the stream ends while something is held back, it was never complete, and it is thrown away.', 'd-dim')}`
      },
      {
        id: 'stop', viewBox: '0 0 720 206', title: 'Stop goes all the way',
        desc: 'Three boxes: page, your server, the model. The page calls abort, the connection closes. The server hears the event close, and calls abort towards the model. The model stops writing. If the server does not listen, the model writes to the end, and nobody reads it.',
        caption: 'Closing the page is a Stop, too. The server gets the **same** event for both.',
        svg: `${B(12, 24, 150, 52, bl, ['page', 'd-bold'], ['stop.abort()', M])}${A('M166 50 H276', '-bad')}${T(221, 40, 'closed', 'd-small d-mid')}${B(280, 24, 170, 52, ye, ['your server', 'd-bold'], ["res.on('close')", M])}${A('M454 50 H554', '-good')}${T(504, 40, 'abort', 'd-small d-mid')}${B(558, 24, 150, 52, ok, ['the model', 'd-bold'], ['stops writing', S])}
          ${B(12, 118, 150, 40, bl, ['page: stopped', 'd-small'])}${A('M166 138 H276', '-bad')}${B(280, 118, 170, 40, bad, ['does not listen', 'd-small'])}${B(558, 118, 150, 40, bad, ['writes 2,000 words', 'd-small'])}${A('M554 138 H454')}${T(504, 128, 'more', 'd-small d-mid')}${T(12, 194, 'Below: the button looks right, and the bill grows.', 'd-dim')}`
      },
      {
        id: 'ends', viewBox: '0 0 720 236', title: 'Six ways to end',
        desc: 'Rows: end event, done, the text is complete. Stopped by the user, the text stays, no error. Status not 200, refused, a normal error message. Error event in the stream, failed, the text stays, try again. The stream ends without an end event, cut off, the text stays, the end is missing. Nothing for 20 seconds, silent, the text stays, try again.',
        caption: 'Only the first line is a **finished** story. The fifth looks the same if you do not check.',
        svg: `${T(12, 18, 'what happens', S)}${T(332, 18, 'state', S)}${T(462, 18, 'what the page says', S)}${[['the event "end" arrives', 'done', 'nothing more', ok], ['Zofia presses Stop', 'stopped', '"Stopped." No red colour.', gr], ['the status is 429 or 500', 'refused', '"Please try again in a minute."', bad], ['an event "error" arrives', 'failed', 'the text, and "It broke off."', bad], ['the stream ends without "end"', 'cut off', 'the text, and "The end is missing."', bad], ['nothing for 20 seconds', 'silent', 'the text, and "No answer any more."', ye]].map(([w, s, p, f], i) => `${T(12, 46 + i * 34, w)}${B(326, 27 + i * 34, 120, 27, f, [s, 'd-small'])}${T(462, 46 + i * 34, p, 'd-small')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'pieces', viewBox: '0 0 720 170', title: 'Seven pieces, one sentence',
      desc: 'Seven frames. Each shows the piece that arrives, what is kept, the event that goes out, and the page. A half line, the rest of the line, the empty line that ends the event, two events in one piece, half a letter, its other half, and the end event.',
      svg: `<g class="step-frame" data-caption="Step 1: the first piece ends in the middle of the message. Nothing can be done with it yet.">${fr('event: text\\ndata: {"add":"On', 'data: {"add":"On', ye, 'none yet', no, 'The bear is thinking…', gr, 'JSON.parse would throw an error here.')}</g>
        <g class="step-frame" data-caption="Step 2: the second piece brings the rest of the line. The event is still open, because the empty line is missing.">${fr('ce there "}\\n', 'an open event', ye, 'none yet', no, 'The bear is thinking…', gr, 'The line is complete, the event is not.')}</g>
        <g class="step-frame" data-caption="Step 3: one single line end. It makes the empty line, and the event goes out.">${fr('\\n', 'nothing', no, 'text: "Once there "', ok, 'Once there', ok, 'The first words appear, after half a second.')}</g>
        <g class="step-frame" data-caption="Step 4: now two whole events come in one piece. Both go out, one after the other.">${fr('event: text\\ndata: {"add":"was "}\\n\\nevent: text\\ndata: {"add":"a "}\\n\\n', 'nothing', no, 'two events', ok, 'Once there was a', ok, 'The page is drawn only once, because both came in the same frame.')}</g>
        <g class="step-frame" data-caption="Step 5: a piece ends in the middle of the letter ä in Bärli. One of its two bytes is missing.">${fr('event: text\\ndata: {"add":"bear, B… and one byte of ä', '1 byte, and a line', ye, 'none yet', no, 'Once there was a', ok, 'The decoder keeps the single byte for itself.')}</g>
        <g class="step-frame" data-caption="Step 6: the other byte and the end of the event. The name is whole.">${fr('one byte … rli"}\\n\\n', 'nothing', no, 'text: "bear, Bärli"', ok, 'Once there was a bear, Bärli', ok, 'Without a decoder that waits, there would be two signs for "unknown" here.')}</g>
        <g class="step-frame" data-caption="Step 7: the event end. Now the page knows that the story is complete, and not only that nothing comes any more.">${fr('event: end\\ndata: {}\\n\\n', 'nothing', no, 'end', ok, 'Once there was a bear, Bärli. The end.', ok, 'The state changes from "is writing" to "done".')}</g>`
    }],
    bigPicture: [
      'A model writes a reply piece by piece. If your server waits until the last word and then sends everything, the user waits for the whole time. If it passes each piece on, the user begins to read at once.',
      { figure: 'wait' },
      'Be honest about what this brings. The reply is **not finished earlier**. But the time to the first word is what people feel as "slow" or "quick". And they can stop when the answer goes in the wrong direction.',
      'The price is that a simple request becomes a small process with a beginning, a middle and several possible ends. This guide goes from the bytes to the page. How a whole conversation is built, with questions, a list and scrolling, is the topic of the next guide in this track. How to show formatted text from a model safely has a Hard guide of its own.'
    ],
    stepsIntro: [
      'The wire first, then the page, then the ends.'
    ],
    steps: [
      {
        title: 'choose a simple form, and `fetch`',
        body: [
          'The server sends text in the form of **server-sent events**: a line with the kind of event, a line with the data, and an **empty line** at the end. Most services with models use it, each with other names for the events. Your page should not know these names. Your own server translates them into your own three: `text`, `end` and `error`. Then you can change the model without touching the page.',
          'The browser has a tool for this form, `EventSource`. It does not fit here. It can only send GET, without a body, without headers of its own, and after a break it **connects again by itself**. With a model, that would mean: a second reply, and a second bill. So use `fetch` with POST and read the body yourself.',
          'Look at the status **first**. `if (!res.ok)` is a normal error, with a normal message, before the first word. After that the status is 200, and it cannot change any more.'
        ]
      },
      {
        title: 'never trust a piece',
        body: [
          { figure: 'cuts' },
          'On your own computer, each piece is exactly one event. So the code with `JSON.parse(piece)` works for weeks. Then somebody reads in a train, and the pieces are cut elsewhere. This is the most frequent fault in such code, and it cannot be found by looking at the page at home.',
          'So put stations in a row. `TextDecoderStream` makes letters out of bytes. If a letter is not complete, it waits. The bear 🐻 has four bytes, and with a new decoder for each piece it becomes two unknown signs. The second station collects lines and gives on only **whole events**.',
          { figure: 'pipe' },
          'How do you test this? Take one text with everything difficult in it: an emoji, Japanese letters, two kinds of line ends, a half event at the end. Cut it at **every possible place**, and once into single bytes. The result must always be the same. In our lab, this is one short loop, and it compares the result with a well-known library as well.'
        ]
      },
      {
        title: 'draw once per frame',
        body: [
          'A quick model sends a hundred pieces in a second. A screen shows 60 pictures in a second. So drawing after each piece is wasted work. And the work grows, because each time the **whole** text so far is turned into HTML: at the end of a long story, a hundred times per second.',
          'So collect the pieces in a plain variable, and draw at most once per frame, with `requestAnimationFrame`. In our test, 300 pieces became 60 drawings. At the end, draw **once more** without waiting, or the last words are missing when the tab is in the background, where there are no frames.',
          'If the text is formatted, even 60 times may be too much. Then draw every 100 milliseconds, or split the text into paragraphs that are finished and one that still grows. Only the last one changes. And treat the text as text: use `textContent`. What a model writes is foreign input, like a comment from a stranger.'
        ]
      },
      {
        title: 'let Stop reach the model',
        body: [
          { figure: 'stop' },
          'In the page, Stop is one line: `stop.abort()`. The reading ends, and the connection is closed. The text so far **stays**, and there is no error message. The user wanted this.',
          'The second half is on the server, and it is forgotten very often. Listen to `res.on("close")`, and pass the stop on to the request to the model. Otherwise the model writes to the end, and you pay for words that nobody reads. The same event comes when somebody closes the tab or the train goes into a tunnel.',
          'Test it for real, with a pretended model that counts. In our test, the model had to stand still after Stop, and still 40 milliseconds later.'
        ]
      },
      {
        title: 'know that the end was the end',
        body: [
          { figure: 'ends' },
          'When a server falls over or a proxy closes the connection after 60 seconds, `reader.read()` often simply says `done: true`. There is no error. The story ends with "and then the bear", and your page shows it as finished.',
          'So the server says the end **expressly**, with an event `end`. If the stream is over without it, the state is "cut off". For the same reason, an error in the middle is an **event**, because the status 200 has long been sent. Do not put the message of the model service into it. It may contain names of your system.',
          'And there is a quiet kind: nothing comes any more, and the connection does not close either. Set a clock that starts anew with each piece. After 20 seconds of silence, stop. So that a model that thinks for a long time is not cut off, the server sends a **sign of life** every ten seconds: a line that begins with a colon and means nothing.'
        ]
      },
      {
        title: 'look at the way in between',
        body: [
          'It works on your computer, and on the live page everything still comes at once at the end. Then somebody in between is **collecting**. It is usually a proxy or a CDN, or the compression, which waits until it has enough to press.',
          'Three headers help: `content-type: text/event-stream`, `cache-control: no-store, no-transform`, and for nginx `x-accel-buffering: no`. Then look at the way of your own server: some frameworks and some hosts wait for the whole answer before they send anything, or end a function after 30 seconds. Try it with a slow, pretended model **on the real host**, before you build the page.',
          'And if the page reads slowly, the server must wait, too. `res.write` says `false` when its box is full. Then wait for `drain`, and do not collect a whole novel in memory.'
        ]
      },
      {
        title: 'put it into words, also for a screen reader',
        body: [
          { stepper: 'pieces' },
          'The page has clear states: it waits, it writes, and then one of the ends. One variable, and not four true-or-false values. While it waits for the first word, show that something is happening. While it writes, show the Stop button in the same place where Send was.',
          'Do not put the growing text into a live region. A screen reader would begin anew with each word. Say "is writing" at the beginning and "the story is complete" at the end, in a small region of its own, and leave the text itself to be read in peace.',
          'And after a break: offer "Try again", and **keep** what is there. Going on at the same place is possible only if the server stores the reply while it is written. This is worth it for replies of several minutes, and for a bedtime story it is not.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which form for which case?' },
      { table: { title: 'Four ways to bring text piece by piece', head: ['Way', 'Good for', 'Not good for'], rows: [['`fetch` with SSE lines', 'one question, one reply', 'nothing important, take it first'], ['`fetch` with one JSON per line', 'the same, with less text around it', 'tools that expect SSE'], ['`EventSource`', 'news that the server sends for hours, such as a bell', 'POST, headers, replies that cost money'], ['WebSocket', 'both sides speak at any time, voice', 'a simple reply: more to run and to protect'], ['no stream', 'short answers under a second, and data that must be complete', 'long texts']] } },
      { callout: { kind: 'staff', paras: ['Do not stream what must be **checked** first. If a reply decides about money, or must be valid JSON for a form, wait for the whole and check it. Half a price is worse than a circle that turns.'] } }
    ],
    staffIntro: 'A senior answer adds four things: what to measure, going on after a break, checking text that has already been shown, and load.',
    staffPoints: [
      { title: 'Measure four numbers', body: [
        '**Time to the first word**, at the page and not at the server, because the way in between is part of it. **Words per second**, and the longest pause. How often people press **Stop**, and after how many seconds: many early stops mean that the answers begin badly. And the share of replies that end without `end`. This last number should be near zero. If it is two in a hundred, a proxy has a time limit that nobody told you about.'
      ] },
      { title: 'Going on after a break', body: [
        'For a report that takes three minutes, a break after two is expensive. Then the server does the work **apart from the connection**. It writes each event with a number into a store, and the page reads from there. After a break, the page asks: "everything after number 412, please." The form of SSE has a field `id` for this. Now closing the page no longer means Stop, so Stop becomes a request of its own. That is a different system, with stored text of people. Build it when you need it.'
      ] },
      { title: 'What was shown cannot be taken back', body: [
        'If your service checks replies for things that must not be there, a check at the end comes too late: the user has read it. A check for each word knows too little. A usual way is in between: hold back the last sentence or two, check them, and then let them go. It costs half a second. For a page with stories for children, I would do this. And if the check says no in the middle, the page needs a state for it that is not "error".'
      ] },
      { title: 'A thousand open lines', body: [
        'A normal request is over after 100 milliseconds. A stream is open for 15 seconds. So with the same number of visitors, your server has a hundred times as many open connections. Look at the limits: open files, the proxy, the number of functions at the same time, and how long one may run. At a release, let old servers finish their open streams before they stop. And give each account a limit for replies at the same time, or one script empties your purse.'
      ] }
    ],
    walks: [
      { label: 'events.js: whole events out of torn pieces', lang: 'js',
        code: `// Text comes in pieces that are cut anywhere. Whole events go out.
// An event ends with an empty line:  event: text\\ndata: {"add":"Once"}\\n\\n
export function eventStream() {
  let rest = '', name = '', data = [];
  function line(text, out) {
    if (text === '') { if (data.length) out.enqueue({ event: name || 'message', data: data.join('\\n') }); name = ''; data = []; return; }
    if (text.startsWith(':')) return;                                  // a sign of life, without content
    const at = text.indexOf(':'), key = at < 0 ? text : text.slice(0, at), value = at < 0 ? '' : text.slice(at + 1).replace(/^ /, '');
    if (key === 'event') name = value; else if (key === 'data') data.push(value);
  }
  return new TransformStream({
    transform(piece, out) {
      rest += piece;
      for (let m; (m = /\\r\\n|\\n|\\r(?!$)/.exec(rest));) { line(rest.slice(0, m.index), out); rest = rest.slice(m.index + m[0].length); }
    },
    // What is left at the end was never finished. It is thrown away.
  });
}`,
        notes: [
          '`rest` is the torn piece in your hand.',
          'A `\\r` at the very end of a piece is kept, because the `\\n` that belongs to it may come with the next one.',
          'For a project, `eventsource-parser` does the same and also knows the fields `id` and `retry`.'
        ] },
      { label: 'read.js: one reply, with all its ends', lang: 'js',
        code: `import { eventStream } from './events.js';

export class StreamError extends Error { constructor(kind, status) { super(kind); this.kind = kind; this.status = status; } }

// Calls onText for each piece. Ends with 'done' or 'stopped', or throws. The text so far is never lost: the caller has it.
export async function readReply(url, { body, signal, onText, quiet = 20_000 }) {
  const silence = new AbortController(); let timer;
  const alive = () => { clearTimeout(timer); timer = setTimeout(() => silence.abort(), quiet); };
  try {
    alive();
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.any([signal, silence.signal].filter(Boolean)) });
    if (!res.ok) throw new StreamError('refused', res.status);                      // before the first word: a normal answer

    const reader = res.body.pipeThrough(new TransformStream({ transform(b, out) { alive(); out.enqueue(b); } }))
      .pipeThrough(new TextDecoderStream()).pipeThrough(eventStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new StreamError('cut off');                                    // the line ended, but nobody said "end"
      const data = JSON.parse(value.data);
      if (value.event === 'text') onText(data.add);
      else if (value.event === 'end') return 'done';
      else if (value.event === 'error') throw new StreamError('failed');             // after 200, an error is an event
    }
  } catch (error) {
    if (signal?.aborted) return 'stopped';
    if (silence.signal.aborted) throw new StreamError('silent');
    throw error instanceof StreamError ? error : new StreamError('cut off');
  } finally { clearTimeout(timer); }
}`,
        notes: [
          '`alive()` is called for each piece, also for a sign of life. Only real silence sets it off.',
          'You could also write `for await (const x of res.body)`. All current browsers know this since September 2026, so `getReader()` is still the safer choice.'
        ] },
      { label: 'paint.js: once per frame', lang: 'js',
        code: `// Words come 100 times in a second. The page is drawn at most once per frame.
export function createPainter(draw, next = requestAnimationFrame) {
  let text = '', waiting = false;
  return {
    add(piece) { text += piece; if (!waiting) { waiting = true; next(() => { waiting = false; draw(text); }); } },
    now() { draw(text); return text; },                                 // at the end: do not wait for a frame
  };
}`,
        notes: ['`now()` is for the end, and for a tab in the background.'] },
      { label: 'server.js: passing on, and stopping', lang: 'js',
        code: `import { createServer } from 'node:http';

const event = (name, data) => \`event: \${name}\\ndata: \${JSON.stringify(data)}\\n\\n\`;

// model(prompt, signal) gives pieces of text, one after the other.
export function createReplyServer(model, { sign = 10_000 } = {}) {
  return createServer(async (req, res) => {
    let body = ''; for await (const part of req) body += part;
    const { prompt } = JSON.parse(body);
    if (!prompt) return res.writeHead(422).end();

    const stop = new AbortController();
    res.on('close', () => stop.abort());                               // the page has gone: the model must stop, too
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' });
    const beat = setInterval(() => res.write(': still here\\n\\n'), sign);
    try {
      for await (const add of model(prompt, stop.signal)) if (!res.write(event('text', { add }))) await new Promise(r => { res.once('drain', r); res.once('close', r); });
      res.write(event('end', {}));
    } catch { if (!stop.signal.aborted) res.write(event('error', {})); }   // no details of the model for the page
    finally { clearInterval(beat); res.end(); }
  });
}`,
        notes: [
          '`model` is any function that gives text piece by piece and listens to a signal. The libraries of the big services can do both.',
          'Left out: sign-in, limits, and a check of the length of the question. Without them, do not put this on the internet.'
        ] },
      { label: 'stream.test.js: cut everywhere', lang: 'js',
        code: `// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest';
import { createServer } from 'node:http';
import { setTimeout as pause } from 'node:timers/promises';
import { createParser } from 'eventsource-parser';
import { eventStream } from './events.js';
import { readReply } from './read.js';
import { createPainter } from './paint.js';
import { createReplyServer } from './server.js';

const bytes = new TextEncoder().encode('event: text\\ndata: {"add":"Der Bär 🐻 schläft"}\\n\\n: still here\\n\\nevent: text\\r\\ndata: {"add":" こんにちは"}\\r\\n\\r\\nevent: end\\ndata: {}\\n\\ndata: half');
async function pass(pieces) {
  const out = []; const source = new ReadableStream({ start(c) { pieces.forEach(p => c.enqueue(p)); c.close(); } });
  const reader = source.pipeThrough(new TextDecoderStream()).pipeThrough(eventStream()).getReader();
  for (let r; !(r = await reader.read()).done;) out.push(r.value); return out;
}
const theirs = pieces => { const out = [], d = new TextDecoder(), p = createParser({ onEvent: e => out.push({ event: e.event ?? 'message', data: e.data }) }); pieces.forEach(x => p.feed(d.decode(x, { stream: true }))); return out; };

test('cut at every place: always the same three events, and the same as eventsource-parser', async () => {
  const whole = await pass([bytes]);
  expect(whole.map(e => e.event)).toEqual(['text', 'text', 'end']);
  expect(JSON.parse(whole[0].data).add).toBe('Der Bär 🐻 schläft');
  for (let i = 1; i < bytes.length; i++) expect(await pass([bytes.slice(0, i), bytes.slice(i)])).toEqual(whole);
  expect(await pass(Array.from(bytes, b => Uint8Array.of(b)))).toEqual(whole);
  for (let i = 1; i < bytes.length; i += 7) expect(theirs([bytes.slice(0, i), bytes.slice(i)])).toEqual(whole);
});

test('without stream: true, a letter breaks', () => {
  const bear = new TextEncoder().encode('🐻'), d = new TextDecoder();
  expect(d.decode(bear.slice(0, 2)) + d.decode(bear.slice(2))).not.toBe('🐻');
  const good = new TextDecoder();
  expect(good.decode(bear.slice(0, 2), { stream: true }) + good.decode(bear.slice(2))).toBe('🐻');
});

const open = []; afterEach(() => { while (open.length) { const s = open.pop(); s.closeAllConnections(); s.close(); } });
const listen = async server => { open.push(server); await new Promise(r => server.listen(0, r)); return \`http://localhost:\${server.address().port}\`; };
const words = ['Once ', 'there ', 'was ', 'a ', 'bear.'];

test('a whole reply', async () => {
  const url = await listen(createReplyServer(async function* () { for (const w of words) { await pause(2); yield w; } }));
  let text = ''; expect(await readReply(url, { body: { prompt: 'x' }, onText: t => { text += t; } })).toBe('done');
  expect(text).toBe('Once there was a bear.');
  await expect(readReply(url, { body: { prompt: '' }, onText() {} })).rejects.toMatchObject({ kind: 'refused', status: 422 });
});

test('stop reaches the model, and the text stays', async () => {
  let made = 0, stopped = false;
  const url = await listen(createReplyServer(async function* (p, signal) { try { while (!signal.aborted) { await pause(5, null, { signal }); made++; yield 'word '; } } finally { stopped = true; } }));
  const stop = new AbortController(); let text = '';
  expect(await readReply(url, { body: { prompt: 'x' }, signal: stop.signal, onText: t => { text += t; if (text.length >= 25) stop.abort(); } })).toBe('stopped');
  await vi.waitFor(() => expect(stopped).toBe(true));
  const then = made; await pause(40); expect(made).toBe(then); expect(text).toBe('word '.repeat(5));
});

test('the model fails in the middle, the line is cut, nobody speaks', async () => {
  const half = async function* () { yield 'Once '; throw new Error('secret detail'); };
  let text = ''; const onText = t => { text += t; };
  await expect(readReply(await listen(createReplyServer(half)), { body: { prompt: 'x' }, onText })).rejects.toMatchObject({ kind: 'failed' });
  expect(text).toBe('Once ');
  const cut = await listen(createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/event-stream' }); r.write('event: text\\ndata: {"add":"Once "}\\n\\nevent: te'); setTimeout(() => r.end(), 10); }));
  await expect(readReply(cut, { body: {}, onText })).rejects.toMatchObject({ kind: 'cut off' });
  const mute = await listen(createServer((q, r) => { r.writeHead(200); r.write(': hello\\n\\n'); }));
  await expect(readReply(mute, { body: {}, onText, quiet: 60 })).rejects.toMatchObject({ kind: 'silent' });
});

test('signs of life keep a slow reply alive', async () => {
  const url = await listen(createReplyServer(async function* () { await pause(200); yield 'late'; }, { sign: 20 }));
  let text = ''; expect(await readReply(url, { body: { prompt: 'x' }, quiet: 100, onText: t => { text += t; } })).toBe('done'); expect(text).toBe('late');
});

test('300 pieces, few drawings', () => {
  const frames = [], drawn = []; const p = createPainter(t => drawn.push(t.length), f => frames.push(f));
  for (let i = 0; i < 300; i++) { p.add('ab'); if (i % 5 === 4) frames.splice(0).forEach(f => f()); }
  expect(drawn).toHaveLength(60); expect(p.now()).toHaveLength(600);
});`,
        notes: [
          'These 7 tests passed with Vitest 5.1.2 on Node 24, with real connections on the same computer, and gave the same events as eventsource-parser 4.1.3.',
          'The model is pretended. No real service, no CDN and no real browser were used.'
        ] }
    ],
    demos: [
      {
        title: 'Cut the strip yourself',
        intro: 'Move the two cuts. The left reader takes each piece as it comes. The right one waits for the end of the event.',
        markup: `<div class="demo-controls"><label>First cut <input type="range" class="sp-a" min="1" max="40" value="22"></label><label>Second cut <input type="range" class="sp-b" min="1" max="60" value="45"></label></div>
          <div class="demo-stage"><div class="sp-strip"></div><div class="sp-two"><div class="sp-box"><strong>takes each piece</strong><ol class="sp-bad"></ol></div><div class="sp-box"><strong>waits for whole events</strong><ol class="sp-good"></ol></div></div></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-strip{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.sp-piece{border:1px solid #60a5fa;border-radius:6px;padding:5px 8px;font-family:ui-monospace,monospace;font-size:.82em;overflow-wrap:anywhere}:root[data-theme="light"] .sp-piece{border-color:#1d4ed8}.sp-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.sp-box{border:1px solid #8791a7;border-radius:10px;padding:10px 12px}.sp-box ol{margin:8px 0 0;padding-left:20px;display:grid;gap:5px;font-size:.9em}.sp-box li{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), bytes = new TextEncoder().encode('data: {"add":"The bear 🐻 "}\n\ndata: {"add":"slept."}\n\n'); $('.sp-a').max = $('.sp-b').max = bytes.length - 1;
          const show = t => t.replaceAll('\n', '\\n');
          function draw() {
            const [a, b] = [+$('.sp-a').value, +$('.sp-b').value].sort((x, y) => x - y), pieces = [bytes.slice(0, a), bytes.slice(a, b), bytes.slice(b)].filter(p => p.length);
            G.put($('.sp-strip'), ...pieces.map(p => G.el('span', { class: 'sp-piece' }, show(new TextDecoder().decode(p)))));
            let wrong = 0;
            G.put($('.sp-bad'), ...pieces.map(p => { let text; try { text = JSON.parse(new TextDecoder().decode(p).replace(/^data: /, '')).add; } catch (e) { wrong++; text = 'error: ' + e.message.slice(0, 60); } return G.el('li', {}, text); }));
            const decoder = new TextDecoder(); let rest = ''; const steps = pieces.map(p => { rest += decoder.decode(p, { stream: true }); const parts = rest.split('\n\n'); rest = parts.pop(); return parts.map(x => JSON.parse(x.slice(6)).add).join('') || 'waits'; });
            G.put($('.sp-good'), ...steps.map(t => G.el('li', {}, t)));
            const whole = steps.filter(t => t !== 'waits').join('');
            G.put($('.sp-read'), 'Left: ' + wrong + ' of ' + pieces.length + ' pieces end in an error. Right: "' + whole + '"');
          }
          ['.sp-a', '.sp-b'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Put a cut into the bear. The strip then shows the sign for an unknown letter. Is there any place for the cuts where the left reader works?'
      },
      {
        title: 'A story, with and without waiting',
        intro: 'A pretended model writes a short story. Choose the way and the ending, and stop it if you like.',
        markup: `<div class="demo-controls"><label>Way <select class="st-way"><option value="stream">word by word</option><option value="all">all at once</option></select></label><label>What happens <select class="st-end"><option value="end">it goes well</option><option value="cut">the line breaks</option></select></label><button type="button" class="st-go">Write a story</button><button type="button" class="st-stop" disabled>Stop</button></div>
          <div class="demo-stage"><p class="st-text"></p></div><p class="demo-readout st-read" aria-live="polite"></p>`,
        css: '.st-text{min-height:96px;margin:0;font-size:1.05em;line-height:1.6}',
        js(root, G) {
          const $ = s => root.querySelector(s), WORDS = 'Once there was a bear who could not sleep. The bear counted the stars, but the stars moved. Then a small owl said: do not count them, listen to them. And the bear listened, and slept.'.split(' ');
          let timer = null, start = 0, first = 0, shown = 0;
          const seconds = () => ((performance.now() - start) / 1000).toFixed(1);
          function finish(text) { clearInterval(timer); timer = null; $('.st-go').disabled = false; $('.st-stop').disabled = true; G.put($('.st-read'), text); }
          $('.st-go').addEventListener('click', () => {
            const stream = $('.st-way').value === 'stream', cut = $('.st-end').value === 'cut'; let made = 0; shown = first = 0; start = performance.now();
            G.put($('.st-text')); $('.st-go').disabled = true; $('.st-stop').disabled = false; G.put($('.st-read'), 'Waiting for the first word.');
            timer = setInterval(() => {
              made++;
              if (stream) { if (!first) { first = seconds(); G.put($('.st-read'), 'The first word came after ' + first + ' s. It is writing.'); } shown = made; G.put($('.st-text'), WORDS.slice(0, made).join(' ')); }
              if (cut && made === 20) { finish(stream ? 'Broken off. 20 words are still there, and the end is missing.' : 'Broken off. The model had written 20 words, and you see none of them.'); return; }
              if (made === WORDS.length) { G.put($('.st-text'), WORDS.join(' ')); finish('Complete after ' + seconds() + ' s. First word after ' + (first || seconds()) + ' s.'); }
            }, 90);
          });
          $('.st-stop').addEventListener('click', () => { finish('Stopped after ' + seconds() + ' s. ' + shown + ' words stay on the page.'); });
          G.put($('.st-read'), 'Nothing written yet.');
        },
        read: 'The story takes the same time in both ways. Compare the first word, and compare what is left when the line breaks.'
      }
    ],
    mistakes: [
      { wrong: '`JSON.parse` for each piece from the network.', right: 'A piece is not a message. Collect until the empty line, then read.' },
      { wrong: 'A new `TextDecoder` for each piece.', right: 'Letters with several bytes break. Take one decoder with `stream: true`, or `TextDecoderStream`.' },
      { wrong: '`EventSource`, because it is made for SSE.', right: 'It cannot send POST, and it connects again by itself. With a model you pay twice.' },
      { wrong: 'When the stream is over, the reply is complete.', right: 'It can also be broken off. Only an event `end` says that it is complete.' },
      { wrong: 'Stop only hides the text.', right: 'Close the connection, and let the server stop the model.' },
      { wrong: 'After an error, the text is taken away.', right: 'Keep it. Half a story is better than an empty page.' },
      { wrong: 'The state changes with each token.', right: 'Collect, and draw once per frame. Then draw once more at the end.' }
    ],
    say: [
      'Streaming does not make the reply finish earlier. It makes the first word come after half a second in place of 14, and people can stop.',
      'I use `fetch` with POST and server-sent events. First I check the status. Then I read through a text decoder and a small parser that keeps what is not complete, because the network cuts anywhere.',
      'I collect the text and draw once per frame. Stop aborts the request, and the server listens to the closed connection and stops the model.',
      'There is an explicit end event. Without it, the reply is cut off, and I say so. An error after the first word is an event, too, because the status has already been sent. In each case, the text that is there stays.'
    ],
    follow: [
      ['How do you do this with React, and who holds the text?', 'The text so far lives outside of the state, in the painter. Once per frame it goes into the state of **one** component, the message that is growing. The list around it does not change. When the reply ends, the full text goes into the normal store. In an effect, the clean-up calls `abort()`, so leaving the page stops the model. The next guide builds the whole conversation in this way.'],
      ['Can you use the server functions of a framework for it?', 'Often yes, and it saves work: the framework sends pieces and the page gets them. I look at three things before. Does Stop reach the server? Does the end arrive as a value of its own? And does the host really send piece by piece? If one of the three is missing, I take a normal route that gives back a stream.'],
      ['How do you test it in the browser, with the network of a train?', 'With a route that sends a stored reply in pieces of random size and with random pauses, from a fixed start number, so that a fault can be repeated. Another switch cuts the line after a random piece. I let this run in a browser test for a few minutes at night. The developer tools can also slow the network down, but they do not cut in the middle of a letter on request.'],
      ['The model sends a picture or a call of a function in the middle of the text. What now?', 'That is another kind of event. My server gives each kind its own name, and the page has a list of parts and not one long string: text, picture, "is looking up the weather". An event that the page does not know is passed over, so that an old page does not break when the server learns something new. A call of a function is used only when it is complete, because half of its JSON means nothing.'],
      ['Is HTTP/2 or HTTP/3 important here?', 'A little. With HTTP/1.1, a browser opens about six connections to one host. Six open streams, and everything else waits. With HTTP/2 and HTTP/3, many streams share one connection. So I check that the way from the browser to the CDN uses them. For one reply at a time, nobody notices the difference.']
    ],
    quiz: [
      ['Without streaming, a reply takes 14 seconds. With streaming?', 'Also about 14. But the first word is there after half a second.'],
      ['A piece ends with `{"add":"On`. What do you do?', 'Keep it and wait for the next piece. The event is complete only after an empty line.'],
      ['Why does 🐻 sometimes become two unknown signs?', 'It has four bytes, and a cut went through them. Each half was decoded alone.'],
      ['The status is 200, and in the middle the model fails. How does the page learn it?', 'From an event `error` in the stream. The status cannot change any more.'],
      ['`reader.read()` says `done: true`, but there was no event `end`. What does this mean?', 'The reply was cut off. Show the text and say that the end is missing.'],
      ['Zofia presses Stop. What must the server do?', 'Notice that the connection was closed, and stop the request to the model.'],
      ['On the live page, everything comes at once at the end. Where do you look?', 'In between: a proxy, a CDN, compression or a host that collects the answer first.']
    ],
    takeaways: [
      'The first word comes sooner, the last one does not.',
      'A piece from the network is not a message, and not even a letter.',
      '`fetch` with POST, then decoder, then parser, then page.',
      'Test with a cut at every place.',
      'Draw once per frame, and once at the end.',
      'Stop must reach the model.',
      'Say the end expressly. Silence is not an end.',
      'Whatever happens, keep the text that is there.'
    ],
    related: ['ai-chat-ui-state-scroll', 'ai-feature-basics-frontend', 'rendering-model-output-safely', 'notification-bell-realtime-tabs', 'frontend-api-client'],
    staff: [
      'Measure the first word at the page, and the replies without an end.',
      'Try the real host with a slow, pretended model first.',
      'Do not stream what must be checked as a whole.',
      'Set a limit for open replies for each account.'
    ],
    sources: [
      ['WHATWG HTML: Server-sent events', 'https://html.spec.whatwg.org/multipage/server-sent-events.html'],
      ['MDN: Using readable streams', 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams'],
      ['MDN: TextDecoderStream', 'https://developer.mozilla.org/en-US/docs/Web/API/TextDecoderStream'],
      ['MDN: TransformStream', 'https://developer.mozilla.org/en-US/docs/Web/API/TransformStream'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['eventsource-parser', 'https://github.com/rexxars/eventsource-parser'],
      ['nginx: proxy_buffering and X-Accel-Buffering', 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html'],
      ['web.dev: Streams, the definitive guide', 'https://web.dev/articles/streams']
    ],
    portal: {
      good: [
        'Streaming shortens the time to the first word, not the total. `fetch` POST + SSE lines, not `EventSource` (GET only, reconnects by itself). Check `res.ok` first; chunks cut anywhere, so `TextDecoderStream` and buffer until the blank line. Draw once per frame.',
        'Stop: abort closes the connection, server listens to `close` and aborts the model. Explicit `end` event: a stream that just ends is cut off. Errors after 200 are events. Silence timer plus heartbeats. Always keep partial text. Proxies may buffer: `no-transform`, `X-Accel-Buffering: no`.'
      ],
      code: { lang: 'js', tags: ['ai', 'streams'], src: "// Whole events out of pieces that are cut anywhere:  data: {\"add\":\"Once\"}\\n\\n\nfunction eventStream() {\n  let rest = '';\n  return new TransformStream({\n    transform(piece, out) {\n      rest = (rest + piece).replace(/\\r\\n/g, '\\n');\n      const parts = rest.split('\\n\\n');\n      rest = parts.pop();                                          // not complete yet: keep it\n      for (const part of parts) {\n        const lines = part.split('\\n');\n        const data = lines.filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\\n');\n        const event = lines.find(l => l.startsWith('event:'))?.slice(6).trim() ?? 'message';\n        if (data) out.enqueue({ event, data });                    // lines with ':' are only signs of life\n      }\n    },\n  });\n}\n\nasync function readReply(url, body, { signal, onText }) {\n  const res = await fetch(url, { method: 'POST', signal, body: JSON.stringify(body), headers: { 'content-type': 'application/json' } });\n  if (!res.ok) throw new Error('refused ' + res.status);            // before the first word\n  const reader = res.body.pipeThrough(new TextDecoderStream()).pipeThrough(eventStream()).getReader();\n  for (;;) {\n    const { done, value } = await reader.read();\n    if (done) throw new Error('cut off');                          // nobody said \"end\"\n    if (value.event === 'text') onText(JSON.parse(value.data).add);\n    if (value.event === 'end') return;\n    if (value.event === 'error') throw new Error('failed');        // after 200, an error is an event\n  }\n}" }
    }
  });
})();
