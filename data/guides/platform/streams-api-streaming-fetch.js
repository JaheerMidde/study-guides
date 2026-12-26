(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four stations, the active one coloured, what is there right now below it.
  const st = [['the network', 14], ['letters', 193], ['lines', 372], ['the page', 551]];
  const fr = (at, what, got, line, c = 'f-yellow', k = 'd-dim', kw = M) => `${st.map(([n, x], i) => `${B(x, 14, 155, 42, i === at ? c : 'f-grey', [n, i === at ? 'd-bold d-small' : R])}${i < 3 ? A(`M${x + 155} 35 H${x + 175}`) : ''}`).join('')}${B(14, 74, 692, 46, c, [what, kw])}${T(14, 146, got, R)}${T(360, 176, line, k + ' d-small d-mid')}`;

  registerGuide('streams-api-streaming-fetch', {
    schema: 2,
    id: 'streams-api-streaming-fetch', track: 'platform', order: 4, level: 'Hard',
    title: 'Streams API and streaming fetch: processing data as it arrives',
    concepts: ['platform', 'async', 'performance', 'networking'],
    verified: '2026-12-26',
    goal: 'The bird reserve at Ravensmoor has a list of 600,000 sightings, 110 megabytes. Octavia opens it on an old tablet in the hide. For a long time nothing happens, and then the browser closes the tab. Nothing was wrong with the data, nor with the network. The page only wanted to have **everything** before it began. By the end of this guide you will be able to read a large answer while it is still arriving, show the first line after a moment, need little memory, stop halfway, and notice if the end is missing.',
    question: ['Your page has to load a file with hundreds of thousands of records. How do you show the first ones at once, without holding the whole file in memory, and what can go wrong on the way?'],
    ask: [
      'What does `await res.json()` do while you wait, and what does it cost?',
      'A piece arrives and ends in the **middle of an umlaut**. What happens?',
      'The page is slower than the network. Where does all the data go?',
      'The connection ended without an error. How do you know that you have **everything**?'
    ],
    plain: 'A large parcel comes in many small boxes. How do you start using the contents of the first box, while the others are still on the way?',
    expects: [
      'That you know the difference between **all at once** and **piece by piece**, in time and memory.',
      'That pieces are cut **anywhere**, in letters and in lines.',
      'That you can explain **backpressure** with one sentence and one example.',
      'That stopping goes back all the way to the **server**.',
      'That you notice an answer which ends **too early**.'
    ],
    words: [
      ['Stream', 'Data that comes one piece after the other. You can begin before the end is there.'],
      ['Piece', 'What arrives in one go. How large it is, the network decides and not you. Also called chunk.'],
      ['`ReadableStream`', 'A source that one can read from. `res.body` is one.'],
      ['`TransformStream`', 'A station in between: pieces go in, other pieces come out.'],
      ['`WritableStream`', 'The end of the line: a file, for example.'],
      ['`pipeThrough`, `pipeTo`', 'Connect these. Waiting, stopping and errors are passed on along the way.'],
      ['Backpressure', 'The slow one at the end says: wait. And this goes back to the source.'],
      ['`flush`', 'Is called when nothing more comes. The last chance to hand out what is left.'],
      ['NDJSON', 'A file with one JSON record per line.'],
      ['Locked', 'Somebody is already reading. A stream can be read only once, by one reader.'],
      ['`tee`', 'Makes two streams out of one. With a trap.']
    ],
    prereqs: [['async-js', 'waiting for something without the page standing still'], ['cancellation-abort-backpressure', 'the signal that stops a request'], ['streaming', 'why the first word matters more than the last']],
    analogy: {
      title: 'the bucket chain',
      paras: [
        'A barn is on fire, and there is a well. One could fill a huge tank first and then drag it over. It takes long, and perhaps the cart breaks. Instead people stand in a line and pass on buckets. The first water arrives after a moment, and nobody ever holds more than one bucket.',
        'If the person at the fire is slow, the neighbour keeps the full bucket in hand and cannot take the next one. Nor can the one before. Within seconds, the person at the well stops drawing water, without anybody having called out. That is backpressure. And if the last one calls "Enough!", this too goes back along the line, and the well is closed.'
      ]
    },
    figures: [
      {
        id: 'both', viewBox: '0 0 720 196', title: 'The same 110 megabytes in two ways',
        desc: 'Everything at once: first record after 1,440 milliseconds, 650 megabytes of additional memory. As a stream: first record after 20 milliseconds, 120 megabytes of additional memory.',
        caption: 'Measured with Node 24 on one computer, without a real network, 600,000 records. A tablet is slower, and there the memory is what decides.',
        svg: `${T(14, 26, 'first record on the page', R)}${T(380, 26, 'additional memory', R)}${[['all at once', 1440, 650, 'f-red', '1,440 ms', '650 MB'], ['as a stream', 20, 120, 'f-green', '20 ms', '120 MB']].map(([n, a, b, c, ta, tb], i) => `${T(14, 62 + i * 66, n, S)}<rect class="${c}" x="14" y="${70 + i * 66}" width="${Math.max(4, a / 6)}" height="30" rx="4"/>${T(26 + Math.max(4, a / 6), 90 + i * 66, ta, 'd-bold d-small')}<rect class="${c}" x="380" y="${70 + i * 66}" width="${b / 2.6}" height="30" rx="4"/>${T(392 + b / 2.6, 90 + i * 66, tb, 'd-bold d-small')}`).join('')}`
      },
      {
        id: 'cuts', viewBox: '0 0 720 204', title: 'The network cuts wherever it likes',
        desc: 'The bytes of a line with the bird Möwe and the next line. First cut in the middle of the ö, which consists of two bytes. Second cut in the middle of the second line. The decoder keeps half of the ö until the other half arrives. The line station keeps half a line.',
        caption: 'Each station has a pocket for what is not yet complete. Without the pocket for letters, "Möwe" becomes "M��we".',
        svg: `${[['M', 14, 'f-grey'], ['ö', 74, 'f-orange'], ['ö', 134, 'f-orange'], ['w', 194, 'f-grey'], ['e', 254, 'f-grey'], ['\\n', 314, 'f-blue'], ['E', 374, 'f-grey'], ['u', 434, 'f-grey'], ['l', 494, 'f-grey'], ['e', 554, 'f-grey']].map(([t, x, c]) => B(x, 40, 54, 40, c, [t, M])).join('')}${[131, 431].map((x, i) => `<line class="d-line d-dash" x1="${x}" y1="22" x2="${x}" y2="98"/>${T(x, 16, 'cut', 'd-bad d-small d-mid')}`).join('')}${T(131, 122, 'half a letter: 1 of 2 bytes', S + ' d-mid')}${T(431, 122, 'half a line: "E"', S + ' d-mid')}${B(14, 140, 330, 44, 'f-green', ['TextDecoderStream', M], ['keeps the half letter', S])}${B(376, 140, 330, 44, 'f-green', ['lines()', M], ['keeps the half line', S])}`
      },
      {
        id: 'back', viewBox: '0 0 720 204', title: 'The slow one at the end sets the pace',
        desc: 'Server, network, stations, page. The page is busy. The stations are full, then the buffers of the network, then the server stops. In the test the page paused after 1,000 records: the server had sent 6 of 72 megabytes and then no more. Below: without waiting, everything lands in a list in memory.',
        caption: 'Tried with a real server on the same computer. How much is under way before it stops depends on the buffers of the system.',
        svg: `${[['server', '6 of 72 MB, waits', 'f-yellow'], ['network', 'buffers full', 'f-yellow'], ['stations', 'full', 'f-yellow'], ['page', 'is drawing', 'f-orange']].map(([a, b, c], i) => `${B(14 + i * 180, 30, 152, 56, c, [a, 'd-bold d-small'], [b, S])}${i < 3 ? A(`M${194 + i * 180} 58 H${168 + i * 180}`) : ''}`).join('')}${T(360, 108, '"wait" travels from right to left, by itself', 'd-good d-small d-mid')}${B(14, 130, 152, 50, 'f-grey', ['server', R])}${A('M166 155 H190', '-bad')}${B(194, 130, 332, 50, 'f-red', ['a list that grows and grows', R], ['whoever does not wait', S])}${A('M526 155 H550', '-bad')}${B(554, 130, 152, 50, 'f-orange', ['page', R], ['is drawing', S])}`
      },
      {
        id: 'end', viewBox: '0 0 720 200', title: 'Three ways in which an answer can end',
        desc: 'First: complete, the last line says end 4000. Second: the connection breaks, the reader gets an error. Third: the server had a problem after 2,000 records and ended politely. No error, half of the data. Only the missing last line gives it away.',
        caption: 'The third case is the dangerous one. The status 200 had already been sent before the server noticed its problem.',
        svg: `${[['4,000 records', '{"end":4000}', 'complete', 'f-green', 'd-good'], ['2,000 records', 'connection breaks', 'you get an error', 'f-yellow', 'd-warn'], ['2,000 records', 'ends politely', 'nobody notices', 'f-red', 'd-bad']].map(([a, b, c, f, k], i) => `${B(14, 18 + i * 58, 200, 42, 'f-blue', [a, R])}${A(`M214 ${39 + i * 58} H246`)}${B(250, 18 + i * 58, 220, 42, f, [b, i ? R : M])}${T(490, 44 + i * 58, c, k + ' d-small')}`).join('')}`
      },
      {
        id: 'tee', viewBox: '0 0 720 186', title: 'tee: two readers, one of them asleep',
        desc: 'One stream is split into two. The left branch is read quickly by the page. The right branch, for the cache, is read by nobody. Everything that the left one has read piles up for the right one, up to the whole file.',
        caption: '`tee` waits for the **faster** one. In the test the forgotten branch held all 26 megabytes in the end.',
        svg: `${B(14, 66, 150, 50, 'f-blue', ['res.body', M])}${A('M164 82 L226 46')}${A('M164 100 L226 134')}${B(230, 20, 180, 50, 'f-green', ['branch 1', R], ['the page reads', S])}${B(230, 110, 180, 50, 'f-red', ['branch 2', R], ['nobody reads', S])}${A('M410 135 H452', '-bad')}${B(456, 98, 250, 74, 'f-red', ['everything piles up here', R], ['up to the whole file', S])}${T(456, 50, 'gone after reading', S)}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 190', title: 'Two records on their way to the page',
      desc: 'Seven frames with the stations network, letters, lines and page. 1: first piece, cut in the middle of the ö. 2: the decoder keeps a byte. 3: second piece. 4: a line is complete. 5: the page gets the first record. 6: the last line without a line break. 7: the end marker.',
      svg: `<g class="step-frame" data-caption="Step 1: the first piece arrives. It ends in the middle of the name of the bird, and even in the middle of a letter. The network knows nothing about letters. It counts bytes.">${fr(0, '7b 22 62 69 72 64 22 3a 22 4d c3', '11 bytes, the last one is half an ö', 'where it is cut is chance, and different each time', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 2: the decoder turns the bytes into letters. With the last one it can do nothing yet. So it keeps it in its pocket, and does not hand out a wrong letter.">${fr(1, '{&quot;bird&quot;:&quot;M', 'in the pocket: c3', 'it knows that c3 needs a second byte', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 3: the second piece begins with the other half. Together this gives an ö. The line is still not finished, so the line station keeps everything.">${fr(1, 'öwe&quot;}\\n{&quot;bird&quot;:&quot;Eu', 'c3 and b6 make an ö', 'now there is a line break in it for the first time', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: a line break. Everything in front of it is a whole line and goes on. What comes after it is the beginning of the next one, and goes into the pocket.">${fr(2, '{&quot;bird&quot;:&quot;Möwe&quot;}', 'in the pocket: {&quot;bird&quot;:&quot;Eu', 'a whole line is a whole record', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the page has a record, although most of the file is still on the way. It collects some for a tenth of a second and then draws them together. While it draws, it fetches nothing.">${fr(3, 'Möwe', 'on the page after a few milliseconds', 'Octavia can already read', 'f-yellow', 'd-good', R)}</g>
        <g class="step-frame" data-caption="Step 6: the last piece. After it there is no line break, since many programs do not write one. No break, so nothing would ever leave the pocket. That is what flush is for: it is called at the end and hands out the rest.">${fr(2, '{&quot;end&quot;:2}', 'flush hands out the rest', 'forgotten often, noticed rarely: one record is missing', 'f-orange', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the last line says how many there should be. Two arrived, two were meant. Only now may the page say: complete.">${fr(3, '2 of 2 sightings', 'end: 2, counted: 2', 'without this line, half a file looks like a whole one', 'f-green', 'd-good', R)}</g>`
    }],
    bigPicture: [
      '`await res.json()` is comfortable. While you wait, the browser collects all the bytes, turns them into one long text, and this into objects. For a moment there are several copies of everything. With 20 kilobytes this is the right way. With 110 megabytes, it is a page that shows nothing for a long time and then perhaps closes.',
      { figure: 'both' },
      'A stream turns this round: begin with what is there. You put small stations one after the other, and each has only one job. Bytes to letters, letters to lines, lines to records. The browser takes care of the rest: waiting, stopping, passing on errors.'
    ],
    stepsIntro: ['Bramwell looks after the page of the reserve. The code of this guide has eleven tests. In them a real server sends real answers, whole, byte by byte, broken off and compressed. They run in Node 24, which has the same `fetch` and the same streams as a browser. It was not tried in a browser or on a tablet.'],
    steps: [
      {
        title: 'ask whether you need it at all',
        body: [
          'First the honest question: does a person need 600,000 sightings? Usually not. They need the 50 most recent ones and a search. Then the server should do the work, and `res.json()` is fine.',
          'A stream is worth it in four cases. The answer is large and has to be large, such as an export. It takes long to be made, and the first part is useful already. It has no end, such as a log. Or it is only passing through: from the network into a file.'
        ]
      },
      {
        title: 'connect the stations',
        body: [
          { stepper: 'way' },
          '`res.body` is a stream of bytes. `pipeThrough` puts a station after it, and the result is a stream again. So `records.js` reads like a sentence: count, decode, cut into lines.',
          'Before that, check `res.ok`. A 404 also has a body, and it is an HTML page. Without the check, the first message to the reader is "Unexpected token <", and one looks for the mistake in the wrong place.',
          'Use one record per line, NDJSON, if you may choose. A normal JSON list is only valid with the bracket at the end, so `JSON.parse` can do nothing with half of it. A line is complete in itself.'
        ]
      },
      {
        title: 'expect the cut anywhere',
        body: [
          { figure: 'cuts' },
          'The commonest fault in this subject: one assumes that a piece is a line. On your own computer this is even true, since small answers arrive in one go. It breaks at the customer\'s.',
          'So the server in the test also sends **byte by byte**. That is the hardest case, and it costs one line in the test. Whoever takes `new TextDecoder()` for each piece gets six broken letters in "Möwe 🪶". `TextDecoderStream` remembers the half ones.',
          '`lines` does the same with lines. And there is a limit: if a line grows to a million characters, something is wrong, and it stops. Otherwise the pocket would become the very list that we wanted to avoid.'
        ]
      },
      {
        title: 'let the slow one set the pace',
        body: [
          { figure: 'back' },
          'As long as you ask for the next piece only when you are ready, everything happens by itself. `for await` does this, and so do `pipeTo` and `pipeThrough`. In the test the page paused after 1,000 records. The server sent about 6 of 72 megabytes, as much as fits into all the buffers, and then stood still.',
          'You lose this if you pass things on without waiting: `reader.read().then(x => list.push(x))` in a circle, an event per record, or `write()` without looking at the promise. Then the list grows as fast as the network delivers.',
          'With the page there is one more thing. Drawing 600,000 times is slow, no matter how the data arrives. `batches` collects for a tenth of a second, or 500 records at most. In the measurement, 600,000 records became 1,200 rounds of drawing. And do not put all of them into the page: a list that only draws the visible rows is part of it.'
        ]
      },
      {
        title: 'let Stop go back to the server',
        body: [
          'Octavia has found the buzzard and closes the list. Then the remaining 100 megabytes should not come. With `for await`, a simple `break` is enough: `finally` cancels the reader, this goes back through all the stations, and the connection is closed. In the test the server notices it.',
          'For a Stop button, or when the page is left, give `fetch` a `signal`. Both ways lead to the same result. Watch out for the opposite: `releaseLock()` alone does **not** stop anything. It only gives back the reader, and the data keeps coming.'
        ]
      },
      {
        title: 'notice a missing end',
        body: [
          { figure: 'end' },
          'With an ordinary answer, the status tells you whether it worked. With a stream, the 200 is sent at the beginning, when nobody knows yet how it will end. If the database fails after 2,000 records, the server cannot take back the 200.',
          'If it breaks the connection, you get an error. But many servers catch the error, write it into the log and end the answer in good order. For the browser this is a complete answer. The table shows 2,000 sightings, the total at the bottom is wrong, and nobody notices.',
          'So agree on a last line: `{"end": 4000}`. If it is missing, or the number does not match, `records` throws an error. The records that have already been shown can stay, with a note: "2,000 of an unknown number. Load again?"',
          { callout: { kind: 'warn', paras: ['Never write "complete" anywhere before this line has been checked. A half export that looks like a whole one is worse than none, because somebody will do sums with it.'] } }
        ]
      },
      {
        title: 'split, save and show progress, with care',
        body: [
          { figure: 'tee' },
          '**Splitting.** A stream can be read only once. `tee` makes two of it, but it follows the faster reader and keeps everything for the slower one. This is fine for small answers, and for two readers of equal speed. With a large file, put a station in between that counts or looks as it passes, instead of a second reader.',
          '**Saving.** `pipeTo` a file does not need to know anything about records. In the test, there was never more than one piece on its way to the disk. `createWritable` for files of the user does not exist in every browser. The private folder of the page, OPFS, is more widely available.',
          '**Progress.** `Content-Length` is the size on the wire. If the answer is compressed, you count the bytes **after** unpacking. In the test this gave 4,944 per cent. So have the server send the number of records, and count those.',
          { table: { title: 'What you need, and what to take', head: ['Task', 'Take', 'Watch out for'], rows: [
            ['A small answer', '`res.json()`', 'Nothing. It is right here'],
            ['Large, to read', '`pipeThrough` and `for await`', 'Drawing in batches'],
            ['Large, into a file', '`pipeTo`', 'Browser support for the target'],
            ['Two readers', 'A station in between', '`tee` keeps everything'],
            ['Text from a model', 'Server-sent events', 'Half letters, half events'],
            ['Many small messages, both ways', 'WebSocket', 'It has no backpressure']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the two numbers that matter: time to the first record, and memory. Then draw the chain. If somebody asks for details, tell them about the cut in the middle of the ö. It is small, everybody understands it, and it shows that you have done it yourself.',
      'The missing end is the point where most answers stop. If you bring it up of your own accord, the conversation is about reliability from then on, and no longer about method names.'
    ],
    staffIntro: 'A staff-level answer adds four things: what stands between server and browser, where the work should run, how one resumes, and when a stream is the wrong answer.',
    staffPoints: [
      { title: 'Somebody in between collects everything', body: [
        'On the developer\'s computer the first line arrives after 20 milliseconds, at the customer\'s after eight seconds, all at once. Then somebody on the way has collected the answer: a proxy, a load balancer, a compression that waits for a full block, or a framework that buffers. So test through the real way, with a small script: ask for an answer that takes ten seconds, and note when the first byte arrives. Put this into the monitoring. It breaks with the next change of settings, and nobody but the customers will tell you.',
        { callout: { kind: 'staff', paras: ['Security programs in companies and some virus scanners also collect entire answers before they let them through. You cannot change that. So the page must work if everything arrives at once: correct, only later. A stream is an improvement, never a condition.'] } }
      ] },
      { title: 'Off the main thread', body: [
        'Unpacking and `JSON.parse` for 600,000 lines took about a second in the measurement on a fast computer. On a tablet it is several, in small portions between which the page reacts, but it reacts worse. Streams can be handed to a worker, and the whole chain can run there. Then only finished batches come back. Copying costs something too, so send what the page shows, and not everything that was read.'
      ] },
      { title: 'Go on where it stopped', body: [
        'After 80 of 110 megabytes the train goes into the tunnel. Beginning anew is annoying, and with bad reception it never ends. If each record has a number that only grows, the page can ask: "from 436,000 on". For that, the order has to be fixed, and the list must not change in between, or else records are missing or doubled. So have the server give the export a name: `/exports/77?after=436000`. For files that do not change, HTTP has `Range`, but with bytes, and that does not get along with compression made on the fly.'
      ] },
      { title: 'When not', body: [
        'A stream makes the code more difficult: the error comes in the middle, half of it has been drawn, and tests need a server that is slow. This price has to be worth it. If the answer has 200 kilobytes and takes two seconds, the server is slow, and a stream hides that. If people wait for a sum, the first records are of no use to them. And if a report takes five minutes to be made, nobody should have to keep a page open for it. Make a job of it, with a message when it is finished.'
      ] }
    ],
    walks: [
      { label: 'lines.js: a station with a pocket', lang: 'js',
        code: `// Pieces of text in, whole lines out. A piece can end in the middle of a line.
export function lines({ longest = 1_000_000 } = {}) {
  let rest = '';
  return new TransformStream({
    transform(piece, out) {
      const parts = (rest + piece).split('\\n');
      rest = parts.pop();                                  // perhaps only half a line
      for (const line of parts) if (line.trim()) out.enqueue(line);
      if (rest.length > longest) throw new Error('A line is too long. Is this really one record per line?');
    },
    flush(out) {                                           // the last line often has no line break
      if (rest.trim()) out.enqueue(rest);
    }
  });
}`,
        notes: [
          '`parts.pop()` is always the part after the last line break. If the piece ended exactly there, it is empty, and that is fine.',
          'A `\\r` before the line break stays on the line. `JSON.parse` ignores it, other readers may not.'
        ] },
      { label: 'records.js: from the address to the records', lang: 'js',
        code: `import { lines } from './lines.js';

// One record after the other, as they arrive.
export async function* records(url, { signal, onBytes = () => {}, get = fetch } = {}) {
  const res = await get(url, { signal });
  if (!res.ok) throw new Error(\`The server answered \${res.status}\`);
  let bytes = 0;
  const reader = res.body
    .pipeThrough(new TransformStream({ transform(piece, out) { onBytes(bytes += piece.length); out.enqueue(piece); } }))
    .pipeThrough(new TextDecoderStream())                  // knows letters that are cut in two
    .pipeThrough(lines())
    .getReader();
  let count = 0, end = null;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const record = JSON.parse(value);
      if ('end' in record) { end = record.end; continue; }
      count++;
      yield record;
    }
    if (end !== count) throw new Error(\`Only \${count} records arrived\${end === null ? '' : \` of \${end}\`}\`);
  } finally {
    await reader.cancel().catch(() => {});                 // leaving early closes the connection too
  }
}`,
        notes: [
          'It uses `getReader` and not `for await` on the stream itself, since Safari can only do that from version 27 on (September 2026).',
          'After an error or at the normal end, `cancel` has no effect. It is there for `break`.'
        ] },
      { label: 'batches.js: draw less often', lang: 'js',
        code: `// Collects records, so that the page is drawn a few times a second and not once per record.
export async function* batches(source, { most = 500, wait = 100, now = () => performance.now() } = {}) {
  let batch = [], since = now();
  for await (const record of source) {
    batch.push(record);
    if (batch.length >= most || now() - since >= wait) {
      yield batch;                                         // while the page draws, nothing is fetched
      batch = []; since = now();
    }
  }
  if (batch.length) yield batch;
}`,
        notes: [
          'The time is only checked when a record arrives. If the source falls silent, the last few wait. For a log with long pauses you need a timer as well.',
          'In the page: `for await (const batch of batches(records(url))) { addRows(batch); }`'
        ] },
      { label: 'save.js: straight into a file', lang: 'js',
        code: `// Straight into a file, without ever holding the whole of it.
export async function save(url, file, { signal } = {}) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(\`The server answered \${res.status}\`);
  await res.body.pipeTo(await file.createWritable(), { signal });   // waits for the slower side
}`,
        notes: [
          'If an error occurs on the way, `pipeTo` also gives up the target, and the half file is thrown away.',
          'Often a plain link with `download` is enough. The browser then does all of this by itself, with a progress bar of its own.'
        ] }
    ],
    demos: [
      {
        title: 'Cut it up',
        intro: 'Three birds, one per line, no line break at the end. Choose how large the pieces are, and which pockets there are.',
        markup: `<div class="demo-controls"><label>Bytes per piece <input type="range" class="cu-n" min="1" max="30" value="7"></label><label><input type="checkbox" class="cu-d"> decoder keeps half letters</label><label><input type="checkbox" class="cu-l"> keep half lines</label><label><input type="checkbox" class="cu-f"> flush at the end</label></div>
          <div class="demo-stage"><ol class="cu-out"></ol></div><p class="demo-readout cu-read" aria-live="polite"></p>`,
        css: '.cu-out{margin:0;padding-left:24px;font:14px ui-monospace,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), bytes = new TextEncoder().encode('Möwe\nZaunkönig\nBläßhuhn');
          function show() { const n = +$('.cu-n').value, keep = $('.cu-d').checked, pocket = $('.cu-l').checked, flush = $('.cu-f').checked, d = new TextDecoder(), out = []; let rest = ''; for (let i = 0; i < bytes.length; i += n) { const piece = bytes.slice(i, i + n), text = keep ? d.decode(piece, { stream: true }) : new TextDecoder().decode(piece); const parts = ((pocket ? rest : '') + text).split('\n'); rest = pocket ? parts.pop() : ''; out.push(...parts.filter(Boolean)); } if (pocket && flush && rest) out.push(rest);
            G.put($('.cu-out'), ...out.map(x => G.el('li', null, x))); const right = out.join('|') === 'Möwe|Zaunkönig|Bläßhuhn'; G.put($('.cu-read'), `${Math.ceil(bytes.length / n)} pieces, ${out.length} record${out.length === 1 ? '' : 's'}. ${right ? 'All three birds are right.' : out.some(x => x.includes('\ufffd')) ? 'Broken letters.' : out.length < 3 ? 'A bird is missing.' : 'Birds have been cut up.'}`); }
          for (const s of ['.cu-n', '.cu-d', '.cu-l', '.cu-f']) $(s).addEventListener('input', show); show();
        },
        read: 'Set the pieces to 30: without any pocket all is well, and that is why nobody notices it. Then to 7, and switch on one pocket after the other.'
      },
      {
        title: 'The slow page',
        intro: 'The network brings 10 records per step. The page can draw fewer. Watch what lies in between.',
        markup: `<div class="demo-controls"><label>Page draws per step <input type="range" class="sl-n" min="1" max="12" value="3"></label><label><input type="checkbox" class="sl-w"> ask for more only when there is room</label><button type="button" class="demo-button sl-go">Ten steps</button><button type="button" class="demo-button sl-r">Start again</button></div>
          <div class="demo-stage"><p class="sl-out"></p></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-out{margin:0;font:14px ui-monospace,monospace;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s); let queue = 0, drawn = 0, steps = 0, most = 0;
          function show() { G.put($('.sl-out'), `in memory: ${'■'.repeat(Math.min(80, Math.ceil(queue / 5)))} ${queue}`); G.put($('.sl-read'), `After ${steps} steps: ${drawn} drawn, ${queue} waiting, ${most} at most.${most > 100 ? ' And it goes on growing.' : ''}`); }
          function run() { const n = +$('.sl-n').value, waits = $('.sl-w').checked; for (let i = 0; i < 10; i++) { if (!waits || queue < 20) queue += 10; most = Math.max(most, queue); const now = Math.min(queue, n); queue -= now; drawn += now; steps++; } show(); }
          $('.sl-go').addEventListener('click', run); $('.sl-r').addEventListener('click', () => { queue = drawn = steps = most = 0; show(); }); show();
        },
        read: 'Press five times, first without the check mark, then start again with it. The page has drawn the same number both times.'
      }
    ],
    mistakes: [
      { wrong: 'Treating each piece as one line or one record.', right: 'It is cut anywhere. Keep what is not complete.' },
      { wrong: '`new TextDecoder().decode(piece)` for each piece.', right: '`TextDecoderStream`, or one decoder with `{ stream: true }`.' },
      { wrong: 'Forgetting `flush`.', right: 'The last line often has no line break. Without `flush` it is lost silently.' },
      { wrong: '"No error, so everything has arrived."', right: 'A server can end politely halfway. Agree on a last line with the number.' },
      { wrong: 'Collecting all records in a list and then showing them.', right: 'Then the memory is full again. Draw in batches, and keep only what is needed.' },
      { wrong: '`tee` for a large file.', right: 'It keeps everything for the slower reader. Take a station in between.' },
      { wrong: 'Bytes divided by `Content-Length` as progress.', right: 'With compression this goes far beyond 100 per cent. Count records.' }
    ],
    say: [
      '`res.json()` waits for everything, and for a moment holds it several times over. For large answers I read `res.body` as a stream. In my measurement with 110 megabytes, the first record was there after 20 milliseconds instead of 1.4 seconds, with 120 instead of 650 megabytes of memory.',
      'I build a chain with `pipeThrough`: bytes to text with `TextDecoderStream`, text to lines with a small `TransformStream` of my own, then `JSON.parse` per line. The network cuts anywhere, even in the middle of a letter, so each station keeps its half pieces and hands out the last one in `flush`.',
      'Backpressure means that the slow end sets the pace. If the page is busy, it asks for nothing, the buffers fill up, and the server stops sending. I get this for free with `pipeTo` and `for await`, as long as I do not collect in a list of my own.',
      'And I think of the end. The status 200 was sent before anybody knew whether it would work. So the last line contains the number of records. If it is missing, the export is not complete, and the page says so.'
    ],
    follow: [
      ['Why not simply load page by page, 100 records each?', 'For looking at things, that is often the better way: each answer is small, can be repeated and cached, and the person decides whether to go on. A stream is ahead when everything is needed in any case. Then 6,000 requests of 100 records each are slower and heavier for the server, and between two of them the list can change. As a rule: a person leafs through pages, a machine takes a stream.'],
      ['How does the text of a language model fit in with this?', 'It is the same stream, only with another format, mostly server-sent events: lines that begin with `data:`, and an empty line at the end of each event. Everything from this guide applies. Pieces are cut in the middle of a letter or of an event, and at the end there is a marker. `EventSource` does the cutting for you, but it can only GET and sends no headers of your own. So one often reads it with `fetch` and a station like `lines`.'],
      ['Can one also **send** as a stream?', 'With `fetch` one can hand over a `ReadableStream` as the body, with `duplex: "half"`. In browsers this has been available in Chrome and its relatives for a while, needs HTTP/2 or newer, and is not something to rely on everywhere. For large files, take the ordinary way: hand over the `File` itself. The browser reads it from the disk piece by piece while sending, without your doing anything. If uploads have to survive an interruption, cut the file into parts and send them one by one.'],
      ['What is `highWaterMark`?', 'How much a station may have lying around before it says "wait". Usually it is one piece, and you do not have to touch it. A larger number smooths things out if the source delivers in fits and starts, and costs memory at each station. It is not a hard limit but a wish: whoever goes on putting things in can do so. If you believe that you need it, measure first. Mostly the slow part is the drawing.'],
      ['How do you test all of this?', 'With a real small server in the test, which is nasty in various ways. Byte by byte finds all wrong assumptions about cuts. Breaking off in the middle and ending politely in the middle are two different cases. For backpressure, let the reader pause, and look whether the server stops sending. For stopping, look whether the server notices it. An imitated `fetch` that returns everything in one piece shows none of this, and that is why these mistakes so often survive.']
    ],
    quiz: [
      ['What does `res.json()` need before it gives you anything?', 'The entire answer, as bytes, as text and as objects.'],
      ['A piece ends in the middle of an ö. Who takes care of it?', '`TextDecoderStream`. It keeps the first half until the second one arrives.'],
      ['What is `flush` for?', 'To hand out what is still in the pocket at the end, such as a last line without a line break.'],
      ['Explain backpressure in one sentence.', 'If the end is slow, it asks for nothing more, and this goes back all the way to the server, which stops sending.'],
      ['The server ends the answer in good order after half of the records. What do you see?', 'Nothing, unless you have agreed on a last line with the number.'],
      ['Why is `tee` risky with large files?', 'It follows the faster reader, and keeps everything for the slower one in memory.'],
      ['Your progress bar shows 4,944 per cent. Why?', '`Content-Length` is the compressed size, and you count bytes after unpacking.']
    ],
    takeaways: [
      'Begin with what is there.',
      'Pieces are cut anywhere, even in letters.',
      'Each station keeps what is not complete.',
      '`flush` hands out the last line.',
      'The slow end sets the pace, if you let it.',
      'Leaving early closes the connection.',
      'A 200 at the beginning says nothing about the end.',
      'Small answers: stay with `res.json()`.'
    ],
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
      good: [
        '`res.json()` waits for everything and holds it several times. For large answers: `res.body.pipeThrough(new TextDecoderStream()).pipeThrough(lines())`, one JSON record per line, draw in batches. The network cuts **anywhere**, even inside a letter: each station keeps the half piece and hands out the last one in `flush`. `res.json()` stays right for small answers.',
        '**Backpressure**: a slow end asks for nothing, buffers fill, the server stops; free with `pipeTo` / `for await`, lost if you collect in a list. `break` or a `signal` closes the connection. A 200 is sent before the end is known, so agree on a last line with the count. `tee` keeps everything for the slower reader; `Content-Length` is the compressed size.'
      ],
      code: { lang: 'js', tags: ['streams', 'fetch', 'ndjson', 'backpressure'], src: "function lines() {\n  let rest = '';\n  return new TransformStream({\n    transform(piece, out) {\n      const parts = (rest + piece).split('\\n');\n      rest = parts.pop();                        // perhaps half a line\n      for (const l of parts) if (l.trim()) out.enqueue(l);\n    },\n    flush(out) { if (rest.trim()) out.enqueue(rest); }   // last line without \\n\n  });\n}\nasync function* records(url, signal) {\n  const res = await fetch(url, { signal });\n  if (!res.ok) throw new Error(`Status ${res.status}`);\n  const reader = res.body.pipeThrough(new TextDecoderStream()).pipeThrough(lines()).getReader();\n  let count = 0, end;\n  try {\n    for (let r; !(r = await reader.read()).done;) {\n      const rec = JSON.parse(r.value);\n      if ('end' in rec) end = rec.end; else { count++; yield rec; }\n    }\n    if (end !== count) throw new Error('Not complete');  // the server ended too early\n  } finally { reader.cancel().catch(() => {}); }          // break closes the connection\n}" }
    }
  });
})();
