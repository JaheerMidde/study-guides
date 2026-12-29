(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('streams-api-streaming-fetch', {
    schema: 3,
    id: 'streams-api-streaming-fetch',
    track: 'platform',
    order: 4,
    level: 'Hard',
    title: 'Streams API and streaming fetch: processing data as it arrives',
    concepts: ['platform', 'async', 'performance', 'networking'],
    verified: '2026-12-29',
    goal: 'After this guide you can show large answers from the server while they are still arriving, without losing half a line or filling the memory.',
    ask: ['How large is the answer?', 'Do people need the first part at once?', 'Can the server send line by line?', 'What should happen if the connection breaks off?'],
    plain: 'A list with 400,000 orders. With `await res.json()` one sees nothing for eight seconds: the browser waits for the last byte, then takes everything apart at once, and meanwhile the page is frozen. Yet the first order was already there after 50 milliseconds! Why does nobody show it? Because you would have to work with **half** an answer. That is possible, and there is an exact way of doing it.',
    start: {
      know: 'You know `fetch`, `await` and what JSON is.',
      need: 'Imagine a pipe in which the data flow, with **stations**: bytes become text, text becomes lines, lines become objects. Each station has one rule: if something is still cut in half, keep it until the rest arrives. This is the most important idea of the whole guide.'
    },
    words: [
      ['Stream', 'Data that arrive piece by piece.'], ['Chunk', 'One such piece. It is cut anywhere.'], ['ReadableStream', 'Out of this one can read pieces.'], ['TransformStream', 'A station: pieces go in, other pieces come out.'], ['pipeThrough', 'Connects one station with the next.'], ['NDJSON', 'One JSON object on each line.'], ['flush', 'Is called at the end: hand out what is left.'], ['Backpressure', 'The slow end holds back the fast one.'], ['Locked', 'Only one may read a stream.']
    ],
    big: [
      { figure: 'pipe' },
      { ordered: ['When is it worth it?', 'Read pieces.', 'Cut anywhere.', 'Stations.', 'The slow end sets the pace.', 'Stop, and a missing end.'] }
    ],
    lesson: [
      {
        title: 'When is it worth it?',
        body: [
          { word: ['Stream', 'Each answer from the network arrives in pieces anyway. `res.json()` only hides that: it collects everything first.'] },
          { play: { id: 'first', title: 'Try it: when do you see something?', js: "const rows = 400000, perSecond = 50000, start = 0.05;\nconst all = start + rows / perSecond;\nconsole.log('res.json():  first row after', all.toFixed(2), 's, all after', all.toFixed(2), 's');\nconsole.log('as a stream: first row after', (start + 1 / perSecond).toFixed(2), 's, all after', all.toFixed(2), 's');\nfor (const n of [50, 5000, 400000]) console.log(n, 'rows: waiting time', (start + n / perSecond).toFixed(2), 's ->', n > 20000 ? 'stream' : 'res.json() is fine');", task: 'Is the whole any quicker with a stream? What is the gain, then?' } },
          'For the usual small answers, stay with `res.json()`. A stream is worth it with very large lists, exports, and the text of an AI model. Or if the server itself needs a long time.',
          { think: { q: 'Would it not be better to load 100 orders at a time?', a: 'Often yes! For a list for scrolling, pages are simpler. A stream suits if you really need **everything**: a file, a calculation over all, or a text.' } }
        ]
      },
      {
        title: 'Read pieces',
        body: [
          { word: ['ReadableStream', '`res.body` is such a thing. With `for await` one gets one piece after the other:'] },
          { lines: { title: 'The simplest form', lang: 'js', rows: [
            ['const res = await fetch(url);', 'Is finished as soon as the **header** is there.'],
            ['for await (const chunk of res.body) {', 'The next piece, as soon as it arrives.'],
            ['  console.log(chunk.length);', 'A `Uint8Array`, so bytes and not text.'],
            ['}', 'The end of the answer.']
          ] } },
          { word: ['Chunk', 'How large a piece is, the network decides. It has nothing to do with your lines or objects.'] },
          { word: ['Locked', 'And only **one** may read. A second `for await` over the same stream causes an error, since the pieces are gone after reading.'] },
          { play: { id: 'read', title: 'Try it: a stream of your own', wait: 500, js: "const stream = new ReadableStream({\n  async start(out) {\n    for (const word of ['Hello ', 'from ', 'the ', 'stream']) { await new Promise(r => setTimeout(r, 40)); out.enqueue(word); }\n    out.close();\n  },\n});\n(async () => {\n  const reader = stream.getReader();\n  for (let r = await reader.read(); !r.done; r = await reader.read()) console.log(JSON.stringify(r.value));\n  console.log('end');\n})();\nsetTimeout(() => console.log('locked:', stream.locked), 10);", task: 'Leave out `out.close()`. What does the reader do then?' } },
          { think: { q: 'Older versions of Safari do not know `for await` over a stream. What do you do?', a: 'Use `getReader()` and `read()` in a loop, as in the exercise. This works everywhere.' } }
        ]
      },
      {
        title: 'Cut anywhere',
        body: [
          'Now the trap into which nearly everybody falls. A piece ends **anywhere**: in the middle of a line, in the middle of a number, even in the middle of a letter! For ₹ consists of three bytes.',
          { play: { id: 'cut', title: 'Try it: a letter in two halves', js: "const bytes = new TextEncoder().encode('Pen ₹20');\nconst pieces = [bytes.slice(0, 5), bytes.slice(5)];            // cut in the middle of ₹\nconsole.log('each by itself:', pieces.map(p => new TextDecoder().decode(p)).join(''));\nconst d = new TextDecoder();\nconsole.log('one decoder:   ', pieces.map(p => d.decode(p, { stream: true })).join('') + d.decode());", task: 'What does `{ stream: true }` tell the decoder?' } },
          { word: ['NDJSON', 'And how do you recognise one object in the middle? Best if the server puts **one object on each line**, instead of one huge list. Then a line break is the border.'] },
          { stepper: 'half' },
          { play: { id: 'lines', title: 'Try it: put lines together', js: "let rest = '';\nfunction feed(piece) {\n  const parts = (rest + piece).split('\\n');\n  rest = parts.pop();                                    // perhaps half a line: keep it\n  return parts;\n}\nfor (const piece of ['{\"id\":1}\\n{\"i', 'd\":2}\\n', '{\"id\":3}']) console.log(JSON.stringify(piece).padEnd(24), '->', feed(piece), 'kept:', JSON.stringify(rest));", task: 'The third object is still in `rest` at the end. When does it come out?' } },
          { think: { q: 'Why is the last part always kept, even if the piece ends exactly with a line break?', a: 'Then the last part is the empty text, and keeping this does no harm. So one rule is enough for all cases.' } }
        ]
      },
      {
        title: 'Stations',
        body: [
          { word: ['TransformStream', 'You can make a station of its own out of "put lines together". It has two functions: `transform` for each piece, and one for the end.'] },
          { word: ['flush', 'This is called when nothing more comes. Here you hand out what has been kept. If one forgets it, the last line is lost, without an error.'] },
          { word: ['pipeThrough', 'Then you connect the stations like pipes:'] },
          { play: { id: 'stations', title: 'Try it: three stations', wait: 300, js: "const lines = () => { let rest = ''; return new TransformStream({\n  transform(piece, out) { const p = (rest + piece).split('\\n'); rest = p.pop(); p.forEach(l => out.enqueue(l)); },\n  flush(out) { if (rest) out.enqueue(rest); },\n}); };\nconst parse = () => new TransformStream({ transform(line, out) { out.enqueue(JSON.parse(line)); } });\nconst source = new ReadableStream({ start(out) { for (const p of ['{\"n\":1}\\n{\"n', '\":2}\\n{\"n\":3}']) out.enqueue(p); out.close(); } });\n(async () => {\n  const reader = source.pipeThrough(lines()).pipeThrough(parse()).getReader();\n  for (let r = await reader.read(); !r.done; r = await reader.read()) console.log(r.value);\n})();", task: 'Delete the line with `flush`. What is missing, and who would notice it?' } },
          'In front of it belongs the station from bytes to text. The browser already has this: `new TextDecoderStream()`.',
          { think: { q: 'What is the advantage of small stations over one large loop?', a: 'Each can be tested by itself and used again. And the holding back in the next step comes for free.' } }
        ]
      },
      {
        title: 'What does the pipe look like inside?',
        body: [
          'Each stream has a small storage in front, the **queue**. The source puts pieces in, the reader takes them out. Both do not have to be equally fast. How full may it become?',
          { table: { title: 'Three settings of a stream', head: ['Name', 'Meaning'], rows: [
            ['`start(controller)`', 'runs once at the beginning'],
            ['`pull(controller)`', 'runs whenever there is **room** in the queue: "Please the next piece."'],
            ['`cancel(reason)`', 'runs when the reader no longer wants to: clean up']
          ] } },
          'How much room there is, a number says, the `highWaterMark`. With 1 only one piece may wait. With 0 nothing is fetched until someone asks.',
          { play: { id: 'queue', title: 'Try it: who runs when?', task: 'Set `highWaterMark` to 3. How often is `pull` called before the first reading?', js: "const log = [];\nlet n = 0;\nconst stream = new ReadableStream({\n  start() { log.push('start'); },\n  pull(c) { n++; log.push('pull ' + n); if (n > 4) c.close(); else c.enqueue(n); },\n  cancel(why) { log.push('cancel: ' + why); },\n}, { highWaterMark: 1 });\n\n(async () => {\n  await new Promise(r => setTimeout(r, 10));\n  log.push('--- now reading begins');\n  const reader = stream.getReader();\n  log.push('read ' + (await reader.read()).value);\n  log.push('read ' + (await reader.read()).value);\n  await reader.cancel('enough');\n  console.log(log.join('\\n'));\n})();" } },
          'Read the order: before anybody reads, one piece already lies ready. With each reading there is room again, and `pull` fetches the next one. This is backpressure, visible in ten lines.',
          'With `fetch` you do not write `pull` yourself. There the browser does it: if the queue is full, it reads no more from the network. The server notices that nothing is taken any more, and waits too.',
          { think: { q: 'A colleague writes everything into the stream in `start`, in a loop with a million entries. What is lost?', a: 'The backpressure. `start` does not ask whether there is room. All million lie in the memory. With `pull` only as many come as are fetched.' } }
        ]
      },
      {
        title: 'The slow end sets the pace',
        body: [
          { word: ['Backpressure', 'The network delivers 50,000 rows a second, the page can draw 5,000. Where does the rest go? With a list of your own, into the memory, until it is full.'] },
          'With a stream one **fetches** pieces. Anyone who is still drawing fetches nothing. The pipe fills up, the browser no longer accepts anything, and the server waits. All by itself:',
          { play: { id: 'pace', title: 'Try it: who waits for whom?', wait: 900, js: "let made = 0;\nconst source = new ReadableStream({ pull(out) { made++; out.enqueue(made); if (made === 6) out.close(); } });\n(async () => {\n  const reader = source.getReader();\n  for (let r = await reader.read(); !r.done; r = await reader.read()) {\n    await new Promise(s => setTimeout(s, 50));                 // the page is slow\n    console.log('drawn:', r.value, '| made so far:', made);\n  }\n})();", task: 'By how much is the source ahead at most? And with a normal list?' } },
          'And do not draw after each row, but in **batches**: collect 200 rows, then draw once. Otherwise the drawing itself becomes the slowest part.',
          { demo: 0 },
          { think: { q: 'By what do you destroy backpressure most easily?', a: 'By pushing everything into an array first: `for await (…) all.push(row)`. Then one is as far as with `res.json()`.' } }
        ]
      },
      {
        title: 'Stop, and a missing end',
        body: [
          'If someone leaves the page, the server should stop as well. Pass an `AbortSignal` to `fetch`. A `break` in the loop also closes the connection.',
          'The second case is nastier: the connection ends **politely**, but too early. The server has broken down in the middle. There is no error, and status 200 was sent long ago. You have 212,000 of 400,000 rows and do not know it.',
          'So agree with the server on a last line: `{"end": true, "count": 400000}`.',
          { play: { id: 'end', title: 'Try it: is everything there?', js: "function check(lines) {\n  const last = lines.at(-1);\n  if (!last?.end) return 'INCOMPLETE: only ' + lines.length + ' rows, the end is missing';\n  return last.count === lines.length - 1 ? 'complete, ' + last.count + ' rows' : 'INCOMPLETE: ' + (lines.length - 1) + ' of ' + last.count;\n}\nconst rows = n => Array.from({ length: n }, (_, i) => ({ id: i }));\nconsole.log(check([...rows(5), { end: true, count: 5 }]));\nconsole.log(check(rows(3)));\nconsole.log(check([...rows(4), { end: true, count: 5 }]));", task: 'The person has already seen 3 rows. What should the page write?' } },
          { demo: 1 },
          { think: { q: 'Can you show the progress in percent with `Content-Length`?', a: 'Rarely. With compression it is the size of the **compressed** data, while you count the unpacked ones. Better: send the number of rows in the first line.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Reading twice', body: [
        '`stream.tee()` makes two out of one. But everything that the slower one has not yet read remains in the memory. For large data, better one station in between that does both.'
      ] },
      { title: 'Uploading', body: [
        'For a file, simply pass the `File` as `body`. The browser reads it from the disk piece by piece by itself. Sending a stream of your own works only in some browsers and needs HTTP/2.'
      ] },
      { title: 'Packed files', body: [
        '`new DecompressionStream(\'gzip\')` is a ready-made station. So you can unpack a file while loading.'
      ] },
      { title: 'In a worker', body: [
        'If taking the JSON apart keeps the page busy, put all stations into a worker and only send finished batches to the page.'
      ] }
    ],
    walk: [
      'The stations and the reading, ready for use:',
      { code: { label: 'rows.js', lang: 'js', src: "export function lines() {\n  let rest = '';\n  return new TransformStream({\n    transform(piece, out) {\n      const parts = (rest + piece).split('\\n');\n      rest = parts.pop();                                             // perhaps half a line\n      for (const line of parts) if (line.trim()) out.enqueue(line);\n    },\n    flush(out) { if (rest.trim()) out.enqueue(rest); },               // a last line without a break\n  });\n}\n\nexport async function* rows(res) {\n  if (!res.ok) throw new Error(`Status ${res.status}`);\n  const reader = res.body.pipeThrough(new TextDecoderStream()).pipeThrough(lines()).getReader();\n  let count = 0, end = null;\n  try {\n    while (true) {\n      const { done, value } = await reader.read();\n      if (done) break;\n      const row = JSON.parse(value);\n      if (row.end) { end = row; continue; }\n      count++;\n      yield row;\n    }\n  } finally {\n    await reader.cancel().catch(() => {});                            // also after break: close the connection\n  }\n  if (!end || end.count !== count) throw new Error(`Incomplete: ${count} of ${end?.count ?? 'unknown'}`);\n}\n\nexport async function* batches(source, size = 200) {\n  let batch = [];\n  for await (const row of source) {\n    batch.push(row);\n    if (batch.length === size) { yield batch; batch = []; }\n  }\n  if (batch.length) yield batch;\n}" } },
      'And its use in a page:',
      { code: { label: 'use.js', lang: 'js', src: "async function show(url, { draw, say, signal }) {\n  let n = 0;\n  try {\n    const res = await fetch(url, { signal });\n    for await (const batch of batches(rows(res))) {\n      draw(batch);\n      n += batch.length;\n      say(`${n} loaded …`);\n      await new Promise(requestAnimationFrame);                       // let the page breathe\n    }\n    say(`${n}, complete.`);\n  } catch (error) {\n    if (error.name === 'AbortError') return;\n    say(`Broken off after ${n}. Load again?`);                         // what is there stays there\n  }\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['rest = parts.pop()', 'The most important line of all.'],
        ['finally { await reader.cancel() … }', 'Anyone who leaves early closes the tap.'],
        ['end.count !== count', 'A quiet end is no proof.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Treating each piece as a line or an object.', right: 'It is cut anywhere. Keep the half one.' },
      { wrong: '`new TextDecoder().decode(piece)` for each piece.', right: 'One decoder for all, or `TextDecoderStream`.' },
      { wrong: 'Forgetting `flush`.', right: 'Otherwise the last line disappears silently.' },
      { wrong: '"No error, so everything is there."', right: 'Agree on a last line with the number.' },
      { wrong: 'Collecting everything in an array first.', right: 'Draw in batches, otherwise the gain is gone.' }
    ],
    say: [
      '`res.json()` waits for everything. With large answers I read `res.body` as a stream, so that the first row appears after milliseconds and the memory stays small.',
      'I build stations: bytes to text, text to lines, lines to objects. The network cuts anywhere, even in the middle of a letter. So each station keeps the half piece and hands out the last one in `flush`.',
      'Backpressure comes for free: anyone who is still drawing fetches nothing, and the server waits. I only lose it if I collect everything myself.',
      'And I check the end. The status was sent before anybody knew whether it would work, so the last line contains the number of rows.'
    ],
    follow: [
      ['What if the server can only deliver one large JSON list?', 'There are parsers that read a list piece by piece. But first ask whether the server can send NDJSON. That is usually a small change.'],
      ['How is this connected with server-sent events?', 'The same principle with another format. For events with long pauses, `EventSource` is more comfortable, since it reconnects by itself.'],
      ['How do you test the stations?', 'Cut the same text at **every** possible place, byte by byte, and compare the result. This finds all half letters and lines.'],
      ['What about Next.js?', 'There a route can return a `ReadableStream` in the `Response`. React itself also sends its HTML in this way, with Suspense.'],
      ['How does backpressure work technically?', 'Each stream has a queue with a limit, `highWaterMark`. `pull` is only called when there is room. If the reader is slow, nothing more is fetched.']
    ],
    quiz: [
      ['What does `res.json()` do while waiting?', 'It collects the whole answer.'],
      ['Where does a chunk end?', 'Anywhere, even in the middle of a letter.'],
      ['What does a station do with half a line?', 'Keep it until the rest comes.'],
      ['What is `flush` for?', 'To hand out what is left at the end.'],
      ['What is backpressure?', 'The slow end holds back the fast one.'],
      ['How do you know that everything has arrived?', 'By a last line with the number.'],
      ['When does a stream call `pull`?', 'Whenever there is room in its queue.']
    ],
    takeaways: [
      'The first row counts.',
      'It is cut anywhere.',
      'Keep the half one.',
      'Anyone who is slow sets the pace.',
      'A quiet end is no proof.'
    ],
    figures: [
      {
        id: 'pipe', viewBox: '0 0 360 170', title: 'A pipe with stations',
        desc: 'Bytes, text, lines, objects, page.',
        caption: 'To the right flow the data, to the left flows "wait a moment".',
        svg: `${B(4, 20, 74, 56, 'f-grey', 'bytes')}${A('M80 48 H96')}${B(99, 20, 74, 56, 'f-yellow', 'text')}${A('M175 48 H191')}${B(194, 20, 74, 56, 'f-yellow', 'lines')}${A('M270 48 H286')}${B(289, 20, 67, 56, 'f-blue', 'objects')}${A('M322 78 V104')}${B(270, 108, 86, 50, 'f-green', 'page')}${A('M264 133 H44')}${T(150, 124, 'wait a moment', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'half', viewBox: '0 0 360 140', title: 'Half a line is kept',
        desc: 'piece1 with half; rest; piece2 completes.',
        svg: frames([['{1} {2', '', '', 'The first piece: one whole object, and half of the second.'], ['', '{2', '{1}', 'The whole one goes on. The half one is kept.'], ['} {3}', '{2', '', 'The second piece arrives. It is put behind what was kept.'], ['', '{3}', '{2}', 'Now {2} is complete. {3} is kept as well, since nobody knows whether something still belongs to it.'], ['end', '', '{3}', 'Nothing more comes: flush hands out the last one.']].map(([a, r, o, t]) => [t, `${T(60, 22, 'arrives', 'd-dim d-small d-mid')}${T(180, 22, 'kept', 'd-dim d-small d-mid')}${T(300, 22, 'goes on', 'd-dim d-small d-mid')}${B(8, 36, 104, 56, a ? 'f-blue' : 'f-grey', a || ' ')}${B(128, 36, 104, 56, r ? 'f-yellow' : 'f-grey', r || ' ')}${B(248, 36, 104, 56, o ? 'f-green' : 'f-grey', o || ' ')}`]))
      }
    ],
    demos: [
      {
        title: 'Two ways of waiting',
        intro: 'The same 60 rows. On the left all at once, on the right as they arrive.',
        markup: `<div class="demo-controls"><button type="button" class="tw-g">Load</button></div><div class="demo-stage tw-s"><div><b>res.json()</b><div class="tw-a" role="img" aria-label="Rows shown all at once"></div></div><div><b>stream</b><div class="tw-b" role="img" aria-label="Rows shown while arriving"></div></div></div><p class="demo-readout tw-r" aria-live="polite"></p>`,
        css: `.tw-s{display:grid;grid-template-columns:1fr 1fr;gap:12px}.tw-a,.tw-b{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;min-height:110px;align-content:start;margin-top:6px}.tw-s i{height:8px;border-radius:2px;background:var(--accent)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let timer = 0;
          const row = () => document.createElement('i');
          $('.tw-g').addEventListener('click', () => { clearInterval(timer); let n = 0; $('.tw-a').replaceChildren(); $('.tw-b').replaceChildren(); G.put($('.tw-r'), 'Loading …'); timer = setInterval(() => { n += 3; $('.tw-b').append(row(), row(), row()); if (n >= 60) { clearInterval(timer); $('.tw-a').append(...Array.from({ length: 60 }, row)); G.put($('.tw-r'), 'Both finished at the same moment. But on the right one could read from the beginning.'); } }, 100); });
          G.put($('.tw-r'), 'Press "Load".');
        },
        read: 'A stream does not make the network quicker. It only stops hiding what is already there.'
      },
      {
        title: 'Cut it yourself',
        intro: 'The text has three lines. Move the place at which the network cuts it.',
        markup: `<div class="demo-controls"><label>Cut after character <input type="range" class="cs-c" min="1" max="23" value="12"></label><label><input type="checkbox" class="cs-k"> keep the half line</label></div><div class="demo-stage"><p>Pieces: <code class="cs-p"></code></p><p>Lines: <code class="cs-l"></code></p></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), X = '{"n":1}\n{"n":2}\n{"n":3}';
          function draw() { const c = Math.min(+$('.cs-c').value, X.length - 1), ps = [X.slice(0, c), X.slice(c)], keep = $('.cs-k').checked; let out = []; if (keep) { let rest = ''; for (const p of ps) { const q = (rest + p).split('\n'); rest = q.pop(); out.push(...q); } if (rest) out.push(rest); } else out = ps.flatMap(p => p.split('\n')).filter(Boolean); const bad = out.filter(l => { try { return typeof JSON.parse(l) !== 'object'; } catch { return true; } }).length; G.put($('.cs-p'), ps.map(p => JSON.stringify(p)).join('  ')); G.put($('.cs-l'), out.join('  |  ')); G.put($('.cs-r'), 'Cut after ' + c + ': ' + (bad ? bad + ' broken lines.' : 'all three lines are right.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Without keeping, it works only if the cut happens to be at the end of a line. That is why the mistake is often noticed only in production.'
      }
    ],
    prereqs: [['async-js', 'waiting without the page standing still'], ['cancellation-abort-backpressure', 'the signal that stops a request'], ['streaming', 'why the first word matters']],
    related: ['cancellation-abort-backpressure', 'streaming', 'realtime-polling-sse-ws', 'virtualisation', 'web-workers-offscreencanvas'],
    staff: [
      'Measure the first byte through the real proxies, all the time.',
      'The page must also work if everything arrives at once.',
      'Exports with a name and a growing number can be resumed.',
      'If it takes five minutes, make a job of it and not a stream.'
    ],
    sources: [
      ['MDN: Streams API concepts', 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Concepts'],
      ['MDN: ReadableStream', 'https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream'],
      ['MDN: ReadableStream.tee()', 'https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream/tee'],
      ['MDN: TransformStream', 'https://developer.mozilla.org/en-US/docs/Web/API/TransformStream'],
      ['MDN: TextDecoderStream', 'https://developer.mozilla.org/en-US/docs/Web/API/TextDecoderStream'],
      ['WHATWG: Streams Standard', 'https://streams.spec.whatwg.org/'],
      ['Web features: asynchronously iterable streams', 'https://web-platform-dx.github.io/web-features-explorer/features/async-iterable-streams']
    ],
    portal: {
      good: ['`res.json()` waits for everything. With large answers: `res.body.pipeThrough(new TextDecoderStream()).pipeThrough(lines())`, one JSON object on each line, and draw in batches. The network cuts **anywhere**, even in the middle of a letter: each station keeps the half piece and hands out the last one in `flush`. For small answers `res.json()` stays right.', '**Backpressure**: anyone who is slow fetches nothing, the pipe fills up, and the server waits. It is lost if one collects in an array. `break` or a `signal` closes the connection. The status 200 is sent before the end is known, so agree on a last line with the number.'],
      code: { lang: 'js', tags: ['streams', 'fetch', 'ndjson', 'backpressure'], src: "function lines() {\n  let rest = '';\n  return new TransformStream({\n    transform(piece, out) {\n      const parts = (rest + piece).split('\\n');\n      rest = parts.pop();                                    // perhaps half a line: keep it\n      for (const line of parts) if (line.trim()) out.enqueue(line);\n    },\n    flush(out) { if (rest.trim()) out.enqueue(rest); },      // the last line without a break\n  });\n}\nasync function* rows(url, signal) {\n  const res = await fetch(url, { signal });\n  if (!res.ok) throw new Error(`Status ${res.status}`);\n  const reader = res.body.pipeThrough(new TextDecoderStream()).pipeThrough(lines()).getReader();\n  try {\n    for (let r = await reader.read(); !r.done; r = await reader.read()) yield JSON.parse(r.value);\n  } finally { await reader.cancel().catch(() => {}); }       // also after break\n}" }
    }
  });
})();
