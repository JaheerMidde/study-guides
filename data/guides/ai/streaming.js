(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('streaming', {
    schema: 3,
    id: 'streaming',
    track: 'ai',
    order: 2,
    level: 'Medium',
    title: 'How do you stream a model’s reply into the page?',
    concepts: ['ai', 'async', 'networking', 'security'],
    verified: '2026-12-29',
    goal: 'After this guide you can show the answer of an AI model word by word, stop it, and notice when it breaks off.',
    ask: ['Why do you stream at all? Is the whole answer **finished earlier**?', 'What can go wrong when an answer arrives in **pieces**?', 'Why `fetch`, and not `EventSource`?', 'How does **Stop** work, from the button to the model?', 'The connection ends in the middle. How do you **notice** it, and what do you show?'],
    plain: 'You ask an AI something, and the answer appears word by word. How does this work with the web? With `fetch` you usually wait until everything is there.',
    start: {
      know: 'You know `fetch`, `async` and `await`.',
      need: 'A model writes its answer piece by piece. Our server passes on each piece at once, and the page reads the answer **while it is still arriving**. This is called streaming. The tricky part is that pieces are cut in any place.'
    },
    words: [
      ['Token', 'A piece of a word. A model writes one after the other.'], ['Stream', 'Data that arrive bit by bit.'], ['Chunk', 'One piece as it comes from the network. It can end anywhere.'], ['Reader', 'With it you read a stream piece by piece.'], ['Decoder', 'Turns bytes into text.'], ['SSE', 'A simple format: lines with `data:`, and an empty line after each message.'], ['Buffer', 'Here what is not complete yet is kept.'], ['AbortController', 'With it you stop a request.'], ['End event', 'A message that says: this was everything.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['Read the answer piece by piece.', 'Put the pieces together into whole messages.', 'Show the text, but not too often.', 'Be able to stop.', 'Notice whether the end was really the end.'] }
    ],
    lesson: [
      {
        title: 'Why stream?',
        body: [
          { word: ['Token', 'A long answer takes perhaps 14 seconds. The first word is finished after half a second.'] },
          { word: ['Stream', 'Without streaming the page shows a spinner for 14 seconds. With streaming people read after half a second. The whole answer is **not** finished earlier, but the waiting is gone.'] },
          { demo: 0 },
          'And there is a second advantage: anyone who sees that the answer goes in the wrong direction can stop.',
          { think: { q: 'When is streaming not worth it?', a: 'With very short answers, or if you need the whole answer before you can do anything, for example a finished table to be checked.' } }
        ]
      },
      {
        title: 'Read piece by piece',
        body: [
          { word: ['Reader', '`response.body` is a stream. `getReader()` gives you a reader, and each `read()` gives the next piece.'] },
          { word: ['Decoder', 'The network sends bytes, not text. A letter such as "é" or "अ" has several bytes, and can be cut in the middle. So use **one** decoder for the whole answer:'] },
          { play: { id: 'read', title: 'Try it: read a stream', wait: 400, js: "// a pretend answer in three pieces, cut in the middle of a letter\nconst bytes = new TextEncoder().encode('Café is open');\nconst pieces = [bytes.slice(0, 4), bytes.slice(4, 9), bytes.slice(9)];\nconst body = new ReadableStream({\n  async start(c) { for (const p of pieces) { c.enqueue(p); await new Promise(r => setTimeout(r, 30)); } c.close(); },\n});\n\nasync function main() {\n  const reader = body.pipeThrough(new TextDecoderStream()).getReader();\n  let text = '';\n  while (true) {\n    const { done, value } = await reader.read();\n    if (done) break;\n    text += value;\n    console.log(JSON.stringify(value), '->', text);\n  }\n}\nmain();\n\nconsole.log('decoded one by one:', pieces.map(p => new TextDecoder().decode(p)).join(''));", task: 'Look at the line "decoded one by one": a letter is broken. What does the common decoder do better?' } },
          'With `fetch` it looks the same: `response.body.pipeThrough(new TextDecoderStream()).getReader()`.',
          { think: { q: 'What must you check **before** reading?', a: '`response.ok`. With an error 500 the body contains an error message, not an answer of the model.' } }
        ]
      },
      {
        title: 'Whole messages from pieces',
        body: [
          { word: ['SSE', 'So that you know what belongs together, the server sends messages in a simple format. After each one there is an empty line:'] },
          { code: { label: 'from the server', lang: 'text', src: "data: {\"add\":\"Hello\"}\n\ndata: {\"add\":\" Asha\"}\n\nevent: end\ndata: {}\n" } },
          { word: ['Chunk', 'But a piece from the network is **not** a message. It can contain half of one, or two and a half.'] },
          { word: ['Buffer', 'So keep what is not complete, and only take messages up to the empty line:'] },
          { stepper: 'buffer' },
          { play: { id: 'buffer', title: 'Try it: the buffer', js: "function createParser(onMessage) {\n  let rest = '';\n  return piece => {\n    rest += piece;\n    const parts = rest.split('\\n\\n');\n    rest = parts.pop();                              // the last one is perhaps not complete\n    for (const part of parts) {\n      const line = part.split('\\n').find(l => l.startsWith('data:'));\n      if (line) onMessage(JSON.parse(line.slice(5)));\n    }\n  };\n}\n\nlet text = '';\nconst parse = createParser(message => { text += message.add; console.log('message:', message.add); });\n\nparse('data: {\"add\":\"Hel');          // cut in the middle\nparse('lo\"}\\n\\ndata: {\"add\":\" Asha\"}\\n');\nparse('\\n');\nconsole.log(text);", task: 'What would `JSON.parse` do directly with the first piece? Try it.' } },
          { think: { q: 'Why does it often work without a buffer on your own computer?', a: 'There the pieces happen to arrive whole. On a slow phone network they are cut. So test it with cut pieces.' } }
        ]
      },
      {
        title: 'From the provider to your page: three stations',
        body: [
          'In the picture there is a line from the model to the page. In reality it passes through several stations, and **each** can spoil the streaming:',
          { table: { title: 'Three stations', head: ['Station', 'Task', 'What can go wrong?'], rows: [
            ['provider to your server', 'sends its own format', 'each provider has other names for the same thing'],
            ['your server', 'translates it into **your** format, adds nothing secret', 'collects everything before sending on'],
            ['CDN, proxy', 'passes it on', 'compresses or collects it'],
            ['your page', 'reads and draws', 'draws too often']
          ] } },
          'Why translate at all and not simply pass on what the provider sends? Then your page only knows **your** messages. If you change the provider next year, you change one file on the server. And nothing goes out that is only meant for you, for example the instructions or internal numbers.',
          { lines: { title: 'on the server', lang: 'js', rows: [
            ['async function* translate(source) {', 'A generator: gives out one thing after the other.'],
            ['  for await (const event of source) {', 'Whatever the provider sends.'],
            ["    if (event.type === 'text') yield { add: event.text };", 'A piece of text, in our form.'],
            ["    if (event.type === 'usage') log(event);", 'Costs go into **our** log and not to the page.'],
            ['  }', 'The provider is finished.'],
            ['  yield { end: true };', 'Our end message.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'pipe', title: 'Try it: translate while it runs', task: 'Collect everything in an array first and then give it out. When does the first word arrive?', js: "const pause = ms => new Promise(r => setTimeout(r, ms));\nasync function* provider() {\n  for (const text of ['Pens ', 'are ', 'blue.']) { await pause(30); yield { type: 'text', text }; }\n  yield { type: 'usage', tokens: 12 };\n}\nasync function* translate(source) {\n  for await (const e of source) if (e.type === 'text') yield 'data: ' + JSON.stringify({ add: e.text });\n  yield 'event: end';\n}\n(async () => {\n  const start = performance.now();\n  for await (const line of translate(provider())) console.log(Math.round((performance.now() - start) / 30) * 30 + ' ms', line);\n})();" } },
          'How do you find the station that collects? Go from the back to the front. First ask your server directly with `curl -N`. If the words come one by one there, it is the proxy or the CDN. If not, it is your own code.',
          { think: { q: 'Everything arrives at once, but only for some customers. What could it be?', a: 'A company network or a virus scanner that checks each answer completely. You cannot change this. So the page must also work if everything comes at once.' } }
        ]
      },
      {
        title: 'Why fetch and not EventSource?',
        body: [
          'For SSE the browser has a ready-made tool, `EventSource`. For AI answers it is not suitable:',
          { list: ['It can only `GET`. A long question belongs in a `POST`.', 'After an interruption it connects **again by itself**. Then the model starts from the beginning, and you pay twice.'] },
          'So we use the format of SSE, but read it with `fetch`.',
          'And the display: words arrive perhaps 100 times per second. Do not render React for each one. Collect the text and draw it **once per frame** with `requestAnimationFrame`.',
          { think: { q: 'What happens to the last words if you only draw once per frame?', a: 'They could be missing. So draw once more at the very end.' } }
        ]
      },
      {
        title: 'Stop',
        body: [
          { word: ['AbortController', 'The button calls `abort()`. The request ends, and `read()` throws an `AbortError`.'] },
          { lines: { title: 'in the page', lang: 'js', rows: [
            ['const controller = new AbortController();', 'The controller is the remote control for one request. A new request needs a new one.'],
            ['stopButton.onclick = () => controller.abort();', 'A click on "Stop" calls `abort()`.'],
            ['try {', 'From here on, an error can happen: no network, or the user stops.'],
            ['  const response = await fetch(\'/api/answer\', { method: \'POST\', body, signal: controller.signal });', '`signal` connects the request with the controller. Without it, `abort()` would do nothing.'],
            ['  // read …', 'Here you read the text piece by piece, as in the steps before.'],
            ['} catch (error) {', 'After `abort()`, the waiting `await` throws an error, so we land here.'],
            ['  if (error.name !== \'AbortError\') throw error;', '`AbortError` is the name of the error for "cancelled". The user wanted that, so we ignore it and pass on all others.'],
            ['}', '']
          ] } },
          'With this only the **page** has stopped. The server must notice it as well and stop the model. Otherwise it goes on writing, and you pay for words that nobody reads.',
          { code: { label: 'on the server (Next.js)', lang: 'js', src: "export async function POST(request) {\n  const answer = await askModel(await request.json(), { signal: request.signal });   // pass it on\n  return new Response(answer, { headers: { 'content-type': 'text/event-stream' } });\n}" } },
          { think: { q: 'What happens to the text that is already there?', a: 'It stays. Half an answer is often enough, that is why someone pressed Stop.' } }
        ]
      },
      {
        title: 'Was that really the end?',
        body: [
          'If the connection breaks, the stream simply ends. From outside this looks like a complete answer.',
          { word: ['End event', 'So the server sends a last message `event: end`. If it is missing, the answer was cut off:'] },
          { demo: 1 },
          { table: { title: 'What do you show?', head: ['What happened', 'Display'], rows: [['`end` came', 'nothing special'], ['stopped by the person', '"Stopped"'], ['stream over without `end`', 'keep the text, "The answer was cut off" and "Try again"'], ['nothing arrives for 30 seconds', 'the same, and stop yourself']] } },
          'An error after the first word cannot be a status 500 any more, because the status 200 has already been sent. So errors are messages too: `event: error`.',
          { think: { q: 'How do you tell someone with a screen reader?', a: 'Not each word separately. One line with `role="status"`: "Answer is being written", and at the end "Answer complete".' } }
        ]
      }
    ],
    deeper: [
      { title: 'Signs of life', body: [
        'If the model thinks for a long time, nothing arrives. Then some stations in between close the connection. So the server sends a line such as `: still here` every 15 seconds. Lines with a colon at the start are ignored.'
      ] },
      { title: 'Everything arrives at once', body: [
        'It works locally, but on the real server the whole text comes at the end? Then a proxy is collecting it. `Cache-Control: no-transform` and `X-Accel-Buffering: no` usually help.'
      ] },
      { title: 'Ready-made tools', body: [
        'Libraries such as the AI SDK do the reading, the stopping and the state for React. You should still know what happens, for the day it does not.'
      ] },
      { title: 'Markdown while it is arriving', body: [
        'Half a table or an open `**` looks broken. Close unfinished things before drawing, or show them only when they are complete. And never insert the answer as unchecked HTML.'
      ] }
    ],
    walk: [
      'All parts together, with a pretend server:',
      { play: { id: 'all', title: 'readAnswer', wait: 600, js: "function parser(onMessage) {\n  let rest = '';\n  return piece => {\n    rest += piece;\n    const parts = rest.split('\\n\\n');\n    rest = parts.pop();\n    for (const part of parts) {\n      const lines = part.split('\\n');\n      const event = lines.find(l => l.startsWith('event:'))?.slice(6).trim() ?? 'message';\n      const data = lines.find(l => l.startsWith('data:'))?.slice(5);\n      if (data) onMessage(event, JSON.parse(data));\n    }\n  };\n}\n\nasync function readAnswer(response, onText) {\n  if (!response.ok) throw new Error('status ' + response.status);\n  let text = '', ended = false;\n  const parse = parser((event, data) => {\n    if (event === 'end') ended = true;\n    else if (event === 'error') throw new Error(data.message);\n    else { text += data.add; onText(text); }\n  });\n  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();\n  while (true) {\n    const { done, value } = await reader.read();\n    if (done) break;\n    parse(value);\n  }\n  return { text, complete: ended };\n}\n\n// pretend server: sends the text in pieces of 7 bytes\nfunction server(text) {\n  const bytes = new TextEncoder().encode(text);\n  return new Response(new ReadableStream({\n    start(c) { for (let i = 0; i < bytes.length; i += 7) c.enqueue(bytes.slice(i, i + 7)); c.close(); },\n  }));\n}\nconst words = 'data: {\"add\":\"Hello\"}\\n\\n: still here\\n\\ndata: {\"add\":\" Asha\"}\\n\\n';\n\nasync function main() {\n  console.log(await readAnswer(server(words + 'event: end\\ndata: {}\\n\\n'), t => console.log('shown:', t)));\n  console.log('without end:', await readAnswer(server(words), () => {}));\n  console.log('error:', await readAnswer(server(words + 'event: error\\ndata: {\"message\":\"overloaded\"}\\n\\n'), () => {}).catch(e => e.message));\n}\nmain();", task: 'Change 7 to 1 and to 1000. The result must always be the same.' } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['if (!response.ok)', 'First the status, then reading.'],
        ['rest = parts.pop()', 'What is not complete waits.'],
        ['new TextDecoderStream()', 'One decoder for everything.'],
        ['complete: ended', 'Only the end message proves the end.']
      ] } },
      'In React `onText` puts the text into a variable, and a `requestAnimationFrame` puts it into the state once per frame. When the component disappears, `abort()` belongs in the clean-up of the effect.'
    ],
    mistakes: [
      { wrong: '`JSON.parse` for each piece from the network.', right: 'A piece is not a message. Collect up to the empty line.' },
      { wrong: 'A new `TextDecoder` for each piece.', right: 'Letters are broken. One decoder for everything.' },
      { wrong: '`EventSource` for AI answers.', right: 'Only `GET`, and it starts again by itself.' },
      { wrong: 'The stream is over, so the answer is complete.', right: 'Only with the message `end`.' },
      { wrong: 'Stop only hides the text.', right: 'End the request, and the server stops the model.' }
    ],
    say: [
      'Streaming does not make the answer finish earlier, but the first word comes after half a second, and people can stop.',
      'I use fetch with POST and the SSE format. First I check the status, then I read through one decoder into a buffer, because the network cuts anywhere. I only process complete messages, and I draw once per frame.',
      'Stop ends the request, and the server passes the signal on to the model. An explicit end message shows that the answer is complete. If it is missing, I keep the text and offer "Try again".'
    ],
    follow: [
      ['How do you test it?', 'With a pretend answer that is cut after every byte, one without an end, and one that stops in the middle.'],
      ['The person leaves the page while the answer is running. What happens?', 'The clean-up of the effect calls `abort()`. If the answer should be kept, the server must finish it and save it.'],
      ['What if other things come besides text, for example a picture?', 'Each kind gets its own event name. The page keeps a list of parts. It ignores names it does not know.'],
      ['Would a WebSocket be better?', 'Only if both sides send all the time, for example with speech. For question and answer `fetch` is simpler.'],
      ['Why does your server not simply pass on the stream of the provider?', 'I translate it into my own small format. Then the page does not depend on the provider, and costs or instructions do not go out.'],
      ['How do you find out who holds back the stream?', 'With `curl -N` directly at the server, then through the proxy. Where the words stop coming one by one, there it is.']
    ],
    quiz: [
      ['What becomes quicker through streaming?', 'The first word, not the whole answer.'],
      ['Where can a piece from the network end?', 'Anywhere, even in the middle of a letter.'],
      ['What is the buffer for?', 'It keeps what is not complete yet.'],
      ['Why not `EventSource`?', 'Only `GET`, and it repeats by itself.'],
      ['How do you recognise a complete answer?', 'By the message `end`.'],
      ['What happens to the text after an error?', 'It stays.'],
      ['What must also work if a station collects everything?', 'The whole page. Streaming makes it more pleasant, but it may not be a condition.']
    ],
    takeaways: [
      'The first word counts.',
      'A piece is not a message.',
      'Keep the rest until the empty line.',
      'Stop as far as the model.',
      'The end must be said.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 160', title: 'From the model to the page',
        desc: 'The model sends tokens to our server, the server passes them on to the page.',
        caption: 'Each piece is passed on at once. The key for the model stays on the server.',
        svg: `${B(8, 40, 90, 56, 'f-green', 'Model', 'tokens')}${A('M98 68 H132')}${B(136, 40, 90, 56, 'f-yellow', 'Server', 'has the key')}${A('M226 68 H258')}${B(262, 40, 90, 56, 'f-blue', 'Page', 'shows')}${T(180, 128, 'Stop goes the same way back', 'd-dim d-small d-mid')}${A('M300 142 H60')}`
      }
    ],
    steppers: [
      {
        id: 'buffer', viewBox: '0 0 360 170', title: 'What is not complete waits',
        desc: 'First piece: half a message, everything stays in the buffer. Second piece: the first message is complete, half a second remains. Third piece: complete.',
        svg: frames([['{"add":"Hel', '{"add":"Hel', '(nothing)', 'The first piece ends in the middle. No empty line, so everything waits in the buffer.'], ['lo"} ¶ {"add', '{"add', 'Hello', 'Now the empty line is there (shown as ¶). One message is complete, the rest waits.'], ['":" Asha"} ¶', '(empty)', 'Hello Asha', 'The second message is complete too. The buffer is empty.']].map(([p, b, s, t]) => [t, `${T(12, 26, 'piece', 'd-dim d-small')}${B(80, 6, 200, 34, 'f-blue', p)}${T(12, 80, 'buffer', 'd-dim d-small')}${B(80, 60, 200, 34, b === '(empty)' ? 'f-grey' : 'f-yellow', b)}${T(12, 134, 'shown', 'd-dim d-small')}${B(80, 114, 200, 34, s === '(nothing)' ? 'f-grey' : 'f-green', s)}`]))
      }
    ],
    demos: [
      {
        title: 'With and without streaming',
        intro: 'The same answer, twice. Start both at the same time.',
        markup: `<div class="demo-controls"><button type="button" class="sw-b">Start</button><button type="button" class="sw-s">Stop</button></div><div class="demo-stage"><p>Without: <span class="sw-a"></span></p><p>With: <span class="sw-c"></span></p></div><p class="demo-readout sw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const W = 'A stream sends every word as soon as it has been written so that you can start reading at once'.split(' '); let t = null, n = 0;
          function end(x) { clearInterval(t); t = null; G.put($('.sw-r'), x); }
          $('.sw-b').addEventListener('click', () => { clearInterval(t); n = 0; $('.sw-a').textContent = 'please wait…'; $('.sw-c').textContent = ''; G.put($('.sw-r'), 'Both are running.'); t = setInterval(() => { n++; $('.sw-c').textContent = W.slice(0, n).join(' '); if (n === W.length) { $('.sw-a').textContent = W.join(' '); end('Both are finished at the same moment. But with the second you have been reading all the time.'); } }, 220); });
          $('.sw-s').addEventListener('click', () => { if (!t) return; $('.sw-a').textContent = '(nothing)'; end('Stopped after ' + n + ' words. With streaming you keep them, without it you have nothing.'); });
          G.put($('.sw-r'), 'Press Start.');
        },
        read: 'The total time is the same. The feeling is completely different.'
      },
      {
        title: 'Complete or cut off?',
        intro: 'Let the connection break, with and without an end message.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ce-e" checked> server sends "end"</label><label><input type="checkbox" class="ce-b"> connection breaks</label></div><div class="demo-stage"><p>Text: <b class="ce-t"></b></p><p>The page says: <b class="ce-s"></b></p></div><p class="demo-readout ce-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const e = $('.ce-e').checked, b = $('.ce-b').checked; $('.ce-t').textContent = b ? 'Take two tablets, but never' : 'Take two tablets, but never more than four a day.'; $('.ce-s').textContent = !e ? 'complete' : b ? 'cut off, try again?' : 'complete'; G.put($('.ce-r'), b && !e ? 'Dangerous: nobody notices that the most important part is missing.' : b ? 'The end message did not come, so the page knows it.' : 'Everything has arrived.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Without the end message both cases look the same to the page.'
      }
    ],
    prereqs: [['ai-feature-basics-frontend', 'what a token is, and why the key stays on the server'], ['async-js', '`await` and loops'], ['frontend-api-client', 'status codes, errors and stopping']],
    related: ['ai-chat-ui-state-scroll', 'ai-feature-basics-frontend', 'rendering-model-output-safely', 'notification-bell-realtime-tabs', 'frontend-api-client', 'streams-api-streaming-fetch'],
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
      good: ['Streaming shortens the time to the first word, not the total. `fetch` POST + SSE lines, not `EventSource` (GET only, reconnects by itself). `response.ok` first; pieces are cut anywhere, so one decoder and a buffer until the empty line. Draw once per frame.', 'Stop: `abort()` ends the request, the server passes the signal on to the model. Explicit `end` message, otherwise the answer was cut off; errors after 200 are messages. Always keep the text that is there. Proxies may collect: `no-transform`, `X-Accel-Buffering: no`.'],
      code: { lang: 'js', tags: ['ai', 'streams'], src: "async function readAnswer(response, onText) {\n  if (!response.ok) throw new Error('status ' + response.status);\n  let text = '', rest = '', ended = false;\n  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();   // one decoder\n  while (true) {\n    const { done, value } = await reader.read();\n    if (done) break;\n    rest += value;\n    const parts = rest.split('\\n\\n');\n    rest = parts.pop();                                   // not complete yet: keep it\n    for (const part of parts) {\n      const lines = part.split('\\n');\n      const event = lines.find(l => l.startsWith('event:'))?.slice(6).trim();\n      const data = lines.find(l => l.startsWith('data:'))?.slice(5);\n      if (event === 'end') ended = true;\n      else if (data) { text += JSON.parse(data).add; onText(text); }\n    }\n  }\n  return { text, complete: ended };                       // without 'end' it was cut off\n}" }
    }
  });
})();
